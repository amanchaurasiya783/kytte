"use client";
import { socket } from '@/lib/socket';
import { use, useEffect, useState } from 'react';

export default function LiveUsers({ params }: { params: Promise<{ id: string }> }) {
    const [users, setUsers] = useState<string[]>([]);

    const {id} = use(params);
    
    useEffect(() => {
        // Connect to the socket server
        socket.connect();
        
        const onConnect = () => {
            console.log('connected', socket.id);
            socket.emit('join-meeting', id);
        };
        
        const onUserJoined = (userId: string) => {
            console.log('user-joined', userId);
            setUsers(prevUsers => 
                prevUsers.includes(userId) ? prevUsers : [...prevUsers, userId]
            );
        };
        
        const onUserLeft = (userId: string) => {
            console.log('user-left', userId);
            setUsers(prevUsers => prevUsers.filter(id => id !== userId));
        };
        
        socket.on('connect', onConnect);
        socket.on('user-joined', onUserJoined);
        socket.on('user-left', onUserLeft);
        
        return () => {
            socket.off('connect', onConnect);
            socket.off('user-joined', onUserJoined);
            socket.off('user-left', onUserLeft);
            socket.emit('leave-meeting', id);
            socket.disconnect();
        };
    }, [id]);
    
    return (
        <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-bold">Live Users</h1>
            <div className="flex flex-col gap-2">
                {users.map((userId) => (
                    <div key={userId} className="p-2 bg-gray-200 rounded-md">
                        {userId} is connected
                    </div>
                ))}
            </div>
        </div>
    );
}