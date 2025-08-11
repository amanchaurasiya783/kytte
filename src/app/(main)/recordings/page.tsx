import { ClockIcon, ShareIcon, ArrowDownTrayIcon as DownloadIcon, CalendarIcon, UsersIcon } from '@heroicons/react/24/outline'
import { Share } from 'next/font/google'

export default function RecordingsPage() {
  const recordings = [
    {
      id: '1',
      name: 'Product Team Sync - Jan 20',
      date: 'Jan 20, 2023',
      duration: '1h 12m',
      participants: 8,
      size: '256 MB',
      thumbnail: 'https://images.unsplash.com/photo-1573164713988-8665fc963095?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80',
    },
    {
      id: '2',
      name: 'Client Demo - Jan 18',
      date: 'Jan 18, 2023',
      duration: '45m',
      participants: 5,
      size: '192 MB',
      thumbnail: 'https://images.unsplash.com/photo-1573164713988-8665fc963095?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80',
    },
    {
      id: '3',
      name: 'Design Review - Jan 16',
      date: 'Jan 16, 2023',
      duration: '1h 30m',
      participants: 6,
      size: '320 MB',
      thumbnail: 'https://images.unsplash.com/photo-1573164713988-8665fc963095?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80',
    },
    {
      id: '4',
      name: 'Engineering Standup - Jan 15',
      date: 'Jan 15, 2023',
      duration: '30m',
      participants: 12,
      size: '128 MB',
      thumbnail: 'https://images.unsplash.com/photo-1573164713988-8665fc963095?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80',
    },
  ]

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8">
      <div className="sm:flex sm:items-center mb-8">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-bold text-gray-900">Recordings</h1>
          <p className="mt-2 text-sm text-gray-600">All your meeting recordings in one place.</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {recordings.map((recording) => (
          <div key={recording.id} className="bg-white overflow-hidden shadow rounded-lg hover:shadow-lg transition">
            <div className="relative pb-3/4">
              <img className="absolute h-full w-full object-cover" src={recording.thumbnail} alt="" />
              <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent opacity-50"></div>
              <div className="absolute bottom-0 left-0 p-4">
                <h3 className="text-lg font-medium text-white">{recording.name}</h3>
              </div>
              <div className="absolute top-0 right-0 p-2 bg-black bg-opacity-50 text-white text-xs rounded-bl-lg">
                {recording.duration}
              </div>
            </div>
            <div className="px-4 py-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center text-sm text-gray-500">
                  <CalendarIcon className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" />
                  {recording.date}
                </div>
                <div className="flex items-center text-sm text-gray-500">
                  <UsersIcon className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" />
                  {recording.participants}
                </div>
              </div>
              <div className="mt-4 flex justify-between">
                <span className="text-sm text-gray-500">{recording.size}</span>
                <div className="flex space-x-2">
                  <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                    <DownloadIcon className='w-5 h-5 cursor-pointer' />
                  </button>
                  <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                    <ShareIcon className='w-5 h-5 cursor-pointer' />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}