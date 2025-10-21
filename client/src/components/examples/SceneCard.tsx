import { SceneCard } from "../SceneCard";

export default function SceneCardExample() {
  return (
    <div className="p-6 max-w-2xl space-y-4">
      <SceneCard
        sceneNumber={1}
        text="Welcome to the future of video creation with AI technology. Experience the power of automated content generation."
        imagePrompt="Modern tech workspace with AI holographic displays and futuristic interface"
        duration={5}
        onEdit={() => console.log("Edit scene 1")}
        onDelete={() => console.log("Delete scene 1")}
      />
      <SceneCard
        sceneNumber={2}
        text="Create professional videos in minutes, not hours."
        imagePrompt="Creative professional working on video project"
        duration={4}
        onEdit={() => console.log("Edit scene 2")}
        onDelete={() => console.log("Delete scene 2")}
      />
    </div>
  );
}
