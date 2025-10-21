import { GenerationControls } from "../GenerationControls";

export default function GenerationControlsExample() {
  return (
    <div className="p-6 max-w-2xl">
      <GenerationControls
        onLanguageChange={(lang) => console.log("Language:", lang)}
        onAvatarChange={(avatar) => console.log("Avatar:", avatar)}
        onAspectRatioChange={(ratio) => console.log("Aspect ratio:", ratio)}
        onToneChange={(tone) => console.log("Tone:", tone)}
      />
    </div>
  );
}
