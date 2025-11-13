import MessageCollection from "@/lib/messageModal";
import { getMongoClient } from "@/server/dbConnect";
import { NextResponse, type NextRequest } from "next/server";

export const GET = async (req: NextRequest) => {
    try {
        const conversationId = await req.nextUrl.searchParams.get("conversationId");
        if (!conversationId) throw new Error("ConversationId is not present or Invalid");
        const client = await getMongoClient();
        client.db();
        const allMessages = await MessageCollection
            .find({ conversationId: conversationId })
            .sort({ createdAt: 1 })
            .lean();
        return NextResponse.json({ success: true, messages: allMessages }, { status: 200 });
    } catch (error) {
        console.log("Error on message GET API : ", error);
        return NextResponse.json({ success: false, message: "Server Error at Message API", error: String(error) }, { status: 500 })

    }
}