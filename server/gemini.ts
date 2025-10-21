import { GoogleGenAI } from "@google/genai";

if (!process.env.GEMINI_API_KEY) {
  console.warn("⚠️  GEMINI_API_KEY not found in environment variables");
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function improvePrompt(prompt: string): Promise<string> {
  try {
    const systemPrompt = `You are a creative video scriptwriter. Improve the following video prompt to be more vivid, engaging, and suitable for video creation. Make it descriptive and visual. Keep it concise but compelling.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: systemPrompt,
      },
      contents: prompt,
    });

    const improvedPrompt = response.text?.trim();
    if (!improvedPrompt) {
      throw new Error("Empty response from Gemini");
    }

    return improvedPrompt;
  } catch (error: any) {
    console.error("Error improving prompt:", error);
    console.error("Error details:", {
      message: error.message,
      status: error.status,
      type: error.type
    });
    throw new Error(`Failed to improve prompt: ${error.message || 'Unknown error'}`);
  }
}

interface SceneData {
  sceneNumber: number;
  text: string;
  imagePrompt: string;
  duration: number;
}

export async function generateScenes(
  prompt: string,
  language: string,
  tone: string,
  splitByParagraph: boolean
): Promise<SceneData[]> {
  try {
    const languageMap: Record<string, string> = {
      en: "English",
      es: "Spanish",
      pt: "Portuguese",
      fr: "French",
    };

    const languageName = languageMap[language] || "English";
    const splitInstruction = splitByParagraph
      ? "Split the content into separate scenes, one per paragraph or logical section."
      : "Create 3-5 scenes that tell a cohesive story.";

    const systemPrompt = `You are a professional video storyboard creator. Create a detailed video storyboard based on the user's prompt.

Language: ${languageName}
Tone: ${tone}
${splitInstruction}

For each scene, provide:
1. Scene number (starting from 1)
2. Narration text (what will be spoken) - in ${languageName}
3. Image prompt (detailed description for image generation) - in English, very descriptive
4. Duration (in seconds, typically 5-10 seconds per scene)

Respond ONLY with valid JSON in this exact format:
{
  "scenes": [
    {
      "sceneNumber": 1,
      "text": "narration text here",
      "imagePrompt": "detailed image description here",
      "duration": 7
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
      },
      contents: prompt,
    });

    const rawJson = response.text;
    if (!rawJson) {
      throw new Error("Empty response from Gemini");
    }

    const data = JSON.parse(rawJson);
    
    if (!data.scenes || !Array.isArray(data.scenes)) {
      throw new Error("Invalid scene data format");
    }

    return data.scenes;
  } catch (error: any) {
    console.error("Error generating scenes:", error);
    console.error("Error details:", {
      message: error.message,
      status: error.status,
      type: error.type
    });
    throw new Error(`Failed to generate scenes: ${error.message || 'Unknown error'}`);
  }
}
