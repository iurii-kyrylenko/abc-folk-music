import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { getShared, type SharedTuneDTO } from "#/server/tunes";
import { GenerateNoteIcon, PlayNoteIcon } from "#/components/icons";

export const Route = createFileRoute("/shared")({
  loader: () => ({ pageName: "Shared Tunes" }),
  component: RouteComponent,
});

interface SharedTuneCardProps {
  tune: SharedTuneDTO;
}

function SharedTuneCard({ tune }: SharedTuneCardProps) {
  return (
    <article className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
      <div className="space-y-1">
        <h2 className="truncate text-base font-semibold text-slate-900 dark:text-slate-100">
          {tune.publish_name}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          by{" "}
          <span className="font-medium text-slate-700 dark:text-slate-300">
            {tune.user_name}
          </span>
        </p>
      </div>

      <div className="mt-auto flex items-center gap-4 pt-2">
        <Link
          to="/play"
          search={(prev) => ({ ...prev, abc_notation: tune.abc_notation })}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500/10 px-2.5 py-1.5 text-xs font-medium text-indigo-600 transition-colors hover:bg-indigo-500/20 dark:text-indigo-400"
        >
          <PlayNoteIcon className="w-4 h-4" />
          Play
        </Link>

        <Link
          to="/generate"
          search={(prev) => ({ ...prev, generate_input: { prompt: tune.prompt, max_new_tokens: 1500, temperature: tune.temperature, top_k: tune.top_k, seed: tune.seed } })}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500/10 px-2.5 py-1.5 text-xs font-medium text-indigo-600 transition-colors hover:bg-indigo-500/20 dark:text-indigo-400"
        >
          <GenerateNoteIcon className="w-4 h-4" />
          Fork
        </Link>

        <span className="ml-auto text-[11px] text-slate-500 dark:text-slate-400">
          {new Date(tune.created_at).toLocaleString()}
        </span>
      </div>
    </article>
  );
}

function RouteComponent() {
  const {
    data: tunes,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["shared-tunes"],
    queryFn: () => getShared(),
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-32 animate-pulse rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900/50"
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-600 dark:text-red-400">
        Failed to load shared tunes:{" "}
        {error instanceof Error ? error.message : "Unknown error"}
      </div>
    );
  }

  if (!tunes || tunes.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
        No shared tunes yet.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {tunes.map((tune) => (
        <SharedTuneCard key={tune._id} tune={tune} />
      ))}
    </div>
  );
}
