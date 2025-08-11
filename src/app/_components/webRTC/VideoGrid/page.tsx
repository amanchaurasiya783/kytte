"use client";
import { VideoParticipant } from '../VideoParticipant/page';
import { type Participant } from '../useWebRTC';

interface VideoGridProps {
    participants: Participant[];
    viewMode: 'grid' | 'speaker';
    selectedParticipant: string | null;
    onSelectParticipant: (id: string) => void;
}

export const VideoGrid = ({
    participants,
    viewMode,
    selectedParticipant,
    onSelectParticipant
}: VideoGridProps) => {
    const localParticipant = participants.find(p => p.isMe);
    const remoteParticipants = participants.filter(p => !p.isMe);

    if (viewMode === 'speaker') {
        const speaker = selectedParticipant
            ? participants.find(p => p.id === selectedParticipant)
            : remoteParticipants[0] || localParticipant;

        return (
            <div className="w-full h-full flex items-center justify-center">
                {speaker && (
                    <VideoParticipant
                        participant={speaker}
                        isLarge
                        onClick={() => onSelectParticipant(speaker.id)}
                    />
                )}
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-4">
            {localParticipant && (
                <VideoParticipant
                    participant={localParticipant}
                    onClick={() => onSelectParticipant(localParticipant.id)}
                />
            )}
            {remoteParticipants.map(participant => (
                <VideoParticipant
                    key={participant.id}
                    participant={participant}
                    onClick={() => onSelectParticipant(participant.id)}
                />
            ))}
        </div>
    );
};