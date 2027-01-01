import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    deleteTune,
    getTunes,
    renameSharedTune,
    shareTune,
    unshareTune,
    type TuneDTO,
} from "#/server/tunes";
import { GenerateNoteIcon, SpinnerIcon, TrashIcon } from "#/components/icons";
import { Severity, useNotification } from "#/components/notifications";

export const Route = createFileRoute("/_auth/tunes")({
    loader: () => ({ pageName: "My Tunes" }),
    component: RouteComponent,
});

function extractDefaultTuneName(prompt: string): string {
    const match = prompt.match(/^T:\s*(.+)$/m);
    return match ? match[1].trim() : "";
}

interface TuneCardProps {
    tune: TuneDTO;
    onGenerate: (tune: TuneDTO) => void;
    onOpenShareModal: (tune: TuneDTO) => void;
    onRequestDelete: (tune: TuneDTO) => void;
    sharedName?: string;
    isDeleting: boolean;
}

function TuneCard({
    tune,
    onGenerate,
    onOpenShareModal,
    onRequestDelete,
    sharedName,
    isDeleting,
}: TuneCardProps) {
    const isShared = sharedName !== undefined;

    return (
        <article className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
            <div className="space-y-1">
                <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Prompt
                </label>
                <textarea
                    readOnly
                    value={tune.prompt}
                    rows={4}
                    className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 p-2.5 font-mono text-xs text-slate-800 focus:outline-none dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-200 [scrollbar-width:thin] [scrollbar-color:rgba(100,116,139,0.35)_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300/70 hover:[&::-webkit-scrollbar-thumb]:bg-slate-400 dark:[&::-webkit-scrollbar-thumb]:bg-slate-700/70 dark:hover:[&::-webkit-scrollbar-thumb]:bg-slate-600"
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
                        value={tune.temperature}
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
                        value={tune.top_k}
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
                        value={tune.seed}
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs text-slate-800 focus:outline-none dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-200"
                    />
                </div>
            </div>

            <div className="mt-auto flex items-center justify-between pt-1">
                <div className="flex items-center gap-6">
                    <button
                        type="button"
                        onClick={() => onGenerate(tune)}
                        aria-label="Open in generator"
                        title="Open in generator"
                        className="inline-flex items-center justify-center rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-indigo-500/10 hover:text-indigo-500 dark:text-slate-400 dark:hover:text-indigo-400 cursor-pointer"
                    >
                        <GenerateNoteIcon className="w-4 h-4" />
                    </button>

                    <button
                        type="button"
                        onClick={() => onOpenShareModal(tune)}
                        aria-label={isShared ? `Manage shared tune: ${sharedName}` : "Share tune"}
                        title={isShared ? `Shared as "${sharedName}" — click to manage` : "Share tune"}
                        className={`inline-flex items-center justify-center rounded-lg px-2 py-1 text-xs font-medium transition-colors cursor-pointer ${isShared
                            ? "bg-indigo-500/15 text-indigo-600 hover:bg-indigo-500/25 dark:text-indigo-400"
                            : "text-slate-500 hover:bg-indigo-500/10 hover:text-indigo-500 dark:text-slate-400 dark:hover:text-indigo-400"
                            }`}
                    >
                        {isShared ? "Shared" : "Share"}
                    </button>

                    {isShared ? (
                        <span
                            aria-label={`${tune.like_count} likes`}
                            title={`${tune.like_count} ${tune.like_count === 1 ? "like" : "likes"}`}
                            className="inline-flex items-center gap-1 rounded-lg bg-slate-500/10 px-2 py-1 text-xs font-medium text-slate-600 dark:text-slate-300"
                        >
                            <span aria-hidden="true">♡</span>
                            <span className="tabular-nums">{tune.like_count}</span>
                        </span>
                    ) : (
                        <button
                            type="button"
                            onClick={() => onRequestDelete(tune)}
                            disabled={isDeleting}
                            aria-label="Delete tune"
                            title="Delete tune"
                            className="inline-flex items-center justify-center rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-red-500/10 hover:text-red-500 disabled:opacity-50 dark:text-slate-400 dark:hover:text-red-400 cursor-pointer"
                        >
                            <TrashIcon className="w-4 h-4" />
                        </button>
                    )}
                </div>

                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {new Date(tune.created_at).toLocaleString()}
                </span>
            </div>
        </article>
    );
}

interface ShareTuneModalProps {
    tune: TuneDTO;
    currentSharedName?: string;
    isSharing: boolean;
    isRenaming: boolean;
    isUnsharing: boolean;
    onCancel: () => void;
    onShare: (tuneName: string) => void;
    onRename: (tuneName: string) => void;
    onUnshare: () => void;
}

function ShareTuneModal({
    tune,
    currentSharedName,
    isSharing,
    isRenaming,
    isUnsharing,
    onCancel,
    onShare,
    onRename,
    onUnshare,
}: ShareTuneModalProps) {
    const isShared = currentSharedName !== undefined;
    const isBusy = isSharing || isRenaming || isUnsharing;
    const [tuneName, setTuneName] = useState(
        () => currentSharedName ?? extractDefaultTuneName(tune.prompt),
    );
    const trimmedName = tuneName.trim();
    const isUnchanged = isShared && trimmedName === currentSharedName;

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!trimmedName || isBusy || isUnchanged) return;
        if (isShared) {
            onRename(trimmedName);
        } else {
            onShare(trimmedName);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
            onClick={() => !isBusy && onCancel()}
        >
            <form
                onSubmit={handleSubmit}
                role="dialog"
                aria-modal="true"
                aria-labelledby="share-tune-title"
                className="w-full max-w-sm space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="space-y-1.5">
                    <h2
                        id="share-tune-title"
                        className="text-base font-semibold text-slate-900 dark:text-slate-100"
                    >
                        {isShared ? "Manage shared tune" : "Share tune"}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                        {isShared
                            ? "Update the display name or remove this tune from public sharing."
                            : "Give this tune a name before generating and sharing it."}
                    </p>
                </div>

                <div className="space-y-1.5">
                    <label
                        htmlFor="tune-name-input"
                        className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
                    >
                        Tune Name
                    </label>
                    <input
                        id="tune-name-input"
                        type="text"
                        autoFocus
                        maxLength={80}
                        value={tuneName}
                        onChange={(e) => setTuneName(e.target.value)}
                        disabled={isBusy}
                        placeholder="e.g. Cooley's Reel"
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-100"
                    />
                </div>

                {isSharing && (
                    <div className="flex items-center gap-2.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs text-indigo-700 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-300">
                        <SpinnerIcon className="h-4 w-4 shrink-0" />
                        <span>
                            Generating tune… The backend may take 20–40 seconds to wake up.
                        </span>
                    </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isBusy}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                    >
                        Cancel
                    </button>

                    {isShared && (
                        <button
                            type="button"
                            onClick={onUnshare}
                            disabled={isBusy}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-red-500 disabled:opacity-50 cursor-pointer"
                        >
                            {isUnsharing && <SpinnerIcon className="h-3.5 w-3.5" />}
                            {isUnsharing ? "Unsharing..." : "Unshare"}
                        </button>
                    )}

                    <button
                        type="submit"
                        disabled={isBusy || !trimmedName || isUnchanged}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-indigo-500 disabled:opacity-50 cursor-pointer"
                    >
                        {(isSharing || isRenaming) && <SpinnerIcon className="h-3.5 w-3.5" />}
                        {isShared
                            ? isRenaming
                                ? "Saving..."
                                : "Save name"
                            : isSharing
                                ? "Sharing..."
                                : "Share"}
                    </button>
                </div>
            </form>
        </div>
    );
}

interface ConfirmDeleteModalProps {
    tune: TuneDTO;
    isDeleting: boolean;
    onCancel: () => void;
    onConfirm: () => void;
}

function ConfirmDeleteModal({ tune, isDeleting, onCancel, onConfirm }: ConfirmDeleteModalProps) {
    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
            onClick={() => !isDeleting && onCancel()}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="delete-tune-title"
                className="w-full max-w-sm space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="space-y-1.5">
                    <h2
                        id="delete-tune-title"
                        className="text-base font-semibold text-slate-900 dark:text-slate-100"
                    >
                        Delete tune?
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                        Are you sure you want to delete the tune saved on{" "}
                        <span className="font-mono text-xs font-medium text-slate-900 dark:text-slate-200">
                            {new Date(tune.created_at).toLocaleString()}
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
    const [pendingDelete, setPendingDelete] = useState<TuneDTO | null>(null);
    const [pendingShare, setPendingShare] = useState<TuneDTO | null>(null);

    const { data: tunes, isLoading, isError, error } = useQuery({
        queryKey: ["tunes"],
        queryFn: () => getTunes(),
    });

    const shareMutation = useMutation({
        mutationFn: ({ id, tuneName }: { id: string; tuneName: string }) =>
            shareTune({ data: { id, tuneName } }),
        onSuccess: (result) => {
            setPendingShare(null);
            queryClient.invalidateQueries({ queryKey: ["tunes"] });
            queryClient.invalidateQueries({ queryKey: ["shared-tunes"] });
            notify({ message: `Shared as "${result.tuneName}"`, severity: Severity.MSG });
        },
        onError: (err) => {
            notify({
                message: err instanceof Error ? err.message : "Failed to share tune",
                severity: Severity.ERR,
            });
        },
    });

    const renameMutation = useMutation({
        mutationFn: ({ id, tuneName }: { id: string; tuneName: string }) =>
            renameSharedTune({ data: { id, tuneName } }),
        onSuccess: (result) => {
            setPendingShare(null);
            queryClient.invalidateQueries({ queryKey: ["tunes"] });
            queryClient.invalidateQueries({ queryKey: ["shared-tunes"] });
            notify({ message: `Renamed to "${result.tuneName}"`, severity: Severity.MSG });
        },
        onError: (err) => {
            notify({
                message: err instanceof Error ? err.message : "Failed to rename tune",
                severity: Severity.ERR,
            });
        },
    });

    const unshareMutation = useMutation({
        mutationFn: (id: string) => unshareTune({ data: { id } }),
        onSuccess: () => {
            setPendingShare(null);
            queryClient.invalidateQueries({ queryKey: ["tunes"] });
            queryClient.invalidateQueries({ queryKey: ["shared-tunes"] });
            notify({ message: "Tune unshared", severity: Severity.MSG });
        },
        onError: (err) => {
            notify({
                message: err instanceof Error ? err.message : "Failed to unshare tune",
                severity: Severity.ERR,
            });
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => deleteTune({ data: { id } }),
        onSuccess: () => {
            setPendingDelete(null);
            queryClient.invalidateQueries({ queryKey: ["tunes"] });
            queryClient.invalidateQueries({ queryKey: ["tune-count"] });
            queryClient.invalidateQueries({ queryKey: ["push-status"] });
            navigate({
                search: (prev) => ({ ...prev, generate_input: undefined }),
                replace: true,
            });
            notify({ message: "Tune deleted", severity: Severity.MSG });
        },
        onError: (err) => {
            notify({
                message: err instanceof Error ? err.message : "Failed to delete tune",
                severity: Severity.ERR,
            });
        },
    });

    const handleGenerate = (tune: TuneDTO) => {
        navigate({
            to: "/generate",
            search: {
                generate_input: {
                    prompt: tune.prompt,
                    max_new_tokens: 1500,
                    temperature: tune.temperature,
                    top_k: tune.top_k,
                    seed: tune.seed,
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
                Failed to load tunes: {error instanceof Error ? error.message : "Unknown error"}
            </div>
        );
    }

    if (!tunes || tunes.length === 0) {
        return (
            <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                No tunes saved yet. Use the push button on a generated tune to save one here.
            </div>
        );
    }

    return (
        <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {tunes.map((tune) => (
                    <TuneCard
                        key={tune._id}
                        tune={tune}
                        onGenerate={handleGenerate}
                        onOpenShareModal={setPendingShare}
                        onRequestDelete={setPendingDelete}
                        sharedName={tune.publish_name}
                        isDeleting={
                            deleteMutation.isPending && deleteMutation.variables === tune._id
                        }
                    />
                ))}
            </div>

            {pendingShare && (
                <ShareTuneModal
                    tune={pendingShare}
                    currentSharedName={pendingShare.publish_name}
                    isSharing={shareMutation.isPending}
                    isRenaming={renameMutation.isPending}
                    isUnsharing={unshareMutation.isPending}
                    onCancel={() => setPendingShare(null)}
                    onShare={(tuneName) =>
                        shareMutation.mutate({ id: pendingShare._id, tuneName })
                    }
                    onRename={(tuneName) =>
                        renameMutation.mutate({ id: pendingShare._id, tuneName })
                    }
                    onUnshare={() => unshareMutation.mutate(pendingShare._id)}
                />
            )}

            {pendingDelete && (
                <ConfirmDeleteModal
                    tune={pendingDelete}
                    isDeleting={deleteMutation.isPending}
                    onCancel={() => setPendingDelete(null)}
                    onConfirm={handleConfirmDelete}
                />
            )}
        </>
    );
}
