import next from "next";
import { createServer } from "node:http";
import { Types } from "mongoose";
import { Server as SocketServer } from "socket.io";
import { handleUserConversations } from "./api/handlers/userHandler.js";
import { handleNewMessage } from "./api/handlers/messageHandler.js";

const dev = process.env.NODE_ENV !== 'production';
const port = parseInt(process.env.PORT || '3000', 10);
const hostname = 'localhost';

// create app
const app = next({ dev, hostname, port });
const handler = app.getRequestHandler();

let connectedUsers: { [userId: string]: string } = {}; // Store connected users

app.prepare().then(() => {
    // Create HTTP server
    const httpServer = createServer((req, res) => {
        // Handle Next.js pages and API routes
        return handler(req, res);
    });

    // Initialize Socket.io
    const io = new SocketServer(httpServer, {
        path: '/api/socket', // Custom socket path
        cors: {
            origin: '*',
            methods: ['GET', 'POST'],
        }
    });

    // Socket.io connection handler
    io.on('connection', (socket) => {

        // on disconnect event
        socket.on('disconnect', () => {
            if ((socket as any).userId) {
                // Remove user from connectedUsers when disconnected
                delete connectedUsers[(socket as any).userId];
                io.emit("user:status", { userId: (socket as any).userId, status: false })
                console.log('👤 User disconnected:', (socket as any).email);
            }
            console.log('❌ Socket disconnected:', socket.id);
        });

        // Emit all connected users' status
        socket.on("allUsersRequest:status", (contactIds: string[]) => {
            const userStatuses = contactIds.map(contactId => ({
                contactId,
                status: !!connectedUsers[contactId] // true if user is connected
            }));
            io.emit("allUsers:status", userStatuses);
        });

        // Register user event
        socket.on('register-user', async (userId: string) => {
            try {
                console.log(`🔗 Registering user with ID: ${userId}`);

                if (userId) {
                    connectedUsers[userId] = socket.id;
                    (socket as any).userId = userId; // Store email address in socket instance
                    io.emit("user:status", { userId, status: true });
                    console.log('👤 User registered : ', userId);
                    console.log('Connected users: =================', connectedUsers);

                    const allConversationsUserParticipated = await handleUserConversations(new Types.ObjectId(userId));
                    allConversationsUserParticipated && allConversationsUserParticipated.forEach((convId) => {
                        socket.join(`conversation_${convId}`);
                    })

                    // user Join a personal room
                    socket.join(`user_${userId}`);
                } else {
                    throw new Error('❌ User ID is required for registration');
                }
            } catch (error) {
                console.log("Error on register user socket : ", error);
            }
        });

        socket.on('join-room', (conversationId) => {
            socket.join(`conversation_${conversationId}`);
            console.log(`✅✅ User ${socket.id} joined conversation_${conversationId}`);
        });

        // Handle private messages
        socket.on('private-message', async (data, callback) => {
            try {
                const { conversationId: to, content: message } = data.message;
                const from = (socket as any).userId;

                if (!to || !message || !from) {
                    console.error('❌ aaaaaaaaaaInvalid private message data:', data);
                    return callback({ success: false, message: 'Invalid data', messageId: Date.now() });
                }

                // Create a new message object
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

                // Emit the private message to the specific user room
                socket.broadcast.to(`conversation_${to}`).emit('new-private-message', newMessage);

                await handleNewMessage(newMessage);

                // Call the callback with success
                callback({ success: true, message: "Message sent successfully" });
            } catch (error) {
                callback({ success: false, message: (error as Error).message });
            }
        });

        // Handle user typing status
        socket.on('user-typing', (data: { to: string; isTyping: boolean }) => {
            const { to, isTyping } = data;
            if (!to || !isTyping) {
                console.error('❌ Invalid private message data at Typing :', data);
                return;
            }

            if (!(socket as any).userId) {
                console.error('❌ Unauthorized: User ID not registered');
                return;
            }

            // Emit the private message to the specific user room
            io.to(`conversation_${to}`).emit('user-typing', { from: (socket as any).userId, to, isTyping });
        });

        // Handle general messages
        socket.on('error', (err) => {
            console.error('Socket error:', err);
        });

        // Test event
        socket.emit('welcome', { message: 'Connected to server' });
    });

    // Start the combined server
    httpServer.listen(port, () => {
        console.log(`🚀 Next.js ready on http://${hostname}:${port}`);
        console.log(`🔌 Socket.io running on ws://${hostname}:${port}/api/socket`);
    });
}).catch((err) => {
    console.error('❌ Server failed to start:', err);
    process.exit(1);
});