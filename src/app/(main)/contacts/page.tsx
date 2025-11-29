'use client'
// Contacts page - display user contacts with messaging and calling features
import { useState, useEffect, useCallback, useRef } from 'react'
import {
  EnvelopeIcon,
  UserIcon,
  ChatBubbleOvalLeftEllipsisIcon as ChatIcon,
  TrashIcon,
  VideoCameraIcon,
} from '@heroicons/react/24/outline'
import ChatUI from './ChatUI';
import AddContactModal from './AddContactModal';
import { useSocket } from '@/app/context/SocketContext';
import { useStreamVideoClient } from '@stream-io/video-react-sdk';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import Loader from '@/app/_components/Loader/page';

interface Contact {
  _id: string;
  name: string;
  email: string;
  image: string;
  status?: boolean;
  isTyping?: boolean;
}

export default function ContactsPage() {
  const { data: session, status } = useSession();
  const { socket, isConnected } = useSocket();
  const userId = session?.user.id;
  const client = useStreamVideoClient();
  const [contacts, setContacts] = useState<Contact[]>([])
  const [isLoading, setIsLoading] = useState(true);
  const [iscontactsStatusChanged, setIsContactsStatusChanged] = useState<boolean>(false);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null)
  const [showChat, setShowChat] = useState(false)
  const [showAddContactModal, setShowAddContactModal] = useState(false);
  const typingTimers = useRef<Record<string, NodeJS.Timeout>>({});
  const [values, setValues] = useState<{
    date: Date;
    time: Date;
    duration: number;
    timezone: string;
    link: string;
  }>({
    date: new Date(),
    time: new Date(),
    link: '',
    duration: 30,
    timezone: 'UTC',
  });

  // open chat with selected contact
  const openChat = (contact: any) => {
    setSelectedContact(contact)
    setShowChat(true)
  }

  // close chat and reset selected contact
  const closeChat = () => {
    setShowChat(false)
    setSelectedContact(null)
  }

  // delete a contact
  const deleteContact = async (contactId: string) => {
    try {
      if (!contactId) return alert('Contact ID is required');
      if (!confirm("Are you sure you want to delete this contact permanently?")) return;

      const response = await fetch(`/api/contacts?q=${contactId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) throw new Error('Failed to delete contact');

      setContacts(prev => prev.filter(contact => contact._id !== contactId));
      setIsContactsStatusChanged(false);
    } catch (error) {
      console.error('Error deleting contact:', error);
      alert('Failed to delete contact');
    }
  };

  const handleInitiateCall = async (contactId: string) => {
    if (!client || status !== 'authenticated' || !session) return;
    try {
      const callID = crypto.randomUUID();
      const call = client.call("default", callID);
      if (!call) throw new Error("Call creation failed");
      const startAt = values.date || new Date(Date.now());
      const link = (`/contacts/${callID}`) || '#';
      const participants = [{ user_id: userId || "myself" }, { user_id: contactId || "member" }];

      await call.getOrCreate({
        ring: true,
        video: true,
        data: {
          starts_at: startAt.toISOString(),
          members: participants,
          custom: {
            callType: 'private',
            createdBy: session.user.name,
            link,
            duration: values.duration,
            timezone: values.timezone,
          }
        }
      });
    } catch (error) {
      console.log("Error on createMeeting() : ", error);
      toast.error("Failed to create meeting. Please try again.");
    }
  }

  // fetch contacts
  useEffect(() => {
    setIsLoading(true);
    async function fetchContacts() {
      try {
        const res = await fetch('/api/contacts');
        if (!res.ok) throw new Error('Failed to fetch contacts');
        const data = await res.json();
        setContacts(data);
        setIsContactsStatusChanged(false);
      } catch (error) {
        console.error('Error fetching contacts:', error);
        setContacts([]);
      }
    }
    fetchContacts();
    setIsLoading(false);
  }, []);

  // handle single user status
  const handleUserStatus = ({ userId, status }: { userId: string, status: boolean }) => {
    setContacts(prev =>
      prev.map(contact =>
        contact._id === userId ? { ...contact, status } : contact
      )
    );
  };

  // handle all contacts status
  const handleAllContactStatus = useCallback((allContactStatus: Array<{ contactId: string, status: boolean }>) => {
    if (iscontactsStatusChanged) return;
    setContacts(prev =>
      prev.map(contact => {
        const found = allContactStatus.find(c => c.contactId === contact._id);
        return found && found.status !== contact.status
          ? { ...contact, status: found.status }
          : contact;
      })
    );
    setIsContactsStatusChanged(true);
  }, [iscontactsStatusChanged]);


  // handle typing users
  const handleUsersTypingStatus = ({ from, isTyping }: { from: string, isTyping: boolean }) => {
    setContacts((prev) => (
      prev.map((contact) => (
        contact._id === from ? { ...contact, isTyping } : contact
      ))
    ));

    if (typingTimers.current[from]) clearTimeout(typingTimers.current[from]);

    typingTimers.current[from] = setTimeout(() => {
      setContacts((prev) => prev.map(c => (c._id === from ? { ...c, isTyping: false } : c)))
      delete typingTimers.current[from];
    }, 1500)
  };

  useEffect(() => {
    if (!selectedContact) return;
    const updated = contacts.find(c => c._id === selectedContact._id);
    if (updated) setSelectedContact(updated);
  }, [contacts]);

  // socket listeners
  useEffect(() => {
    if (!socket || !contacts.length) return;

    const contactId = contacts.map(c => c._id);
    !iscontactsStatusChanged && socket.emit("allUsersRequest:status", contactId);

    socket.on("user:status", handleUserStatus);
    socket.on("allUsers:status", handleAllContactStatus);
    socket.on("user-typing", handleUsersTypingStatus);

    return () => {
      socket.off("user:status", handleUserStatus);
      socket.off("allUsers:status", handleAllContactStatus);
      socket.off("user-typing", handleUsersTypingStatus);
    };
  }, [socket, isConnected, contacts, iscontactsStatusChanged]);

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 relative">
      {showChat && selectedContact && (
        <ChatUI contact={selectedContact} onClose={closeChat} />
      )}

      {showAddContactModal && (
        <AddContactModal
          setShowAddContactModal={setShowAddContactModal}
          contacts={contacts}
          setContacts={setContacts}
        />
      )}

      <div className="sm:flex sm:items-center mb-8">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-bold text-gray-900">Contacts</h1>
          <p className="mt-2 text-sm text-gray-600">Your personal and team contacts.</p>
        </div>
        <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
          <button
            type="button"
            onClick={() => setShowAddContactModal(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition"
          >
            <UserIcon className="-ml-1 mr-2 h-5 w-5" />
            Add Contact
          </button>
        </div>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <ul className="divide-y divide-gray-200">
          {isLoading
            ? <Loader size="md" className="h-32 w-full" />
            : contacts.length === 0 && !isLoading
              ? (!isLoading &&
                <div className='bg-none py-5 w-full text-center'>
                  No Contact Found! Add New Friends
                </div>
              )
              : (
                contacts.map((contact, index) => (
                  <li key={index} className="px-4 py-4 sm:px-6 hover:bg-gray-50 transition">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 relative">
                          <img className="h-12 w-12 rounded-full" src={contact.image} alt="" />
                          <span
                            className={`absolute bottom-0 right-0 block h-3 w-3 rounded-full ring-2 ring-white ${contact.status ? 'bg-green-400' : 'bg-gray-400'}`}
                          ></span>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{contact.name}</div>
                          <div className="text-sm text-gray-500">
                            {contact.isTyping
                              ? <span className="text-blue-500 font-medium">typing...</span>
                              : contact.email}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        {contact.status && (
                          <button
                            onClick={() => handleInitiateCall(contact._id)}
                            className="text-gray-400 hover:text-blue-500 cursor-pointer"
                          >
                            <VideoCameraIcon className="h-5 w-5" />
                            <span className="sr-only">Video Call</span>
                          </button>
                        )}
                        {contact.status && (
                          <button
                            onClick={() => openChat(contact)}
                            className="text-gray-400 hover:text-blue-500 cursor-pointer"
                          >
                            <ChatIcon className="h-5 w-5" />
                            <span className="sr-only">Chat</span>
                          </button>
                        )}
                        <a href={`mailto:${contact.email}`} className="text-gray-400 hover:text-blue-500">
                          <EnvelopeIcon className="h-5 w-5" />
                        </a>
                        <button
                          onClick={() => deleteContact(contact._id)}
                          className="text-gray-400 hover:text-blue-500 cursor-pointer"
                        >
                          <TrashIcon className="h-5 w-5" />
                          <span className="sr-only">Delete</span>
                        </button>
                      </div>
                    </div>
                  </li>
                ))
              )}
        </ul>
      </div>
    </div>
  );
}
