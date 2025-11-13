"use client";
import type { Call } from '@stream-io/video-react-sdk';
import React from 'react';

interface MeetingCallProps {
    call: Call;
}

const RecentMeetingListCard: React.FC<MeetingCallProps> = ({ call }) => {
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
        <li key={callId} className="px-4 py-4 sm:px-6 hover:bg-gray-50 transition">
            <div className="flex items-center justify-between">
                <div className="flex items-center">
                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-blue-600 truncate">
                            <a href={link}>{title}</a>
                        </p>
                        <div className="mt-1 flex flex-col sm:flex-row sm:flex-wrap sm:mt-0 sm:space-x-6">
                            <div className="flex items-center text-sm text-gray-500">
                                <svg className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                                </svg>
                                {startsAt?.toLocaleString()}
                            </div>
                            <div className="flex items-center text-sm text-gray-500 mt-2 sm:mt-0">
                                <svg className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                                </svg>
                                {duration}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </li>
    )
}

export default RecentMeetingListCard