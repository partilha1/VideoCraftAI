import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Download, Loader2, Sparkles } from "lucide-react";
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
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Preview</h3>
        {isReady && (
          <Badge variant="secondary" data-testid="badge-scene-count">
            {sceneCount} scenes
          </Badge>
        )}
      </div>

      <Card className="overflow-hidden">
        <div className={`${getAspectRatioClass()} w-full bg-muted flex items-center justify-center relative`}>
          {!isReady && !isGenerating && (
            <div className="text-center space-y-4 p-8">
              <Play className="h-16 w-16 mx-auto text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                Your video preview will appear here
              </p>
            </div>
          )}

          {isGenerating && (
            <div className="text-center space-y-4 p-8">
              <Loader2 className="h-16 w-16 mx-auto text-primary animate-spin" />
              <p className="text-sm font-medium">Generating scenes and media...</p>
            </div>
          )}

          {isRendering && (
            <div className="text-center space-y-4 p-8">
              <Loader2 className="h-16 w-16 mx-auto text-primary animate-spin" />
              <p className="text-sm font-medium">Rendering your video...</p>
              <p className="text-xs text-muted-foreground">This may take a few minutes</p>
            </div>
          )}

          {isReady && !isRendering && !videoUrl && (
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center">
              <div className="text-center space-y-4 p-8">
                <Sparkles className="h-16 w-16 mx-auto text-primary" />
                <p className="text-sm font-medium">Scenes ready!</p>
                <p className="text-xs text-muted-foreground">Click render to create your video</p>
              </div>
            </div>
          )}

          {videoUrl && (
            <video
              src={videoUrl}
              controls
              className="w-full h-full"
              data-testid="video-player"
            >
              Your browser does not support the video tag.
            </video>
          )}
        </div>
      </Card>

      {!isReady && !isGenerating && (
        <Button
          className="w-full"
          size="lg"
          onClick={onGenerate}
          data-testid="button-generate-video"
        >
          <Sparkles className="h-5 w-5 mr-2" />
          Generate Video
        </Button>
      )}

      {isReady && !isRendering && !videoUrl && (
        <Button
          className="w-full"
          size="lg"
          onClick={onRender}
          data-testid="button-render-video"
        >
          <Play className="h-5 w-5 mr-2" />
          Render Video
        </Button>
      )}

      {videoUrl && !isRendering && (
        <Button
          className="w-full"
          size="lg"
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
