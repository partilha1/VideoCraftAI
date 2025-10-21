import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PromptInput } from "@/components/PromptInput";
import { GenerationControls } from "@/components/GenerationControls";
import { SceneCard } from "@/components/SceneCard";
import { VideoPreview } from "@/components/VideoPreview";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Sparkles } from "lucide-react";
import * as api from "@/lib/api";

type Language = "en" | "es" | "pt" | "fr";
type Avatar = "none" | "luna" | "harper" | "miles" | "rhea" | "zen";
type AspectRatio = "16:9" | "9:16" | "1:1" | "4:3" | "3:4";
type Tone = "professional" | "friendly" | "motivational" | "educational" | "casual" | "academic";

export default function Create() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [prompt, setPrompt] = useState("");
  const [splitByParagraph, setSplitByParagraph] = useState(true);
  const [language, setLanguage] = useState<Language>("en");
  const [avatar, setAvatar] = useState<Avatar>("luna");
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("16:9");
  const [tone, setTone] = useState<Tone>("professional");
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);

  // Fetch project if we have one
  const { data: projectData } = useQuery<api.GenerateProjectResponse>({
    queryKey: ["/api/projects", currentProjectId],
    enabled: !!currentProjectId,
  });

  const improvePromptMutation = useMutation({
    mutationFn: (promptText: string) => api.improvePrompt(promptText),
    onSuccess: (improvedPrompt) => {
      setPrompt(improvedPrompt);
      toast({
        title: "Prompt Improved",
        description: "Your prompt has been enhanced by AI!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to improve prompt",
        variant: "destructive",
      });
    },
  });

  const generateProjectMutation = useMutation({
    mutationFn: (data: api.GenerateProjectRequest) => api.generateProject(data),
    onSuccess: (data) => {
      setCurrentProjectId(data.project.id);
      setVideoUrl(null);
      queryClient.setQueryData(["/api/projects", data.project.id], data);
      toast({
        title: "Scenes Generated",
        description: `Created ${data.scenes.length} scenes. Generating media...`,
      });
      
      // Start generating images and audio for all scenes
      data.scenes.forEach((scene) => {
        if (scene.imagePrompt) {
          generateImageMutation.mutate({
            sceneId: scene.id,
            imagePrompt: scene.imagePrompt,
            aspectRatio,
          });
        }
        generateAudioMutation.mutate({
          sceneId: scene.id,
          text: scene.text,
          voice: avatar,
        });
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to generate project",
        variant: "destructive",
      });
    },
  });

  const generateImageMutation = useMutation({
    mutationFn: ({ sceneId, imagePrompt, aspectRatio }: { sceneId: string; imagePrompt: string; aspectRatio: string }) =>
      api.generateSceneImage(sceneId, imagePrompt, aspectRatio),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", currentProjectId] });
      console.log(`Image generated for scene ${variables.sceneId}`);
    },
    onError: (error: any) => {
      console.error("Image generation error:", error);
      toast({
        title: "Image Generation Failed",
        description: "Some images failed to generate. Try regenerating.",
        variant: "destructive",
      });
    },
  });

  const generateAudioMutation = useMutation({
    mutationFn: ({ sceneId, text, voice }: { sceneId: string; text: string; voice: string }) =>
      api.generateSceneAudio(sceneId, text, voice),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", currentProjectId] });
      console.log(`Audio generated for scene ${variables.sceneId}`);
    },
    onError: (error: any) => {
      console.error("Audio generation error:", error);
      toast({
        title: "Audio Generation Failed",
        description: "Some audio failed to generate. Try regenerating.",
        variant: "destructive",
      });
    },
  });

  const renderVideoMutation = useMutation({
    mutationFn: (projectId: string) => api.renderVideo(projectId),
    onSuccess: (data) => {
      setVideoUrl(data.videoUrl);
      toast({
        title: "Video Rendered!",
        description: "Your video is ready to download.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Render Failed",
        description: error.message || "Failed to render video",
        variant: "destructive",
      });
    },
  });

  const deleteSceneMutation = useMutation({
    mutationFn: (sceneId: string) => api.deleteScene(sceneId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", currentProjectId] });
      toast({
        title: "Scene Deleted",
        description: "The scene has been removed.",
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

  const handleImprovePrompt = () => {
    if (prompt.length >= 20) {
      improvePromptMutation.mutate(prompt);
    }
  };

  const handleGenerateVideo = () => {
    if (prompt.length < 20) {
      toast({
        title: "Invalid Prompt",
        description: "Prompt must be at least 20 characters",
        variant: "destructive",
      });
      return;
    }

    generateProjectMutation.mutate({
      prompt,
      language,
      avatar,
      aspectRatio,
      tone,
      splitByParagraph: splitByParagraph ? 1 : 0,
      status: "generating",
    });
  };

  const handleRenderVideo = () => {
    if (!currentProjectId) return;
    
    const scenes = projectData?.scenes || [];
    const allScenesReady = scenes.every(s => s.imageUrl && s.audioUrl);
    
    if (!allScenesReady) {
      toast({
        title: "Not Ready",
        description: "Please wait for all scenes to finish generating media.",
        variant: "destructive",
      });
      return;
    }

    renderVideoMutation.mutate(currentProjectId);
  };

  const handleEditScene = (sceneId: string) => {
    console.log("Editing scene:", sceneId);
    toast({
      title: "Edit Scene",
      description: "Scene editing coming soon!",
    });
  };

  const handleDeleteScene = (sceneId: string) => {
    deleteSceneMutation.mutate(sceneId);
  };

  const handleDownload = () => {
    if (videoUrl) {
      window.open(videoUrl, "_blank");
    }
  };

  const scenes = projectData?.scenes || [];
  const isGenerating = generateProjectMutation.isPending;
  const isRendering = renderVideoMutation.isPending;
  const isReady = scenes.length > 0 && !isGenerating;

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold">AI Video Generator</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h2 className="text-3xl font-bold mb-2">Create Your Video</h2>
            <p className="text-muted-foreground">
              Describe your video or provide content, and let AI bring it to life
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <PromptInput
                onPromptChange={setPrompt}
                onImprovePrompt={handleImprovePrompt}
                onSplitByParagraph={setSplitByParagraph}
              />

              <GenerationControls
                onLanguageChange={setLanguage}
                onAvatarChange={setAvatar}
                onAspectRatioChange={setAspectRatio}
                onToneChange={setTone}
              />

              {scenes.length === 0 && !isGenerating && (
                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleGenerateVideo}
                  disabled={prompt.length < 20}
                  data-testid="button-generate-main"
                >
                  <Sparkles className="h-5 w-5 mr-2" />
                  Generate Video
                </Button>
              )}
            </div>

            <div className="space-y-6">
              <VideoPreview
                aspectRatio={aspectRatio}
                isGenerating={isGenerating}
                isReady={isReady}
                isRendering={isRendering}
                videoUrl={videoUrl || undefined}
                sceneCount={scenes.length}
                onGenerate={handleGenerateVideo}
                onRender={handleRenderVideo}
                onDownload={handleDownload}
              />

              {scenes.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Scenes</h3>
                  <div className="space-y-3">
                    {scenes.map((scene: api.Scene) => (
                      <SceneCard
                        key={scene.id}
                        sceneNumber={scene.sceneNumber}
                        text={scene.text}
                        imagePrompt={scene.imagePrompt || undefined}
                        duration={scene.duration}
                        onEdit={() => handleEditScene(scene.id)}
                        onDelete={() => handleDeleteScene(scene.id)}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
