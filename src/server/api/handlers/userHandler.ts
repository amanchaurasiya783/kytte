// Fetch user's conversations
import type { Types } from "mongoose";
import { allConversationsOfUser } from "../services/userServices.js";

export const handleUserConversations = async (userId: Types.ObjectId) => {
    try {
        const conversations = await allConversationsOfUser(userId);
        return conversations;
    } catch (error) {
        console.log("Error on handleUserConversations : ", error);
        return [];
    }
}