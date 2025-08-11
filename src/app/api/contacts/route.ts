import UserCollection from "@/lib/userModal";
import { auth } from "@/server/auth";
import { getMongoClient } from "@/server/dbConnect";
import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";

export const GET = async () => {
    try {
        const session = await auth();
        const email = session?.user?.email;
        if (!email) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const client = await getMongoClient();
        client.db();

        const result = await UserCollection.findOne({ email: email }).select("contacts").populate({ path: "contacts", select: "_id email image name" }).lean();
        if (!result || !result.contacts || result.contacts.length === 0) {
            console.log("No contacts found for user:", email);
            return new NextResponse("No Contacts Found", { status: 404 });
        }
        // console.log("Fetched contacts: ", result);

        return new NextResponse(JSON.stringify(result.contacts), { status: 200, headers: { "Content-Type": "application/json" } });
    } catch (error) {
        console.log("Error fetching contacts:", error);
        return new NextResponse("Internal Server Error", { status: 500 });

    }

}

export const DELETE = async (req: NextRequest) => {
    try {
        const session = await auth();
        const email = session?.user?.email;
        if (!email) {
            return new NextResponse("Unauthorized", { status: 401 });
        }
        const client = await getMongoClient();
        client.db();
        const searchParams = req.nextUrl.searchParams;
        const contactId = searchParams.get("q");
        if (!contactId) {
            return new NextResponse("Contact ID is required", { status: 400 });
        }

        if (!ObjectId.isValid(contactId)) {
            return new NextResponse("Contact ID is invalid", { status: 400 });
        }
        const result = await UserCollection.findOneAndUpdate(
            { email: email },
            { $pull: { contacts: new ObjectId(contactId) } },
            { new: true }
        ).populate({ path: "contacts", select: "_id email image name" }).lean();
        if (!result) {
            return new NextResponse("No Contacts Found", { status: 404 });
        }
        console.log("Deleted contact: ", result.contacts);
        return new NextResponse(JSON.stringify(result.contacts), { status: 200, headers: { "Content-Type": "application/json" } });
    } catch (error) {
        console.log("Error deleting contact:", error);
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}