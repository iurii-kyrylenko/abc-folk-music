import { useQuery, useQueryClient } from "@tanstack/react-query";
import React from "react";

export enum Severity {
    MSG,
    ERR,
};

interface NotificationData {
    message: string;
    severity: Severity;
}

export function NotificationSink() {
    const { data } = useQuery<NotificationData | null>({
        queryKey: ["notification"],
        queryFn: () => null,
    });

    const notify = useNotification();

    React.useEffect(() => {
        const intervalId = setTimeout(() => notify(null), 4000);
        return () => clearTimeout(intervalId);
    }, [data, notify]);

    const clsSeverity = data?.severity === Severity.MSG ? "bg-primary-500" : "bg-rose-600 dark:bg-rose-400";

    return (
        <>
            {data && <div className="fixed bottom-4 left-20 z-50 flex flex-col gap-2">
                <div className="px-4 py-3 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-medium shadow-lg border border-slate-800 dark:border-slate-200 flex items-center gap-2">
                    <span onClick={() => notify(null)} className={`w-2 h-2 rounded-full cursor-pointer ${clsSeverity}`}></span>
                    <span>{data.message}</span>
                </div>
            </div>}
        </>
    );
}

export function useNotification() {
    const queryClient = useQueryClient();

    return React.useCallback(
        (data: NotificationData | null) => {
            queryClient.setQueryData(["notification"], () => data);
        },
        [queryClient],
    );
}
