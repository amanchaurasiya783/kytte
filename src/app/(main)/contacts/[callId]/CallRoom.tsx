"use client";
import React, { useEffect } from 'react'
import { CallControls, CallingState, PaginatedGridLayout, SpeakerLayout, useCall, useCallStateHooks } from '@stream-io/video-react-sdk';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { PhoneOff } from 'lucide-react';

const CallRoom = ({ callId }: { callId: string }) => {
    const [layout, setLayout] = React.useState<'grid' | 'speaker-left' | 'speaker-right'>('speaker-left');
    const call = useCall();
    const router = useRouter();
    const { data: session, status } = useSession();
    const userID = session?.user?.id;
    const hostID = call?.state.createdBy?.id;
    const { useCallCallingState } = useCallStateHooks();
    const callingState = useCallCallingState();

    // Host-only: End meeting for everyone
    const handleEndCall = async () => {
        if (!call) return;
        if (confirm("End meeting for everyone?")) {
            await call.endCall();
            router.replace("/contacts");
            localStorage.removeItem(`joined-${call.id}`);
        }
    };

    // Redirect user when the call ends
    useEffect(() => {
        if (!call) return;

        // call.join().catch(() => { });

        const handleCallEnded = async () => {
            await call.leave();
            router.replace("/contacts");
        };

        call.on("call.session_participant_left", handleCallEnded);
        call.on("call.ended", handleCallEnded);


        return () => {
            call.off("call.ended", handleCallEnded);
            call.off("call.session_participant_left", handleCallEnded);
        };
    }, [call]);

    const CallLayouts = () => {
        switch (layout) {
            case 'grid':
                return <PaginatedGridLayout />
            case 'speaker-left':
                return <SpeakerLayout participantsBarPosition="right" />
            case 'speaker-right':
                return <SpeakerLayout participantsBarPosition="left" />
            default:
                return <SpeakerLayout participantsBarPosition="right" />
        }
    }

    return (
        <section className='relative h-screen w-full overflow-hidden pt-4'>
            <div className='relative flex size-full items-center justify-center'>
                <div className='flex size-full max-w-[1000px]'>
                    <CallLayouts />
                </div>

            </div>
            <div className='fixed bottom-0 flex w-full items-center justify-center gap-5 flex-wrap'>
                <CallControls
                    onLeave={() => handleEndCall()} />
            </div>
        </section>
    )
}

export default CallRoom;