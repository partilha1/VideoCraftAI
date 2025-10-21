import { VideoPreview } from "../VideoPreview";

export default function VideoPreviewExample() {
  return (
    <div className="p-6 max-w-2xl space-y-8">
      <div>
        <h3 className="text-sm font-medium mb-4">Empty State (16:9)</h3>
        <VideoPreview
          aspectRatio="16:9"
          isGenerating={false}
          isReady={false}
          onGenerate={() => console.log("Generate video")}
        />
      </div>
      
      <div>
        <h3 className="text-sm font-medium mb-4">Generating State (9:16)</h3>
        <VideoPreview
          aspectRatio="9:16"
          isGenerating={true}
          isReady={false}
        />
      </div>
      
      <div>
        <h3 className="text-sm font-medium mb-4">Ready State (1:1)</h3>
        <VideoPreview
          aspectRatio="1:1"
          isGenerating={false}
          isReady={true}
          sceneCount={3}
          onDownload={() => console.log("Download video")}
        />
      </div>
    </div>
  );
}
