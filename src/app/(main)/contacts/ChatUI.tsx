'use client'
// Chat UI - real-time messaging interface
import { useRef, useState, useEffect } from 'react';
import { ArrowLeftIcon, XMarkIcon, PaperAirplaneIcon } from '@heroicons/react/24/outline';
import { useSocket } from '@/app/context/SocketContext';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';

interface Message {
  id?: string,
  _id?: number;
  conversationId?: string | null,
  senderId: string,
  content: string,
  messageType: "text" | "image" | "video" | "file",
  attachments?: string[],
  status?: 'sent' | 'delivered' | 'read' | 'sending' | 'failed';
  timestamp: number,
}

interface Contact {
  _id: string;
  name: string;
  email: string;
  image: string;
  status?: boolean;
  isTyping?: boolean;
}

export default function ChatUI({ contact, onClose }: { contact: Contact; onClose: () => void }) {
  const { data: session, status } = useSession();
  const user = session?.user;
  const { socket, isConnected } = useSocket();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState<string>('');
  const [isSenderTyping, setIsSenderTyping] = useState(false);
  const messageEndRef = useRef<HTMLDivElement>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);

  const scrollToBottom = () => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // typing emit logic
  const handleTyping = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewMessage(e.target.value);

    // emit typing
    socket?.emit('user-typing', { to: conversationId, from: socket.id, isTyping: true });
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;

    const newMsg: Message = {
      id: crypto.randomUUID(),
      conversationId: conversationId,
      senderId: user.id,
      content: newMessage,
      messageType: "text",
      status: "sent",
      attachments: [],
      timestamp: Date.now()
    }

    setMessages((prev) => [...prev, newMsg]);
    setNewMessage('');

    socket?.emit(
      'private-message',
      { message: newMsg },
      (response: { success: boolean }) => {
        if (response?.success) {
          setMessages((prev) =>
            prev.map((msg) => (msg._id === newMsg._id ? { ...msg, status: 'delivered' } : msg))
          );
        }
      }
    );
  };

  // socket listeners
  useEffect(() => {
    if (!socket || !user) return;

    const fetchConversation = async () => {
      try {
        const res = await fetch(`/api/conversation?contactId=${contact._id}`, { method: "POST" });
        const data = await res.json();
        setConversationId(data.conversationId);
      } catch (error) {
        toast("Something Went Wrong ! Please try again");
        window.location.reload();
      }
    }
    fetchConversation();

    const fetchMessages = async () => {
      try {
        if (!conversationId) return;
        const response = await fetch(`/api/message?conversationId=${conversationId}`, { method: "GET" });
        if (!response.ok) throw new Error("Failed to fetch messages");
        const data = await response.json();
        setMessages(data.messages.map((m: any) => ({
          ...m,
          senderId: m.sender || m.senderId,
          timestamp: new Date(m.timeStamp).getTime()
        })));
        return data.messages;
      } catch (error) {
        toast("Fetching Message Failed !");
        console.log("Error on fetching message : ", error);

      }
    }
    fetchMessages();

    // listen for incoming message
    const handleIncomingMessage = (msg: Message) => {
      if (msg.conversationId == conversationId) {
        setMessages((prev) => [
          ...prev,
          {
            _id: msg._id,
            conversationId: msg.conversationId,
            senderId: msg.senderId,
            content: msg.content,
            messageType: msg.messageType,
            status: msg.status,
            attachments: msg.attachments,
            timestamp: msg.timestamp
          },
        ]);
      }
    };

    socket.on('new-private-message', handleIncomingMessage);

    return () => {
      socket.off('new-private-message', handleIncomingMessage);
    };
  }, [socket, conversationId, contact._id]);

  useEffect(() => {
    if (socket && conversationId) {
      socket.emit('join-room', conversationId);

    }
  }, [socket, conversationId]);


  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose}></div>

      <div className="fixed inset-y-0 right-0 pl-10 max-w-full flex sm:pl-16">
        <div className="w-screen max-w-md">
          <div className="h-full flex flex-col bg-white shadow-xl">
            {/* Header */}
            <div className="px-4 py-6 bg-gray-50 sm:px-6 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center">
                <button
                  type="button"
                  className="md:hidden mr-4 text-gray-400 hover:text-gray-500"
                  onClick={onClose}
                >
                  <ArrowLeftIcon className="h-6 w-6" />
                </button>
                <div className="flex-shrink-0 relative">
                  <img className="h-12 w-12 rounded-full" src={contact.image} alt={contact.name} />
                </div>
                <div className="ml-4">
                  <h2 className="text-lg font-medium text-gray-900">{contact.name}</h2>
                  <p className="text-sm text-gray-500">
                    {contact.isTyping ? <span className="text-blue-500">typing...</span> : contact.email}
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="bg-white rounded-md text-gray-400 hover:text-gray-500"
                onClick={onClose}
              >
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4">
              {messages.map((message) => (
                <div
                  key={message._id || message.id || message.timestamp}
                  className={`flex ${message.senderId === user?.id ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${message.senderId === user?.id ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-800'
                      }`}
                  >
                    <p>{message.content}</p>
                    <p
                      className={`text-xs mt-1 ${message.senderId === user?.id ? 'text-black' : 'text-gray-500'
                        }`}
                    >
                      {new Date(message.timestamp).toLocaleString(undefined, {
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true,
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={messageEndRef}></div>
            </div>

            {/* Input */}
            <div className="border-t border-gray-200 px-4 py-3">
              <form onSubmit={handleSendMessage} className="flex">
                <input
                  type="text"
                  className="flex-1 border-0 focus:ring-0 focus:outline-none"
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={handleTyping}
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim()}
                  className="ml-2 inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <PaperAirplaneIcon className="h-5 w-5 transform rotate-90" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
