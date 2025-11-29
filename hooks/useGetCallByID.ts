"use client";
import { useStreamVideoClient, type Call } from '@stream-io/video-react-sdk';
import React, { useEffect } from 'react';

// Hook to get a call by its ID
export const useGetCallByID = (callID: string | string[]) => {
    const [call, setCall] = React.useState<Call>();
    const [isCallLoading, setIsCallLoading] = React.useState<boolean>(true);

    const client = useStreamVideoClient();

    useEffect(() => {
        if (!client) return;

        const loadCall = async () => {
            setIsCallLoading(true);
            try {
                const { calls } = await client.queryCalls({ filter_conditions: { id: callID } })

                if (calls.length) {
                    setCall(calls[0]);
                }
            } catch (error) {
                console.error('Error fetching call:', error);
            } finally {
                setIsCallLoading(false);
            }
        }
        loadCall();
    }, [callID, client]);
    return { isCallLoading, call };
};