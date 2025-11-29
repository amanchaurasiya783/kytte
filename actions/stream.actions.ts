// Generate Stream authentication token for video calls
"use server";
import { auth } from "@/server/auth";
import { StreamClient } from "@stream-io/node-sdk";

const apiKey = process.env.NEXT_PUBLIC_STREAM_API_KEY!;
const apiSecret = process.env.STREAM_SECRET_KEY!;

export const tokenProvider = async (): Promise<string> => {
    try {
        if (!apiKey) throw new Error("Stream API key is not defined");
        if (!apiSecret) throw new Error("Stream secret is not defined");

        const session = await auth();
        if (!session?.user?.id) {
            console.warn("User not authenticated — returning empty token");
            return "";
        }

        const userId = session.user.id;
        const client = new StreamClient(apiKey, apiSecret);

        const exp = Math.floor(Date.now() / 1000) + 60 * 60;
        const issuedAt = Math.floor(Date.now() / 1000) - 60;
        const token = client.createToken(userId, exp, issuedAt);

        return token;
    } catch (error) {
        console.error("Error generating Stream token:", error);
        return "";
    }
};
