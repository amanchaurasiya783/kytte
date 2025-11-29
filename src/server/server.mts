// Socket.io & HTTP server - combines Next.js with real-time messaging
import next from "next";
import { createServer } from "node:http";
import { Types } from "mongoose";
import { Server as SocketServer } from "socket.io";
import { handleUserConversations } from "./api/handlers/userHandler.js";
import { handleNewMessage } from "./api/handlers/messageHandler.js";

const dev = process.env.NODE_ENV !== 'production';
const port = parseInt(process.env.PORT || '3000', 10);
const hostname = 'localhost';

const app = next({ dev, hostname, port });
const handler = app.getRequestHandler();

// Track connected users: userId -> socketId
let connectedUsers: { [userId: string]: string } = {};

app.prepare().then(() => {
    // Create HTTP server for Next.js
    const httpServer = createServer((req, res) => handler(req, res));

    // Initialize Socket.io on same HTTP server
    const io = new SocketServer(httpServer, {
        path: '/api/socket',
        cors: { origin: '*', methods: ['GET', 'POST'] }
    });

    io.on('connection', (socket) => {
        // Handle user disconnection
        socket.on('disconnect', () => {
            if ((socket as any).userId) {
                delete connectedUsers[(socket as any).userId];
                io.emit("user:status", { userId: (socket as any).userId, status: false })
                console.log('👤 User disconnected:', (socket as any).email);
            }
            console.log('❌ Socket disconnected:', socket.id);
        });

        // Query multiple users' online status
        socket.on("allUsersRequest:status", (contactIds: string[]) => {
            const userStatuses = contactIds.map(contactId => ({
                contactId,
                status: !!connectedUsers[contactId]
            }));
            io.emit("allUsers:status", userStatuses);
        });

        // Register user and join conversation rooms
        socket.on('register-user', async (userId: string) => {
            try {
                console.log(`🔗 Registering user with ID: ${userId}`);

                if (userId) {
                    connectedUsers[userId] = socket.id;
                    (socket as any).userId = userId;
                    io.emit("user:status", { userId, status: true });
                    console.log('👤 User registered : ', userId);
                    console.log('Connected users: =================', connectedUsers);

                    // Join conversation rooms
                    const conversations = await handleUserConversations(new Types.ObjectId(userId));
                    conversations && conversations.forEach((convId) => {
                        socket.join(`conversation_${convId}`);
                    })
                    socket.join(`user_${userId}`);
                } else {
                    throw new Error('❌ User ID is required for registration');
                }
            } catch (error) {
                console.log("Error on register user socket : ", error);
            }
        });

        // Join specific conversation room
        socket.on('join-room', (conversationId) => {
            socket.join(`conversation_${conversationId}`);
            console.log(`✅ User ${socket.id} joined conversation_${conversationId}`);
        });

        // Handle private messages and broadcast to conversation
        socket.on('private-message', async (data, callback) => {
            try {
                const { conversationId: to, content: message } = data.message;
                const from = (socket as any).userId;

                if (!to || !message || !from) {
                    return callback({ success: false, message: 'Invalid data', messageId: Date.now() });
                }

                const newMessage = {
                    id: data.message.id,
                    conversationId: data.message.conversationId,
                    senderId: data.message.senderId,
                    content: data.message.content,
                    messageType: data.message.messageType,
                    status: data.message.status,
                    attachments: data.message.attachments,
                    timestamp: Date.now()
                };

                socket.broadcast.to(`conversation_${to}`).emit('new-private-message', newMessage);
                await handleNewMessage(newMessage);
                callback({ success: true, message: "Message sent successfully" });
            } catch (error) {
                callback({ success: false, message: (error as Error).message });
            }
        });

        // Broadcast typing indicator to conversation
        socket.on('user-typing', (data: { to: string; isTyping: boolean }) => {
            const { to, isTyping } = data;
            if (!to || !isTyping || !(socket as any).userId) return;
            io.to(`conversation_${to}`).emit('user-typing', { from: (socket as any).userId, to, isTyping });
        });

        socket.on('error', (err) => console.error('Socket error:', err));
        socket.emit('welcome', { message: 'Connected to server' });
    });

    httpServer.listen(port, () => {
        console.log(`🚀 Next.js ready on http://${hostname}:${port}`);
        console.log(`🔌 Socket.io running on ws://${hostname}:${port}/api/socket`);
    });
}).catch((err) => {
    console.error('❌ Server failed to start:', err);
    process.exit(1);
});