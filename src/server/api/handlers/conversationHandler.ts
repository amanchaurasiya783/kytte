// Handle conversation creation/update
import { findOrCreateConversation, updateLastMessageInConversation } from "../services/conversationService.js";

export const handleNewConversation = async (msg: any) => {
    try {
        const conversation = await findOrCreateConversation(msg);
    } catch (error) {
        console.log("Error on conversation handler : ", error);
    }
}

export const handleUpdateConversation = async (message: any) => {
    try {
        const updatedConvo = await updateLastMessageInConversation(message);
        if (!updatedConvo) throw new Error("No Conversation is updated !");
        return { success: true };
    } catch (error) {
        console.log("Error on conversation lastMessage update handler : ", error);
        return { success: false };
    }
}