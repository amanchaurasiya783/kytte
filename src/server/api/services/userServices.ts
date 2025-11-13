// import UserCollection from "@/lib/userModal.js";
import UserCollection from "../../../lib/userModal.js";
import type { Types } from "mongoose";

export const allConversationsOfUser = async (userId: Types.ObjectId): Promise<Array<Types.ObjectId>> => {
    try {
        const user = await UserCollection.findById(userId).select("conversations");
        if (user?.conversations?.length) return user.conversations as Array<Types.ObjectId>;
        return [];
    } catch (error) {
        console.log("Error on fetching allConversationsOfUser service : ", error);
        return [];
    }
}