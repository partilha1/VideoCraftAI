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
    <div className="glass p-5 rounded-xl hover-elevate transition-all border border-white/10 gradient-border">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="secondary" className="glass border-white/20" data-testid={`badge-scene-${sceneNumber}`}>
            Scene {sceneNumber}
          </Badge>
          <Badge variant="outline" className="text-xs glass border-white/20">
            {duration}s
          </Badge>
        </div>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 glass border border-white/10"
            onClick={onEdit}
            data-testid={`button-edit-scene-${sceneNumber}`}
          >
            <Edit2 className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 glass border border-white/10"
            onClick={onDelete}
            data-testid={`button-delete-scene-${sceneNumber}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-start gap-3">
          <div className="p-1.5 rounded-lg glass border border-white/10 mt-0.5">
            <Volume2 className="h-4 w-4 text-primary" />
          </div>
          <p className="text-sm leading-relaxed flex-1" data-testid={`text-scene-${sceneNumber}`}>
            {text}
          </p>
        </div>

        {imagePrompt && (
          <div className="flex items-start gap-3 pt-3 border-t border-white/10">
            <div className="p-1.5 rounded-lg glass border border-white/10 mt-0.5">
              <Image className="h-4 w-4 text-cyan-400" />
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed flex-1">
              {imagePrompt}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
