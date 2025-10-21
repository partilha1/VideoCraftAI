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
    console.log(`   Replicate response:`, output);

    // Output is a URL to the generated image
    if (typeof output === "string") {
      console.log(`✅ Image generated successfully: ${output}`);
      return output;
    } else if (Array.isArray(output) && output.length > 0) {
      console.log(`✅ Image generated successfully: ${output[0]}`);
      return output[0] as string;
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
