import { socket } from '@/lib/socket';
import { useEffect, useState } from 'react';

export default function LiveUsers({ params }: { params: { id: string } }) {
    const [socketId, setSocketId] = useState<string>();
    setSocketId(socket as any);
    const [users, setUsers] = useState<string[]>([]);
    useEffect(() => {
        socket.emit('join-meeting', params.id);
        socket.on('join', (userId: string[]) => {
            console.log('user-joined', userId);
            setUsers((prevUsers) => [...prevUsers, ...userId]);
        });
        return () => {
            socket.off('users');
        };
    }, [params.id]);
    return <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold">Live Users</h1>
        <div className="flex flex-col gap-2">
            {users.map((userId) => (
                <div key={userId} className="p-2 bg-gray-200 rounded-md">
                    {userId}
                </div>
            ))}
        </div>
        </div>
}