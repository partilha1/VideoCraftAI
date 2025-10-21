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
    console.log(`🔊 Starting audio generation with ElevenLabs...`);
    console.log(`   Text: ${text.substring(0, 100)}...`);
    console.log(`   Avatar: ${avatar}`);
    
    const voiceId = voiceMap[avatar];
    console.log(`   Voice ID: ${voiceId}`);
    
    if (!voiceId) {
      console.log(`   ⚠️  No voice selected, returning empty buffer`);
      return Buffer.from([]);
    }

    // Generate audio using ElevenLabs
    console.log(`   Calling ElevenLabs API...`);
    const audioStream = await client.textToSpeech.convert(voiceId, {
      text: text,
      model_id: "eleven_multilingual_v2",
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.75,
      },
    });

    // Convert stream to buffer
    console.log(`   Converting audio stream to buffer...`);
    const chunks: Uint8Array[] = [];
    for await (const chunk of audioStream) {
      chunks.push(chunk);
    }

    const audioBuffer = Buffer.concat(chunks);
    console.log(`✅ Audio generated successfully (${audioBuffer.length} bytes)`);
    return audioBuffer;
  } catch (error: any) {
    console.error("❌ Error generating audio:", error);
    console.error("Error details:", {
      message: error.message,
      status: error.statusCode || error.status,
      statusCode: error.statusCode,
      name: error.name,
      voice: avatar,
      apiKeyPresent: !!process.env.ELEVENLABS_API_KEY,
      apiKeyLength: process.env.ELEVENLABS_API_KEY?.length || 0
    });
    
    if (error.statusCode === 401 || error.status === 401) {
      throw new Error(`ElevenLabs authentication failed. Please check your ELEVENLABS_API_KEY.`);
    }
    
    throw new Error(`Failed to generate audio: ${error.message || 'Unknown error'}`);
  }
}
