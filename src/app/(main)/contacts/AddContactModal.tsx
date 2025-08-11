'use client'

import { XMarkIcon, PlusIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline"
import { type Dispatch, type SetStateAction, useState, useEffect } from 'react';
import { useSession } from "next-auth/react";

interface AddContactModalProps {
  setShowAddContactModal: Dispatch<SetStateAction<boolean>>;
  setContacts: Dispatch<SetStateAction<any[]>>;
  contacts: any[];
}

interface User {
  _id: string;
  name: string;
  email: string;
  image: string;
}

export default function AddContactModal({
  setShowAddContactModal,
  setContacts,
  contacts
}: AddContactModalProps) {

  const { data: session, status } = useSession();
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTimeOut, setSearchTimeOut] = useState<NodeJS.Timeout | null>(null);

  // Handle session states
  if (status === "loading") {
    return (
      <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
          <div className="flex justify-center py-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        </div>
      </div>
    );
  }

  // if user is not logged in
  if (!session) {
    return (
      <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
          <p className="text-center text-red-500">You need to be signed in to add contacts</p>
          <div className="mt-4 flex justify-center">
            <button
              onClick={() => setShowAddContactModal(false)}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  // function to add user to user contacts database
  async function addContactToUserData(_id: string) {
    if (!_id || !_id.trim()) return;
    const response = await fetch("/api/users", {
      body: JSON.stringify(_id),
      method: "PATCH",
      headers: { "Content-Type": "application/json" }
    });
    const result = await response.json();
  }

  // function to add searched user in contacts
  const addContact = (user: User) => {

    const newContact = {
      ...user,
      status: ['online', 'offline'][Math.floor(Math.random() * 2)]
    };
    addContactToUserData(user._id)
    setContacts([...contacts, user]);
    setSearchQuery('');
    setSearchResults([]);
  };

  // useEffect to search on typing pause
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setSearchResults([]);
      setIsSearching(false);
      setError(null);
      return;
    }

    setIsSearching(true);
    setError(null);

    // function to hit search api
    const handleSearch = async (searchQuery: string) => {

      // Clear previous timeout if it exists
      if (searchTimeOut) {
        clearTimeout(searchTimeOut);
      }

      if (!searchQuery.trim() || searchQuery.trim().length < 3 || searchQuery.trim().length > 20) {
        setSearchResults([]);
        setIsSearching(false);
        return;
      }

      setIsSearching(true);
      setError(null);

      // Set new timeout for debouncing
      const timer = setTimeout(async () => {
        try {
          const response = await fetch(`/api/users?q=${encodeURIComponent(searchQuery)}`, {
            method: "GET",
            headers: {
              "Content-Type": "application/json"
            }
          });

          if (!response.ok) throw new Error('Failed to search users');

          const data = await response.json();

          if (!Array.isArray(data) || data.length === 0) return setSearchResults([]);

          const filteredResults = data?.filter((user: User) =>
            user.email !== session.user?.email &&
            !contacts.some(contact => contact.email === user.email)
          );

          setSearchResults(filteredResults);
        } catch (err) {
          console.error("Search error:", err);
          setError("Failed to search users. Please try again.");
          setSearchResults([]);
        } finally {
          setIsSearching(false);
        }
      }, 500);

      setSearchTimeOut(timer);
    };

    // function call
    handleSearch(searchQuery)
  }, [searchQuery, contacts, session]);

  return (
    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[80vh] overflow-hidden">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">Add New Contact</h3>
            <button
              onClick={() => {
                setShowAddContactModal(false);
                setSearchQuery('');
                setSearchResults([]);
              }}
              className="text-gray-400 hover:text-gray-500"
              aria-label="Close modal"
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>

          <div className="relative mt-2 rounded-md shadow-sm">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full rounded-md border-0 py-1.5 pl-10 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-500 sm:text-sm sm:leading-6"
              placeholder="Search by name or email"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search contacts"
            />
          </div>

          <div className="mt-4">
            {error && (
              <p className="text-center py-2 text-red-500">{error}</p>
            )}

            {isSearching ? (
              <div className="flex justify-center py-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
              </div>
            ) : searchResults.length > 0 ? (
              <ul className="divide-y divide-gray-200 max-h-[300px] overflow-y-auto">
                {searchResults.map((user, index) => (
                  <li key={index} className="py-3 flex justify-between items-center">
                    <div className="flex items-center">
                      <img
                        className="h-10 w-10 rounded-full"
                        src={user.image}
                        alt={`${user.name}'s profile`}
                      />
                      <div className="ml-3">
                        <p className="text-sm font-medium text-gray-900">{user.name}</p>
                        <p className="text-sm text-gray-500">{user.email}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => addContact(user)}
                      className="ml-4 bg-blue-600 rounded-full p-1 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      aria-label={`Add ${user.name} to contacts`}
                    >
                      <PlusIcon className="h-5 w-5" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : searchQuery && !isSearching ? (
              <p className="text-center py-4 text-gray-500">
                {error ? error : 'No users found ! Please Mention Email or Username'}
              </p>
            ) : (
              <p className="text-center py-4 text-gray-500">
                Search for users by name or email
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}