import Replicate from "replicate";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

if (!process.env.REPLICATE_API_TOKEN) {
  console.warn("⚠️  REPLICATE_API_TOKEN not found in environment variables");
}

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN || "",
});

export async function generateImage(
  prompt: string,
  aspectRatio: string
): Promise<string> {
  try {
    console.log(`🎨 Starting image generation with Replicate Flux Schnell (low-cost)...`);
    console.log(`   Prompt: ${prompt.substring(0, 100)}...`);
    console.log(`   Aspect Ratio: ${aspectRatio}`);

    // Map aspect ratios to Flux model format
    const ratioMap: Record<string, string> = {
      "16:9": "16:9",
      "9:16": "9:16",
      "1:1": "1:1",
      "4:3": "4:3",
      "3:4": "3:4",
    };

    const fluxRatio = ratioMap[aspectRatio] || "16:9";

    // Call Replicate API - Flux Schnell (free/low-cost model for testing)
    console.log(`   Calling Replicate API with Flux Schnell...`);
    const output: any = await replicate.run(
      "black-forest-labs/flux-schnell",
      {
        input: {
          prompt: prompt,
          aspect_ratio: fluxRatio,
          output_format: "jpg",
          output_quality: 80,
          num_inference_steps: 4, // Schnell is optimized for 1-4 steps
        },
      }
    );

    console.log(`   Response received from Replicate`);
    console.log(`   Output type: ${typeof output}`);
    console.log(`   Output constructor: ${output?.constructor?.name}`);
    
    // Log full output for debugging
    if (typeof output === 'object' && output !== null) {
      console.log(`   Output keys:`, Object.keys(output));
      console.log(`   Output stringified:`, JSON.stringify(output).substring(0, 200));
    }

    // Fallback: if output is a string URL (Flux Schnell returns URL directly)
    if (typeof output === "string") {
      console.log(`   ✅ Direct URL received: ${output}`);
      
      // Download the image from URL and save locally
      const response = await fetch(output);
      if (!response.ok) {
        throw new Error(`Failed to download image from URL: ${response.statusText}`);
      }
      
      const arrayBuffer = await response.arrayBuffer();
      const imageBuffer = Buffer.from(arrayBuffer);
      console.log(`   ✅ Image downloaded: ${imageBuffer.length} bytes`);
      
      // Ensure images directory exists
      const imagesDir = path.join(process.cwd(), "images");
      await mkdir(imagesDir, { recursive: true });
      
      // Generate unique filename
      const filename = `${Date.now()}-${Math.random().toString(36).substring(7)}.jpg`;
      const filepath = path.join(imagesDir, filename);
      
      // Save image to disk
      await writeFile(filepath, imageBuffer);
      console.log(`   ✅ Image saved to: ${filepath}`);
      
      // Return URL path that Express will serve
      const imageUrl = `/images/${filename}`;
      console.log(`   ✅ Image URL: ${imageUrl}`);
      
      return imageUrl;
    }

    // Fallback: if output is an array (common with Flux Schnell)
    if (Array.isArray(output) && output.length > 0) {
      const firstItem = output[0];
      console.log(`   ✅ Array received with first item type: ${typeof firstItem}`);
      
      // Check if first item is a ReadableStream
      if (firstItem && typeof firstItem.getReader === "function") {
        console.log(`   ✅ Array contains ReadableStream, reading...`);
        
        const reader = firstItem.getReader();
        const chunks: Uint8Array[] = [];
        
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value);
        }
        
        const imageBuffer = Buffer.concat(chunks);
        console.log(`   ✅ Image received from stream: ${imageBuffer.length} bytes`);
        
        // Ensure images directory exists
        const imagesDir = path.join(process.cwd(), "images");
        await mkdir(imagesDir, { recursive: true });
        
        // Generate unique filename
        const filename = `${Date.now()}-${Math.random().toString(36).substring(7)}.jpg`;
        const filepath = path.join(imagesDir, filename);
        
        // Save image to disk
        await writeFile(filepath, imageBuffer);
        console.log(`   ✅ Image saved to: ${filepath}`);
        
        // Return URL path that Express will serve
        const imageUrl = `/images/${filename}`;
        console.log(`   ✅ Image URL: ${imageUrl}`);
        
        return imageUrl;
      }
      
      // Extract URL from string or object
      let url: string | null = null;
      if (typeof firstItem === 'string') {
        url = firstItem;
        console.log(`   ✅ URL from array string: ${url}`);
      } else if (typeof firstItem === 'object' && firstItem !== null && typeof firstItem.url === 'string') {
        url = firstItem.url;
        console.log(`   ✅ URL from array object: ${url}`);
      }
      
      if (url) {
        // Download the image from URL and save locally
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`Failed to download image from URL: ${response.statusText}`);
        }
        
        const arrayBuffer = await response.arrayBuffer();
        const imageBuffer = Buffer.from(arrayBuffer);
        console.log(`   ✅ Image downloaded: ${imageBuffer.length} bytes`);
        
        // Ensure images directory exists
        const imagesDir = path.join(process.cwd(), "images");
        await mkdir(imagesDir, { recursive: true });
        
        // Generate unique filename
        const filename = `${Date.now()}-${Math.random().toString(36).substring(7)}.jpg`;
        const filepath = path.join(imagesDir, filename);
        
        // Save image to disk
        await writeFile(filepath, imageBuffer);
        console.log(`   ✅ Image saved to: ${filepath}`);
        
        // Return URL path that Express will serve
        const imageUrl = `/images/${filename}`;
        console.log(`   ✅ Image URL: ${imageUrl}`);
        
        return imageUrl;
      }
    }

    // The output is a ReadableStream containing the image bytes
    // We need to read it and save it locally
    if (output && typeof output.getReader === "function") {
      console.log(`   Reading image stream...`);
      
      const reader = output.getReader();
      const chunks: Uint8Array[] = [];
      
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
      }
      
      const imageBuffer = Buffer.concat(chunks);
      console.log(`   ✅ Image received: ${imageBuffer.length} bytes`);
      
      // Ensure images directory exists
      const imagesDir = path.join(process.cwd(), "images");
      await mkdir(imagesDir, { recursive: true });
      
      // Generate unique filename
      const filename = `${Date.now()}-${Math.random().toString(36).substring(7)}.jpg`;
      const filepath = path.join(imagesDir, filename);
      
      // Save image to disk
      await writeFile(filepath, imageBuffer);
      console.log(`   ✅ Image saved to: ${filepath}`);
      
      // Return URL path that Express will serve
      const imageUrl = `/images/${filename}`;
      console.log(`   ✅ Image URL: ${imageUrl}`);
      
      return imageUrl;
    }

    console.error(`   ❌ Unexpected output format:`, output);
    console.error(`   ❌ Output type:`, typeof output);
    console.error(`   ❌ Is array:`, Array.isArray(output));
    throw new Error("Unexpected output format from Replicate");
  } catch (error: any) {
    console.error("❌ Error generating image:", error);
    console.error("Error details:", {
      message: error.message,
      status: error.status,
      statusCode: error.statusCode,
      name: error.name,
      aspectRatio: aspectRatio,
    });
    throw new Error(`Failed to generate image: ${error.message || "Unknown error"}`);
  }
}
