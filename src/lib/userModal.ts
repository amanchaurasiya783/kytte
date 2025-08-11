import mongoose, { Schema, Document, mongo } from "mongoose";

export interface UserDocument extends Document {
  name?: string;
  email?: string;
  emailVerified?: boolean;
  role?: string;
  image?: string;
  contacts?: mongoose.Types.ObjectId[];
  phone?: string;
  isDeleted?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const UserSchema: Schema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    emailVerified: { type: Boolean },
    role: {
      type: String,
      enum: ["admin", "user", "beyonder"],
      default: "user",
    },
    image: { type: String },
    contacts: [{ type: Schema.Types.ObjectId, ref: "users"}],
    phone: { type: String },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

const UserCollection: mongoose.Model<UserDocument> = mongoose.models.users || mongoose.model<UserDocument>('users', UserSchema)

export default UserCollection;