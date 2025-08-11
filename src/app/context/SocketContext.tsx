// context/SocketContext.tsx
"use client";

import { useSession } from "next-auth/react";
import { createContext, useContext, useEffect, useState } from "react";
import io, { Socket } from "socket.io-client";

type SocketContextType = {
    socket: typeof Socket | null;
    isConnected: boolean;
};

const SocketContext = createContext<SocketContextType>({
    socket: null,
    isConnected: false,
});

export function SocketProvider({ children }: { children: React.ReactNode }) {

    const { data: session, status } = useSession();
    const email = session?.user?.email || '';

    const [socket, setSocket] = useState<typeof Socket | null>(null);
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        const socketInstance = io(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3000", {
            path: "/api/socket",
            autoConnect: true,
            reconnectionAttempts: 5,
            reconnectionDelay: 1000,
            transports: ["websocket"], // prefer WebSocket over HTTP long-polling
        });

        const onConnect = () => {
            setIsConnected(true);
            console.log("Socket connected:", socketInstance.id);
        };

        const onDisconnect = () => {
            setIsConnected(false);
            console.log("Socket disconnected");
        };

        const onConnectError = (err: Error) => {
            console.error("Connection error:", err);
        };

        // Register the user with the socket server
        const onRegisterUser = (email: string, response: { success: boolean, message: string }) => {
            console.log('Registering user:', email);

            if (response.success) {
                console.log('User registered successfully:', response.message);
            } else {
                console.error('Failed to register user:', response.message);
            }
        }

        socketInstance.on("connect", onConnect);
        socketInstance.on("disconnect", onDisconnect);
        socketInstance.on("connect_error", onConnectError);
        socketInstance.emit('register-user', email);

        setSocket(socketInstance);

        return () => {
            socketInstance.off("connect", onConnect);
            socketInstance.off("disconnect", onDisconnect);
            socketInstance.off("connect_error", onConnectError);
            socketInstance.disconnect();
        };
    }, [email]);

    return (
        <SocketContext.Provider value={{ socket, isConnected }}>
            {children}
        </SocketContext.Provider>
    );
}

export const useSocket = () => useContext(SocketContext);