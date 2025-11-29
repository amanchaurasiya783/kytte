// Find or create conversations and update messages
import type { ConversationDocument } from "../../../lib/conversationModal.js";
import ConversationCollection from "../../../lib/conversationModal.js";
import type { Types } from "mongoose";

interface CreateConversationInput {
    type: 'private' | 'group';
    participants: Types.ObjectId[];
    groupName?: string;
    groupImage?: string;
    groupDescription?: string;
    createdBy: Types.ObjectId;
    lastMessage: Types.ObjectId;
    roomName?: string;
}

export const findOrCreateConversation = async (
    data: CreateConversationInput
): Promise<ConversationDocument | null> => {
    try {
        let conversation: ConversationDocument | null = null;

        if (data.roomName) {
            conversation = await ConversationCollection.findOneAndUpdate({ _id: data.roomName }, { $set: { lastMessage: data.lastMessage } }, { new: true });
            return conversation;
        }

        if (data.type === "private") {
            conversation = await ConversationCollection.findOne({ type: "private", participants: { $all: data.participants, $size: data.participants.length } })
        }

        if (conversation) {
            conversation.lastMessage = data.lastMessage;
            await conversation.save();
            return conversation;
        }

        const newConversation = await ConversationCollection.create({
            type: data.type,
            participants: data.participants,
            groupImage: data.groupImage,
            groupName: data.groupName,
            groupDescription: data.groupDescription,
            createdBy: data.createdBy,
            lastMessage: data.lastMessage
        })
        return newConversation;
    } catch (error) {
        console.error("Error creating/finding conversation : ", error);
        return null;
    }
};

export const updateLastMessageInConversation = async (message: any) => {
    try {
        const updatedConversation = await ConversationCollection.findByIdAndUpdate(
            message.conversationId,
            { $set: { lastMessage: message._id } },
            { new: true }
        );
        return updatedConversation;
    } catch (error) {
        console.error("Error updating conversation last message: ", error);
        return null;
    }
};