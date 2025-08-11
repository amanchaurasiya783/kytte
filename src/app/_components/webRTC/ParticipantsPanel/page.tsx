"use client";
import {
    MicrophoneIcon as MicIcon,
    NoSymbolIcon as MicOffIcon,
    EllipsisVerticalIcon as MoreVerticalIcon
} from '@heroicons/react/24/outline';

import { type Participant } from '../useWebRTC';

interface ParticipantsPanelProps {
    participants: Participant[];
    onClose: () => void;
}

export const ParticipantsPanel = ({ participants, onClose }: ParticipantsPanelProps) => {
    return (
        <div className="w-full h-full bg-gray-800 border-l border-gray-700 flex flex-col">
            {/* Panel header */}
            <div className="p-3 border-b border-gray-700 flex justify-between items-center">
                <h3 className="font-medium">
                    Participants ({participants.length})
                </h3>
                <button
                    onClick={onClose}
                    className="text-gray-400 hover:text-white"
                >
                    &times;
                </button>
            </div>

            {/* Participants list */}
            <div className="flex-1 overflow-y-auto">
                <div className="divide-y divide-gray-700">
                    {participants.map(participant => (
                        <div key={participant.id} className="p-3 flex items-center">
                            <div className="relative">
                                <img
                                    src={participant.avatar}
                                    alt={participant.name}
                                    className="w-10 h-10 rounded-full bg-gray-600 object-cover"
                                    onError={(e) => {
                                        (e.target as HTMLImageElement).src = 'https://www.gravatar.com/avatar/default?s=200&d=mp';
                                    }}
                                />
                                {participant.audioOn ? (
                                    <div className="absolute -bottom-1 -right-1 bg-green-500 rounded-full p-1">
                                        <MicIcon className="w-3 h-3 text-white" />
                                    </div>
                                ) : (
                                    <div className="absolute -bottom-1 -right-1 bg-gray-500 rounded-full p-1">
                                        <MicOffIcon className="w-3 h-3 text-white" />
                                    </div>
                                )}
                            </div>
                            <div className="ml-3 flex-1">
                                <div className="flex items-center">
                                    <span className="text-sm font-medium truncate">
                                        {participant.name}
                                        {participant.isMe && ' (You)'}
                                        {participant.isHost && ' 👑'}
                                    </span>
                                </div>
                                <div className="text-xs text-gray-400">
                                    {participant.videoOn ? 'Video on' : 'Video off'}
                                </div>
                            </div>
                            {!participant.isMe && (
                                <button
                                    className="text-gray-400 hover:text-white p-1"
                                    onClick={() => {
                                        // Add participant-specific actions (mute, remove, etc.)
                                    }}
                                >
                                    <MoreVerticalIcon className="w-5 h-5" />
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Optional footer with actions */}
            <div className="p-3 border-t border-gray-700">
                <button className="w-full py-2 px-4 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm">
                    Invite people
                </button>
            </div>
        </div>
    );
};