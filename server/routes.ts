import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { improvePrompt, generateScenes, generateImage, generateSpeech } from "./openai";
import { insertVideoProjectSchema, insertSceneSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Improve prompt with AI
  app.post("/api/prompt/improve", async (req, res) => {
    try {
      const { prompt } = req.body;
      
      if (!prompt || prompt.length < 20) {
        return res.status(400).json({ error: "Prompt must be at least 20 characters" });
      }

      const improvedPrompt = await improvePrompt(prompt);
      res.json({ improvedPrompt: improvedPrompt || prompt });
    } catch (error: any) {
      console.error("Error improving prompt:", error);
      res.status(500).json({ error: error.message || "Failed to improve prompt" });
    }
  });

  // Generate video project and scenes
  app.post("/api/projects/generate", async (req, res) => {
    try {
      const projectData = insertVideoProjectSchema.parse(req.body);
      
      // Create project
      const project = await storage.createVideoProject(projectData);
      
      // Generate scenes using AI
      const sceneData = await generateScenes(
        projectData.prompt,
        projectData.splitByParagraph === 1,
        projectData.tone || "professional",
        projectData.language || "en"
      );

      // Create scenes in storage
      const scenes = await Promise.all(
        sceneData.map(async (scene, index) => {
          return await storage.createScene({
            projectId: project.id,
            sceneNumber: index + 1,
            text: scene.text,
            imagePrompt: scene.imagePrompt,
            imageUrl: null,
            audioUrl: null,
            duration: scene.duration,
          });
        })
      );

      res.json({ project, scenes });
    } catch (error: any) {
      console.error("Error generating project:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid project data", details: error.errors });
      }
      res.status(500).json({ error: error.message || "Failed to generate project" });
    }
  });

  // Get project with scenes
  app.get("/api/projects/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const project = await storage.getVideoProject(id);
      
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }

      const scenes = await storage.getScenesByProject(id);
      res.json({ project, scenes });
    } catch (error: any) {
      console.error("Error fetching project:", error);
      res.status(500).json({ error: error.message || "Failed to fetch project" });
    }
  });

  // Generate image for a scene
  app.post("/api/scenes/:id/image", async (req, res) => {
    try {
      const { id } = req.params;
      const { imagePrompt, aspectRatio } = req.body;

      if (!imagePrompt) {
        return res.status(400).json({ error: "Image prompt is required" });
      }

      const imageUrl = await generateImage(imagePrompt, aspectRatio || "16:9");
      await storage.updateSceneImage(id, imageUrl);

      res.json({ imageUrl });
    } catch (error: any) {
      console.error("Error generating image:", error);
      res.status(500).json({ error: error.message || "Failed to generate image" });
    }
  });

  // Generate audio for a scene
  app.post("/api/scenes/:id/audio", async (req, res) => {
    try {
      const { id } = req.params;
      const { text, voice } = req.body;

      if (!text) {
        return res.status(400).json({ error: "Text is required" });
      }

      const audioBuffer = await generateSpeech(text, voice || "alloy");
      
      // For now, convert to base64 data URL (in production, upload to storage)
      const audioDataUrl = `data:audio/mpeg;base64,${audioBuffer.toString("base64")}`;
      await storage.updateSceneAudio(id, audioDataUrl);

      res.json({ audioUrl: audioDataUrl });
    } catch (error: any) {
      console.error("Error generating audio:", error);
      res.status(500).json({ error: error.message || "Failed to generate audio" });
    }
  });

  // Delete a scene
  app.delete("/api/scenes/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteScene(id);
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error deleting scene:", error);
      res.status(500).json({ error: error.message || "Failed to delete scene" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
