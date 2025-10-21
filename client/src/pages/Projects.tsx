import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { 
  Sparkles, 
  Play, 
  Trash2, 
  Plus,
  Calendar,
  Film
} from "lucide-react";
import * as api from "@/lib/api";

type VideoProject = {
  id: string;
  prompt: string;
  language: string;
  avatar: string;
  aspectRatio: string;
  tone: string;
  status: string;
  createdAt: string;
};

export default function Projects() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery<{ projects: VideoProject[] }>({
    queryKey: ["/api/projects"],
  });

  const deleteProjectMutation = useMutation({
    mutationFn: (projectId: string) => api.deleteProject(projectId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      toast({
        title: "Project Deleted",
        description: "Project removed successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete project",
        variant: "destructive",
      });
    },
  });

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950/20 to-slate-950 flex items-center justify-center">
        <div className="text-white text-xl">Loading projects...</div>
      </div>
    );
  }

  const projects = data?.projects || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950/20 to-slate-950">
      {/* Header */}
      <header className="border-b border-white/10 backdrop-blur-xl bg-black/40">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                <Film className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">My Projects</h1>
                <p className="text-sm text-white/60">{projects.length} video projects</p>
              </div>
            </div>
            <Button
              onClick={() => navigate("/")}
              className="bg-gradient-to-r from-purple-500 to-blue-500 text-white"
              data-testid="button-create-new"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create New
            </Button>
          </div>
        </div>
      </header>

      {/* Projects Grid */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {projects.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center mx-auto mb-6">
              <Sparkles className="w-10 h-10 text-purple-400" />
            </div>
            <h2 className="text-2xl font-semibold text-white mb-3">No projects yet</h2>
            <p className="text-white/60 mb-6">Create your first AI-powered video to get started</p>
            <Button
              onClick={() => navigate("/")}
              className="bg-gradient-to-r from-purple-500 to-blue-500 text-white"
              data-testid="button-create-first"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create First Project
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <div
                key={project.id}
                className="group rounded-2xl backdrop-blur-md bg-white/5 border border-white/10 overflow-hidden hover-elevate transition-all"
                data-testid={`project-card-${project.id}`}
              >
                {/* Thumbnail/Preview */}
                <div className="aspect-video bg-gradient-to-br from-slate-900 to-purple-900/20 flex items-center justify-center relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-blue-500/10" />
                  <Sparkles className="w-12 h-12 text-white/20" />
                  <div className="absolute top-3 right-3">
                    <div className="px-3 py-1 rounded-full bg-black/50 backdrop-blur-sm border border-white/20 text-xs text-white/80">
                      {project.aspectRatio}
                    </div>
                  </div>
                  <div className="absolute bottom-3 left-3">
                    <div className="px-3 py-1 rounded-full bg-black/50 backdrop-blur-sm border border-white/20 text-xs text-white/80 capitalize">
                      {project.status}
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5">
                  <h3 className="text-white font-semibold mb-2 line-clamp-2">
                    {project.prompt}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-white/50 mb-4">
                    <Calendar className="w-3 h-3" />
                    <span>{formatDate(project.createdAt)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-white/60 mb-4">
                    <span className="px-2 py-1 rounded bg-white/5 border border-white/10">
                      {project.language}
                    </span>
                    <span className="px-2 py-1 rounded bg-white/5 border border-white/10 capitalize">
                      {project.avatar}
                    </span>
                    <span className="px-2 py-1 rounded bg-white/5 border border-white/10 capitalize">
                      {project.tone}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      onClick={() => navigate(`/storyboard/${project.id}`)}
                      className="flex-1 bg-gradient-to-r from-purple-500 to-blue-500 text-white"
                      data-testid={`button-open-${project.id}`}
                    >
                      <Play className="w-3 h-3 mr-1" />
                      Open
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => deleteProjectMutation.mutate(project.id)}
                      disabled={deleteProjectMutation.isPending}
                      className="text-red-400/60 hover:text-red-400"
                      data-testid={`button-delete-${project.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
