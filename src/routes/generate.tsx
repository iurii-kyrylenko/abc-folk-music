import { ArrowPathIcon, ClipboardIcon } from "#/components/icons";
import { Severity, useNotification } from "#/components/notifications";
import { useTuneStream } from "#/components/useTuneStream";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/generate")({
    loader: () => ({ pageName: "Generate Tune" }),
    component: RouteComponent,
})

function RouteComponent() {
    const [prompt, setPrompt] = useState('X:3\nT:Tune\nM:3/4\nQ:1/4=200\nK:C\n|:"C"')
    const [copied, setCopied] = useState(false);
    const { abcText, isStreaming, error, generate, stop } = useTuneStream();
    const notify = useNotification();

    useEffect(() => {
        if (error) {
            notify({ message: error, severity: Severity.ERR });
        }
    }, [error, notify]);

    return (
        <div className="mx-auto max-w-2xl space-y-4 p-6">
            <textarea
                rows={6}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="w-full rounded border p-3 font-mono text-sm"
            />

            <div className="flex gap-2">
                <button
                    onClick={() => generate({ prompt })}
                    disabled={isStreaming}
                    className="px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-500 text-slate-50 disabled:opacity-50"
                >
                    {isStreaming ? 'Composing...' : 'Generate Tune'}
                </button>

                {isStreaming && (
                    <button
                        onClick={stop}
                        className="rounded-xl border px-4 py-2"
                    >
                        Stop
                    </button>
                )}

                {abcText && !isStreaming &&
                    <Link className="ml-auto rounded-xl border px-4 py-2" to="/play" search={{ abc: abcText }}>
                        Play Tune
                    </Link>
                }
            </div>

            <div className="relative">
                {abcText && (
                    <button
                        type="button"
                        aria-label="Copy generated tune"
                        className="absolute top-2 right-2 text-gray-400 bg-gray-900 hover:bg-gray-700 opacity-80 p-1 rounded-md"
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

                <pre className="min-h-48 whitespace-pre-wrap rounded bg-slate-900 p-4 pr-12 font-mono text-sm text-slate-100">
                    {abcText || "Generated ABC notation will stream here..."}
                </pre>
            </div>
        </div>
    )
}
