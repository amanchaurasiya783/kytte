"use client";
import { StreamCall, StreamTheme } from '@stream-io/video-react-sdk';
import { useSession } from 'next-auth/react';
import { useParams, useRouter } from 'next/navigation';
import React, { useEffect } from 'react'
import { useGetCallByID } from 'hooks/useGetCallByID';
import { toast } from 'sonner'
import CallRoom from './CallRoom';
import Loader from '@/app/_components/Loader/page';

const callRoom = () => {
    const callId = useParams<{ callId: string }>().callId;
    const { data: session, status } = useSession();
    const userID = session?.user?.id || 'Guest';
    const { call, isCallLoading } = useGetCallByID(callId);
    const router = useRouter();

    useEffect(() => {
        if (!isCallLoading && !call) {
            toast.warning('No Call found ! Check URL');
            router.push('/contacts');
        }
    }, [isCallLoading, call]);

    if (!status || status === 'loading' || isCallLoading) {
        return <Loader size="lg" className="h-screen" />;
    }
    return (
        <main className='h-screen w-full'>
            <StreamCall call={call}>
                <StreamTheme>
                    <CallRoom callId={callId} />
                </StreamTheme>
            </StreamCall>
        </main>
    )
}

export default callRoom;