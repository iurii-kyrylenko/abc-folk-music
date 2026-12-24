import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteDraft, getDrafts, type DraftDTO } from "#/server/drafts";
import { GenerateNoteIcon, TrashIcon } from "#/components/icons";
import { Severity, useNotification } from "#/components/notifications";

export const Route = createFileRoute("/_auth/drafts")({
    loader: () => ({ pageName: "Drafts" }),
    component: RouteComponent,
});

interface DraftCardProps {
    draft: DraftDTO;
    onGenerate: (draft: DraftDTO) => void;
    onRequestDelete: (draft: DraftDTO) => void;
    isDeleting: boolean;
}

function DraftCard({ draft, onGenerate, onRequestDelete, isDeleting }: DraftCardProps) {
    return (
        <article className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
            <div className="space-y-1">
                <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Prompt
                </label>
                <textarea
                    readOnly
                    value={draft.prompt}
                    rows={4}
                    className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 p-2.5 font-mono text-xs text-slate-800 focus:outline-none dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-200"
                />
            </div>

            <div className="grid grid-cols-[1fr_1fr_3fr] gap-2">
                <div className="space-y-1">
                    <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Temperature
                    </label>
                    <input
                        type="text"
                        readOnly
                        value={draft.temperature}
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs text-slate-800 focus:outline-none dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-200"
                    />
                </div>

                <div className="space-y-1">
                    <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Top-K
                    </label>
                    <input
                        type="text"
                        readOnly
                        value={draft.top_k}
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs text-slate-800 focus:outline-none dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-200"
                    />
                </div>

                <div className="space-y-1">
                    <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Seed
                    </label>
                    <input
                        type="text"
                        readOnly
                        value={draft.seed}
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs text-slate-800 focus:outline-none dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-200"
                    />
                </div>
            </div>

            <div className="mt-auto flex items-center justify-between pt-1">
                <div className="flex items-center gap-6">
                    <button
                        type="button"
                        onClick={() => onGenerate(draft)}
                        aria-label="Open in generator"
                        title="Open in generator"
                        className="inline-flex items-center justify-center rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-indigo-500/10 hover:text-indigo-500 dark:text-slate-400 dark:hover:text-indigo-400 cursor-pointer"
                    >
                        <GenerateNoteIcon className="w-4 h-4" />
                    </button>

                    <button
                        type="button"
                        onClick={() => onRequestDelete(draft)}
                        disabled={isDeleting}
                        aria-label="Delete draft"
                        title="Delete draft"
                        className="inline-flex items-center justify-center rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-red-500/10 hover:text-red-500 disabled:opacity-50 dark:text-slate-400 dark:hover:text-red-400 cursor-pointer"
                    >
                        <TrashIcon className="w-4 h-4" />
                    </button>
                </div>

                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {new Date(draft.created_at).toLocaleString()}
                </span>
            </div>
        </article>
    );
}

interface ConfirmDeleteModalProps {
    draft: DraftDTO;
    isDeleting: boolean;
    onCancel: () => void;
    onConfirm: () => void;
}

function ConfirmDeleteModal({ draft, isDeleting, onCancel, onConfirm }: ConfirmDeleteModalProps) {
    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
            onClick={() => !isDeleting && onCancel()}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="delete-draft-title"
                className="w-full max-w-sm space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="space-y-1.5">
                    <h2
                        id="delete-draft-title"
                        className="text-base font-semibold text-slate-900 dark:text-slate-100"
                    >
                        Delete draft?
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                        Are you sure you want to delete the draft saved on{" "}
                        <span className="font-mono text-xs font-medium text-slate-900 dark:text-slate-200">
                            {new Date(draft.created_at).toLocaleString()}
                        </span>
                        ? This cannot be undone.
                    </p>
                </div>

                <div className="flex items-center justify-end gap-2">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isDeleting}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isDeleting}
                        className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-red-500 disabled:opacity-50 cursor-pointer"
                    >
                        {isDeleting ? "Deleting..." : "Delete"}
                    </button>
                </div>
            </div>
        </div>
    );
}

function RouteComponent() {
    const navigate = Route.useNavigate();
    const queryClient = useQueryClient();
    const notify = useNotification();
    const [pendingDelete, setPendingDelete] = useState<DraftDTO | null>(null);

    const { data: drafts, isLoading, isError, error } = useQuery({
        queryKey: ["drafts"],
        queryFn: () => getDrafts(),
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => deleteDraft({ data: { id } }),
        onSuccess: () => {
            setPendingDelete(null);
            queryClient.invalidateQueries({ queryKey: ["drafts"] });
            queryClient.invalidateQueries({ queryKey: ["draft-count"] });
            queryClient.invalidateQueries({ queryKey: ["push-status"] });
            navigate({
                search: (prev) => ({ ...prev, generate_input: undefined }),
                replace: true,
            });
            notify({ message: "Draft deleted", severity: Severity.MSG });
        },
        onError: (err) => {
            notify({
                message: err instanceof Error ? err.message : "Failed to delete draft",
                severity: Severity.ERR,
            });
        },
    });

    const handleGenerate = (draft: DraftDTO) => {
        navigate({
            to: "/generate",
            search: {
                generate_input: {
                    prompt: draft.prompt,
                    max_new_tokens: 1500,
                    temperature: draft.temperature,
                    top_k: draft.top_k,
                    seed: draft.seed,
                },
            },
        });
    };

    const handleConfirmDelete = () => {
        if (!pendingDelete || deleteMutation.isPending) return;
        deleteMutation.mutate(pendingDelete._id);
    };

    if (isLoading) {
        return (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                    <div
                        key={i}
                        className="h-52 animate-pulse rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900/50"
                    />
                ))}
            </div>
        );
    }

    if (isError) {
        return (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-600 dark:text-red-400">
                Failed to load drafts: {error instanceof Error ? error.message : "Unknown error"}
            </div>
        );
    }

    if (!drafts || drafts.length === 0) {
        return (
            <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                No drafts saved yet. Use the push button on a generated tune to save one here.
            </div>
        );
    }

    return (
        <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {drafts.map((draft) => (
                    <DraftCard
                        key={draft._id}
                        draft={draft}
                        onGenerate={handleGenerate}
                        onRequestDelete={setPendingDelete}
                        isDeleting={deleteMutation.isPending && deleteMutation.variables === draft._id}
                    />
                ))}
            </div>

            {pendingDelete && (
                <ConfirmDeleteModal
                    draft={pendingDelete}
                    isDeleting={deleteMutation.isPending}
                    onCancel={() => setPendingDelete(null)}
                    onConfirm={handleConfirmDelete}
                />
            )}
        </>
    );
}
