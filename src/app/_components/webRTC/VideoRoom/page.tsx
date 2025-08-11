"use client";
import { useState, useEffect } from 'react';
import { useWebRTC } from '../useWebRTC';
import { VideoGrid } from '../VideoGrid/page';
import { VideoControls } from '../VideoControls/page';
import { ChatPanel } from '../ChatPanel/page';
import { ParticipantsPanel } from '../ParticipantsPanel/page';
import { UsersIcon, ChatBubbleLeftRightIcon as MessageSquareIcon } from '@heroicons/react/24/outline';
import { useRouter } from 'next/navigation';

interface VideoRoomProps {
    roomId?: string;
    isOneOnOne?: boolean;
}

export const VideoRoom = ({ roomId, isOneOnOne = false }: VideoRoomProps) => {
    const router = useRouter();
    const [viewMode, setViewMode] = useState<'grid' | 'speaker'>('grid');
    const [selectedParticipant, setSelectedParticipant] = useState<string | null>(null);
    const [chatOpen, setChatOpen] = useState(false);
    const [participantsOpen, setParticipantsOpen] = useState(false);
    const [showControls, setShowControls] = useState(true);

    const {
        participants,
        chatMessages,
        isMicOn,
        isVideoOn,
        isSharing,
        callStatus,
        callDuration,
        toggleMute,
        toggleVideo,
        toggleScreenShare,
        sendChatMessage,
        leaveRoom,
        remoteSocketEmailId
    } = useWebRTC(isOneOnOne);

    // Auto-hide controls after inactivity
    useEffect(() => {
        let timeout: NodeJS.Timeout;
        const resetTimer = () => {
            setShowControls(true);
            clearTimeout(timeout);
            timeout = setTimeout(() => setShowControls(false), 3000);
        };

        window.addEventListener('mousemove', resetTimer);
        window.addEventListener('keydown', resetTimer);
        resetTimer();

        return () => {
            clearTimeout(timeout);
            window.removeEventListener('mousemove', resetTimer);
            window.removeEventListener('keydown', resetTimer);
        };
    }, []);

    // Handle call ending
    useEffect(() => {
        if (callStatus === 'ended') {
            const timer = setTimeout(() => router.push('/contacts'), 2000);
            return () => clearTimeout(timer);
        }
    }, [callStatus, router]);

    // Auto-select participant in one-on-one mode
    useEffect(() => {
        if (isOneOnOne && participants.length > 1 && !selectedParticipant) {
            const remoteParticipant = participants.find(p => !p.isMe);
            if (remoteParticipant) {
                setSelectedParticipant(remoteParticipant.id);
                setViewMode('speaker');
            }
        }
    }, [participants, isOneOnOne, selectedParticipant]);

    const pinParticipant = (participantId: string) => {
        setSelectedParticipant(participantId === selectedParticipant ? null : participantId);
        setViewMode('speaker');
    };

    const formatDuration = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    return (
        <div className="flex flex-col h-screen bg-gray-900 text-white relative">
            {/* Status bar */}
            {callStatus === 'in-call' && (
                <div className="bg-gray-800/80 p-2 text-center text-sm">
                    <div className="flex items-center justify-center space-x-4">
                        <span className="text-green-400">● Live</span>
                        <span>{formatDuration(callDuration)}</span>
                        {isOneOnOne && remoteSocketEmailId && (
                            <span className="truncate max-w-xs">{remoteSocketEmailId}</span>
                        )}
                    </div>
                </div>
            )}

            {/* Main content area */}
            <div className="flex-1 flex overflow-hidden">
                <div className={`flex-1 ${chatOpen || participantsOpen ? 'lg:w-3/4' : 'w-full'} flex flex-col`}>
                    {showControls && (
                        <div className="flex justify-end p-2">
                            <button
                                onClick={() => setViewMode(viewMode === 'grid' ? 'speaker' : 'grid')}
                                className="p-2 rounded-lg bg-gray-700 hover:bg-gray-600 transition"
                            >
                                {viewMode === 'grid' ? 'Speaker View' : 'Grid View'}
                            </button>
                        </div>
                    )}

                    <VideoGrid
                        participants={participants}
                        viewMode={viewMode}
                        selectedParticipant={selectedParticipant}
                        onSelectParticipant={pinParticipant}
                    />
                </div>

                {/* Existing side panels - completely unchanged */}
                {(chatOpen || participantsOpen) && (
                    <>
                        {chatOpen && (
                            <ChatPanel
                                messages={chatMessages}
                                onSendMessage={sendChatMessage}
                                onClose={() => setChatOpen(false)}
                            />
                        )}
                        {participantsOpen && (
                            <ParticipantsPanel
                                participants={participants}
                                onClose={() => setParticipantsOpen(false)}
                            />
                        )}
                    </>
                )}
            </div>

            {/* Controls */}
            {showControls && (
                <VideoControls
                    isMicOn={isMicOn}
                    isVideoOn={isVideoOn}
                    isSharing={isSharing}
                    onToggleMute={toggleMute}
                    onToggleVideo={toggleVideo}
                    onToggleScreenShare={toggleScreenShare}
                    onLeave={leaveRoom}
                />
            )}

            {/* Floating buttons - unchanged */}
            <div className="absolute bottom-20 right-4 flex space-x-2">
                <button
                    onClick={() => {
                        setParticipantsOpen(!participantsOpen);
                        setChatOpen(false);
                    }}
                    className={`p-3 rounded-full ${participantsOpen ? 'bg-blue-500' : 'bg-gray-700'} hover:bg-opacity-80 transition`}
                    aria-label="Participants"
                >
                    <UsersIcon className="w-6 h-6 text-white" />
                </button>
                <button
                    onClick={() => {
                        setChatOpen(!chatOpen);
                        setParticipantsOpen(false);
                    }}
                    className={`p-3 rounded-full ${chatOpen ? 'bg-blue-500' : 'bg-gray-700'} hover:bg-opacity-80 transition`}
                    aria-label="Chat"
                >
                    <MessageSquareIcon className="w-6 h-6 text-white" />
                </button>
            </div>

            {/* Call ended overlay */}
            {callStatus === 'ended' && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
                    <div className="bg-gray-800 p-6 rounded-lg text-center">
                        <p className="text-lg mb-2">Call ended</p>
                        <p className="text-sm text-gray-400">Returning to contacts...</p>
                    </div>
                </div>
            )}
        </div>
    );
};