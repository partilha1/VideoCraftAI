import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Image, Volume2, Edit2, Trash2 } from "lucide-react";

interface SceneCardProps {
  sceneNumber: number;
  text: string;
  imagePrompt?: string;
  duration: number;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function SceneCard({
  sceneNumber,
  text,
  imagePrompt,
  duration,
  onEdit,
  onDelete,
}: SceneCardProps) {
  return (
    <Card className="p-4 space-y-3 hover-elevate">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <Badge variant="secondary" data-testid={`badge-scene-${sceneNumber}`}>
            Scene {sceneNumber}
          </Badge>
          <Badge variant="outline" className="text-xs">
            {duration}s
          </Badge>
        </div>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={onEdit}
            data-testid={`button-edit-scene-${sceneNumber}`}
          >
            <Edit2 className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={onDelete}
            data-testid={`button-delete-scene-${sceneNumber}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-start gap-2">
          <Volume2 className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
          <p className="text-sm leading-relaxed" data-testid={`text-scene-${sceneNumber}`}>
            {text}
          </p>
        </div>

        {imagePrompt && (
          <div className="flex items-start gap-2 pt-2 border-t">
            <Image className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
            <p className="text-xs text-muted-foreground leading-relaxed">
              {imagePrompt}
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}
