import { queryOptions, useQuery } from "@tanstack/react-query";
import { useRouteContext } from "@tanstack/react-router";
import { getTuneCount } from "#/server/tunes";

export const tuneCountQueryOptions = (userId: string | null | undefined) =>
    queryOptions({
        queryKey: ["tune-count", userId] as const,
        enabled: Boolean(userId),
        queryFn: async (): Promise<number> => {
            if (!userId) return 0;
            return getTuneCount();
        },
    });

export function useTuneCount() {
    const { user } = useRouteContext({ strict: false });
    const { data } = useQuery(tuneCountQueryOptions(user?._id));
    return data ?? 0;
}
