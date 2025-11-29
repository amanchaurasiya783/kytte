"use client"
import React from "react";
import { Phone, PhoneOff, Video } from "lucide-react";
import type { Call } from "@stream-io/video-react-sdk";
import { useRouter } from "next/navigation";

export const MyIncomingCallUI = ({ call }: { call: Call }) => {
    const router = useRouter();

    //cancelling incoming call
    const handleCancelCall = async () => {
        // await call.reject();
        await call.leave({ reject: true, reason: "decline" });
    }

    // accepting incoming call
    const handleAcceptCall = async () => {
        await call.join();
        console.log("routing receiver ...");

        router.push(`/contacts/${call.id}`);
    }

    return (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm text-center animate-in fade-in zoom-in">
                <Video className="mx-auto w-12 h-12 text-blue-600" />
                <h2 className="text-xl font-semibold mt-4 text-gray-800">Incoming Video Call</h2>
                <p className="text-gray-600 mt-1">{call.state.custom.createdBy || "Unknown User"}</p>

                <div className="flex items-center gap-4 mt-6 justify-center">
                    <button className="bg-red-500 text-white cursor-pointer p-4 rounded-full shadow hover:bg-red-600 transition">
                        <PhoneOff className="w-6 h-6" onClick={handleCancelCall} />
                    </button>
                    <button className="bg-blue-600 text-white cursor-pointer p-4 rounded-full shadow hover:bg-blue-700 transition">
                        <Phone className="w-6 h-6" onClick={handleAcceptCall} />
                    </button>
                </div>
            </div>
        </div>
    );
};