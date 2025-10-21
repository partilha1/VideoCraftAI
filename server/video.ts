import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "path";
import { readFileSync } from "fs";
import type { Scene } from "@shared/schema";

interface RenderVideoParams {
  scenes: Scene[];
  aspectRatio: string;
  outputPath: string;
  backgroundMusicUrl?: string | null;
  backgroundMusicVolume?: number;
}

export async function renderVideo({ scenes, aspectRatio, outputPath, backgroundMusicUrl, backgroundMusicVolume = 20 }: RenderVideoParams): Promise<string> {
  try {
    // Get aspect ratio dimensions
    const dimensions = getAspectRatioDimensions(aspectRatio);
    
    // Convert relative URLs to data URLs for server-side rendering
    // Remotion running in headless chrome needs data URLs (not file://)
    const processedScenes = scenes.map(s => ({
      id: s.id,
      text: s.text,
      imageUrl: s.imageUrl ? convertToAbsolutePath(s.imageUrl) : null,
      audioUrl: s.audioUrl ? s.audioUrl : null, // Audio is data URL, keep as is
      duration: s.duration,
    }));

    // Convert background music URL to data URL
    const processedMusicUrl = backgroundMusicUrl ? convertToAbsolutePath(backgroundMusicUrl) : null;
    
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
        scenes: processedScenes,
        aspectRatio,
        backgroundMusicUrl: processedMusicUrl,
        backgroundMusicVolume,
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
        scenes: processedScenes,
        aspectRatio,
        backgroundMusicUrl: processedMusicUrl,
        backgroundMusicVolume,
      },
    });

    return outputPath;
  } catch (error) {
    console.error("Error rendering video:", error);
    throw new Error("Failed to render video");
  }
}

// Convert relative URL to data URL for server-side rendering
// Remotion in headless chrome cannot load file:// URLs due to security restrictions
// So we read the file and convert it to a base64 data URL
function convertToAbsolutePath(url: string): string {
  // If it's already a data URL or HTTP URL, return as is
  if (url.startsWith('data:') || url.startsWith('http')) {
    return url;
  }
  
  // Convert /images/filename.jpg to data URL
  if (url.startsWith('/images/')) {
    try {
      const filename = url.replace('/images/', '');
      const absolutePath = path.join(process.cwd(), 'images', filename);
      
      // Read the file as base64
      const imageBuffer = readFileSync(absolutePath);
      const base64Image = imageBuffer.toString('base64');
      
      // Determine mime type based on extension
      const ext = path.extname(filename).toLowerCase();
      const mimeType = ext === '.png' ? 'image/png' : 'image/jpeg';
      
      // Return as data URL
      return `data:${mimeType};base64,${base64Image}`;
    } catch (error) {
      console.error(`Error converting image to data URL: ${url}`, error);
      return url; // Return original if conversion fails
    }
  }
  
  // Convert /music/filename.mp3 to data URL
  if (url.startsWith('/music/')) {
    try {
      const filename = url.replace('/music/', '');
      const absolutePath = path.join(process.cwd(), 'music', filename);
      
      // Read the file as base64
      const audioBuffer = readFileSync(absolutePath);
      const base64Audio = audioBuffer.toString('base64');
      
      // Determine mime type based on extension
      const ext = path.extname(filename).toLowerCase();
      let mimeType = 'audio/mpeg'; // default to mp3
      if (ext === '.mp3') mimeType = 'audio/mpeg';
      else if (ext === '.wav') mimeType = 'audio/wav';
      else if (ext === '.ogg') mimeType = 'audio/ogg';
      
      // Return as data URL
      return `data:${mimeType};base64,${base64Audio}`;
    } catch (error) {
      console.error(`Error converting audio to data URL: ${url}`, error);
      return url; // Return original if conversion fails
    }
  }
  
  return url;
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
