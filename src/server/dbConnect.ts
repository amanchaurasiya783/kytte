import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI as string;

if (!MONGODB_URI) {
    throw new Error('Please define the MONGODB_URI environment variable inside .env.local');
}

interface CachedConnection {
    conn: mongoose.Connection | null;
    promise: Promise<mongoose.Connection> | null;
}

declare global{
    var mongoose: CachedConnection;
}

let cached: CachedConnection = global.mongoose || { conn: null, promise: null };

export const getMongoClient = async () =>{
    if (cached.conn) return cached.conn.getClient(); // Return the cached connection if it exists
    if (!cached.promise) {
        cached.promise = mongoose.connect(MONGODB_URI)
            .then((mongoose) => {
                const conn = mongoose.connection;
                console.log('Connected to MongoDB');
                mongoose.connection.on('error', (err) => console.error('MongoDB connection error:', err));
                return mongoose.connection; // Return the connection object
            });
    }
    cached.conn = await cached.promise;
    return cached.conn.getClient(); // Return the MongoDB client
    }