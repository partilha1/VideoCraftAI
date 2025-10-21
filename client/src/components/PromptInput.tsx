import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Sparkles } from "lucide-react";

interface PromptInputProps {
  onPromptChange: (prompt: string) => void;
  onImprovePrompt: () => void;
  onSplitByParagraph: (enabled: boolean) => void;
}

export function PromptInput({
  onPromptChange,
  onImprovePrompt,
  onSplitByParagraph,
}: PromptInputProps) {
  const [prompt, setPrompt] = useState("");
  const [splitByParagraph, setSplitByParagraph] = useState(true);
  const [activeTab, setActiveTab] = useState("prompt");

  const handlePromptChange = (value: string) => {
    if (value.length <= 2500) {
      setPrompt(value);
      onPromptChange(value);
    }
  };

  const handleSplitChange = (checked: boolean) => {
    setSplitByParagraph(checked);
    onSplitByParagraph(checked);
  };

  const isValidPrompt = prompt.length >= 20 && prompt.length <= 2500;
  const charCount = prompt.length;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          Your Video Prompt
        </h3>
        <p className="text-sm text-muted-foreground">
          Describe your video idea or paste your content
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2 glass" data-testid="tabs-prompt-input">
          <TabsTrigger value="prompt" data-testid="tab-generate-prompt">
            Generate from prompt
          </TabsTrigger>
          <TabsTrigger value="content" data-testid="tab-use-content">
            Use my content
          </TabsTrigger>
        </TabsList>

        <TabsContent value="prompt" className="space-y-4 mt-6">
          <div className="relative">
            <Textarea
              placeholder="Describe the video you want to create... (minimum 20 characters)"
              value={prompt}
              onChange={(e) => handlePromptChange(e.target.value)}
              className="min-h-[160px] resize-none text-base glass border-white/20 focus:border-primary/50 transition-colors"
              data-testid="textarea-prompt"
            />
            <div className="absolute bottom-3 right-3 px-2 py-1 rounded-md glass text-xs">
              <span
                className={charCount > 2500 ? "text-destructive" : "text-muted-foreground"}
                data-testid="text-char-count"
              >
                {charCount}
              </span>
              <span className="text-muted-foreground"> / 2,500</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="split-paragraph"
                checked={splitByParagraph}
                onCheckedChange={handleSplitChange}
                data-testid="checkbox-split-paragraph"
              />
              <Label
                htmlFor="split-paragraph"
                className="text-sm font-normal cursor-pointer"
              >
                Per paragraph as a scene
              </Label>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={onImprovePrompt}
              disabled={!isValidPrompt}
              className="glass border-white/20 hover:border-primary/50"
              data-testid="button-improve-prompt"
            >
              <Sparkles className="h-4 w-4 mr-2" />
              Ask AI to improve
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="content" className="space-y-4 mt-6">
          <div className="relative">
            <Textarea
              placeholder="Paste your content here... Each paragraph will become a scene."
              value={prompt}
              onChange={(e) => handlePromptChange(e.target.value)}
              className="min-h-[160px] resize-none font-mono text-sm glass border-white/20 focus:border-primary/50 transition-colors"
              data-testid="textarea-content"
            />
            <div className="absolute bottom-3 right-3 px-2 py-1 rounded-md glass text-xs">
              <span
                className={charCount > 2500 ? "text-destructive" : "text-muted-foreground"}
                data-testid="text-content-char-count"
              >
                {charCount}
              </span>
              <span className="text-muted-foreground"> / 2,500</span>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
