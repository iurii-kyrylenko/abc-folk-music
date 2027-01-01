import { useNavigate, useSearch } from "@tanstack/react-router";
import { usePushButton } from "./usePushButton";
import { SaveIcon } from "./icons";
import { useTuneCount } from "./useTuneCount";

export function PushButton() {
    const { generate_input } = useSearch({ from: "__root__" });
    const { isVisible, isPending, handlePush } = usePushButton(generate_input);
    const tuneCount = useTuneCount();
    const navigate = useNavigate();

    if (!isVisible) return null;

    return (
        <div className="fixed top-20 right-6 z-20 inline-flex items-center overflow-hidden rounded-full bg-indigo-600/80 text-white shadow-lg ring-1 ring-white/20 backdrop-blur-md transition-all hover:bg-indigo-600/95 hover:shadow-xl">
            <button
                type="button"
                onClick={handlePush}
                disabled={isPending}
                aria-label={`Push tune (${tuneCount} tunes)`}
                title={`Save tune (${tuneCount} tunes)`}
                className="inline-flex items-center gap-2 py-2.5 pl-4 pr-3 text-sm font-medium transition-colors hover:bg-indigo-500/70 active:scale-95 disabled:opacity-50 cursor-pointer"
            >
                <SaveIcon className="w-5 h-5" />
                <span className="min-w-5 h-5 px-1.5 rounded-full bg-white/20 text-[11px] font-semibold tabular-nums leading-none inline-flex items-center justify-center">
                    {tuneCount}
                </span>
            </button>

            <span className="h-5 w-px bg-white/25" aria-hidden="true" />

            <button
                type="button"
                onClick={() =>
                    navigate({
                        to: ".",
                        search: (prev) => ({ ...prev, generate_input: undefined }),
                        replace: true,
                    })
                }
                disabled={isPending}
                aria-label="Dismiss save button"
                title="Dismiss"
                className="inline-flex items-center justify-center py-2.5 pl-2.5 pr-3.5 text-lg leading-none text-white/85 transition-colors hover:bg-indigo-500/70 hover:text-white disabled:opacity-50 cursor-pointer"
            >
                &#x00d7;
            </button>
        </div>
    );
}
