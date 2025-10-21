# AI Video Generator

A complete AI-powered video generation system that creates professional videos from text prompts, with AI-generated voiceovers, images, and visual composition.

## Features

### Core Functionality
- **Text-to-Video Generation**: Convert text prompts into complete video projects
- **AI Scene Generation**: Automatically split content into scenes with Gemini 2.5
- **Prompt Improvement**: Enhance prompts using AI for better results
- **Multi-language Support**: English, Español, Português, and Français
- **AI Voice Narration**: 6 avatar voices with different personalities (Luna, Harper, Miles, Rhea, Zen, None)
- **Narration Tones**: Professional, Friendly, Motivational, Educational, Casual, Academic
- **Multiple Aspect Ratios**: 16:9, 9:16, 1:1, 4:3, 3:4
- **AI Image Generation**: Flux 1.1 Pro via Replicate for high-quality images
- **Text-to-Speech**: ElevenLabs multilingual voices with natural-sounding narration
- **Video Rendering**: Remotion-based MP4 export

### Technical Stack
- **Frontend**: React + TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Express.js, Node.js
- **AI Services**: 
  - Google Gemini 2.5 Pro/Flash for text generation
  - Replicate (Flux 1.1 Pro) for image generation
  - ElevenLabs for text-to-speech narration
- **Video**: Remotion for composition and rendering
- **State Management**: React Query, Zustand
- **Storage**: In-memory storage (MemStorage)

## Project Structure

```
├── client/
│   ├── src/
│   │   ├── components/        # React components
│   │   │   ├── PromptInput.tsx
│   │   │   ├── GenerationControls.tsx
│   │   │   ├── SceneCard.tsx
│   │   │   ├── VideoPreview.tsx
│   │   │   ├── ThemeProvider.tsx
│   │   │   └── ThemeToggle.tsx
│   │   ├── pages/
│   │   │   ├── Create.tsx     # Main creation page
│   │   │   └── Storyboard.tsx # Video editor/storyboard page
│   │   ├── remotion/          # Remotion video components
│   │   │   ├── VideoComposition.tsx
│   │   │   └── Root.tsx
│   │   ├── lib/
│   │   │   └── api.ts         # API client
│   │   └── App.tsx
├── server/
│   ├── routes.ts              # API endpoints
│   ├── storage.ts             # Data storage layer
│   ├── gemini.ts              # Gemini AI integration
│   ├── replicate.ts           # Replicate image generation
│   ├── elevenlabs.ts          # ElevenLabs TTS integration
│   └── video.ts               # Remotion rendering
├── shared/
│   └── schema.ts              # Shared types and schemas
└── videos/                    # Generated video output
```

## API Endpoints

### POST /api/prompt/improve
Improve a text prompt using AI
- Request: `{ prompt: string }`
- Response: `{ improvedPrompt: string }`

### POST /api/projects/generate
Generate a new video project with scenes
- Request: `GenerateProjectRequest`
- Response: `{ project: VideoProject, scenes: Scene[] }`

### GET /api/projects/:id
Get project details with scenes
- Response: `{ project: VideoProject, scenes: Scene[] }`

### POST /api/scenes/:id/image
Generate image for a scene
- Request: `{ imagePrompt: string, aspectRatio: string }`
- Response: `{ imageUrl: string }`

### POST /api/scenes/:id/audio
Generate audio narration for a scene
- Request: `{ text: string, voice: string }`
- Response: `{ audioUrl: string }`

### POST /api/projects/:id/render
Render video to MP4
- Response: `{ videoUrl: string }`

### DELETE /api/scenes/:id
Delete a scene
- Response: `{ success: boolean }`

## Environment Variables

Required secrets:
- `GEMINI_API_KEY`: Google Gemini API key for text generation (https://aistudio.google.com/apikey)
- `ELEVENLABS_API_KEY`: ElevenLabs API key for text-to-speech (https://elevenlabs.io/app/settings/api-keys)
- `REPLICATE_API_TOKEN`: Replicate API token for image generation (https://replicate.com/account/api-tokens)

## Development

The application uses a modern, premium design with:
- **Glassmorphism**: Backdrop blur effects on all panels
- **Vibrant Gradients**: Purple → Blue → Cyan color scheme
- **Modern SaaS Aesthetic**: Inspired by Runway ML and Canva
- **Dark Mode Primary**: Rich dark backgrounds with colorful accents
- **Responsive Layout**: Works on all screen sizes

## User Interface

### Create Page (/)
- Main landing page for creating new video projects
- Prompt input with AI improvement option
- Generation controls (language, avatar, aspect ratio, tone)
- After generating project, redirects to Storyboard page

### Storyboard Page (/storyboard/:id)
- **Header**: Navigation, aspect ratio display, Export/Share button
- **Left Sidebar (420px)**:
  - Frame/scene cards with thumbnails
  - Voice caption text preview
  - Action buttons (regenerate image/audio, delete)
  - "Add Scene" button (coming soon)
- **Main Preview Area**:
  - Large preview of selected scene
  - Image display or placeholder
  - Audio player when available
  - Scene details panel

## Video Generation Workflow

1. **User Input**: Enter prompt (20-2500 characters) on Create page
2. **Optional AI Improvement**: Enhance prompt with Gemini
3. **Generate Project**: Click "Generate Video" button
4. **Redirect to Storyboard**: Automatically navigates to `/storyboard/:id`
5. **Scene Generation**: AI splits content into scenes with narration text and image prompts
6. **Media Generation** (background): 
   - Images generated via Replicate (Flux 1.1 Pro)
   - Audio narration via ElevenLabs multilingual TTS
7. **Edit Scenes**: View, regenerate, or delete scenes in Storyboard editor
8. **Video Rendering**: Click "Export/Share" to render final MP4
9. **Download**: Export video file

## Data Model

### VideoProject
- id, prompt, language, avatar, aspectRatio
- tone, splitByParagraph, status, createdAt

### Scene
- id, projectId, sceneNumber, text
- imagePrompt, imageUrl, audioUrl, duration

## Notes

- Uses in-memory storage (data resets on server restart)
- Audio stored as base64 data URLs
- Images retrieved from Replicate (temporary URLs, 1 hour expiry)
- Video rendering happens server-side with Remotion
- All AI features require valid API keys (GEMINI_API_KEY, ELEVENLABS_API_KEY, REPLICATE_API_TOKEN)
- Gemini 2.5 Pro/Flash used for scene generation with JSON output
- ElevenLabs uses multilingual v2 model for natural-sounding narration
- Flux 1.1 Pro generates high-quality images matching specified aspect ratios
