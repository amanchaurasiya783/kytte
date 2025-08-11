'use client'

import { useState } from 'react'
import { VideoCameraIcon, MicrophoneIcon, PhoneIcon, ShareIcon, CogIcon, UserGroupIcon, HeartIcon } from '@heroicons/react/24/outline'

export default function Controls({ meetingId, status }: { meetingId: string, status: string }) {
  const [isMuted, setIsMuted] = useState(false)
  const [isVideoOn, setIsVideoOn] = useState(false)
  const [isSharing, setIsSharing] = useState(false)

  return (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
        <h3 className="text-lg font-medium leading-6 text-gray-900">Meeting Controls</h3>
      </div>
      
      <div className="px-4 py-5 sm:p-6">
        {status === 'upcoming' ? (
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-blue-100">
              <VideoCameraIcon className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="mt-2 text-lg font-medium text-gray-900">Meeting not started</h3>
            <p className="mt-1 text-sm text-gray-500">This meeting is scheduled for later. You can join when it starts.</p>
            <div className="mt-6">
              <button
                type="button"
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition"
              >
                <VideoCameraIcon className="-ml-1 mr-2 h-5 w-5" />
                Start Meeting
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex justify-center space-x-4 mb-6">
              <button
                onClick={() => setIsMuted(!isMuted)}
                className={`p-3 rounded-full ${isMuted ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600'} hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition`}
              >
                <MicrophoneIcon className="h-6 w-6" />
              </button>
              
              <button
                onClick={() => setIsVideoOn(!isVideoOn)}
                className={`p-3 rounded-full ${isVideoOn ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'} hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition`}
              >
                <VideoCameraIcon className="h-6 w-6" />
              </button>
              
              <button
                onClick={() => setIsSharing(!isSharing)}
                className={`p-3 rounded-full ${isSharing ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-100 text-gray-600'} hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition`}
              >
                <ShareIcon className="h-6 w-6" />
              </button>
              
              <button className="p-3 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition">
                <UserGroupIcon className="h-6 w-6" />
              </button>
              
              <button className="p-3 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition">
                <HeartIcon className="h-6 w-6" />
              </button>
              
              <button className="p-3 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition">
                <CogIcon className="h-6 w-6" />
              </button>
            </div>
            
            <div className="flex justify-center">
              <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition">
                <PhoneIcon className="-ml-1 mr-2 h-5 w-5 transform rotate-135" />
                Leave Meeting
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}