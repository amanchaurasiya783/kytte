"use client";
import { useEffect, useRef } from 'react';
import { type Participant } from '../useWebRTC';
import {
    MicrophoneIcon as MicOffIcon,
    VideoCameraSlashIcon as VideoOffIcon,
} from '@heroicons/react/24/outline'

interface VideoParticipantProps {
    participant: Participant;
    isLarge?: boolean;
    onClick?: () => void;
}

export const VideoParticipant = ({ participant, isLarge = false, onClick }: VideoParticipantProps) => {
    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        if (videoRef.current && participant.stream) {
            videoRef.current.srcObject = participant.stream;
        }
    }, [participant.stream]);

    return (
        <div
            className={`relative ${isLarge ? 'w-full h-full' : 'w-64 h-48'} bg-gray-800 rounded-lg overflow-hidden`}
            onClick={onClick}
        >
            {participant.stream ? (
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted={participant.isMe}
                    className="w-full h-full object-cover"
                />
            ) : (
                <div className="w-full h-full flex items-center justify-center bg-gray-700">
                    <div className="w-20 h-20 rounded-full bg-gray-600 flex items-center justify-center">
                        <span className="text-2xl text-white">
                            {participant.name.charAt(0).toUpperCase()}
                        </span>
                    </div>
                </div>
            )}

            <div className="absolute bottom-2 left-2 right-2 bg-black bg-opacity-50 p-2 rounded">
                <div className="flex items-center">
                    <span className="text-white text-sm font-medium truncate">
                        {participant.name}
                        {participant.isMe && ' (You)'}
                        {participant.isHost && ' 👑'}
                    </span>
                    <div className="ml-auto flex space-x-1">
                        {!participant.audioOn && (
                            <span className="bg-red-500 rounded-full p-1">
                                <MicOffIcon className="w-3 h-3 text-white" />
                            </span>
                        )}
                        {!participant.videoOn && (
                            <span className="bg-red-500 rounded-full p-1">
                                <VideoOffIcon className="w-3 h-3 text-white" />
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};