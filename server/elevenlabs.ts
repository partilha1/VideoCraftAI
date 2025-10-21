import { ElevenLabsClient } from "elevenlabs";

if (!process.env.ELEVENLABS_API_KEY) {
  console.warn("⚠️  ELEVENLABS_API_KEY not found in environment variables");
}

const client = new ElevenLabsClient({
  apiKey: process.env.ELEVENLABS_API_KEY || "",
});

// Voice mapping from avatar names to ElevenLabs voice IDs
const voiceMap: Record<string, string> = {
  none: "",
  luna: "EXAVITQu4vr4xnSDxMaL", // Sarah - soft, friendly female
  harper: "21m00Tcm4TlvDq8ikWAM", // Rachel - calm, professional female
  miles: "VR6AewLTigWG4xSOukaG", // Arnold - strong, confident male
  rhea: "jsCqWAovK2LkecY7zXl4", // Charlotte - warm, educational female
  zen: "pNInz6obpgDQGcFmaJgB", // Adam - deep, soothing male
};

export async function generateAudio(
  text: string,
  avatar: string
): Promise<Buffer> {
  try {
    const voiceId = voiceMap[avatar];
    
    if (!voiceId) {
      // Return silent audio buffer if no voice selected
      return Buffer.from([]);
    }

    // Generate audio using ElevenLabs
    const audioStream = await client.textToSpeech.convert(voiceId, {
      text: text,
      model_id: "eleven_multilingual_v2",
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.75,
      },
    });

    // Convert stream to buffer
    const chunks: Uint8Array[] = [];
    for await (const chunk of audioStream) {
      chunks.push(chunk);
    }

    return Buffer.concat(chunks);
  } catch (error: any) {
    console.error("Error generating audio:", error);
    console.error("Error details:", {
      message: error.message,
      status: error.statusCode || error.status,
      voice: avatar
    });
    throw new Error(`Failed to generate audio: ${error.message || 'Unknown error'}`);
  }
}
