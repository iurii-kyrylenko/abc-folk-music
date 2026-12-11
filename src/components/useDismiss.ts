import { useEffect, useRef, type RefObject } from "react";

interface UseDismissOptions {
    isOpen: boolean;
    onDismiss: () => void;
    ref?: RefObject<HTMLElement | null>;
}

export function useDismiss({ isOpen, onDismiss, ref }: UseDismissOptions) {
    const onDismissRef = useRef(onDismiss);
    onDismissRef.current = onDismiss;

    useEffect(() => {
        if (!isOpen) return;

        function handlePointerDown(event: PointerEvent) {
            if (ref?.current && !ref.current.contains(event.target as Node)) {
                onDismissRef.current();
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                onDismissRef.current();
            }
        }

        if (ref) {
            document.addEventListener("pointerdown", handlePointerDown);
        }
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            if (ref) {
                document.removeEventListener("pointerdown", handlePointerDown);
            }
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen, ref]);
}
