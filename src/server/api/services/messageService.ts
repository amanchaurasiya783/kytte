// Create and save message to database
import MessageCollection from "../../../lib/messageModal.js";
import { Types } from "mongoose";

export const createNewMessage = async (message: any) => {
    try {
        const messageStructure = {
            conversationId: new Types.ObjectId(message.conversationId),
            sender: new Types.ObjectId(message.senderId),
            content: message.content,
            messageType: message.messageType || "text",
            status: message.status || "sent",
        }
        const newMessage = await MessageCollection.create(messageStructure);
        return { success: true, message: newMessage };
    } catch (error) {
        console.error("Error on createNewMessage service : ", error);
        return { success: false, message: "Message Service failed !" }
    }
}