"use client";
import { useState, useRef, useEffect } from 'react';
import {
    PaperAirplaneIcon as SendIcon,
    FaceSmileIcon as SmileIcon,
    PaperClipIcon as PaperclipIcon
} from '@heroicons/react/24/outline'

interface ChatPanelProps {
    messages: Array<{
        id: string;
        sender: string;
        message: string;
        timestamp: Date;
        isMe: boolean;
    }>;
    onSendMessage: (message: string) => void;
    onClose: () => void;
}

export const ChatPanel = ({ messages, onSendMessage, onClose }: ChatPanelProps) => {
    const [message, setMessage] = useState('');
    const chatContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = () => {
        if (message.trim()) {
            onSendMessage(message);
            setMessage('');
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="w-full h-full bg-gray-800 border-l border-gray-700 flex flex-col">
            <div className="p-3 border-b border-gray-700 flex justify-between items-center">
                <h3 className="font-medium">Chat</h3>
                <button onClick={onClose} className="text-gray-400 hover:text-white">
                    &times;
                </button>
            </div>

            <div className="flex-1 p-3 overflow-y-auto space-y-3" ref={chatContainerRef}>
                {messages.map(msg => (
                    <div key={msg.id} className={`flex ${msg.isMe ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs lg:max-w-md rounded-lg p-3 ${msg.isMe ? 'bg-blue-600' : 'bg-gray-700'}`}>
                            {!msg.isMe && <div className="text-xs font-medium text-gray-300">{msg.sender}</div>}
                            <div className="mt-1 text-sm">{msg.message}</div>
                            <div className="mt-1 text-xs text-gray-300 text-right">
                                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="p-3 border-t border-gray-700">
                <div className="flex items-center space-x-2">
                    <button className="text-gray-400 hover:text-white p-1">
                        <SmileIcon className="w-5 h-5" />
                    </button>
                    <button className="text-gray-400 hover:text-white p-1">
                        <PaperclipIcon className="w-5 h-5" />
                    </button>
                    <input
                        type="text"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="Type a message..."
                        className="flex-1 bg-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                        onClick={handleSend}
                        disabled={!message.trim()}
                        className="text-blue-400 hover:text-blue-300 p-1 disabled:opacity-50"
                    >
                        <SendIcon className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
};