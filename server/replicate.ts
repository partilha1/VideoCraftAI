import Replicate from "replicate";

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
    console.log(`🎨 Starting image generation with Replicate...`);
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

    // Use Flux 1.1 Pro for high-quality images
    console.log(`   Calling Replicate API...`);
    const output = await replicate.run(
      "black-forest-labs/flux-1.1-pro",
      {
        input: {
          prompt: prompt,
          aspect_ratio: fluxRatio,
          output_format: "jpg",
          output_quality: 90,
          safety_tolerance: 2,
          prompt_upsampling: true,
        },
      }
    );

    console.log(`   Replicate response type: ${typeof output}`);
    console.log(`   Has getReader method: ${typeof (output as any)?.getReader === 'function'}`);

    // Handle different output formats
    if (typeof output === "string") {
      console.log(`✅ Image generated successfully: ${output}`);
      return output;
    } else if (Array.isArray(output) && output.length > 0) {
      console.log(`✅ Image generated successfully: ${output[0]}`);
      return output[0] as string;
    } else if (typeof (output as any)?.getReader === 'function') {
      // Handle ReadableStream response
      console.log(`   Converting ReadableStream to URL...`);
      const reader = (output as any).getReader();
      const chunks: Uint8Array[] = [];
      
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
      }
      
      const result = new TextDecoder().decode(Buffer.concat(chunks));
      console.log(`   Stream decoded result:`, result);
      
      // Try to parse as URL or extract URL from result
      if (result.startsWith("http")) {
        console.log(`✅ Image URL from stream: ${result}`);
        return result.trim();
      }
      
      // Try to parse as JSON
      try {
        const parsed = JSON.parse(result);
        if (parsed.output) {
          console.log(`✅ Image URL from parsed JSON: ${parsed.output}`);
          return parsed.output;
        }
      } catch (e) {
        console.error(`   Failed to parse stream result as JSON`);
      }
      
      console.error(`❌ Could not extract URL from stream:`, result.substring(0, 200));
      throw new Error("Could not extract image URL from ReadableStream");
    }

    console.error(`❌ Unexpected output format from Replicate:`, output);
    throw new Error("No image URL returned from Replicate");
  } catch (error: any) {
    console.error("❌ Error generating image:", error);
    console.error("Error details:", {
      message: error.message,
      status: error.status,
      statusCode: error.statusCode,
      name: error.name,
      aspectRatio: aspectRatio
    });
    throw new Error(`Failed to generate image: ${error.message || 'Unknown error'}`);
  }
}
