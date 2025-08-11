'use client'
import { useRef, useState, useEffect } from 'react';
import { ArrowLeftIcon, XMarkIcon, PaperAirplaneIcon } from '@heroicons/react/24/outline';
import { useSocket } from '@/app/context/SocketContext';

interface Message {
  id: number;
  text: string;
  sender: 'me' | 'them';
  time: string;
  status?: 'sent' | 'delivered' | 'read' | 'sending' | 'failed';
}

// Chat component
export default function ChatUI({ contact, onClose }: { contact: any, onClose: () => void }) {
  console.log("ChatUI contact:", contact);


  const { socket, isConnected } = useSocket();
  const [messages, setMessages] = useState<Array<Message>>([]);
  const [newMessage, setNewMessage] = useState('');
  const messageEndRef = useRef<HTMLDivElement>(null);

  // Scroll to the bottom of the chat when messages change
  const scrollToBottom = () => {
    if (messageEndRef.current) {
      messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (newMessage.trim() === '') return

    const newMsg: Message = {
      id: Date.now() + Math.random(),
      text: newMessage,
      sender: 'me',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'sent'
    }


    setMessages([...messages, newMsg])
    setNewMessage('')

    // Emit the message to the server
    socket?.emit('private-message', {
      to: contact.email,
      message: newMessage
    }, (response: { success: boolean, message: string, messageId: number }) => {
      if (response.success) {
        // Update the message status to delivered
        setMessages(prevMessages => prevMessages.map(msg =>
          msg.id === newMsg.id ? { ...msg, status: 'delivered' } : msg
        ));
      } else {
        console.error('Message sending failed:', response.message);
      }
    });
  }


  // Load messages when the component mounts or contact changes
  useEffect(() => {
    // Fetch messages for the selected contact
    const fetchMessages = async () => {
      try {
        const response = await fetch(`/api/messages/${contact.id}`);
        const data = await response.json();
        setMessages(data.messages);
      } catch (error) {
        console.error('Failed to load messages:', error);
      }
    };

    // fetchMessages();

    // This is just mock data - replace with actual message fetching
    setMessages([
      { id: 1, text: 'Hi there!', sender: 'them', time: '10:00 AM' },
      { id: 2, text: 'Hello! How are you?', sender: 'me', time: '10:02 AM', status: 'delivered' },
    ]);

    // socket instance check
    if (socket) {
      console.log('Socket is connected:', isConnected);
      console.log('Socket is ----------:', socket);

      // incoming message listner
      socket.on('new-private-message', (message: { to: string, from: string, message: string, timeStamp: Date }) => {
        console.log('New private message received:', message);
        if (message.from === contact.email) {
          const newMsg: Message = {
            id: Date.now() + Math.random(),
            text: message.message,
            sender: 'them',
            time: new Date(message.timeStamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          };
          console.log('Adding new message:', newMsg);

          setMessages(prev => [...prev, newMsg]);
        }
      });

      return () => {
        // Clean up the socket listener when the component unmounts
        socket.off('new-private-message');
      }
    } else {
      console.log('Socket is not connected or not available');
      alert('Socket connection is not established. Please try again later.');

    }
  }, [socket, contact.id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose}></div>

        <div className="fixed inset-y-0 right-0 pl-10 max-w-full flex sm:pl-16">
          <div className="w-screen max-w-md">
            <div className="h-full flex flex-col bg-white shadow-xl">
              <div className="flex-1 flex flex-col overflow-y-auto">
                {/* Header */}
                <div className="px-4 py-6 bg-gray-50 sm:px-6 border-b border-gray-200">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center">
                      <button
                        type="button"
                        className="md:hidden mr-4 text-gray-400 hover:text-gray-500"
                        onClick={onClose}
                      >
                        <ArrowLeftIcon className="h-6 w-6" />
                      </button>
                      <div className="flex-shrink-0 relative">
                        <img className="h-12 w-12 rounded-full" src={contact.avatar} alt={contact.name} />
                        {contact.status === 'online' && (
                          <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full ring-2 ring-white bg-green-400"></span>
                        )}
                      </div>
                      <div className="ml-4">
                        <h2 className="text-lg font-medium text-gray-900">{contact.name}</h2>
                        <p className="text-sm text-gray-500">{contact.status}</p>
                      </div>
                    </div>
                    <div className="ml-3 h-7 flex items-center">
                      <button
                        type="button"
                        className="bg-white rounded-md text-gray-400 hover:text-gray-500 focus:outline-none"
                        onClick={onClose}
                      >
                        <span className="sr-only">Close panel</span>
                        <XMarkIcon className="h-6 w-6" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 p-4 overflow-y-auto">
                  <div className="space-y-4">
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.sender === 'me' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${message.sender === 'me'
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-200 text-gray-800'}`}
                        >
                          <p>{message.text}</p>
                          <p className={`text-xs mt-1 ${message.sender === 'me' ? 'text-blue-100' : 'text-gray-500'}`}>
                            {message.time}
                          </p>
                        </div>
                      </div>
                    ))}
                    <div ref={messageEndRef}></div>
                  </div>
                </div>

                {/* Message input */}
                <div className="border-t border-gray-200 px-4 py-3">
                  <form onSubmit={handleSendMessage} className="flex">
                    <input
                      type="text"
                      className="flex-1 border-0 focus:ring-0 focus:outline-none"
                      placeholder="Type a message..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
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
      </div>
    </div>
  )
}