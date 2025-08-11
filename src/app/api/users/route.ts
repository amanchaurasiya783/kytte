import { getMongoClient } from "@/server/dbConnect";
import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/server/auth";
import UserCollection from "@/lib/userModal";
import mongoose from "mongoose";

export const GET = async (req: NextRequest) => {
    try {
        const {searchParams} = new URL(req.url);
        const searchString = searchParams.get('q');

        if (!searchString) {
            throw new Error("No Input Provided!");
        }
        if (searchString.length < 3) {
            throw new Error("Input is too short");
        }
        if (searchString.length > 20) {
            throw new Error("Input is too long");
        }

        // Connect to MongoDB
        const client = await getMongoClient();
        const database = client.db();
        const UsersCollection = database.collection("users");
        
        const searchPattern = new RegExp(searchString, "i");

        const matchedUsers = await UsersCollection.find({
            $or: [
                { name: { $regex: searchPattern } },
                { email: { $regex: searchPattern } }
            ]
        }).project({
            name: 1,
            email: 1,
            image: 1,
            _id: 1
        }).toArray();

        console.log("match user : ", matchedUsers);
        
        

        if (!matchedUsers || matchedUsers.length === 0) return new NextResponse(JSON.stringify("No User Found!"), {status: 200, headers: {"Content-Type" : "application/json"}});

        return new NextResponse(JSON.stringify(matchedUsers), {status: 200, headers: {"Content-Type" : "application/json"}})

    } catch (error) {
        console.error("Error fetching users:", error);
        const errorMessage = error instanceof Error ? error.message : "Failed to fetch users";
        return new NextResponse(
            JSON.stringify({ error: errorMessage }),
            {
                status: 500,
                headers: {
                    "Content-Type": "application/json",
                },
            })
        
    }
}

export const PATCH = async (req: NextRequest) => {
    try {
        const session = await auth();
        if (!session) {
            return new NextResponse(
                JSON.stringify({ error: "User not authenticated" }),
                { status: 401, headers: { "Content-Type": "application/json" } }
            );
        }
        
        const contactId = await req.json();;
        console.log("Contact ID: ", contactId);
        
        
        if (!contactId || !mongoose.Types.ObjectId.isValid(contactId)) {
            return new NextResponse(
                JSON.stringify({ error: "Missing contact ID" }),
                { status: 400, headers: { "Content-Type": "application/json" } }
            );
        }

        const contactObjectId = new mongoose.Types.ObjectId(contactId);

        const client = await getMongoClient();
        client.db();
        
        const result = await UserCollection.updateOne(
            { email: session.user.email },
            { $addToSet: { contacts: contactObjectId } },
            {$set: { updatedAt: new Date() }}
        );

        if (result.matchedCount === 0) {
            return new NextResponse(
                JSON.stringify({ error: "User not found" }),
                { status: 404, headers: { "Content-Type": "application/json" } }
            );
        }

        return NextResponse.json(
            { success: true, result },
            { status: 200, headers: { "Content-Type": "application/json" } }
        );
    } catch (error) {
        console.error("Error updating contacts:", error);
        const errorMessage = error instanceof Error ? error.message : "Failed to update contacts";
        return new NextResponse(
            JSON.stringify({ error: errorMessage }),
            { status: 500, headers: { "Content-Type": "application/json" } }
        );   
    }
}