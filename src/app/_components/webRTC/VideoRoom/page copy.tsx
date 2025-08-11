"use client";
import { useState } from 'react';
import { useWebRTC } from '../useWebRTC';
import { VideoGrid } from '../VideoGrid/page';
import { VideoControls } from '../VideoControls/page';
import { ChatPanel } from '../ChatPanel/page';
import { ParticipantsPanel } from '../ParticipantsPanel/page';
import { UsersIcon, ChatBubbleLeftRightIcon as MessageSquareIcon } from '@heroicons/react/24/outline';


interface VideoRoomProps {
    roomId: string;
    isOneOnOne?: boolean;
}

export const VideoRoom = ({ roomId, isOneOnOne = false }: VideoRoomProps) => {
    const [viewMode, setViewMode] = useState<'grid' | 'speaker'>('grid');
    const [selectedParticipant, setSelectedParticipant] = useState<string | null>(null);
    const [chatOpen, setChatOpen] = useState(false);
    const [participantsOpen, setParticipantsOpen] = useState(false);

    const {
        participants,
        chatMessages,
        isMuted,
        isVideoOn,
        isSharing,
        toggleMute,
        toggleVideo,
        toggleScreenShare,
        sendChatMessage,
        leaveRoom
    } = useWebRTC(roomId, isOneOnOne);

    const pinParticipant = (participantId: string) => {
        setSelectedParticipant(participantId === selectedParticipant ? null : participantId);
        setViewMode('speaker');
    };

    return (
        <div className="flex flex-col h-screen bg-gray-900 text-white">
            <div className="flex-1 flex overflow-hidden">
                <div className={`flex-1 ${chatOpen || participantsOpen ? 'lg:w-3/4' : 'w-full'} flex flex-col`}>
                    <div className="flex justify-end p-2">
                        <button
                            onClick={() => setViewMode(viewMode === 'grid' ? 'speaker' : 'grid')}
                            className="p-2 rounded-lg bg-gray-700 hover:bg-gray-600 transition"
                        >
                            {viewMode === 'grid' ? 'Speaker View' : 'Grid View'}
                        </button>
                    </div>

                    <VideoGrid
                        participants={participants}
                        viewMode={viewMode}
                        selectedParticipant={selectedParticipant}
                        onSelectParticipant={pinParticipant}
                    />
                </div>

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

            <VideoControls
                isMuted={isMuted}
                isVideoOn={isVideoOn}
                isSharing={isSharing}
                onToggleMute={toggleMute}
                onToggleVideo={toggleVideo}
                onToggleScreenShare={toggleScreenShare}
                onLeave={leaveRoom}
            />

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
        </div>
    );
};