import { AbsoluteFill, Audio, Img, Sequence, useCurrentFrame, useVideoConfig, interpolate } from "remotion";

interface Scene {
  id: string;
  text: string;
  imageUrl: string | null;
  audioUrl: string | null;
  duration: number;
}

export interface VideoCompositionProps {
  scenes: Scene[];
  aspectRatio: string;
  backgroundMusicUrl?: string | null;
  backgroundMusicVolume?: number;
}

export const VideoComposition = ({ scenes, aspectRatio, backgroundMusicUrl, backgroundMusicVolume = 20 }: VideoCompositionProps) => {
  let currentFrame = 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {scenes.map((scene, index) => {
        const startFrame = currentFrame;
        const durationInFrames = scene.duration * 30; // 30 FPS
        currentFrame += durationInFrames;

        return (
          <Sequence
            key={scene.id}
            from={startFrame}
            durationInFrames={durationInFrames}
          >
            <SceneComponent 
              scene={scene} 
              aspectRatio={aspectRatio}
              startFrame={startFrame}
              sceneDuration={durationInFrames}
            />
          </Sequence>
        );
      })}
      
      {/* Background music - loops throughout the entire video */}
      {backgroundMusicUrl && (
        <Audio 
          src={backgroundMusicUrl} 
          volume={backgroundMusicVolume / 100}
          loop
        />
      )}
    </AbsoluteFill>
  );
};

interface SceneComponentProps {
  scene: Scene;
  aspectRatio: string;
  startFrame: number;
  sceneDuration: number;
}

const SceneComponent = ({ scene, aspectRatio, startFrame, sceneDuration }: SceneComponentProps) => {
  const globalFrame = useCurrentFrame();
  
  // Calculate relative frame within this sequence
  const frame = globalFrame - startFrame;

  // Fade in/out animation - use scene-specific duration
  const opacity = interpolate(
    frame,
    [0, 10, sceneDuration - 10, sceneDuration],
    [0, 1, 1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  // Ken Burns effect - subtle zoom
  const scale = interpolate(
    frame,
    [0, sceneDuration],
    [1, 1.1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  return (
    <AbsoluteFill>
      {/* Background Image */}
      {scene.imageUrl && (
        <AbsoluteFill
          style={{
            opacity,
            transform: `scale(${scale})`,
          }}
        >
          <Img
            src={scene.imageUrl}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </AbsoluteFill>
      )}

      {/* Dark overlay for text readability */}
      <AbsoluteFill
        style={{
          background: "linear-gradient(to bottom, rgba(0,0,0,0.4), rgba(0,0,0,0.6))",
          opacity,
        }}
      />

      {/* Text overlay */}
      <AbsoluteFill
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "60px",
          opacity,
        }}
      >
        <div
          style={{
            color: "white",
            fontSize: "48px",
            fontWeight: 600,
            textAlign: "center",
            lineHeight: 1.4,
            textShadow: "0 2px 8px rgba(0,0,0,0.6)",
            fontFamily: "Inter, sans-serif",
            maxWidth: "80%",
          }}
        >
          {scene.text}
        </div>
      </AbsoluteFill>

      {/* Audio narration */}
      {scene.audioUrl && <Audio src={scene.audioUrl} />}
    </AbsoluteFill>
  );
};
