import ConversationCollection from "@/lib/conversationModal";
import { auth } from "@/server/auth";
import { getMongoClient } from "@/server/dbConnect";
import { isValidObjectId, Types } from "mongoose";
import { NextRequest, NextResponse } from "next/server";

export const POST = async (req: NextRequest) => {
    try {
        const client = await getMongoClient();
        client.db();
        const session = await auth();
        const userId = session?.user.id;
        if (!userId) throw new Error("User Authentication Failed. Try Login First !");
        const searchParams = req.nextUrl.searchParams;
        const contactId = searchParams.get("contactId");
        if (!contactId) return NextResponse.json("Reciver Contact ID Required", { status: 400 })
        if (!isValidObjectId(contactId)) return NextResponse.json({ success: false, message: "Invalid Contact ID" }, { status: 401 });

        let conversation = await ConversationCollection.findOne({ "participants.user": { $all: [new Types.ObjectId(userId), new Types.ObjectId(contactId)] }, type: "private" });

        if (!conversation) {
            conversation = await ConversationCollection.create({
                type: "private",
                participants: [{ user: new Types.ObjectId(userId) }, { user: new Types.ObjectId(contactId) }],
                createdBy: userId,
            })
        }

        return NextResponse.json({ success: true, conversationId: conversation._id }, { status: 200 });

    } catch (error) {
        console.log("Error on finding or creating new Conversation API in /api/conversation : ", error);
        return NextResponse.json({ success: false, message: "Server error : ", error: String(error) }, { status: 500 });
    }
}