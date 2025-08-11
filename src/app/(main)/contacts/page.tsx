'use client'
import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation';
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
import { PhoneArrowDownLeftIcon, PhoneXMarkIcon } from '@heroicons/react/24/solid';
import { useWebRTC } from '@/app/_components/webRTC/useWebRTC';

// structure for contact data
interface Contact {
  _id: string;
  name: string;
  email: string;
  image: string;
  status?: boolean;
}

export default function ContactsPage() {
  const router = useRouter();
  const [contacts, setContacts] = useState<Contact[]>([])
  const [iscontactsStatusChanged, setIsContactsStatusChanged] = useState<boolean>(false);
  const { socket, isConnected } = useSocket();
  const [selectedContact, setSelectedContact] = useState<any>(null)
  const [showChat, setShowChat] = useState(false)
  const [showAddContactModal, setShowAddContactModal] = useState(false)


  const {
    incomingCall,
    outgoingCall,
    handleAnswerCall,
    handleRequestCall,
    handleCancelCall
  } = useWebRTC(true);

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

  // Function to delete a contact
  const deleteContact = async (contactId: string) => {
    try {
      if (!contactId) {
        alert('Contact ID is required')
        return
      }
      console.log("Deleting contact with ID: ", contactId);

      const confirmed = confirm("Are you sure you want to delete this contact permanently?");
      if (!confirmed) return;
      const response = await fetch(`/api/contacts?q=${contactId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      })
      if (!response.ok) {
        throw new Error('Failed to delete contact')
      }
      const updatedContacts = contacts.filter(contact => contact._id !== contactId)
      setIsContactsStatusChanged(false);
      setContacts(updatedContacts);
    } catch (error) {
      console.log('Error deleting contact:', error)
      alert('Failed to delete contact')
    }
  }

  // Fetch contacts from the server
  useEffect(() => {
    try {
      async function fetchContacts() {
        try {
          const response = await fetch('/api/contacts', {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
          })

          if (!response.ok) {
            throw new Error('Failed to fetch contacts')
          }

          const data = await response.json()
          setIsContactsStatusChanged(false);
          setContacts(data)
        } catch (error) {
          console.log('Error fetching contacts:', error)
          setContacts([])
        }
      }

      fetchContacts();
    } catch (error) {
      console.log('Error fetching contacts:', error);
      alert('Failed to fetch contacts');
    }

    // return () => {
    //   outgoingCall && handleCancelCall(); // Clean up outgoing call if it exists
    //   if (incomingCall) {
    //     handleAnswerCall(false); // Reject incoming call if it exists
    //   }
    // }
  }, [])

  // Handle user status updates
  const handleUserStatus = ({ email, status }: { email: string, status: boolean }) => {
    setContacts((prevContacts) =>
      prevContacts.map((contact) =>
        contact.email === email ? { ...contact, status } : contact))
  }

  // Handle status updates for all contacts
  const handleAllContactStatus = useCallback((allContactStatus: Array<{ email: string, status: boolean }>) => {
    if (iscontactsStatusChanged) return;
    setContacts((prevContacts) =>
      prevContacts.map((contact) => {
        const statusInfo = allContactStatus.find(c => c.email === contact.email);
        return statusInfo && statusInfo.status !== contact.status ? { ...contact, status: statusInfo.status } : contact;
      }))
    setIsContactsStatusChanged(true);
  }, [])

  // Request status updates for all contacts
  useEffect(() => {
    if (!socket || !contacts.length) return;
    const emails = contacts.map((contact) => contact.email);

    !iscontactsStatusChanged && socket.emit("allUsersRequest:status", emails);

    socket.on("user:status", handleUserStatus);
    socket.on("allUsers:status", handleAllContactStatus);

    return () => {
      socket.off("user:status", handleUserStatus);
      socket.off("allUsers:status", handleAllContactStatus);
    }
  }, [socket, isConnected, contacts, iscontactsStatusChanged])

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 relative">
      {showChat && selectedContact && (
        <ChatUI contact={selectedContact} onClose={closeChat} />
      )}

      {/* Add Contact Modal */}
      {showAddContactModal && <AddContactModal setShowAddContactModal={setShowAddContactModal} contacts={contacts} setContacts={setContacts} />}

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
          {contacts.length <= 0 ? <div className='bg-none py-5 w-full text-center'>No Contact Found ! Add New Friends</div> : (contacts.map((contact, index) => (
            <li key={index} className="px-4 py-4 sm:px-6 hover:bg-gray-50 transition">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="flex-shrink-0 relative">
                    <img className="h-12 w-12 rounded-full" src={contact.image} alt="" />
                    {contact.status && (
                      <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full ring-2 ring-white bg-green-400"></span>
                    )}
                    {!contact.status && (
                      <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full ring-2 ring-white bg-gray-400"></span>
                    )}
                  </div>
                  <div className="ml-4">
                    <div className="text-sm font-medium text-gray-900">{contact.name}</div>
                    <div className="text-sm text-gray-500">{contact.email}</div>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  {contact.status && (<button
                    onClick={() => openChat(contact)}
                    className="text-gray-400 hover:text-blue-500 cursor-pointer"
                  >
                    <ChatIcon className="h-5 w-5" />
                    <span className="sr-only">Chat</span>
                  </button>)}
                  <a href={`mailto:${contact.email}`} className="text-gray-400 hover:text-blue-500">
                    <EnvelopeIcon className="h-5 w-5" />
                    <span className="sr-only">Email</span>
                  </a>
                  {contact.status ? (
                    incomingCall ? (
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleAnswerCall(true)}
                          className="text-blue-700 hover:text-blue-400 cursor-pointer"
                        >
                          <PhoneArrowDownLeftIcon className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => handleAnswerCall(false)}
                          className="text-red-500 hover:text-red-700 cursor-pointer"
                        >
                          <PhoneXMarkIcon className="h-5 w-5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => outgoingCall ? handleCancelCall() : handleRequestCall(contact.email)}
                        className={`text-gray-400 hover:text-blue-500 cursor-pointer ${outgoingCall ? 'animate-pulse text-red-600' : ''}`}
                      >
                        <VideoCameraIcon className="h-5 w-5" />
                      </button>
                    )
                  ) : null}

                  <button onClick={() => deleteContact(contact._id)} className="text-gray-400 hover:text-blue-500 cursor-pointer">
                    <TrashIcon className="h-5 w-5" />
                    <span className="sr-only">Delete</span>
                  </button>
                </div>
              </div>
            </li>
          )))}
        </ul>
      </div>
    </div>
  )
}