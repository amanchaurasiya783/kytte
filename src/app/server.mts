import { createServer } from "node:http";
import next from "next";
import { Server as SocketServer } from "socket.io";

const dev = process.env.NODE_ENV !== 'production';
const port = parseInt(process.env.PORT || '3000', 10);
const hostname = 'localhost';

// Create Next.js app
const app = next({ dev, hostname, port });
const handler = app.getRequestHandler();

let connectedUsers: { [email: string]: string } = {}; // Store connected users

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
            origin: '*', // Allow all origins for development; adjust for production
            methods: ['GET', 'POST'],
        }
    });

    // Socket.io connection handler
    io.on('connection', (socket) => {
        // Log the connection
        console.log('🔌 Socket connected:', socket.id);

        // on disconnect event
        socket.on('disconnect', () => {
            if ((socket as any).email) {
                // Remove user from connectedUsers when disconnected
                delete connectedUsers[(socket as any).email];
                io.emit("user:status", { email: (socket as any).email, status: false })
                console.log('👤 User disconnected:', (socket as any).email);
            }
            console.log('❌ Socket disconnected:', socket.id);
        });

        // Emit all connected users' status
        socket.on("allUsersRequest:status", (emails: string[]) => {
            console.log('🔍 Checking user status for:', emails);
            const userStatuses = emails.map(email => ({
                email,
                status: !!connectedUsers[email] // true if user is connected
            }));
            io.emit("allUsers:status", userStatuses);
        });

        // Register user event
        socket.on('register-user', (email: string) => {
            console.log(`🔗 Registering user with ID: ${email}`);

            if (email) {
                connectedUsers[email] = socket.id;
                (socket as any).email = email; // Store email address in socket instance
                io.emit("user:status", { email, status: true });
                console.log('👤 User registered:', email);
                console.log('Connected users: =================', connectedUsers);

                // Join a room specific to the user
                socket.join(`user_${email}`);
                console.log(`User ${email} joined room user_${email}`);
            } else {
                console.error('❌ User ID is required for registration');
            }
        });

        // Handle private messages
        socket.on('private-message', async (data: { to: string; message: string }, callback) => {
            try {
                const { to, message } = data;
                if (!to || !message) {
                    console.error('❌ Invalid private message data:', data);
                    return;
                }

                if (!(socket as any).email) {
                    console.error('❌ Unauthorized: User ID not registered');
                    return;
                }

                // Create a new message object
                const newMessage = {
                    to,
                    from: (socket as any).email,
                    message,
                    timestamp: new Date(),
                };

                // Emit the private message to the specific user room
                io.to(`user_${to}`).emit('new-private-message', newMessage);
                console.log(`📩 Private message sent from ${newMessage.from} to ${newMessage.to}:`, newMessage);

                // Call the callback with success
                callback({ success: true, message: "Message sent successfully", messageId: Date.now() });
            } catch (error) {
                callback({ success: false, message: (error as Error).message, messageId: Date.now() });
            }
        });

        socket.on("user:call", ({ to, offer, roomId }) => {
            console.log(`📞 User ${to} is being called by ${(socket as any).email} with Room Id ${roomId}`);
            if (!connectedUsers[to]) {
                console.error(`❌ User ${to} is not connected`);
                return;
            }
            // Emit the call offer to the specific user room
            io.to(`user_${to}`).emit('call:incoming', {
                from: (socket as any).id,
                fromEmail: (socket as any).email,
                offer,
                roomId,
            });
        });

        socket.on("call:accept", ({ to, toEmail, ans }) => {
            io.to(to).emit("call:accepted", { from: socket.id, fromEmail: toEmail, ans })
        })

        socket.on("call:reject", ({ to, toEmail, ans }) => {
            io.to(to).emit("call:rejected", { from: socket.id, fromEmail: toEmail, ans })
        })

        socket.on("peer:nego:needed", ({ offer, to }) => {
            console.log(`🔄 Peer negotiation needed for user ${to}`);
            if (!connectedUsers[to]) {
                console.error(`❌ User ${to} is not connected`);
                return;
            }
            // Emit the offer to the specific user room
            io.to(to).emit('peer:nego:needed', {
                from: (socket as any).id,
                offer,
            });
        })

        socket.on("peer:nego:done", ({ ans, to }) => {
            console.log(`🔄 Peer negotiation done for user ${to}`);
            // Emit the answer to the specific user room
            io.to(to).emit('peer:nego:done', {
                from: (socket as any).email,
                ans,
            });
        });

        // Handle general messages
        socket.on('error', (err) => {
            console.error('Socket error:', err);
        });

        socket.on('call:cancel', ({ to, toEmail, roomId }) => {
            console.log(`📞 Call cancelled by ${(socket as any).email} for user ${toEmail}`);
            // if (!connectedUsers[toEmail]) {
            //     console.error(`❌ User ${toEmail} is not connected`);
            //     return;
            // }
            // Emit the call cancellation to the specific user room
            io.to(`user_${toEmail}`).emit('call:cancelled', {
                from: (socket as any).id,
                fromEmail: (socket as any).email,
                roomId,
            });
        });

        // Test event
        socket.emit('welcome', { message: 'Connected to server' });

        // Handle incoming messages
        socket.on('message', (data) => {
            console.log('📩 Received message:', data);
            io.emit('message-response', { status: 'received', data });
        });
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