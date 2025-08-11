'use client';
import { useState } from 'react'
import { ClockIcon, CalendarIcon, UsersIcon, ShareIcon, TrashIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline'
import { PlayIcon, PauseIcon } from '@heroicons/react/24/solid'

export default function RecordingDetailPage({ params }: { params: { recordingId: string } }) {
  // In a real app, you would fetch this data based on recordingId
  const recording = {
    id: params.recordingId,
    name: 'Product Team Sync - Jan 20',
    description: 'Weekly sync with the product team to discuss ongoing projects and priorities.',
    date: 'January 20, 2023',
    duration: '1 hour 12 minutes',
    size: '256 MB',
    participants: [
      { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Host', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80' },
      { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'Participant', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80' },
      { id: 3, name: 'Mike Johnson', email: 'mike@example.com', role: 'Participant', avatar: 'https://images.unsplash.com/photo-1519244703995-f4e0f30006d5?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80' },
    ],
    thumbnail: 'https://images.unsplash.com/photo-1573164713988-8665fc963095?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
    transcriptAvailable: true,
    chapters: [
      { time: '00:00', title: 'Introduction' },
      { time: '05:23', title: 'Project updates' },
      { time: '22:45', title: 'Roadmap review' },
      { time: '45:10', title: 'Q2 planning' },
    ]
  }

  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [volume, setVolume] = useState(80)

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying)
    // In a real app, you would control the video/audio player here
  }

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentTime(parseInt(e.target.value))
    // In a real app, you would seek the video/audio player here
  }

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setVolume(parseInt(e.target.value))
    // In a real app, you would adjust the player volume here
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">{recording.name}</h1>
        <p className="mt-2 text-sm text-gray-600">{recording.description}</p>
      </div>
      
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="bg-black rounded-lg overflow-hidden mb-4">
            <div className="relative pt-[56.25%]">
              <img
                src={recording.thumbnail}
                alt="Recording thumbnail"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
                <button
                  onClick={handlePlayPause}
                  className="p-4 rounded-full bg-white bg-opacity-20 text-white hover:bg-opacity-30 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-gray-900 transition"
                >
                  {isPlaying ? (
                    <PauseIcon className="h-12 w-12" />
                  ) : (
                    <PlayIcon className="h-12 w-12" />
                  )}
                </button>
              </div>
            </div>
          </div>
          
          <div className="bg-white shadow rounded-lg overflow-hidden mb-6">
            <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
              <h3 className="text-lg font-medium leading-6 text-gray-900">Playback Controls</h3>
            </div>
            <div className="px-4 py-5 sm:p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-500">{formatTime(currentTime)}</span>
                <span className="text-sm text-gray-500">{recording.duration}</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={currentTime}
                onChange={handleTimeChange}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              
              <div className="mt-6 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <button
                    onClick={handlePlayPause}
                    className="p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition"
                  >
                    {isPlaying ? (
                      <PauseIcon className="h-5 w-5" />
                    ) : (
                      <PlayIcon className="h-5 w-5" />
                    )}
                  </button>
                  
                  <div className="flex items-center">
                    <svg className="h-5 w-5 text-gray-400 mr-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z" clipRule="evenodd" />
                    </svg>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={volume}
                      onChange={handleVolumeChange}
                      className="w-24 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <button className="inline-flex items-center px-3 py-1 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition">
                    <ArrowDownTrayIcon className="-ml-1 mr-2 h-4 w-4" />
                    Download
                  </button>
                  <button className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition">
                    <ShareIcon className="-ml-1 mr-2 h-4 w-4" />
                    Share
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          {recording.transcriptAvailable && (
            <div className="bg-white shadow rounded-lg overflow-hidden mb-6">
              <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
                <h3 className="text-lg font-medium leading-6 text-gray-900">Transcript</h3>
              </div>
              <div className="px-4 py-5 sm:p-6">
                <div className="prose prose-sm max-w-none">
                  <p>
                    <strong>John:</strong> Alright, let's get started with our weekly sync. First up, project updates.
                    Jane, can you give us an update on the new dashboard?
                  </p>
                  <p>
                    <strong>Jane:</strong> Sure, we've completed the backend integration and are now working on the final UI
                    polish. We're on track to launch next week as planned.
                  </p>
                  <p>
                    <strong>Mike:</strong> That's great. From the QA side, we've tested the main flows and haven't found
                    any critical issues. Just some minor UI tweaks needed.
                  </p>
                  {/* More transcript content would go here */}
                </div>
              </div>
            </div>
          )}
        </div>
        
        <div>
          <div className="bg-white shadow rounded-lg overflow-hidden mb-6">
            <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
              <h3 className="text-lg font-medium leading-6 text-gray-900">Recording Details</h3>
            </div>
            <div className="px-4 py-5 sm:p-6">
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium text-gray-500">Date</h4>
                  <div className="mt-1 flex items-center text-sm text-gray-900">
                    <CalendarIcon className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" />
                    {recording.date}
                  </div>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium text-gray-500">Duration</h4>
                  <div className="mt-1 flex items-center text-sm text-gray-900">
                    <ClockIcon className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" />
                    {recording.duration}
                  </div>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium text-gray-500">Size</h4>
                  <p className="mt-1 text-sm text-gray-900">{recording.size}</p>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium text-gray-500">Participants</h4>
                  <div className="mt-1 flex items-center text-sm text-gray-900">
                    <UsersIcon className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" />
                    {recording.participants.length} people
                  </div>
                </div>
              </div>
              
              <div className="mt-6">
                <button className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition">
                  <TrashIcon className="-ml-1 mr-2 h-5 w-5" />
                  Delete Recording
                </button>
              </div>
            </div>
          </div>
          
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
              <h3 className="text-lg font-medium leading-6 text-gray-900">Chapters</h3>
            </div>
            <div className="bg-white overflow-hidden">
              <ul className="divide-y divide-gray-200">
                {recording.chapters.map((chapter, index) => (
                  <li key={index} className="px-4 py-4 sm:px-6 hover:bg-gray-50 transition">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <span className="text-sm font-medium text-gray-900">{chapter.time}</span>
                        <span className="ml-4 text-sm text-gray-500">{chapter.title}</span>
                      </div>
                      <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                        Play
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}