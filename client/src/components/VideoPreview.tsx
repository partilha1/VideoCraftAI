import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Download, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface VideoPreviewProps {
  aspectRatio: string;
  isGenerating?: boolean;
  isReady?: boolean;
  sceneCount?: number;
  onGenerate?: () => void;
  onDownload?: () => void;
}

export function VideoPreview({
  aspectRatio,
  isGenerating = false,
  isReady = false,
  sceneCount = 0,
  onGenerate,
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
              <p className="text-sm font-medium">Generating your video...</p>
            </div>
          )}

          {isReady && (
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center">
              <Button
                size="lg"
                className="rounded-full"
                data-testid="button-play-preview"
              >
                <Play className="h-6 w-6 mr-2" />
                Play Preview
              </Button>
            </div>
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

      {isReady && (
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

const Sparkles = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
    />
  </svg>
);
