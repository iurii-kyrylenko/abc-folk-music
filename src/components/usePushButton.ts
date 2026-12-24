import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { GenerateInput } from "#/types";
import { useRouteContext } from "@tanstack/react-router";
import { getPushStatus, pushDraft } from "#/server/drafts";
import { Severity, useNotification } from "./notifications";

export interface PushStatus {
    canPush: boolean;
}

export type PushableGenerateInput = GenerateInput & { seed: string };

function isPushable(
    generateInput: GenerateInput | undefined,
): generateInput is PushableGenerateInput {
    return Boolean(generateInput?.seed?.trim());
}

export const pushStatusQueryOptions = (
    userId: string | null | undefined,
    generateInput: GenerateInput | undefined,
) =>
    queryOptions({
        queryKey: ["push-status", userId, generateInput] as const,
        enabled: Boolean(userId) && isPushable(generateInput),
        queryFn: async (): Promise<PushStatus> => {
            if (!userId || !isPushable(generateInput)) {
                return { canPush: false };
            }
            return getPushStatus({
                data: generateInput,
            });
        },
    });

export function usePushButton(generateInput: GenerateInput | undefined) {
    const queryClient = useQueryClient();
    const { user } = useRouteContext({ strict: false });
    const notify = useNotification();

    const { data, isLoading } = useQuery(pushStatusQueryOptions(user?._id, generateInput));

    const mutation = useMutation({
        mutationFn: async (input: PushableGenerateInput) => {
            if (!user?._id) {
                throw new Error("User must be authenticated to push a draft");
            }
            return pushDraft({ data: input });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["push-status", user?._id, generateInput],
            });
            queryClient.invalidateQueries({
                queryKey: ["draft-count", user?._id],
            });
            queryClient.invalidateQueries({
                queryKey: ["drafts"],
            });
            notify({ message: "Draft created", severity: Severity.MSG });
        },
    });

    const isVisible = Boolean(user) && isPushable(generateInput) && !isLoading && Boolean(data?.canPush);

    const handlePush = () => {
        if (!user?._id || !isPushable(generateInput) || mutation.isPending) return;
        mutation.mutate(generateInput);
    };

    return {
        isVisible,
        isPending: mutation.isPending,
        handlePush,
    };
}
