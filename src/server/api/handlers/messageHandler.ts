import { createNewMessage } from "../services/messageService.js";
import { handleUpdateConversation } from "./conversationHandler.js";

export const handleNewMessage = async (message: any) => {
    try {
        const newMessage = await createNewMessage(message);

        if (newMessage.success) {
            const message = newMessage.message;
            if (message) await handleUpdateConversation(message);
        }
    } catch (error) {
        console.error("Error on handleNewMessage : ", error);
    }
}