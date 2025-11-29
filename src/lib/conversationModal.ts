// Conversation document schema
import mongoose, { Schema, Types, Document } from "mongoose";

export interface ConversationDocument extends Document {
    type: "private" | "group";
    participants: Types.ObjectId[];
    groupName?: string;
    groupImage?: string;
    groupDescription?: string;
    lastMessage?: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const ConversationSchema: Schema = new Schema(
    {
        type: { type: String, enum: ["private", "group"], default: "private" },
        participants:
            [
                {
                    user: { type: Types.ObjectId, ref: 'User', required: true },
                    addedAt: { type: Date, default: Date.now },
                    isRemoved: {
                        removed: { type: Boolean, default: false },
                        removedAt: { type: Date } // only set when removed
                    }
                }
            ],
        groupName: { type: String },
        groupImage: { type: String },
        groupDescription: { type: String },
        lastMessage: { type: Schema.Types.ObjectId, ref: "messages" },
        createdBy: { type: Types.ObjectId, ref: "users", required: true },
        isDeleted: { type: String, enum: ["soft", "hard", "0"], default: "0" },
    },
    { timestamps: true }
)

const ConversationCollection: mongoose.Model<ConversationDocument> = mongoose.models.conversations || mongoose.model<ConversationDocument>('conversations', ConversationSchema)

export default ConversationCollection;