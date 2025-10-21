import { Composition } from "remotion";
import { VideoComposition, type VideoCompositionProps } from "./VideoComposition";

export const RemotionRoot: React.FC = () => {
  // Default composition - actual data will be passed via props
  const defaultScenes = [
    {
      id: "1",
      text: "Sample Scene",
      imageUrl: null,
      audioUrl: null,
      duration: 5,
    },
  ];

  return (
    <>
      <Composition<VideoCompositionProps>
        id="VideoComposition"
        component={VideoComposition}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          scenes: defaultScenes,
          aspectRatio: "16:9",
        }}
      />
    </>
  );
};
