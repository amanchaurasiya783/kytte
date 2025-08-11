// components/SomeComponent.tsx
"use client";

import React, { useEffect } from "react";
import { useSocket } from "@/app/context/SocketContext";

export default function SomeComponent() {
    const { socket, isConnected } = useSocket();

    useEffect(() => {
        if (!socket || !isConnected) return;

        const handleMessage = (data: any) => {
            console.log("Received message:", data);
        };

        socket.on("message", handleMessage);

        return () => {
            socket.off("message", handleMessage);
        };
    }, [socket, isConnected]);

    return <div>Connection status: {isConnected ? `Connected ${socket?.id}` : "Disconnected"}</div>;
}