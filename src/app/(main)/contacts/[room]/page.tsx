"use client"
import { VideoRoom } from '@/app/_components/webRTC/VideoRoom/page';
import { useParams, useRouter } from 'next/navigation';
import { useWebRTC } from '@/app/_components/webRTC/useWebRTC';
import { useEffect } from 'react';
import { useSocket } from '@/app/context/SocketContext';

// [room]/page.tsx updates
export default function OneOnOneMeetingRoom({ params }: { params: { room: string } }) {
    const router = useRouter();
    const { socket } = useSocket();
    const { room: roomId } = useParams();
    const {
        callStatus,
        handleEndCall,
        handleIceCandidate,
        remoteSocketEmailId
    } = useWebRTC(true);

    useEffect(() => {
        if (!roomId) {
            router.push('/contacts');
            return;
        }

        // Handle ICE candidates
        socket?.on("peer:ice:candidate", handleIceCandidate);

        return () => {
            socket?.off("peer:ice:candidate", handleIceCandidate);
        };
    }, [roomId, router, socket, handleIceCandidate]);

    useEffect(() => {
        if (callStatus === 'ended') {
            const timer = setTimeout(() => {
                router.push('/contacts');
            }, 2000);
            return () => clearTimeout(timer);
        }
    }, [callStatus, router]);

    if (!roomId) {
        return <div className="text-red-500">Room ID is required</div>;
    }

    return (
        <div className="h-screen">
            <VideoRoom isOneOnOne roomId={Array.isArray(roomId) ? roomId[0] : roomId} />
            {callStatus === 'ended' && (
                <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-lg text-center">
                        <p className="text-lg">Call with {remoteSocketEmailId} has ended</p>
                        <p>Redirecting to contacts...</p>
                    </div>
                </div>
            )}
        </div>
    );
}