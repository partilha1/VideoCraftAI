import { useState } from "react";
import { PromptInput } from "@/components/PromptInput";
import { GenerationControls } from "@/components/GenerationControls";
import { SceneCard } from "@/components/SceneCard";
import { VideoPreview } from "@/components/VideoPreview";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Sparkles } from "lucide-react";

type Language = "en" | "es" | "pt" | "fr";
type Avatar = "none" | "luna" | "harper" | "miles" | "rhea" | "zen";
type AspectRatio = "16:9" | "9:16" | "1:1" | "4:3" | "3:4";
type Tone = "professional" | "friendly" | "motivational" | "educational" | "casual" | "academic";

interface Scene {
  id: number;
  text: string;
  imagePrompt: string;
  duration: number;
}

export default function Create() {
  const { toast } = useToast();
  const [prompt, setPrompt] = useState("");
  const [splitByParagraph, setSplitByParagraph] = useState(true);
  const [language, setLanguage] = useState<Language>("en");
  const [avatar, setAvatar] = useState<Avatar>("luna");
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("16:9");
  const [tone, setTone] = useState<Tone>("professional");
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleImprovePrompt = () => {
    console.log("Improving prompt with AI...");
    toast({
      title: "AI Improvement",
      description: "Your prompt has been enhanced by AI!",
    });
  };

  const handleGenerateVideo = () => {
    console.log("Generating video with settings:", {
      prompt,
      language,
      avatar,
      aspectRatio,
      tone,
      splitByParagraph,
    });

    setIsGenerating(true);
    
    setTimeout(() => {
      const mockScenes: Scene[] = [
        {
          id: 1,
          text: "Welcome to the future of video creation with AI technology.",
          imagePrompt: "Modern tech workspace with AI holographic displays",
          duration: 5,
        },
        {
          id: 2,
          text: "Create professional videos in minutes, not hours.",
          imagePrompt: "Creative professional working on video project",
          duration: 4,
        },
        {
          id: 3,
          text: "Transform your ideas into engaging visual stories.",
          imagePrompt: "Artistic representation of ideas becoming reality",
          duration: 5,
        },
      ];
      
      setScenes(mockScenes);
      setIsGenerating(false);
      toast({
        title: "Video Generated!",
        description: "Your video is ready for preview and download.",
      });
    }, 3000);
  };

  const handleEditScene = (sceneId: number) => {
    console.log("Editing scene:", sceneId);
    toast({
      title: "Edit Scene",
      description: `Editing scene ${sceneId}`,
    });
  };

  const handleDeleteScene = (sceneId: number) => {
    setScenes(scenes.filter((s) => s.id !== sceneId));
    toast({
      title: "Scene Deleted",
      description: `Scene ${sceneId} has been removed.`,
    });
  };

  const handleDownload = () => {
    console.log("Downloading video...");
    toast({
      title: "Download Started",
      description: "Your video is being prepared for download.",
    });
  };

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
                isReady={scenes.length > 0}
                sceneCount={scenes.length}
                onGenerate={handleGenerateVideo}
                onDownload={handleDownload}
              />

              {scenes.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Scenes</h3>
                  <div className="space-y-3">
                    {scenes.map((scene) => (
                      <SceneCard
                        key={scene.id}
                        sceneNumber={scene.id}
                        text={scene.text}
                        imagePrompt={scene.imagePrompt}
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
