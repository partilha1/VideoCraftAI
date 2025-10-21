export interface Scene {
  id: string;
  projectId: string;
  sceneNumber: number;
  text: string;
  imagePrompt: string | null;
  imageUrl: string | null;
  audioUrl: string | null;
  duration: number;
}

export interface VideoProject {
  id: string;
  prompt: string;
  language: string;
  avatar: string;
  aspectRatio: string;
  tone: string;
  splitByParagraph: number;
  status: string;
  createdAt: string;
}

export interface GenerateProjectRequest {
  prompt: string;
  language: string;
  avatar: string;
  aspectRatio: string;
  tone: string;
  splitByParagraph: number;
  status: string;
}

export interface GenerateProjectResponse {
  project: VideoProject;
  scenes: Scene[];
}

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    credentials: "include",
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`${response.status}: ${text}`);
  }

  return response.json();
}

export async function improvePrompt(prompt: string): Promise<string> {
  const data = await fetchJson<{ improvedPrompt: string }>("/api/prompt/improve", {
    method: "POST",
    body: JSON.stringify({ prompt }),
  });
  return data.improvedPrompt;
}

export async function generateProject(data: GenerateProjectRequest): Promise<GenerateProjectResponse> {
  return await fetchJson<GenerateProjectResponse>("/api/projects/generate", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function getProject(id: string): Promise<GenerateProjectResponse> {
  return await fetchJson<GenerateProjectResponse>(`/api/projects/${id}`);
}

export async function generateSceneImage(sceneId: string, imagePrompt: string, aspectRatio: string): Promise<{ imageUrl: string }> {
  return await fetchJson<{ imageUrl: string }>(`/api/scenes/${sceneId}/image`, {
    method: "POST",
    body: JSON.stringify({ imagePrompt, aspectRatio }),
  });
}

export async function generateSceneAudio(sceneId: string, text: string, voice: string): Promise<{ audioUrl: string }> {
  return await fetchJson<{ audioUrl: string }>(`/api/scenes/${sceneId}/audio`, {
    method: "POST",
    body: JSON.stringify({ text, voice }),
  });
}

export async function renderVideo(projectId: string): Promise<{ videoUrl: string }> {
  return await fetchJson<{ videoUrl: string }>(`/api/projects/${projectId}/render`, {
    method: "POST",
  });
}

export async function deleteScene(sceneId: string): Promise<void> {
  await fetchJson<{ success: boolean }>(`/api/scenes/${sceneId}`, {
    method: "DELETE",
  });
}

export async function updateScene(sceneId: string, updates: { text?: string; imagePrompt?: string }): Promise<void> {
  await fetchJson<{ success: boolean }>(`/api/scenes/${sceneId}`, {
    method: "PATCH",
    body: JSON.stringify(updates),
  });
}

export async function addScene(projectId: string, data: { text: string; imagePrompt: string }): Promise<{ scene: Scene }> {
  return await fetchJson<{ scene: Scene }>(`/api/projects/${projectId}/scenes`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function listProjects(): Promise<{ projects: VideoProject[] }> {
  return await fetchJson<{ projects: VideoProject[] }>("/api/projects");
}

export async function deleteProject(projectId: string): Promise<void> {
  await fetchJson<{ success: boolean }>(`/api/projects/${projectId}`, {
    method: "DELETE",
  });
}

export async function uploadBackgroundMusic(projectId: string, musicFile: string, volume: number): Promise<{ musicUrl: string }> {
  return await fetchJson<{ musicUrl: string }>(`/api/projects/${projectId}/music`, {
    method: "POST",
    body: JSON.stringify({ musicFile, volume }),
  });
}

export async function removeBackgroundMusic(projectId: string): Promise<void> {
  await fetchJson<{ success: boolean }>(`/api/projects/${projectId}/music`, {
    method: "DELETE",
  });
}

export async function updateMusicVolume(projectId: string, volume: number): Promise<void> {
  await fetchJson<{ success: boolean }>(`/api/projects/${projectId}/music/volume`, {
    method: "PATCH",
    body: JSON.stringify({ volume }),
  });
}
