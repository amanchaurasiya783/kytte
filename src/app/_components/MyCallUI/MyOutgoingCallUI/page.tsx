"use client";
import React, { useEffect } from "react";
import { PhoneOff, Video } from "lucide-react";
import { Call, CallingState, useCallStateHooks } from "@stream-io/video-react-sdk";
import { useRouter } from "next/navigation";

export const MyOutgoingCallUI = ({ call }: { call: Call }) => {
    const router = useRouter();
    const { useCallCallingState } = useCallStateHooks();
    const callingState = useCallCallingState();

    useEffect(() => {
        if (!call) return;

        const handleAcceptedCall = async () => {
            // Only join if not already joined or joining
            if (callingState !== CallingState.JOINED && callingState !== CallingState.JOINING) {
                await call.join();
                console.log("routing caller ...");
                router.push(`/contacts/${call.id}`);
            }
        };

        const handleRejectedCall = () => {
            // Handle rejection
        };

        call.on("call.accepted", handleAcceptedCall);
        call.on("call.rejected", handleRejectedCall);

        return () => {
            call.off("call.accepted", handleAcceptedCall);
            call.off("call.rejected", handleRejectedCall);
        };
    }, [call, callingState, router]);

    const handleCancelCall = async () => {
        await call.leave({ reject: true, reason: "cancel" });
    };

    return (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm text-center">
                <Video className="mx-auto w-12 h-12 text-blue-600" />
                <h2 className="text-xl font-semibold mt-4 text-gray-800">
                    Calling...
                </h2>
                <p className="text-gray-600 mt-1">
                    {call?.state.custom.otherUser?.name || "Ringing"}
                </p>
                <div className="flex items-center gap-4 mt-6 justify-center">
                    <button
                        className="bg-red-500 text-white p-4 rounded-full shadow hover:bg-red-600 transition"
                        onClick={() => handleCancelCall()}
                    >
                        <PhoneOff className="w-6 h-6" />
                    </button>
                </div>
            </div>
        </div>
    );
};