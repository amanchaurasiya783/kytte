import type { Call } from '@stream-io/video-react-sdk';
import React, { useState, useEffect } from 'react'
import { DeleteIcon, Calendar1, Clock, Video, PlayCircle } from "lucide-react";
import { useRouter } from 'next/navigation';
import { useGetCalls } from 'hooks/useGetCalls';

interface MeetingCardProps {
    call: Call;
}

const handleCallDelete = async (call: Call) => {
    try {
        await call.delete({ hard: false });
        console.log("Meeting deleted:", call.id);
    } catch (err) {
        console.error("Failed to delete call:", err);
    }
};

const MeetingCard: React.FC<MeetingCardProps> = ({ call }) => {
    const router = useRouter();
    const { recCallIdURL } = useGetCalls();
    const callId = call.id;
    const custom = call.state?.custom || {};
    const title = custom?.title || "Untitled Meeting";
    const description = custom?.description || "No description";
    const startsAtRaw =
        call.state?.startsAt || call.state?.custom?.startsAt;
    const startsAt = startsAtRaw ? new Date(startsAtRaw) : null;
    const duration = custom?.duration
        ? `${custom.duration} mins`
        : "N/A";
    const link = custom?.link || "#";
    const isUpcoming = startsAt
        ? startsAt > new Date()
        : false;
    const [callRecURL, setCallRecURL] = useState("");

    useEffect(() => {
        if (recCallIdURL[callId]) setCallRecURL(recCallIdURL[callId]);
    }, [recCallIdURL, callId]);
    return (
        <li
            key={callId}
            className="block px-4 py-4 sm:px-6 w-full hover:bg-gray-50 transition"
        >
            <div className="flex items-center justify-between cursor-pointer" onClick={() => router.push(link)}>
                <div>
                    <p className="text-sm font-medium text-blue-600 truncate">
                        {title}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                        {description}
                    </p>
                </div>

                <div className="flex gap-2 items-center">
                    <span
                        className={`px-2 py-0.5 text-xs font-semibold rounded-full ${isUpcoming
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-800"
                            }`}
                    >
                        {isUpcoming ? "Upcoming" : "Completed"}
                    </span>

                    {/* <button
                            type="button"
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                if (typeof call.delete === "function")
                                    void handleCallDelete(call);
                            }}
                            className="cursor-pointer"
                        >
                            <DeleteIcon size={18} color="red" />
                        </button> */}
                </div>
            </div>

            <div className="mt-2 sm:flex sm:justify-between">
                <div className="sm:flex sm:items-center gap-6 text-sm text-gray-500">
                    <p className="flex items-center">
                        <Calendar1 className="mr-1.5 h-5 w-5 text-gray-400" />
                        {startsAt
                            ? startsAt.toLocaleString()
                            : "Date not set"}
                    </p>
                    <p className="flex items-center">
                        <Clock className="mr-1.5 h-5 w-5 text-gray-400" />
                        {duration}
                    </p>
                </div>

                <div className="flex items-center gap-4 mt-2 sm:mt-0">
                    <div className="flex items-center text-sm text-gray-500">
                        <Video className="mr-1.5 h-5 w-5 text-gray-400" />
                        <p>participants</p>
                    </div>

                    {/* Play Recording */}
                    {callRecURL &&
                        <button
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                window.open(callRecURL);
                            }}
                            className={"transition cursor-pointer flex items-center text-blue-600 hover:text-blue-800"}
                        >
                            <PlayCircle className="h-6 w-6" />
                        </button>
                    }

                    {/* Join Button */}
                    {isUpcoming && (
                        <button
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                window.open(`/meetings/${callId}/room`);
                            }}
                            className="px-3 py-1 text-xs font-medium rounded-md bg-blue-600 text-white hover:bg-blue-700 transition"
                        >
                            Join
                        </button>
                    )}
                </div>
            </div>
        </li>
    );
}

export default MeetingCard