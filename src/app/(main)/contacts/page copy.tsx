'use client'
import { useState, useEffect, useCallback } from 'react'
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
import { PhoneArrowDownLeftIcon } from '@heroicons/react/24/solid';
import PeerService from '@/app/_components/webRTC/peer';

// structure for contact data
interface Contact {
  _id: string;
  name: string;
  email: string;
  image: string;
  status?: boolean;
}

interface ContactStatus {
  _id: string;
  email: string;
  status?: boolean;
}

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [iscontactsStatusChanged, setIsContactsStatusChanged] = useState<boolean>(false);
  const { socket, isConnected } = useSocket();
  const [selectedContact, setSelectedContact] = useState<any>(null)
  const [showChat, setShowChat] = useState(false)
  const [showAddContactModal, setShowAddContactModal] = useState(false)

  const [incomingCall, setIncomingCall] = useState(false)
  const [outgoingCall, setOutgoingCall] = useState(false)
  const [offer, setOffer] = useState<RTCSessionDescriptionInit | null>(null)
  const [remoteSocketId, setRemoteSocketId] = useState<string | null>(null)
  const [remoteSocketEmailId, setRemoteSocketEmailId] = useState<string | null>(null)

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


  // handle request call
  const handleRequestCall = useCallback(async (email: string) => {
    if (!email) {
      alert('Please select a contact to call')
      return
    }

    const offer = await PeerService.getOffer();
    socket?.emit("user:call", { to: email, offer });
    setOutgoingCall(true);
  }, [])

  interface CallResponse {
    to: string;
    toEmail?: string;
    ans?: RTCSessionDescriptionInit | null;
  }

  // handle incoming call
  const handleIncomingCall = ({ from, fromEmail, offer }: { from: string, fromEmail: string, offer: any }) => {
    console.log("Incoming call from: ", from, " in room: ", offer);
    setOffer(offer);
    setRemoteSocketId(from);
    setRemoteSocketEmailId(fromEmail);
    setIncomingCall(true);
  }

  // handle answering the call
  const handleAnswerCall = (): void => {
    const isAnswered: boolean = confirm("Recieve Call ?");

    if (!socket) return;
    // answer the call
    const callAccepted = async (): Promise<void> => {
      console.log("Call accepted");
      if (!offer || !remoteSocketId) {
        console.error("Offer or remote socket ID is missing");
        return;
      }
      const ans: RTCSessionDescriptionInit = await PeerService.getAnswer(offer);
      socket.emit("call:accept", { to: remoteSocketId, toEmail: remoteSocketEmailId, ans } as CallResponse);
      setIncomingCall(false);
    }

    // reject the call
    const callRejected = (): void => {
      console.log("Call rejected");
      socket.emit("call:reject", { to: remoteSocketId, toEmail: remoteSocketEmailId, ans: null } as CallResponse);
      setIncomingCall(false);
      setRemoteSocketId(null);
      setRemoteSocketEmailId(null);
      setOffer(null);
    }

    isAnswered ? callAccepted() : callRejected();
  }
  // handle accepted call
  const handleAcceptedCall = ({ from, ans }: { from: string, ans: RTCSessionDescriptionInit }) => {
    console.log("Call accepted from: ", from, " with answer: ", ans);
    PeerService.setLocalDescription(ans);
    setOutgoingCall(false);
  }

  // handle rejected call
  const handleRejectedCall = ({ from, ans }: { from: string, ans: RTCSessionDescriptionInit }) => {
    console.log("Call rejected from: ", from, " with answer: ", ans);
    PeerService.setLocalDescription(ans);
    setOutgoingCall(false);
  }

  // handle negotiation needed
  const handleNegoNeeded = useCallback(async () => {
    console.log("Negotiation needed - Peer connection state:", PeerService.peer.connectionState);
    console.log("Signaling state:", PeerService.peer.signalingState);
    console.log("Ice connection state:", PeerService.peer.iceConnectionState);

    if (!socket) {
      console.error("Socket not available");
      return;
    }

    try {
      const offer = await PeerService.getOffer();
      console.log("Created offer:", offer);
      socket.emit("peer:nego:needed", { offer, to: remoteSocketId });
    } catch (error) {
      console.error("Error in negotiation:", error);
    }
  }, [remoteSocketId, socket]);

  // handle negotiation needed incoming
  const handleNegoNeedIncomming = useCallback(async ({ offer, from }: { offer: RTCSessionDescriptionInit, from: string }) => {
    console.log("Negotiation needed from: ", from, " with offer: ", offer);
    if (!socket) return;
    const ans = await PeerService.getAnswer(offer);
    socket.emit("peer:nego:done", { to: from, ans });
  }, [socket])

  // handle negotiation finalization
  const handleNegoFinal = useCallback(async ({ ans, from }: { ans: RTCSessionDescriptionInit, from: string }) => {
    console.log("Negotiation done from: ", from, " with answer: ", ans);
    if (!socket) return;
    await PeerService.setLocalDescription(ans);
    setRemoteSocketId(from);
  }, [socket]);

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
          // console.log("Fetched contacts: ", data);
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

    console.log("Requesting status for user IDs: ", emails);
    !iscontactsStatusChanged && socket.emit("allUsersRequest:status", emails);

    socket.on("user:status", handleUserStatus);
    socket.on("allUsers:status", handleAllContactStatus);
    socket.on("call:incoming", handleIncomingCall);
    socket.on("call:accepted", handleAcceptedCall);
    socket.on("call:rejected", handleRejectedCall);
    socket.on("peer:nego:needed", handleNegoNeedIncomming);
    socket.on("peer:nego:done", handleNegoFinal)

    return () => {
      socket.off("user:status", handleUserStatus);
      socket.off("allUsers:status", handleAllContactStatus);
      socket.off("call:incoming", handleIncomingCall);
      socket.off("call:accepted", handleAcceptedCall);
      socket.off("call:rejected", handleRejectedCall);
      socket.off("peer:nego:needed", handleNegoNeedIncomming);
      socket.off("peer:nego:done", handleNegoFinal)
    }
  }, [socket, isConnected, contacts, iscontactsStatusChanged])

  // Add negotiationneeded event listener
  useEffect(() => {
    console.log("Adding negotiationneeded event listener");
    const peer = PeerService.peer;
    peer.addEventListener("negotiationneeded", handleNegoNeeded);

    return () => {
      console.log("Cleaning up negotiationneeded event listener");
      peer.removeEventListener("negotiationneeded", handleNegoNeeded);
    };
  }, [handleNegoNeeded]);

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
                      <button
                        onClick={() => handleAnswerCall()}
                        className="text-blue-700 hover:text-blue-400 cursor-pointer"
                      >
                        <PhoneArrowDownLeftIcon className="h-5 w-5" />
                        <span className="sr-only">Incoming Call</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => handleRequestCall(contact.email)}
                        className={`text-gray-400 hover:text-blue-500 cursor-pointer ${outgoingCall ? 'opacity-50 cursor-not-allowed animate-pulse text-red-400' : ''}`}>
                        <VideoCameraIcon className="h-5 w-5" />
                        <span className="sr-only">Call</span>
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