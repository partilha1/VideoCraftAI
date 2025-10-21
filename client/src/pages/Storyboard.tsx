import { useState } from "react";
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
  Plus
} from "lucide-react";
import * as api from "@/lib/api";
import { VideoPreview } from "@/components/VideoPreview";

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

  const { data: projectData, isLoading } = useQuery<ProjectData>({
    queryKey: ["/api/projects", id],
    enabled: !!id,
  });

  const renderVideoMutation = useMutation({
    mutationFn: (projectId: string) => api.renderVideo(projectId),
    onSuccess: (data) => {
      setVideoUrl(data.videoUrl);
      toast({
        title: "Video Ready!",
        description: "Your video has been generated successfully.",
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", id] });
      toast({
        title: "Image Generated",
        description: "Scene image generated successfully.",
      });
    },
    onError: (error: any) => {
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", id] });
      toast({
        title: "Audio Generated",
        description: "Scene audio generated successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to generate audio",
        variant: "destructive",
      });
    },
  });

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

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-slate-950 via-purple-950/20 to-slate-950 overflow-hidden">
      {/* Header */}
      <header className="flex-shrink-0 border-b border-white/10 backdrop-blur-xl bg-black/40">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/")}
              className="text-white/70 hover:text-white"
              data-testid="button-back"
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Back to videos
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
              onClick={handleRenderVideo}
              disabled={renderVideoMutation.isPending}
              className="bg-gradient-to-r from-amber-500 to-orange-500 border-0 text-white hover:from-amber-600 hover:to-orange-600"
              data-testid="button-export"
            >
              {renderVideoMutation.isPending ? (
                "Rendering..."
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

              {/* Add Scene Button - Coming Soon */}
              <button
                disabled
                className="w-full rounded-xl p-6 border-2 border-dashed border-white/10 flex items-center justify-center gap-2 text-white/30 cursor-not-allowed"
                data-testid="button-add-scene"
              >
                <Plus className="w-5 h-5" />
                <span className="text-sm font-medium">Add Scene (Coming Soon)</span>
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
    </div>
  );
}
