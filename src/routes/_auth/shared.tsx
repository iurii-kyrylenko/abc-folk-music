import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getShared, toggleTuneLike, type SharedTuneDTO } from "#/server/tunes";
import { GenerateNoteIcon, PlayNoteIcon } from "#/components/icons";
import { Severity, useNotification } from "#/components/notifications";

export const Route = createFileRoute("/_auth/shared")({
    loader: () => ({ pageName: "Shared Tunes" }),
    component: RouteComponent,
});

interface SharedTuneCardProps {
    tune: SharedTuneDTO;
    onToggleLike: (id: string) => void;
    isTogglingLike: boolean;
}

function SharedTuneCard({
    tune,
    onToggleLike,
    isTogglingLike,
}: SharedTuneCardProps) {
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

            <div className="mt-auto flex items-center gap-3 pt-2">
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
                    search={(prev) => ({
                        ...prev,
                        generate_input: {
                            prompt: tune.prompt,
                            max_new_tokens: 1500,
                            temperature: tune.temperature,
                            top_k: tune.top_k,
                            seed: tune.seed,
                        },
                    })}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500/10 px-2.5 py-1.5 text-xs font-medium text-indigo-600 transition-colors hover:bg-indigo-500/20 dark:text-indigo-400"
                >
                    <GenerateNoteIcon className="w-4 h-4" />
                    Fork
                </Link>

                <button
                    type="button"
                    onClick={() => onToggleLike(tune._id)}
                    disabled={tune.is_mine || isTogglingLike}
                    title={tune.is_mine ? "You cannot like your own tune" : undefined}
                    aria-pressed={tune.liked_by_me}
                    aria-label={
                        tune.is_mine
                            ? "Cannot like your own tune"
                            : tune.liked_by_me
                                ? "Unlike tune"
                                : "Like tune"
                    }
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-50 ${tune.is_mine
                            ? "cursor-not-allowed bg-slate-500/10 text-slate-500 dark:text-slate-400"
                            : tune.liked_by_me
                                ? "cursor-pointer bg-indigo-500/15 text-indigo-600 hover:bg-indigo-500/25 dark:text-indigo-400"
                                : "cursor-pointer bg-slate-500/10 text-slate-600 hover:bg-indigo-500/10 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
                        }`}
                >
                    <span aria-hidden="true">{tune.liked_by_me ? "♥" : "♡"}</span>
                    <span className="tabular-nums">{tune.like_count}</span>
                </button>

                <span className="ml-auto text-[11px] text-slate-500 dark:text-slate-400">
                    {new Date(tune.created_at).toLocaleString()}
                </span>
            </div>
        </article>
    );
}

function RouteComponent() {
    const queryClient = useQueryClient();
    const notify = useNotification();

    const {
        data: tunes,
        isLoading,
        isError,
        error,
    } = useQuery({
        queryKey: ["shared-tunes"],
        queryFn: () => getShared(),
    });

    const likeMutation = useMutation({
        mutationFn: (id: string) => toggleTuneLike({ data: { id } }),
        onMutate: async (id) => {
            await queryClient.cancelQueries({ queryKey: ["shared-tunes"] });
            const previous = queryClient.getQueryData<SharedTuneDTO[]>(["shared-tunes"]);

            queryClient.setQueryData<SharedTuneDTO[]>(["shared-tunes"], (old) =>
                old?.map((tune) => {
                    if (tune._id !== id) return tune;
                    const nextLiked = !tune.liked_by_me;
                    return {
                        ...tune,
                        liked_by_me: nextLiked,
                        like_count: Math.max(0, tune.like_count + (nextLiked ? 1 : -1)),
                    };
                }),
            );

            return { previous };
        },
        onSuccess: (result) => {
            queryClient.setQueryData<SharedTuneDTO[]>(["shared-tunes"], (old) =>
                old?.map((tune) =>
                    tune._id === result.id
                        ? {
                            ...tune,
                            liked_by_me: result.liked,
                            like_count: result.likeCount,
                        }
                        : tune,
                ),
            );
        },
        onError: (err, _id, context) => {
            if (context?.previous) {
                queryClient.setQueryData(["shared-tunes"], context.previous);
            }
            notify({
                message: err instanceof Error ? err.message : "Failed to update like",
                severity: Severity.ERR,
            });
        },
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
                <SharedTuneCard
                    key={tune._id}
                    tune={tune}
                    onToggleLike={(id) => {
                        if (tune.is_mine) return;
                        likeMutation.mutate(id);
                    }}
                    isTogglingLike={
                        likeMutation.isPending && likeMutation.variables === tune._id
                    }
                />
            ))}
        </div>
    );
}
