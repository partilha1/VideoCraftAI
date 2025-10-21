import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { improvePrompt, generateScenes } from "./gemini";
import { generateAudio } from "./elevenlabs";
import { generateImage } from "./replicate";
import { renderVideo } from "./video";
import { insertVideoProjectSchema, insertSceneSchema } from "@shared/schema";
import { z } from "zod";
import path from "path";
import fs from "fs";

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
        projectData.language || "en",
        projectData.tone || "professional",
        projectData.splitByParagraph === 1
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

  // List all projects
  app.get("/api/projects", async (req, res) => {
    try {
      const projects = await storage.listVideoProjects();
      res.json({ projects });
    } catch (error: any) {
      console.error("Error listing projects:", error);
      res.status(500).json({ error: error.message || "Failed to list projects" });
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

  // Delete project
  app.delete("/api/projects/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteVideoProject(id);
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error deleting project:", error);
      res.status(500).json({ error: error.message || "Failed to delete project" });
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

      const audioBuffer = await generateAudio(text, voice || "luna");
      
      // Convert to base64 data URL
      const audioDataUrl = audioBuffer.length > 0 
        ? `data:audio/mpeg;base64,${audioBuffer.toString("base64")}`
        : "";
      
      if (audioDataUrl) {
        await storage.updateSceneAudio(id, audioDataUrl);
      }

      res.json({ audioUrl: audioDataUrl || null });
    } catch (error: any) {
      console.error("Error generating audio:", error);
      res.status(500).json({ error: error.message || "Failed to generate audio" });
    }
  });

  // Render video to MP4
  app.post("/api/projects/:id/render", async (req, res) => {
    try {
      const { id } = req.params;
      const project = await storage.getVideoProject(id);
      
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }

      const scenes = await storage.getScenesByProject(id);
      
      // Ensure all scenes have media
      const allScenesReady = scenes.every(s => s.imageUrl && s.audioUrl);
      if (!allScenesReady) {
        return res.status(400).json({ error: "Not all scenes have generated media" });
      }

      // Create output directory if it doesn't exist
      const outputDir = path.join(process.cwd(), "videos");
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      const outputPath = path.join(outputDir, `${id}.mp4`);
      
      // Update project status to rendering
      await storage.updateVideoProjectStatus(id, "rendering");
      
      try {
        // Render the video
        const videoPath = await renderVideo({
          scenes,
          aspectRatio: project.aspectRatio,
          outputPath,
          backgroundMusicUrl: project.backgroundMusicUrl,
          backgroundMusicVolume: project.backgroundMusicVolume,
        });

        // Verify the video file exists
        if (!fs.existsSync(videoPath)) {
          throw new Error("Video file was not created");
        }

        // Update project status to completed
        await storage.updateVideoProjectStatus(id, "completed");

        res.json({ videoUrl: `/videos/${id}.mp4` });
      } catch (renderError: any) {
        // Update project status to failed
        await storage.updateVideoProjectStatus(id, "failed");
        throw renderError;
      }
    } catch (error: any) {
      console.error("Error rendering video:", error);
      res.status(500).json({ error: error.message || "Failed to render video" });
    }
  });

  // Serve rendered videos
  const videosPath = path.join(process.cwd(), "videos");
  if (!fs.existsSync(videosPath)) {
    fs.mkdirSync(videosPath, { recursive: true });
  }
  app.use("/videos", async (req, res, next) => {
    const express = await import("express");
    express.static(videosPath)(req, res, next);
  });

  // Update scene (edit text and imagePrompt)
  app.patch("/api/scenes/:id", async (req, res) => {
    try {
      const { id } = req.params;
      
      // Define and validate schema for scene updates
      const updateSceneSchema = z.object({
        text: z.string().min(1).optional(),
        imagePrompt: z.string().min(1).optional(),
      }).strict().refine(
        data => data.text !== undefined || data.imagePrompt !== undefined,
        { message: "At least one field (text or imagePrompt) must be provided" }
      );

      const validated = updateSceneSchema.parse(req.body);
      await storage.updateScene(id, validated);
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error updating scene:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid update data", details: error.errors });
      }
      res.status(500).json({ error: error.message || "Failed to update scene" });
    }
  });

  // Add new scene to project
  app.post("/api/projects/:id/scenes", async (req, res) => {
    try {
      const { id: projectId } = req.params;
      
      // Define and validate schema for new scene
      const addSceneSchema = z.object({
        text: z.string().min(1),
        imagePrompt: z.string().min(1),
      }).strict();

      const validated = addSceneSchema.parse(req.body);

      // Get existing scenes to determine sceneNumber
      const existingScenes = await storage.getScenesByProject(projectId);
      const newSceneNumber = existingScenes.length + 1;

      // Create new scene
      const scene = await storage.createScene({
        projectId,
        sceneNumber: newSceneNumber,
        text: validated.text,
        imagePrompt: validated.imagePrompt,
        imageUrl: null,
        audioUrl: null,
        duration: 5,
      });

      res.json({ scene });
    } catch (error: any) {
      console.error("Error adding scene:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid scene data", details: error.errors });
      }
      res.status(500).json({ error: error.message || "Failed to add scene" });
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

  // Upload background music for project
  app.post("/api/projects/:id/music", async (req, res) => {
    try {
      const { id } = req.params;
      const { musicFile, volume } = req.body;

      if (!musicFile || !musicFile.startsWith('data:audio/')) {
        return res.status(400).json({ error: "Valid audio file (base64 data URL) is required" });
      }

      if (volume === undefined || volume < 0 || volume > 100) {
        return res.status(400).json({ error: "Volume must be between 0 and 100" });
      }

      // Save music file to disk
      const musicDir = path.join(process.cwd(), "music");
      if (!fs.existsSync(musicDir)) {
        fs.mkdirSync(musicDir, { recursive: true });
      }

      // Extract base64 data
      const matches = musicFile.match(/^data:audio\/([\w+]+);base64,(.+)$/);
      if (!matches) {
        return res.status(400).json({ error: "Invalid audio file format" });
      }

      const ext = matches[1] === 'mpeg' ? 'mp3' : matches[1];
      const base64Data = matches[2];
      const buffer = Buffer.from(base64Data, 'base64');

      // Generate unique filename
      const filename = `${Date.now()}-${Math.random().toString(36).substring(7)}.${ext}`;
      const filepath = path.join(musicDir, filename);
      
      fs.writeFileSync(filepath, buffer);

      const musicUrl = `/music/${filename}`;
      
      // Update project with music URL and volume
      await storage.updateVideoProjectMusic(id, musicUrl, volume);

      res.json({ musicUrl });
    } catch (error: any) {
      console.error("Error uploading music:", error);
      res.status(500).json({ error: error.message || "Failed to upload music" });
    }
  });

  // Remove background music from project
  app.delete("/api/projects/:id/music", async (req, res) => {
    try {
      const { id } = req.params;
      
      // Get project to retrieve music URL before deleting
      const project = await storage.getVideoProject(id);
      if (project?.backgroundMusicUrl) {
        // Delete the music file from disk
        const musicFile = project.backgroundMusicUrl.replace('/music/', '');
        const musicPath = path.join(process.cwd(), 'music', musicFile);
        if (fs.existsSync(musicPath)) {
          fs.unlinkSync(musicPath);
        }
      }
      
      await storage.updateVideoProjectMusic(id, null);
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error removing music:", error);
      res.status(500).json({ error: error.message || "Failed to remove music" });
    }
  });

  // Update background music volume
  app.patch("/api/projects/:id/music/volume", async (req, res) => {
    try {
      const { id } = req.params;
      const { volume } = req.body;

      if (volume === undefined || volume < 0 || volume > 100) {
        return res.status(400).json({ error: "Volume must be between 0 and 100" });
      }

      const project = await storage.getVideoProject(id);
      if (!project || !project.backgroundMusicUrl) {
        return res.status(404).json({ error: "Project or background music not found" });
      }

      await storage.updateVideoProjectMusic(id, project.backgroundMusicUrl, volume);
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error updating music volume:", error);
      res.status(500).json({ error: error.message || "Failed to update music volume" });
    }
  });

  // Serve music files
  const musicPath = path.join(process.cwd(), "music");
  if (!fs.existsSync(musicPath)) {
    fs.mkdirSync(musicPath, { recursive: true });
  }
  app.use("/music", async (req, res, next) => {
    const express = await import("express");
    express.static(musicPath)(req, res, next);
  });

  const httpServer = createServer(app);
  return httpServer;
}
