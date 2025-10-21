import { useState, useEffect, useRef } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { 
  ChevronLeft, 
  Play, 
  Download, 
  Sparkles,
  Image as ImageIcon,
  Volume2,
  Trash2,
  Plus,
  Edit,
  Eye,
  Music,
  Upload,
  X
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import * as api from "@/lib/api";
import { VideoPreview } from "@/components/VideoPreview";
import { Player } from "@remotion/player";
import { VideoComposition } from "@/remotion/VideoComposition";

type Scene = {
  id: string;
  projectId: string;
  sceneNumber: number;
  text: string;
  imagePrompt: string | null;
  imageUrl: string | null;
  audioUrl: string | null;
  duration: number;
};

type ProjectData = {
  project: {
    id: string;
    prompt: string;
    language: string;
    avatar: string;
    aspectRatio: string;
    tone: string;
    status: string;
    backgroundMusicUrl: string | null;
    backgroundMusicVolume: number;
  };
  scenes: Scene[];
};

export default function Storyboard() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedSceneIndex, setSelectedSceneIndex] = useState(0);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  
  // Preview modal
  const [showPreview, setShowPreview] = useState(false);
  
  // Edit scene modal
  const [editingScene, setEditingScene] = useState<Scene | null>(null);
  const [editText, setEditText] = useState("");
  const [editImagePrompt, setEditImagePrompt] = useState("");
  
  // Add scene modal
  const [showAddScene, setShowAddScene] = useState(false);
  const [newSceneText, setNewSceneText] = useState("");
  const [newSceneImagePrompt, setNewSceneImagePrompt] = useState("");
  
  // Background music modal
  const [showMusicDialog, setShowMusicDialog] = useState(false);
  const [musicVolume, setMusicVolume] = useState(20);
  const musicInputRef = useRef<HTMLInputElement>(null);
  
  // Track which media is currently being generated (prevent duplicates)
  const generatingImages = useRef<Set<string>>(new Set());
  const generatingAudio = useRef<Set<string>>(new Set());

  const { data: projectData, isLoading } = useQuery<ProjectData>({
    queryKey: ["/api/projects", id],
    enabled: !!id,
  });

  const renderVideoMutation = useMutation({
    mutationFn: (projectId: string) => api.renderVideo(projectId),
    onSuccess: (data) => {
      setVideoUrl(data.videoUrl);
      
      // Auto-download the video
      const link = document.createElement('a');
      link.href = data.videoUrl;
      link.download = `video-${Date.now()}.mp4`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast({
        title: "Video Ready!",
        description: "Your video has been generated and downloaded successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to render video",
        variant: "destructive",
      });
    },
  });

  const deleteSceneMutation = useMutation({
    mutationFn: (sceneId: string) => api.deleteScene(sceneId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", id] });
      
      // Adjust selection if needed
      if (projectData && selectedSceneIndex >= projectData.scenes.length - 1) {
        setSelectedSceneIndex(Math.max(0, projectData.scenes.length - 2));
      }
      
      toast({
        title: "Scene Deleted",
        description: "Scene removed successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete scene",
        variant: "destructive",
      });
    },
  });

  const generateImageMutation = useMutation({
    mutationFn: ({ sceneId, imagePrompt, aspectRatio }: { sceneId: string; imagePrompt: string; aspectRatio: string }) =>
      api.generateSceneImage(sceneId, imagePrompt, aspectRatio),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", id] });
      // Remove from generating set to allow future regeneration
      generatingImages.current.delete(variables.sceneId);
      toast({
        title: "Image Generated",
        description: "Scene image generated successfully.",
      });
    },
    onError: (error: any, variables) => {
      // Remove from generating set to allow retry
      generatingImages.current.delete(variables.sceneId);
      toast({
        title: "Error",
        description: error.message || "Failed to generate image",
        variant: "destructive",
      });
    },
  });

  const generateAudioMutation = useMutation({
    mutationFn: ({ sceneId, text, voice }: { sceneId: string; text: string; voice: string }) =>
      api.generateSceneAudio(sceneId, text, voice),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", id] });
      // Remove from generating set to allow future regeneration
      generatingAudio.current.delete(variables.sceneId);
      toast({
        title: "Audio Generated",
        description: "Scene audio generated successfully.",
      });
    },
    onError: (error: any, variables) => {
      // Remove from generating set to allow retry
      generatingAudio.current.delete(variables.sceneId);
      toast({
        title: "Error",
        description: error.message || "Failed to generate audio",
        variant: "destructive",
      });
    },
  });

  const updateSceneMutation = useMutation({
    mutationFn: ({ sceneId, updates }: { sceneId: string; updates: { text?: string; imagePrompt?: string } }) =>
      api.updateScene(sceneId, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", id] });
      setEditingScene(null);
      toast({
        title: "Scene Updated",
        description: "Scene updated successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update scene",
        variant: "destructive",
      });
    },
  });

  const addSceneMutation = useMutation({
    mutationFn: ({ projectId, data }: { projectId: string; data: { text: string; imagePrompt: string } }) =>
      api.addScene(projectId, data),
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({ queryKey: ["/api/projects", id] });
      setShowAddScene(false);
      setNewSceneText("");
      setNewSceneImagePrompt("");
      
      toast({
        title: "Scene Added",
        description: "New scene added successfully. Media will generate automatically...",
      });
      
      // Note: Media generation handled automatically by useEffect
      // No need to trigger manually here - prevents duplicates
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add scene",
        variant: "destructive",
      });
    },
  });

  // Auto-generate missing media when project loads
  useEffect(() => {
    if (!projectData) return;
    
    const { project, scenes } = projectData;
    
    // Find scenes that need media generation
    scenes.forEach((scene) => {
      const needsImage = !scene.imageUrl && scene.imagePrompt && !generatingImages.current.has(scene.id);
      const needsAudio = !scene.audioUrl && scene.text && !generatingAudio.current.has(scene.id);
      
      if (needsImage) {
        console.log(`Auto-generating image for scene ${scene.id}`);
        generatingImages.current.add(scene.id);
        generateImageMutation.mutate({
          sceneId: scene.id,
          imagePrompt: scene.imagePrompt || "",
          aspectRatio: project.aspectRatio,
        });
      }
      
      if (needsAudio) {
        console.log(`Auto-generating audio for scene ${scene.id}`);
        generatingAudio.current.add(scene.id);
        generateAudioMutation.mutate({
          sceneId: scene.id,
          text: scene.text,
          voice: project.avatar,
        });
      }
    });
  }, [projectData]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950/20 to-slate-950 flex items-center justify-center">
        <div className="text-white text-xl">Loading storyboard...</div>
      </div>
    );
  }

  if (!projectData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950/20 to-slate-950 flex items-center justify-center">
        <div className="text-white text-xl">Project not found</div>
      </div>
    );
  }

  const { project, scenes } = projectData;
  const selectedScene = scenes[selectedSceneIndex];

  // Calculate total video duration in frames (30 FPS)
  const totalDurationInFrames = scenes.reduce((acc, scene) => acc + (scene.duration * 30), 0);

  // Get video dimensions based on aspect ratio
  const getVideoDimensions = (aspectRatio: string): { width: number; height: number } => {
    const ratioMap: Record<string, { width: number; height: number }> = {
      "16:9": { width: 1920, height: 1080 },
      "9:16": { width: 1080, height: 1920 },
      "1:1": { width: 1080, height: 1080 },
      "4:3": { width: 1440, height: 1080 },
      "3:4": { width: 1080, height: 1440 },
    };
    return ratioMap[aspectRatio] || { width: 1920, height: 1080 };
  };

  const dimensions = getVideoDimensions(project.aspectRatio);

  // Initialize music volume from project data
  useEffect(() => {
    if (projectData?.project) {
      setMusicVolume(projectData.project.backgroundMusicVolume ?? 20);
    }
  }, [projectData]);

  const uploadMusicMutation = useMutation({
    mutationFn: ({ projectId, musicFile, volume }: { projectId: string; musicFile: string; volume: number }) =>
      api.uploadBackgroundMusic(projectId, musicFile, volume),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", id] });
      toast({
        title: "Music Uploaded",
        description: "Background music added successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to upload music",
        variant: "destructive",
      });
    },
  });

  const removeMusicMutation = useMutation({
    mutationFn: (projectId: string) => api.removeBackgroundMusic(projectId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", id] });
      toast({
        title: "Music Removed",
        description: "Background music removed successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to remove music",
        variant: "destructive",
      });
    },
  });

  const updateVolumeMutation = useMutation({
    mutationFn: ({ projectId, volume }: { projectId: string; volume: number }) =>
      api.updateMusicVolume(projectId, volume),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", id] });
      toast({
        title: "Volume Updated",
        description: "Music volume updated successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update volume",
        variant: "destructive",
      });
    },
  });

  const handleMusicUpload = () => {
    musicInputRef.current?.click();
  };

  const handleMusicFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !id || !projectData) return;

    // Convert file to base64 data URL
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      uploadMusicMutation.mutate({
        projectId: id,
        musicFile: base64,
        volume: musicVolume,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveMusic = () => {
    if (id && projectData) {
      removeMusicMutation.mutate(id);
    }
  };

  const handleVolumeChange = (value: number[]) => {
    const newVolume = value[0];
    setMusicVolume(newVolume);
  };

  const handleSaveVolume = () => {
    if (id && projectData && projectData.project.backgroundMusicUrl) {
      updateVolumeMutation.mutate({
        projectId: id,
        volume: musicVolume,
      });
    }
  };

  const handleRenderVideo = () => {
    if (id) {
      renderVideoMutation.mutate(id);
    }
  };

  const handleRegenerateImage = (scene: Scene) => {
    if (scene.imagePrompt) {
      generateImageMutation.mutate({
        sceneId: scene.id,
        imagePrompt: scene.imagePrompt,
        aspectRatio: project.aspectRatio,
      });
    }
  };

  const handleRegenerateAudio = (scene: Scene) => {
    generateAudioMutation.mutate({
      sceneId: scene.id,
      text: scene.text,
      voice: project.avatar,
    });
  };

  const handleEditScene = (scene: Scene) => {
    setEditingScene(scene);
    setEditText(scene.text);
    setEditImagePrompt(scene.imagePrompt || "");
  };

  const handleSaveEdit = () => {
    if (editingScene) {
      updateSceneMutation.mutate({
        sceneId: editingScene.id,
        updates: { text: editText, imagePrompt: editImagePrompt },
      });
    }
  };

  const handleAddScene = () => {
    if (id && newSceneText && newSceneImagePrompt) {
      addSceneMutation.mutate({
        projectId: id,
        data: { text: newSceneText, imagePrompt: newSceneImagePrompt },
      });
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-slate-950 via-purple-950/20 to-slate-950 overflow-hidden">
      {/* Header */}
      <header className="flex-shrink-0 border-b border-white/10 backdrop-blur-xl bg-black/40">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/projects")}
              className="text-white/70 hover:text-white"
              data-testid="button-back"
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Back to projects
            </Button>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-400" />
              <h1 className="text-lg font-semibold text-white">Video Editor</h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-sm text-white/60">
              {project.aspectRatio}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowMusicDialog(true)}
              disabled={uploadMusicMutation.isPending || removeMusicMutation.isPending || updateVolumeMutation.isPending}
              className={`border-cyan-500/50 ${project.backgroundMusicUrl ? 'text-cyan-300 bg-cyan-500/20' : 'text-cyan-400/60'} hover:bg-cyan-500/20 hover:text-cyan-200`}
              data-testid="button-music"
            >
              <Music className="w-4 h-4 mr-2" />
              {project.backgroundMusicUrl ? 'Music ✓' : 'Add Music'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowPreview(true)}
              className="border-purple-500/50 text-purple-300 hover:bg-purple-500/20 hover:text-purple-200"
              data-testid="button-preview"
            >
              <Eye className="w-4 h-4 mr-2" />
              Preview Video
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRenderVideo}
              disabled={renderVideoMutation.isPending}
              className="bg-gradient-to-r from-amber-500 to-orange-500 border-0 text-white hover:from-amber-600 hover:to-orange-600"
              data-testid="button-export"
            >
              {renderVideoMutation.isPending ? (
                <>
                  <div className="w-4 h-4 mr-2 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Rendering...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 mr-2" />
                  Export / Share
                </>
              )}
            </Button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Frames List */}
        <aside className="w-[420px] flex-shrink-0 border-r border-white/10 backdrop-blur-xl bg-black/20 overflow-y-auto">
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                  <Play className="w-4 h-4 text-white" />
                </div>
                <h2 className="text-sm font-semibold text-white/90">Frames</h2>
              </div>
              <div className="text-xs text-white/50">{scenes.length} scenes</div>
            </div>

            {/* Frames/Scenes List */}
            <div className="space-y-3">
              {scenes.map((scene, index) => (
                <div
                  key={scene.id}
                  onClick={() => setSelectedSceneIndex(index)}
                  className={`
                    group relative rounded-xl p-4 cursor-pointer transition-all
                    backdrop-blur-md border
                    ${selectedSceneIndex === index
                      ? 'bg-gradient-to-br from-purple-500/20 to-blue-500/20 border-purple-400/50'
                      : 'bg-white/5 border-white/10 hover-elevate'
                    }
                  `}
                  data-testid={`frame-card-${scene.id}`}
                >
                  {/* Frame Number Badge */}
                  <div className="absolute -top-2 -left-2 w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-xs font-bold text-white shadow-lg">
                    #{index}
                  </div>

                  <div className="flex gap-3">
                    {/* Thumbnail */}
                    <div className="w-24 h-24 rounded-lg bg-black/40 border border-white/10 flex items-center justify-center flex-shrink-0 overflow-hidden">
                      {scene.imageUrl ? (
                        <img
                          src={scene.imageUrl}
                          alt={`Scene ${index}`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ImageIcon className="w-8 h-8 text-white/30" />
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      {/* Voice Caption */}
                      <div className="mb-2">
                        <div className="flex items-center gap-1 mb-1">
                          <Volume2 className="w-3 h-3 text-amber-400" />
                          <span className="text-xs text-amber-400 font-medium">Voice caption</span>
                        </div>
                        <p className="text-sm text-white/80 line-clamp-2 font-mono">
                          {scene.text}
                        </p>
                      </div>

                      {/* Duration */}
                      <div className="flex items-center gap-2 text-xs text-white/50">
                        <span>{scene.duration}.00s</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-3 pt-3 border-t border-white/10 flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditScene(scene);
                      }}
                      className="text-xs text-blue-400/60 hover:text-blue-400 h-7"
                      data-testid={`button-edit-${scene.id}`}
                    >
                      <Edit className="w-3 h-3 mr-1" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRegenerateImage(scene);
                      }}
                      disabled={!scene.imagePrompt || generateImageMutation.isPending}
                      className="text-xs text-white/60 hover:text-white h-7"
                      data-testid={`button-regenerate-image-${scene.id}`}
                    >
                      <ImageIcon className="w-3 h-3 mr-1" />
                      Image
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRegenerateAudio(scene);
                      }}
                      disabled={generateAudioMutation.isPending}
                      className="text-xs text-white/60 hover:text-white h-7"
                      data-testid={`button-regenerate-audio-${scene.id}`}
                    >
                      <Volume2 className="w-3 h-3 mr-1" />
                      Audio
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteSceneMutation.mutate(scene.id);
                      }}
                      disabled={deleteSceneMutation.isPending}
                      className="text-xs text-red-400/60 hover:text-red-400 h-7 ml-auto"
                      data-testid={`button-delete-${scene.id}`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))}

              {/* Add Scene Button */}
              <button
                onClick={() => setShowAddScene(true)}
                className="w-full rounded-xl p-6 border-2 border-dashed border-purple-500/30 flex items-center justify-center gap-2 text-purple-400 hover-elevate active-elevate-2 transition-all"
                data-testid="button-add-scene"
              >
                <Plus className="w-5 h-5" />
                <span className="text-sm font-medium">Add Scene</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main Preview Area */}
        <main className="flex-1 flex items-center justify-center p-8 overflow-auto">
          {selectedScene && (
            <div className="w-full max-w-4xl">
              {/* Video Preview */}
              <div className="rounded-2xl overflow-hidden backdrop-blur-xl bg-black/40 border border-white/10 shadow-2xl">
                {selectedScene.imageUrl ? (
                  <div className="relative aspect-video bg-black flex items-center justify-center">
                    <img
                      src={selectedScene.imageUrl}
                      alt={`Scene ${selectedSceneIndex}`}
                      className="max-w-full max-h-full object-contain"
                    />
                    {selectedScene.audioUrl && (
                      <div className="absolute bottom-4 left-4 right-4">
                        <audio
                          src={selectedScene.audioUrl}
                          controls
                          className="w-full"
                        />
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="aspect-video bg-gradient-to-br from-slate-900 to-purple-900/20 flex items-center justify-center">
                    <div className="text-center">
                      <ImageIcon className="w-16 h-16 text-white/20 mx-auto mb-4" />
                      <p className="text-white/40">No image generated yet</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Scene Info */}
              <div className="mt-6 rounded-xl backdrop-blur-md bg-white/5 border border-white/10 p-6">
                <h3 className="text-lg font-semibold text-white mb-2">
                  Scene {selectedSceneIndex} Details
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-white/50 uppercase tracking-wider">Narration</label>
                    <p className="text-white/90 mt-1">{selectedScene.text}</p>
                  </div>
                  {selectedScene.imagePrompt && (
                    <div>
                      <label className="text-xs text-white/50 uppercase tracking-wider">Image Prompt</label>
                      <p className="text-white/70 mt-1 text-sm">{selectedScene.imagePrompt}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Video Export Preview */}
              {videoUrl && (
                <div className="mt-6">
                  <VideoPreview videoUrl={videoUrl} aspectRatio={project.aspectRatio} />
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Edit Scene Modal */}
      <Dialog open={!!editingScene} onOpenChange={(open) => !open && setEditingScene(null)}>
        <DialogContent className="bg-slate-900/95 border-white/10 text-white max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl">Edit Scene</DialogTitle>
            <DialogDescription className="text-white/60">
              Update the narration text and image prompt for this scene.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-text" className="text-white/80">Narration Text</Label>
              <Textarea
                id="edit-text"
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                placeholder="Enter the narration text..."
                className="min-h-[120px] bg-white/5 border-white/10 text-white"
                data-testid="input-edit-text"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-image-prompt" className="text-white/80">Image Prompt</Label>
              <Textarea
                id="edit-image-prompt"
                value={editImagePrompt}
                onChange={(e) => setEditImagePrompt(e.target.value)}
                placeholder="Describe the image to generate..."
                className="min-h-[100px] bg-white/5 border-white/10 text-white"
                data-testid="input-edit-image-prompt"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button
              variant="ghost"
              onClick={() => setEditingScene(null)}
              className="text-white/60"
              data-testid="button-cancel-edit"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveEdit}
              disabled={updateSceneMutation.isPending || !editText || !editImagePrompt}
              className="bg-gradient-to-r from-purple-500 to-blue-500 text-white"
              data-testid="button-save-edit"
            >
              {updateSceneMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Scene Modal */}
      <Dialog open={showAddScene} onOpenChange={setShowAddScene}>
        <DialogContent className="bg-slate-900/95 border-white/10 text-white max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl">Add New Scene</DialogTitle>
            <DialogDescription className="text-white/60">
              Create a new scene with narration and image. Media will be generated automatically.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="new-text" className="text-white/80">Narration Text</Label>
              <Textarea
                id="new-text"
                value={newSceneText}
                onChange={(e) => setNewSceneText(e.target.value)}
                placeholder="Enter the narration text..."
                className="min-h-[120px] bg-white/5 border-white/10 text-white"
                data-testid="input-new-scene-text"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-image-prompt" className="text-white/80">Image Prompt</Label>
              <Textarea
                id="new-image-prompt"
                value={newSceneImagePrompt}
                onChange={(e) => setNewSceneImagePrompt(e.target.value)}
                placeholder="Describe the image to generate..."
                className="min-h-[100px] bg-white/5 border-white/10 text-white"
                data-testid="input-new-scene-image-prompt"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button
              variant="ghost"
              onClick={() => {
                setShowAddScene(false);
                setNewSceneText("");
                setNewSceneImagePrompt("");
              }}
              className="text-white/60"
              data-testid="button-cancel-add"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddScene}
              disabled={addSceneMutation.isPending || !newSceneText || !newSceneImagePrompt}
              className="bg-gradient-to-r from-purple-500 to-blue-500 text-white"
              data-testid="button-confirm-add"
            >
              {addSceneMutation.isPending ? "Adding..." : "Add Scene"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Background Music Modal */}
      <Dialog open={showMusicDialog} onOpenChange={setShowMusicDialog}>
        <DialogContent className="bg-slate-900/95 border-white/10 text-white max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <Music className="w-5 h-5 text-cyan-400" />
              Background Music
            </DialogTitle>
            <DialogDescription className="text-white/60">
              Add background music to your video. Supports MP3, WAV, and OGG formats.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            {project.backgroundMusicUrl ? (
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center">
                        <Music className="w-5 h-5 text-cyan-400" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-white">Music Uploaded</div>
                        <div className="text-xs text-white/50">Background music is active</div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleRemoveMusic}
                      disabled={removeMusicMutation.isPending}
                      className="text-red-400/60 hover:text-red-400 h-8"
                      data-testid="button-remove-music"
                    >
                      <X className="w-4 h-4 mr-1" />
                      Remove
                    </Button>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <Label htmlFor="volume" className="text-white/80">
                    Volume: {musicVolume}%
                  </Label>
                  <Slider
                    id="volume"
                    min={0}
                    max={100}
                    step={1}
                    value={[musicVolume]}
                    onValueChange={handleVolumeChange}
                    className="w-full"
                    data-testid="slider-volume"
                  />
                  <Button
                    onClick={handleSaveVolume}
                    disabled={updateVolumeMutation.isPending}
                    className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white"
                    data-testid="button-save-volume"
                  >
                    {updateVolumeMutation.isPending ? "Saving..." : "Save Volume"}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-8 rounded-lg border-2 border-dashed border-cyan-500/30 text-center">
                  <Music className="w-12 h-12 text-cyan-400/40 mx-auto mb-3" />
                  <p className="text-sm text-white/60 mb-4">
                    No background music added yet
                  </p>
                  <Button
                    onClick={handleMusicUpload}
                    disabled={uploadMusicMutation.isPending}
                    className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white"
                    data-testid="button-upload-music"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    {uploadMusicMutation.isPending ? "Uploading..." : "Upload Music"}
                  </Button>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="volume-upload" className="text-white/80">
                    Initial Volume: {musicVolume}%
                  </Label>
                  <Slider
                    id="volume-upload"
                    min={0}
                    max={100}
                    step={1}
                    value={[musicVolume]}
                    onValueChange={handleVolumeChange}
                    className="w-full"
                  />
                </div>
              </div>
            )}
          </div>
          <div className="flex justify-end">
            <Button
              variant="ghost"
              onClick={() => setShowMusicDialog(false)}
              className="text-white/60"
              data-testid="button-close-music"
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Hidden file input for music upload */}
      <input
        ref={musicInputRef}
        type="file"
        accept="audio/mp3,audio/mpeg,audio/wav,audio/ogg"
        onChange={handleMusicFileChange}
        className="hidden"
        data-testid="input-music-file"
      />

      {/* Preview Video Modal */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="bg-slate-900/95 border-white/10 text-white max-w-6xl">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <Play className="w-5 h-5 text-purple-400" />
              Video Preview
            </DialogTitle>
            <DialogDescription className="text-white/60">
              Preview your complete video with all scenes. Total duration: {Math.round(totalDurationInFrames / 30)}s
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="flex justify-center items-center bg-black rounded-lg overflow-hidden">
              <Player
                component={VideoComposition}
                inputProps={{
                  scenes: scenes.map(scene => ({
                    id: scene.id,
                    text: scene.text,
                    imageUrl: scene.imageUrl,
                    audioUrl: scene.audioUrl,
                    duration: scene.duration,
                  })),
                  aspectRatio: project.aspectRatio,
                  backgroundMusicUrl: project.backgroundMusicUrl,
                  backgroundMusicVolume: project.backgroundMusicVolume,
                }}
                durationInFrames={totalDurationInFrames}
                fps={30}
                compositionWidth={dimensions.width}
                compositionHeight={dimensions.height}
                style={{
                  width: '100%',
                  maxHeight: '70vh',
                }}
                controls
                loop
                data-testid="video-player-preview"
              />
            </div>
            <div className="mt-4 flex items-center justify-between text-sm text-white/60">
              <div>
                Aspect Ratio: {project.aspectRatio} • Resolution: {dimensions.width}x{dimensions.height}
              </div>
              <div>
                {scenes.length} scenes
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button
              variant="ghost"
              onClick={() => setShowPreview(false)}
              className="text-white/60"
              data-testid="button-close-preview"
            >
              Close
            </Button>
            <Button
              onClick={() => {
                setShowPreview(false);
                handleRenderVideo();
              }}
              className="bg-gradient-to-r from-amber-500 to-orange-500 text-white"
              data-testid="button-export-from-preview"
            >
              <Download className="w-4 h-4 mr-2" />
              Export This Video
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
