"use client";
import React, { useEffect } from 'react'
import { CallControls, CallingState, CallParticipantsList, CallStatsButton, PaginatedGridLayout, SpeakerLayout, useCall, useCallStateHooks } from '@stream-io/video-react-sdk';
import Dropdown from '../Dropdown/page';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Users } from 'lucide-react';

const MeetingRoom = ({ meetingId }: { meetingId: string }) => {
    const [layout, setLayout] = React.useState<'grid' | 'speaker-left' | 'speaker-right'>('speaker-left');
    const [showParticipants, setShowParticipants] = React.useState(true);
    const call = useCall();
    const router = useRouter();
    const { data: session, status } = useSession();
    const userID = session?.user?.id;
    const hostID = call?.state.createdBy?.id;
    const { useCallCallingState } = useCallStateHooks();
    const callingState = useCallCallingState();

    if (callingState !== CallingState.JOINED) {
        return <div className='flex-center h-screen w-full'>Joining meeting...</div>
    }

    // Host-only: End meeting for everyone
    const endMeeting = async () => {
        if (!call) return;
        if (confirm("End meeting for everyone?")) {
            await call.endCall();
            router.replace("/");
            localStorage.removeItem(`joined-${call.id}`);
        }
    };


    // Redirect user when the call ends
    useEffect(() => {
        if (!call) return;

        const handleCallEnded = () => {
            router.replace("/meetings");
            localStorage.removeItem(`joined-${call.id}`);
        };

        call.on("call.session_participant_left", handleCallEnded);


        return () => {
            call.off("call.session_participant_left", handleCallEnded);
        };
    }, [call, router]);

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
                <div
                    className={`h-[calc(100vh-86px)] ml-2 flex-col bg-white shadow-lg ${showParticipants ? "flex" : "hidden"
                        }`}
                >
                    <CallParticipantsList onClose={() => setShowParticipants(false)} />
                </div>

            </div>
            <div className='fixed bottom-0 flex w-full items-center justify-center gap-5 flex-wrap'>
                <CallControls />
                <Dropdown
                    items={[
                        { label: 'Grid', onClick: () => setLayout('grid') },
                        { label: 'Speaker Left', onClick: () => setLayout('speaker-left') },
                        { label: 'Speaker Right', onClick: () => setLayout('speaker-right') },
                    ]}
                />
                <CallStatsButton />
                <button onClick={() => setShowParticipants(prev => !prev)}><Users size={20} /></button>
                <button onClick={endMeeting} disabled={userID !== hostID} className={`rounded px-3 py-1 text-white ${userID === hostID ? 'bg-red-600 hover:bg-red-700' : 'bg-gray-400 cursor-not-allowed'}`}>End Meeting</button>
            </div>
        </section>
    )
}

export default MeetingRoom