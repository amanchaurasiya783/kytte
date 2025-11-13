"use client";
import type { Call } from '@stream-io/video-react-sdk';
import React from 'react';
import { useRouter } from 'next/navigation';

interface MeetingCallProps {
    call: Call;
}

const UpComingListCard: React.FC<MeetingCallProps> = ({ call }) => {
    const router = useRouter();
    const callId = call.id;
    const custom = call.state?.custom || {};
    const title = custom?.title || "Untitled Meeting";
    const startsAtRaw =
        call.state?.startsAt || call.state?.custom?.startsAt;
    const startsAt = startsAtRaw ? new Date(startsAtRaw) : null;
    const duration = custom?.duration
        ? `${custom.duration} mins`
        : "N/A";
    const link = custom?.link || "#";

    return (
        <li key={call.id} className="px-4 py-4 sm:px-6 hover:bg-gray-50 transition">
            <div className="flex items-center justify-between">
                <div className="flex items-center">
                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-blue-600 truncate">
                            <a href={link} target='blank'>{title}</a>
                        </p>
                        <div className="mt-1 flex items-center text-sm text-gray-500">
                            <time dateTime={startsAt?.toLocaleString()}>{startsAt?.toLocaleString()}</time>
                            <span className="mx-1">-</span>
                            <time dateTime={duration}>{duration}</time>
                        </div>
                    </div>
                </div>
                <div>
                    <button onClick={() => router.push(`/meetings/${callId}/room`)} className="cursor-pointer inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-full shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition">
                        Join
                    </button>
                </div>
            </div>
        </li>
    )
}

export default UpComingListCard;