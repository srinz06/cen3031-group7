import { useEffect, useState } from "react";
import { CalendarDays, FolderKanban, LoaderCircle, Target } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { Friend } from "@/types/friends";

type ProjectProgress = {
  id: string;
  name: string;
  goal: string;
  targetDate: string | null;
  totalTasks: number;
  completedTasks: number;
};

type FriendProgressDialogProps = {
  friend: Friend | null;
  onClose: () => void;
};

export function FriendProgressDialog({ friend, onClose }: FriendProgressDialogProps) {
  const [projects, setProjects] = useState<ProjectProgress[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load the friend's progress every time the dialog opens for someone.
  useEffect(() => {
    if (!friend) return;
    const controller = new AbortController();

    const loadProgress = async () => {
      setLoading(true);
      setError("");
      setProjects([]);
      try {
        const response = await fetch(`http://localhost:3001/api/friends/${encodeURIComponent(friend.id)}/progress`, {
          credentials: "include", signal: controller.signal,
        });
        const data = await response.json();
        if (!response.ok) {
          setError(data.message || "Unable to load progress.");
          return;
        }
        setProjects(data.projects);
      } catch {
        if (!controller.signal.aborted) setError("Unable to connect to the server to load progress.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    void loadProgress();
    return () => controller.abort();
  }, [friend]);

  // Add up every project so we can show one overall number at the top.
  const totalTasks = projects.reduce((sum, project) => sum + project.totalTasks, 0);
  const completedTasks = projects.reduce((sum, project) => sum + project.completedTasks, 0);

  return (
    <Dialog open={Boolean(friend)} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{friend?.name}'s progress</DialogTitle>
          <DialogDescription>See what {friend?.name} is working on and how far along they are.</DialogDescription>
        </DialogHeader>

        {loading ? (
          <div role="status" className="flex min-h-32 items-center justify-center gap-2 text-sm text-muted-foreground">
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> Loading progress...
          </div>
        ) : error ? (
          <Alert variant="destructive" role="alert"><AlertDescription>{error}</AlertDescription></Alert>
        ) : projects.length === 0 ? (
          <div className="empty-state min-h-32">
            <FolderKanban className="mb-2 size-7 text-primary" aria-hidden="true" />
            <p>{friend?.name} doesn't have any projects yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="rounded-lg bg-primary/5 p-3 text-sm text-primary">
              {completedTasks} of {totalTasks} {totalTasks === 1 ? "task" : "tasks"} done across {projects.length} {projects.length === 1 ? "project" : "projects"}
            </p>
            <ul className="space-y-3">
              {projects.map((project) => (
                <li key={project.id} className="rounded-xl border bg-background/40 p-4">
                  <ProjectProgressItem project={project} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function ProjectProgressItem({ project }: { project: ProjectProgress }) {
  const percent = project.totalTasks === 0 ? 0 : Math.round((project.completedTasks / project.totalTasks) * 100);

  return (
    <>
      <p className="break-words font-medium">{project.name}</p>
      {project.goal && (
        <p className="mt-1 flex items-start gap-1.5 break-words text-sm text-muted-foreground">
          <Target className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" /> {project.goal}
        </p>
      )}
      {project.targetDate && (
        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
          <CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />
          Target {new Date(project.targetDate).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}
        </p>
      )}
      {project.totalTasks === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">No tasks yet.</p>
      ) : (
        <>
          <div
            role="progressbar"
            aria-label={`${project.name} progress`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            aria-valuetext={`${project.completedTasks} of ${project.totalTasks} tasks complete`}
            className="mt-3 h-2 overflow-hidden rounded-full bg-muted"
          >
            <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
          </div>
          <p className="mt-2 flex justify-between gap-2 text-sm text-muted-foreground">
            <span>{project.completedTasks} of {project.totalTasks} {project.totalTasks === 1 ? "task" : "tasks"} complete</span>
            <span className="font-medium tabular-nums text-foreground">{percent}%</span>
          </p>
        </>
      )}
    </>
  );
}
