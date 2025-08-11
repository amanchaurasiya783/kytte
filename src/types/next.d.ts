// types/next.d.ts
import { Server as SocketIOServer } from "socket.io";
import { Server as HTTPServer } from "http";
import { NextApiResponse } from "next";

export type NextApiResponseServerIO = NextApiResponse & {
    socket: {
        server: HTTPServer & {
            io: SocketIOServer;
        };
    };
};