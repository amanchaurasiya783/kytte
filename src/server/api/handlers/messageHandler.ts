// Create message and update conversation
import { createNewMessage } from "../services/messageService.js";
import { handleUpdateConversation } from "./conversationHandler.js";

export const handleNewMessage = async (message: any) => {
    try {
        const newMessage = await createNewMessage(message);
        if (newMessage.success) {
            const msg = newMessage.message;
            if (msg) await handleUpdateConversation(msg);
        }
    } catch (error) {
        console.error("Error on handleNewMessage : ", error);
    }
}