import { PromptInput } from "../PromptInput";

export default function PromptInputExample() {
  return (
    <div className="p-6 max-w-2xl">
      <PromptInput
        onPromptChange={(prompt) => console.log("Prompt:", prompt)}
        onImprovePrompt={() => console.log("Improve prompt")}
        onSplitByParagraph={(enabled) => console.log("Split by paragraph:", enabled)}
      />
    </div>
  );
}
