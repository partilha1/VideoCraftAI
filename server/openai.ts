import OpenAI from "openai";

// Using OpenAI integration blueprint - the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface SceneData {
  text: string;
  imagePrompt: string;
  duration: number;
}

export async function improvePrompt(originalPrompt: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are an expert video script writer. Enhance the user's prompt to make it more vivid, engaging, and suitable for video content while keeping the core message. Keep it concise and focused."
        },
        {
          role: "user",
          content: `Improve this video prompt: ${originalPrompt}`
        }
      ],
      max_completion_tokens: 1000,
    });

    return response.choices[0].message.content || originalPrompt;
  } catch (error) {
    console.error("Error improving prompt:", error);
    throw new Error("Failed to improve prompt");
  }
}

export async function generateScenes(
  prompt: string,
  splitByParagraph: boolean,
  tone: string,
  language: string
): Promise<SceneData[]> {
  try {
    const systemPrompt = `You are an expert video script creator. Generate engaging video scenes from the user's prompt.
- Each scene should have narration text (20-50 words), an image description for DALL-E, and duration (4-6 seconds).
- Tone: ${tone}
- Language: ${language}
- ${splitByParagraph ? "Split the content into multiple scenes based on natural paragraph breaks." : "Create 3-5 cohesive scenes."}
- Respond with JSON in this format: { "scenes": [{ "text": "narration", "imagePrompt": "detailed image description", "duration": 5 }] }`;

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: systemPrompt
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 2048,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result.scenes || [];
  } catch (error) {
    console.error("Error generating scenes:", error);
    throw new Error("Failed to generate scenes");
  }
}

export async function generateImage(imagePrompt: string, aspectRatio: string): Promise<string> {
  try {
    // Map aspect ratios to DALL-E sizes
    let size: "1024x1024" | "1024x1792" | "1792x1024" = "1024x1024";
    
    if (aspectRatio === "9:16" || aspectRatio === "3:4") {
      size = "1024x1792"; // Portrait
    } else if (aspectRatio === "16:9" || aspectRatio === "4:3") {
      size = "1792x1024"; // Landscape
    }

    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: imagePrompt,
      n: 1,
      size,
      quality: "standard",
    });

    if (!response.data || response.data.length === 0) {
      throw new Error("No image generated");
    }

    return response.data[0].url || "";
  } catch (error) {
    console.error("Error generating image:", error);
    throw new Error("Failed to generate image");
  }
}

// Text-to-speech using OpenAI's TTS
export async function generateSpeech(
  text: string,
  voice: string = "alloy"
): Promise<Buffer> {
  try {
    // Map avatar names to OpenAI voices
    const voiceMap: { [key: string]: "alloy" | "echo" | "fable" | "onyx" | "nova" | "shimmer" } = {
      luna: "nova",
      harper: "shimmer",
      miles: "onyx",
      rhea: "fable",
      zen: "echo",
      none: "alloy",
    };

    const selectedVoice = voiceMap[voice] || "alloy";

    const mp3 = await openai.audio.speech.create({
      model: "tts-1",
      voice: selectedVoice,
      input: text,
    });

    const buffer = Buffer.from(await mp3.arrayBuffer());
    return buffer;
  } catch (error) {
    console.error("Error generating speech:", error);
    throw new Error("Failed to generate speech");
  }
}
