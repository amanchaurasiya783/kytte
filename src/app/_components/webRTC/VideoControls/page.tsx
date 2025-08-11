"use client";

import {
    MicrophoneIcon as MicIcon,
    MicrophoneIcon as MicOffIcon,
    VideoCameraIcon as VideoIcon,
    VideoCameraSlashIcon as VideoOffIcon,
    WindowIcon as ScreenShareIcon,
    XCircleIcon as StopScreenShareIcon,
    UsersIcon,
    ChatBubbleLeftRightIcon as MessageSquareIcon,
    EllipsisVerticalIcon as MoreVerticalIcon,
    PhoneXMarkIcon as LeaveIcon,
    PaperAirplaneIcon as SendIcon,
    FaceSmileIcon as SmileIcon,
    PaperClipIcon as PaperclipIcon
} from '@heroicons/react/24/outline'

interface VideoControlsProps {
    isMicOn: boolean;
    isVideoOn: boolean;
    isSharing: boolean;
    onToggleMute: () => void;
    onToggleVideo: () => void;
    onToggleScreenShare: () => void;
    onLeave: () => void;
}

export const VideoControls = ({
    isMicOn,
    isVideoOn,
    isSharing,
    onToggleMute,
    onToggleVideo,
    onToggleScreenShare,
    onLeave
}: VideoControlsProps) => {
    return (
        <div className="bg-gray-800 p-4 flex items-center justify-center space-x-6">
            <button
                onClick={onToggleMute}
                className={`p-3 rounded-full ${!isMicOn ? 'bg-red-500' : 'bg-gray-700'} hover:bg-opacity-80 transition`}
                aria-label={!isMicOn ? 'Unmute' : 'Mute'}
            >
                {!isMicOn ? (
                    <MicOffIcon className="w-6 h-6 text-white" />
                ) : (
                    <MicIcon className="w-6 h-6 text-white" />
                )}
            </button>

            <button
                onClick={onToggleVideo}
                className={`p-3 rounded-full ${!isVideoOn ? 'bg-red-500' : 'bg-gray-700'} hover:bg-opacity-80 transition`}
                aria-label={isVideoOn ? 'Turn off video' : 'Turn on video'}
            >
                {isVideoOn ? (
                    <VideoIcon className="w-6 h-6 text-white" />
                ) : (
                    <VideoOffIcon className="w-6 h-6 text-white" />
                )}
            </button>

            <button
                onClick={onToggleScreenShare}
                className={`p-3 rounded-full ${isSharing ? 'bg-blue-500' : 'bg-gray-700'} hover:bg-opacity-80 transition`}
                aria-label={isSharing ? 'Stop sharing' : 'Share screen'}
            >
                {isSharing ? (
                    <StopScreenShareIcon className="w-6 h-6 text-white" />
                ) : (
                    <ScreenShareIcon className="w-6 h-6 text-white" />
                )}
            </button>

            <button
                onClick={onLeave}
                className="p-3 rounded-full bg-red-500 hover:bg-red-600 transition"
                aria-label="Leave meeting"
            >
                <LeaveIcon className="w-6 h-6 text-white" />
            </button>
        </div>
    );
};