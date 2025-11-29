// Message document schema
import mongoose, { Document, model, Model, Schema, Types } from "mongoose";

export interface MessageDocument extends Document {

}

const MessageSchema: Schema = new Schema(
    {
        conversationId: {
            type: Types.ObjectId,
            ref: "conversations",
            required: true
        },
        sender: { type: Types.ObjectId, ref: "users" },
        content: { type: String },
        messageType: {
            type: String,
            enum: ["text", "image", "file", "audio", "video"],
            default: "text",
        },
        fileURL: { type: String },
        status: {
            type: String,
            enum: ["sent", "delivered", "read"],
            default: "sent"
        },
        seenBy: [
            {
                user: { type: Types.ObjectId, ref: 'users' },
                seenAt: { type: Date, default: Date.now }
            }],
        deliveredTo: [
            {
                user: { type: Types.ObjectId, ref: 'users' },
                deliveredAt: { type: Date, default: Date.now }
            }],
        timeStamp: { type: Date, default: Date.now },
    },
    { timestamps: true }
)

const MessageCollection: Model<MessageDocument> = mongoose.models.messages || model<MessageDocument>('messages', MessageSchema);

export default MessageCollection;