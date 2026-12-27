import { ArrowPathIcon, ClipboardIcon, SpinnerIcon } from "#/components/icons";
import { Severity, useNotification } from "#/components/notifications";
import { useTuneStream } from "#/components/useTuneStream";
import type { GenerateInput } from "#/types";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

export const Route = createFileRoute("/_auth/generate")({
    loader: () => ({ pageName: "Generate Tune" }),
    component: RouteComponent,
});

function RouteComponent() {
    const search = Route.useSearch();
    const navigate = Route.useNavigate();
    const saved = search.generate_input;

    const [prompt, setPrompt] = useState(
        saved?.prompt ?? 'X:3\nT:Tune\nM:3/4\nQ:1/4=200\nK:C\n|:"C"'
    );

    const [maxNewTokens, setMaxNewTokens] = useState<string>(
        saved?.max_new_tokens?.toString() ?? "1500"
    );

    const [temperature, setTemperature] = useState<string>(
        saved?.temperature?.toString() ?? "0.8"
    );

    const [topK, setTopK] = useState<string>(
        saved?.top_k?.toString() ?? "15"
    );

    const [seed, setSeed] = useState<string>(saved?.seed ?? "")

    const [copied, setCopied] = useState(false);
    const { abcText, isStreaming, error, generate, stop } = useTuneStream();
    const notify = useNotification();

    useEffect(() => {
        if (error) {
            notify({ message: error, severity: Severity.ERR });
        }
    }, [error, notify]);

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (isStreaming) return;

        const payload: GenerateInput = {
            prompt,
            ...(maxNewTokens !== "" && { max_new_tokens: Number(maxNewTokens) }),
            ...(temperature !== "" && { temperature: Number(temperature) }),
            ...(topK !== "" && { top_k: Number(topK) }),
            ...(seed !== "" && { seed }),
        };

        navigate({
            search: (prev) => ({ ...prev, generate_input: payload }),
            replace: true,
        });

        generate(payload);
    };

    // Update abc_notation once streaming finishes without error
    const wasStreamingRef = useRef(false);
    useEffect(() => {
        if (wasStreamingRef.current && !isStreaming && !error && abcText) {
            navigate({
                search: (prev) => ({ ...prev, abc_notation: abcText }),
                replace: true,
            })
        }
        wasStreamingRef.current = isStreaming;
    }, [isStreaming, error, abcText, navigate]);

    const inputClasses =
        "w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50";

    return (
        <div className="mx-auto max-w-2xl space-y-6 p-6 text-slate-900 dark:text-slate-100">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                    <label
                        htmlFor="prompt"
                        className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                    >
                        ABC Prompt
                    </label>
                    <textarea
                        id="prompt"
                        rows={6}
                        required
                        spellCheck={false}
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        className={`${inputClasses} resize-y p-3 leading-relaxed`}
                    />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="space-y-1.5">
                        <label
                            htmlFor="max_new_tokens"
                            className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                        >
                            Max New Tokens
                        </label>
                        <input
                            id="max_new_tokens"
                            type="number"
                            min={1}
                            step={1}
                            placeholder="Default"
                            value={maxNewTokens}
                            onChange={(e) => setMaxNewTokens(e.target.value)}
                            className={inputClasses}
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label
                            htmlFor="temperature"
                            className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                        >
                            Temperature
                        </label>
                        <input
                            id="temperature"
                            type="number"
                            min={0}
                            max={2}
                            step={0.01}
                            placeholder="Default"
                            value={temperature}
                            onChange={(e) => setTemperature(e.target.value)}
                            className={inputClasses}
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label
                            htmlFor="top_k"
                            className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                        >
                            Top K
                        </label>
                        <input
                            id="top_k"
                            type="number"
                            min={1}
                            step={1}
                            placeholder="Default"
                            value={topK}
                            onChange={(e) => setTopK(e.target.value)}
                            className={inputClasses}
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label
                            htmlFor="seed"
                            className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                        >
                            Seed
                        </label>
                        <input
                            id="seed"
                            type="text"
                            placeholder="Random"
                            value={seed}
                            onChange={(e) => setSeed(e.target.value)}
                            className={inputClasses}
                        />
                    </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                    <button
                        type="submit"
                        disabled={isStreaming}
                        className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-500 disabled:opacity-50 cursor-pointer"
                    >
                        {isStreaming ? (
                            <>
                                <SpinnerIcon className="h-4 w-4" />
                                Composing...
                            </>
                        ) : (
                            "Generate Tune"
                        )}
                    </button>

                    {isStreaming && (
                        <button
                            type="button"
                            onClick={stop}
                            className="rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-2 text-sm font-medium transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                            Stop
                        </button>
                    )}

                    {abcText && !isStreaming && (
                        <Link
                            className="ml-auto rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-2 text-sm font-medium transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
                            to="/play"
                            search={(prev) => ({ ...prev, abc_notation: abcText })}
                        >
                            Play Tune
                        </Link>
                    )}
                </div>
            </form>

            <div className="relative">
                {abcText && (
                    <button
                        type="button"
                        aria-label="Copy generated tune"
                        className="absolute top-2 right-2 rounded-md bg-gray-900 p-1 text-gray-400 opacity-80 hover:bg-gray-700"
                        onClick={() => {
                            navigator.clipboard?.writeText(abcText);
                            setCopied(true);
                            setTimeout(() => setCopied(false), 1000);
                        }}
                    >
                        {isStreaming || copied ? (
                            <ArrowPathIcon className="size-6 animate-spin" />
                        ) : (
                            <ClipboardIcon className="size-6 stroke-2" />
                        )}
                    </button>
                )}

                <pre className="min-h-48 whitespace-pre-wrap rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-900 p-4 pr-12 font-mono text-sm text-slate-100">
                    {abcText || "Generated ABC notation will stream here..."}
                </pre>
            </div>
        </div>
    );
}
