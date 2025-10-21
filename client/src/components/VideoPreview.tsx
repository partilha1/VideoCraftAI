import { Button } from "@/components/ui/button";
import { Play, Download, Loader2, Sparkles, Video } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface VideoPreviewProps {
  aspectRatio: string;
  isGenerating?: boolean;
  isReady?: boolean;
  isRendering?: boolean;
  videoUrl?: string;
  sceneCount?: number;
  onGenerate?: () => void;
  onRender?: () => void;
  onDownload?: () => void;
}

export function VideoPreview({
  aspectRatio,
  isGenerating = false,
  isReady = false,
  isRendering = false,
  videoUrl,
  sceneCount = 0,
  onGenerate,
  onRender,
  onDownload,
}: VideoPreviewProps) {
  const getAspectRatioClass = () => {
    switch (aspectRatio) {
      case "16:9":
        return "aspect-video";
      case "9:16":
        return "aspect-[9/16]";
      case "1:1":
        return "aspect-square";
      case "4:3":
        return "aspect-[4/3]";
      case "3:4":
        return "aspect-[3/4]";
      default:
        return "aspect-video";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <Video className="h-5 w-5 text-primary" />
          Preview
        </h3>
        {isReady && (
          <Badge variant="secondary" className="glass border-white/20" data-testid="badge-scene-count">
            {sceneCount} scene{sceneCount !== 1 ? 's' : ''}
          </Badge>
        )}
      </div>

      <div className="overflow-hidden rounded-xl gradient-border">
        <div className={`${getAspectRatioClass()} w-full bg-gradient-mesh flex items-center justify-center relative overflow-hidden`}>
          {!isReady && !isGenerating && (
            <div className="text-center space-y-4 p-8 glass m-8 rounded-xl">
              <div className="p-4 rounded-full glass inline-flex mx-auto">
                <Play className="h-12 w-12 text-primary" />
              </div>
              <div>
                <p className="font-medium mb-1">Ready to Create</p>
                <p className="text-sm text-muted-foreground">
                  Your video preview will appear here
                </p>
              </div>
            </div>
          )}

          {isGenerating && (
            <div className="text-center space-y-4 p-8 glass m-8 rounded-xl">
              <div className="relative inline-flex">
                <Loader2 className="h-12 w-12 text-primary animate-spin" />
                <Sparkles className="h-5 w-5 absolute top-0 right-0 text-primary/50" />
              </div>
              <div>
                <p className="font-medium mb-1">AI is working its magic</p>
                <p className="text-sm text-muted-foreground">
                  Generating scenes and media...
                </p>
              </div>
            </div>
          )}

          {isRendering && (
            <div className="text-center space-y-4 p-8 glass m-8 rounded-xl">
              <div className="relative inline-flex">
                <Loader2 className="h-12 w-12 text-primary animate-spin" />
                <Video className="h-5 w-5 absolute top-0 right-0 text-primary/50" />
              </div>
              <div>
                <p className="font-medium mb-1">Rendering your masterpiece</p>
                <p className="text-sm text-muted-foreground">
                  This may take a few minutes
                </p>
              </div>
            </div>
          )}

          {isReady && !isRendering && !videoUrl && (
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-blue-500/10 flex items-center justify-center backdrop-blur-sm">
              <div className="text-center space-y-4 p-8 glass rounded-xl m-8">
                <div className="p-4 rounded-full glass inline-flex mx-auto bg-gradient-primary">
                  <Sparkles className="h-12 w-12 text-white" />
                </div>
                <div>
                  <p className="font-bold text-lg mb-1">Scenes Ready!</p>
                  <p className="text-sm text-muted-foreground">
                    Click render to create your video
                  </p>
                </div>
              </div>
            </div>
          )}

          {videoUrl && (
            <video
              src={videoUrl}
              controls
              className="w-full h-full object-cover"
              data-testid="video-player"
            >
              Your browser does not support the video tag.
            </video>
          )}
        </div>
      </div>

      {!isReady && !isGenerating && (
        <Button
          className="w-full h-12 text-base font-semibold bg-gradient-primary hover:opacity-90 transition-opacity shadow-lg"
          onClick={onGenerate}
          data-testid="button-generate-video"
        >
          <Sparkles className="h-5 w-5 mr-2" />
          Generate Video
        </Button>
      )}

      {isReady && !isRendering && !videoUrl && (
        <Button
          className="w-full h-12 text-base font-semibold bg-gradient-primary hover:opacity-90 transition-opacity shadow-lg"
          onClick={onRender}
          data-testid="button-render-video"
        >
          <Play className="h-5 w-5 mr-2" />
          Render Video
        </Button>
      )}

      {videoUrl && !isRendering && (
        <Button
          className="w-full h-12 text-base font-semibold glass border-white/20 hover:border-primary/50"
          variant="outline"
          onClick={onDownload}
          data-testid="button-download-video"
        >
          <Download className="h-5 w-5 mr-2" />
          Download MP4
        </Button>
      )}
    </div>
  );
}
