# AI Video Generator

A complete AI-powered video generation system that creates professional videos from text prompts, with AI-generated voiceovers, images, and visual composition.

## Features

### Core Functionality
- **Text-to-Video Generation**: Convert text prompts into complete video projects
- **AI Scene Generation**: Automatically split content into scenes with GPT-5
- **Prompt Improvement**: Enhance prompts using AI for better results
- **Multi-language Support**: English, Español, Português, and Français
- **AI Voice Narration**: 6 avatar voices with different personalities (Luna, Harper, Miles, Rhea, Zen, None)
- **Narration Tones**: Professional, Friendly, Motivational, Educational, Casual, Academic
- **Multiple Aspect Ratios**: 16:9, 9:16, 1:1, 4:3, 3:4
- **AI Image Generation**: DALL-E powered scene images
- **Text-to-Speech**: OpenAI TTS with voice mapping
- **Video Rendering**: Remotion-based MP4 export

### Technical Stack
- **Frontend**: React + TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Express.js, Node.js
- **AI Services**: OpenAI GPT-5, DALL-E 3, TTS-1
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
│   │   │   └── Create.tsx     # Main creation page
│   │   ├── remotion/          # Remotion video components
│   │   │   ├── VideoComposition.tsx
│   │   │   └── Root.tsx
│   │   ├── lib/
│   │   │   └── api.ts         # API client
│   │   └── App.tsx
├── server/
│   ├── routes.ts              # API endpoints
│   ├── storage.ts             # Data storage layer
│   ├── openai.ts              # OpenAI integration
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
- `OPENAI_API_KEY`: OpenAI API key for GPT-5, DALL-E, and TTS

## Development

The application uses a design-first approach with:
- Dark mode primary theme with purple accent
- Modern SaaS application aesthetic
- Clean, professional UI components
- Responsive layout

## Video Generation Workflow

1. **User Input**: Enter prompt (20-2500 characters)
2. **Optional AI Improvement**: Enhance prompt with GPT-5
3. **Scene Generation**: AI splits content into scenes
4. **Media Generation**: 
   - Images generated via DALL-E
   - Audio narration via OpenAI TTS
5. **Video Rendering**: Remotion composes final MP4
6. **Download**: Export video file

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
- Images retrieved from OpenAI (temporary URLs)
- Video rendering happens server-side with Remotion
- All AI features require valid OPENAI_API_KEY
