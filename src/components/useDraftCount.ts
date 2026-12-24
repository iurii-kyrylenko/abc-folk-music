import { queryOptions, useQuery } from "@tanstack/react-query";
import { useRouteContext } from "@tanstack/react-router";
import { getDraftCount } from "#/server/drafts";

export const draftCountQueryOptions = (userId: string | null | undefined) =>
    queryOptions({
        queryKey: ["draft-count", userId] as const,
        enabled: Boolean(userId),
        queryFn: async (): Promise<number> => {
            if (!userId) return 0;
            return getDraftCount();
        },
    });

export function useDraftCount() {
    const { user } = useRouteContext({ strict: false });
    const { data } = useQuery(draftCountQueryOptions(user?._id));
    return data ?? 0;
}
