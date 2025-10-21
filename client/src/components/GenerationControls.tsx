import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  User,
  Sparkles,
  Briefcase,
  Heart,
  GraduationCap,
  Coffee,
  BookOpen,
  RectangleHorizontal,
  RectangleVertical,
  Square,
} from "lucide-react";

type Language = "en" | "es" | "pt" | "fr";
type Avatar = "none" | "luna" | "harper" | "miles" | "rhea" | "zen";
type AspectRatio = "16:9" | "9:16" | "1:1" | "4:3" | "3:4";
type Tone =
  | "professional"
  | "friendly"
  | "motivational"
  | "educational"
  | "casual"
  | "academic";

interface GenerationControlsProps {
  onLanguageChange: (language: Language) => void;
  onAvatarChange: (avatar: Avatar) => void;
  onAspectRatioChange: (ratio: AspectRatio) => void;
  onToneChange: (tone: Tone) => void;
}

const avatars = [
  { id: "none" as Avatar, name: "None", icon: User, color: "text-muted-foreground" },
  { id: "luna" as Avatar, name: "Luna", icon: Sparkles, color: "text-purple-500" },
  { id: "harper" as Avatar, name: "Harper", icon: Heart, color: "text-pink-500" },
  { id: "miles" as Avatar, name: "Miles", icon: Briefcase, color: "text-blue-500" },
  { id: "rhea" as Avatar, name: "Rhea", icon: GraduationCap, color: "text-green-500" },
  { id: "zen" as Avatar, name: "Zen", icon: Coffee, color: "text-amber-500" },
];

const tones = [
  { id: "professional" as Tone, label: "Professional" },
  { id: "friendly" as Tone, label: "Friendly" },
  { id: "motivational" as Tone, label: "Motivational" },
  { id: "educational" as Tone, label: "Educational" },
  { id: "casual" as Tone, label: "Casual" },
  { id: "academic" as Tone, label: "Academic" },
];

const aspectRatios = [
  { id: "16:9" as AspectRatio, icon: RectangleHorizontal, label: "16:9" },
  { id: "9:16" as AspectRatio, icon: RectangleVertical, label: "9:16" },
  { id: "1:1" as AspectRatio, icon: Square, label: "1:1" },
  { id: "4:3" as AspectRatio, icon: RectangleHorizontal, label: "4:3" },
  { id: "3:4" as AspectRatio, icon: RectangleVertical, label: "3:4" },
];

export function GenerationControls({
  onLanguageChange,
  onAvatarChange,
  onAspectRatioChange,
  onToneChange,
}: GenerationControlsProps) {
  const [language, setLanguage] = useState<Language>("en");
  const [selectedAvatar, setSelectedAvatar] = useState<Avatar>("luna");
  const [selectedRatio, setSelectedRatio] = useState<AspectRatio>("16:9");
  const [selectedTone, setSelectedTone] = useState<Tone>("professional");

  const handleLanguageChange = (value: Language) => {
    setLanguage(value);
    onLanguageChange(value);
  };

  const handleAvatarChange = (avatar: Avatar) => {
    setSelectedAvatar(avatar);
    onAvatarChange(avatar);
  };

  const handleRatioChange = (ratio: AspectRatio) => {
    setSelectedRatio(ratio);
    onAspectRatioChange(ratio);
  };

  const handleToneChange = (tone: Tone) => {
    setSelectedTone(tone);
    onToneChange(tone);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Label>Language</Label>
        <Select value={language} onValueChange={handleLanguageChange}>
          <SelectTrigger data-testid="select-language">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="en">English</SelectItem>
            <SelectItem value="es">Español</SelectItem>
            <SelectItem value="pt">Português</SelectItem>
            <SelectItem value="fr">Français</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3">
        <Label>AI Avatar Voice</Label>
        <div className="grid grid-cols-3 gap-3">
          {avatars.map((avatar) => {
            const Icon = avatar.icon;
            const isSelected = selectedAvatar === avatar.id;
            return (
              <Card
                key={avatar.id}
                className={`p-4 cursor-pointer hover-elevate active-elevate-2 transition-colors ${
                  isSelected ? "ring-2 ring-primary" : ""
                }`}
                onClick={() => handleAvatarChange(avatar.id)}
                data-testid={`card-avatar-${avatar.id}`}
              >
                <div className="flex flex-col items-center gap-2 text-center">
                  <Icon className={`h-8 w-8 ${avatar.color}`} />
                  <span className="text-sm font-medium">{avatar.name}</span>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        <Label>Aspect Ratio</Label>
        <div className="flex gap-2 flex-wrap">
          {aspectRatios.map((ratio) => {
            const Icon = ratio.icon;
            const isSelected = selectedRatio === ratio.id;
            return (
              <Badge
                key={ratio.id}
                variant={isSelected ? "default" : "outline"}
                className="cursor-pointer px-4 py-2 hover-elevate active-elevate-2"
                onClick={() => handleRatioChange(ratio.id)}
                data-testid={`badge-ratio-${ratio.id}`}
              >
                <Icon className="h-4 w-4 mr-2" />
                {ratio.label}
              </Badge>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        <Label>Narration Tone</Label>
        <div className="flex gap-2 flex-wrap">
          {tones.map((tone) => {
            const isSelected = selectedTone === tone.id;
            return (
              <Badge
                key={tone.id}
                variant={isSelected ? "default" : "outline"}
                className="cursor-pointer px-4 py-2 hover-elevate active-elevate-2"
                onClick={() => handleToneChange(tone.id)}
                data-testid={`badge-tone-${tone.id}`}
              >
                {tone.label}
              </Badge>
            );
          })}
        </div>
      </div>
    </div>
  );
}
