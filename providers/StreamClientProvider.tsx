// Stream video client provider
"use client";
import Loader from "@/app/_components/Loader/page";
import { MyCallUI } from "@/app/_components/MyCallUI/page";
import {
    StreamVideo,
    StreamVideoClient
} from "@stream-io/video-react-sdk";
import { tokenProvider } from "actions/stream.actions";
import { useSession } from "next-auth/react";
import { useEffect, useState, type ReactNode } from "react";

const apiKey = process.env.NEXT_PUBLIC_STREAM_API_KEY!;
let globalClient: StreamVideoClient | null = null;

const StreamClientProvider = ({ children }: { children: ReactNode }) => {
    const [videoClient, setVideoClient] = useState<StreamVideoClient | null>(null);
    const { data: session, status } = useSession();

    useEffect(() => {
        if (status !== "authenticated" || !session) {
            setVideoClient(null);
            return;
        }

        if (globalClient) {
            setVideoClient(globalClient);
            return;
        }

        if (!apiKey) {
            console.error("Stream API key is not defined");
            return;
        }

        const client = new StreamVideoClient({
            apiKey,
            user: {
                id: session.user.id || "anonymous",
                name: session.user.name || session.user.email || "Unknown User",
                image: session.user.image || undefined,
            },
            tokenProvider: async () => {
                const token = await tokenProvider();
                return token || "";
            },
        });

        // Set the global client instance
        globalClient = client;
        setVideoClient(client);

        return () => {
            // client.disconnectUser?.();
            // setVideoClient(null);
        };
    }, [session, status]);

    if (status === "unauthenticated") {
        return <>{children}</>;
    }

    if (status === "loading") {
        return (
            <div className="flex-center w-full h-screen">
                <Loader size="lg" className="h-full" />
            </div>
        );
    }

    if (!videoClient) {
        return (
            <div className="flex-center w-full h-screen">
                <div>Initializing video client...</div>
            </div>
        );
    }

    return <StreamVideo client={videoClient}>
        {children}
        <MyCallUI />
    </StreamVideo>;
};

export default StreamClientProvider;
