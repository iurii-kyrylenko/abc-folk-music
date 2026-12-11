import { streamTuneFn } from "#/server/stream-tune";
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useState } from "react";

export const Route = createFileRoute("/generate")({
    loader: () => ({ pageName: "Generate Tune" }),
    component: RouteComponent,
})

function RouteComponent() {
    const [abcText, setAbcText] = useState("");

    const handleStart = useCallback(async () => {
        setAbcText("");
        for await (const chunk of await streamTuneFn({
            data: {
                prompt: 'X:3\nT:Tune\nM:4/4\nQ:1/4=200\nK:C\n|:"C"',
                max_new_tokens: 1000,
                temperature: 0.8,
                top_k: 15,
            }
        })) {
            if (chunk) {
                setAbcText((prev) => prev + chunk);
            }
        }
    }, [])

    return (
        <div>
            <button
                id="start-generate-btn"
                type="button"
                aria-label="Start generate tune"
                className="px-6 py-2 rounded-xl bg-primary-600 hover:bg-primary-500 text-slate-50"
                onClick={handleStart}
            >
                Start
            </button>
            <pre className="p-6 whitespace-pre-wrap">
                {abcText}
            </pre>
        </div>
    );
}
