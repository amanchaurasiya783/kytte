// Fetch user's video calls and recordings
"use client";
import { Call, useStreamVideoClient } from "@stream-io/video-react-sdk";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

// Hook to get all calls for the current user along with their recordings
export const useGetCalls = () => {
    const [calls, setCalls] = useState<Call[]>([]);
    const [recCallIdURL, setRecCallIdURL] = useState<{ [key: string]: string }>({});
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<Error | null>(null);

    const client = useStreamVideoClient();
    const { data: session } = useSession();
    const user = session?.user.id || null;

    const sleep = (ms: number) => new Promise(res => setTimeout(res, ms));

    useEffect(() => {
        const fetchCallsAndRecordings = async () => {
            if (!client || !user) return;

            setIsLoading(true);
            try {
                // Fetch all calls for this user
                const { calls } = await client.queryCalls({
                    sort: [{ field: "starts_at", direction: -1 }],
                    filter_conditions: {
                        starts_at: { $exists: true },
                        $or: [
                            { "members.user_id": { $in: [user] } },
                            { created_by_user_id: user }
                        ]
                    }
                });

                setCalls(calls);

                // Fetch recordings for ended calls
                const endedCalls = calls.filter(c => !!c.state.endedAt);
                const recResults: { [key: string]: string }[] = [];

                for (const call of endedCalls) {
                    try {
                        const { recordings } = await call.queryRecordings();
                        const recURL = recordings[0]?.url;
                        if (recURL) recResults.push({ [call.id]: recURL });
                    } catch (error) {
                        console.error(`Error fetching recordings for ${call.id}:`, error);
                    }
                    await sleep(1400); // throttle requests
                }

                const filteredResults = recResults.filter(
                    (item): item is { [key: string]: string } => item !== null
                );

                setRecCallIdURL(Object.assign({}, ...filteredResults));
            } catch (error) {
                console.error("Failed to fetch calls and recordings:", error);
                toast.error("Failed to fetch calls.");
                setError(error as Error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchCallsAndRecordings();
    }, [client, user]);

    const now = new Date(Date.now());

    // Separate ended and upcoming calls
    const endedCalls = calls.filter(({ state: { startsAt, endedAt } }: Call) => {
        return startsAt && new Date(endedAt || startsAt) < now;
    });

    const upComingCalls = calls.filter(({ state: { startsAt } }: Call) => {
        return startsAt && new Date(startsAt) > now;
    });

    return { calls, endedCalls, upComingCalls, recCallIdURL, isLoading, error };
};
