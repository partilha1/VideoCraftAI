import { type User, type InsertUser, type VideoProject, type InsertVideoProject, type Scene, type InsertScene } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  createVideoProject(project: InsertVideoProject): Promise<VideoProject>;
  getVideoProject(id: string): Promise<VideoProject | undefined>;
  listVideoProjects(): Promise<VideoProject[]>;
  updateVideoProjectStatus(id: string, status: string): Promise<void>;
  updateVideoProjectMusic(id: string, backgroundMusicUrl: string | null, volume?: number): Promise<void>;
  deleteVideoProject(id: string): Promise<void>;
  
  createScene(scene: InsertScene): Promise<Scene>;
  getScenesByProject(projectId: string): Promise<Scene[]>;
  updateScene(sceneId: string, updates: { text?: string; imagePrompt?: string }): Promise<void>;
  updateSceneImage(sceneId: string, imageUrl: string): Promise<void>;
  updateSceneAudio(sceneId: string, audioUrl: string): Promise<void>;
  deleteScene(sceneId: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private videoProjects: Map<string, VideoProject>;
  private scenes: Map<string, Scene>;

  constructor() {
    this.users = new Map();
    this.videoProjects = new Map();
    this.scenes = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createVideoProject(insertProject: InsertVideoProject): Promise<VideoProject> {
    const id = randomUUID();
    const project: VideoProject = {
      id,
      prompt: insertProject.prompt,
      language: insertProject.language || "en",
      avatar: insertProject.avatar || "luna",
      aspectRatio: insertProject.aspectRatio || "16:9",
      tone: insertProject.tone || "professional",
      splitByParagraph: insertProject.splitByParagraph ?? 1,
      status: insertProject.status || "draft",
      backgroundMusicUrl: insertProject.backgroundMusicUrl ?? null,
      backgroundMusicVolume: insertProject.backgroundMusicVolume ?? 20,
      createdAt: new Date(),
    };
    this.videoProjects.set(id, project);
    return project;
  }

  async getVideoProject(id: string): Promise<VideoProject | undefined> {
    return this.videoProjects.get(id);
  }

  async listVideoProjects(): Promise<VideoProject[]> {
    return Array.from(this.videoProjects.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async updateVideoProjectStatus(id: string, status: string): Promise<void> {
    const project = this.videoProjects.get(id);
    if (project) {
      this.videoProjects.set(id, { ...project, status });
    }
  }

  async updateVideoProjectMusic(id: string, backgroundMusicUrl: string | null, volume?: number): Promise<void> {
    const project = this.videoProjects.get(id);
    if (project) {
      const updates: Partial<VideoProject> = { backgroundMusicUrl };
      if (volume !== undefined) {
        updates.backgroundMusicVolume = volume;
      }
      this.videoProjects.set(id, { ...project, ...updates });
    }
  }

  async deleteVideoProject(id: string): Promise<void> {
    this.videoProjects.delete(id);
    // Delete all scenes for this project
    const scenesToDelete = Array.from(this.scenes.values())
      .filter(scene => scene.projectId === id);
    scenesToDelete.forEach(scene => this.scenes.delete(scene.id));
  }

  async createScene(insertScene: InsertScene): Promise<Scene> {
    const id = randomUUID();
    const scene: Scene = {
      id,
      projectId: insertScene.projectId,
      sceneNumber: insertScene.sceneNumber,
      text: insertScene.text,
      imagePrompt: insertScene.imagePrompt ?? null,
      imageUrl: insertScene.imageUrl ?? null,
      audioUrl: insertScene.audioUrl ?? null,
      duration: insertScene.duration ?? 5,
    };
    this.scenes.set(id, scene);
    return scene;
  }

  async getScenesByProject(projectId: string): Promise<Scene[]> {
    return Array.from(this.scenes.values())
      .filter((scene) => scene.projectId === projectId)
      .sort((a, b) => a.sceneNumber - b.sceneNumber);
  }

  async updateScene(sceneId: string, updates: { text?: string; imagePrompt?: string }): Promise<void> {
    const scene = this.scenes.get(sceneId);
    if (scene) {
      // Only allow updating text and imagePrompt - protect immutable fields
      const updatedScene = { ...scene };
      if (updates.text !== undefined) updatedScene.text = updates.text;
      if (updates.imagePrompt !== undefined) updatedScene.imagePrompt = updates.imagePrompt;
      this.scenes.set(sceneId, updatedScene);
    }
  }

  async updateSceneImage(sceneId: string, imageUrl: string): Promise<void> {
    const scene = this.scenes.get(sceneId);
    if (scene) {
      this.scenes.set(sceneId, { ...scene, imageUrl });
    }
  }

  async updateSceneAudio(sceneId: string, audioUrl: string): Promise<void> {
    const scene = this.scenes.get(sceneId);
    if (scene) {
      this.scenes.set(sceneId, { ...scene, audioUrl });
    }
  }

  async deleteScene(sceneId: string): Promise<void> {
    this.scenes.delete(sceneId);
  }
}

export const storage = new MemStorage();
