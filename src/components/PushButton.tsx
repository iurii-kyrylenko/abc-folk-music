import { useSearch } from "@tanstack/react-router";
import { usePushButton } from "./usePushButton";
import { PushIcon } from "./icons";
import { useDraftCount } from "./useDraftCount";

export function PushButton() {
    const { generate_input } = useSearch({ from: "__root__" });
    const { isVisible, isPending, handlePush } = usePushButton(generate_input);
    const draftCount = useDraftCount();

    if (!isVisible) return null;

    return (
        <button
            type="button"
            onClick={handlePush}
            disabled={isPending}
            aria-label={`Push tune (${draftCount} drafts)`}
            title={`Push tune (${draftCount} drafts)`}
            className="fixed top-20 right-6 z-20 inline-flex items-center justify-center rounded-full bg-indigo-600 p-3.5 text-white shadow-lg transition-all hover:bg-indigo-500 hover:shadow-xl active:scale-95 disabled:opacity-50 cursor-pointer"
        >
            <PushIcon />
            <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-slate-900 text-white text-[11px] font-semibold leading-none inline-flex items-center justify-center ring-2 ring-white dark:ring-slate-500">
                {draftCount}
            </span>
        </button>
    );
}
