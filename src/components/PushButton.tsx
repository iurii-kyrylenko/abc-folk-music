import { useSearch } from "@tanstack/react-router";
import { usePushButton } from "./usePushButton";
import { PushIcon } from "./icons";

export function PushButton() {
    const { generate_input } = useSearch({ from: "__root__" });
    const { isVisible, isPending, handlePush } = usePushButton(generate_input);

    if (!isVisible) return null;

    return (
        <button
            type="button"
            onClick={handlePush}
            disabled={isPending}
            aria-label="Push tune"
            title="Push tune"
            className="fixed top-20 right-6 z-20 inline-flex items-center justify-center rounded-full bg-indigo-600 p-3.5 text-white shadow-lg transition-all hover:bg-indigo-500 hover:shadow-xl active:scale-95 disabled:opacity-50 cursor-pointer"
        >
            <PushIcon />
        </button>
    );
}
