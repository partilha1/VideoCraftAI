import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "path";
import { writeFileSync } from "fs";
import type { Scene } from "@shared/schema";

interface RenderVideoParams {
  scenes: Scene[];
  aspectRatio: string;
  outputPath: string;
}

export async function renderVideo({ scenes, aspectRatio, outputPath }: RenderVideoParams): Promise<string> {
  try {
    // Get aspect ratio dimensions
    const dimensions = getAspectRatioDimensions(aspectRatio);
    
    // Bundle the Remotion project - use index.tsx as entry point
    const bundleLocation = await bundle({
      entryPoint: path.join(process.cwd(), "client", "src", "remotion", "index.tsx"),
      webpackOverride: (config) => config,
    });

    // Get the composition
    const composition = await selectComposition({
      serveUrl: bundleLocation,
      id: "VideoComposition",
      inputProps: {
        scenes: scenes.map(s => ({
          id: s.id,
          text: s.text,
          imageUrl: s.imageUrl,
          audioUrl: s.audioUrl,
          duration: s.duration,
        })),
        aspectRatio,
      },
    });

    // Calculate total duration
    const totalDurationInFrames = scenes.reduce((acc, scene) => acc + (scene.duration * 30), 0);

    // Render the video
    await renderMedia({
      composition: {
        ...composition,
        width: dimensions.width,
        height: dimensions.height,
        durationInFrames: totalDurationInFrames,
      },
      serveUrl: bundleLocation,
      codec: "h264",
      outputLocation: outputPath,
      inputProps: {
        scenes: scenes.map(s => ({
          id: s.id,
          text: s.text,
          imageUrl: s.imageUrl,
          audioUrl: s.audioUrl,
          duration: s.duration,
        })),
        aspectRatio,
      },
    });

    return outputPath;
  } catch (error) {
    console.error("Error rendering video:", error);
    throw new Error("Failed to render video");
  }
}

function getAspectRatioDimensions(aspectRatio: string): { width: number; height: number } {
  switch (aspectRatio) {
    case "16:9":
      return { width: 1920, height: 1080 };
    case "9:16":
      return { width: 1080, height: 1920 };
    case "1:1":
      return { width: 1080, height: 1080 };
    case "4:3":
      return { width: 1440, height: 1080 };
    case "3:4":
      return { width: 1080, height: 1440 };
    default:
      return { width: 1920, height: 1080 };
  }
}
