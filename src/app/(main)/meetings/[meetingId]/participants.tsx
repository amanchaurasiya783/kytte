import { EllipsisVerticalIcon, MicrophoneIcon, VideoCameraIcon } from '@heroicons/react/24/outline'

export default function Participants({ participants }: { participants: Array<{
  id: number
  name: string
  email: string
  role: string
  avatar: string
}> }) {
  return (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium leading-6 text-gray-900">Participants</h3>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            {participants.length} people
          </span>
        </div>
      </div>
      
      <div className="bg-white overflow-hidden">
        <ul className="divide-y divide-gray-200">
          {participants.map((person) => (
            <li key={person.id} className="px-4 py-4 sm:px-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <img className="h-10 w-10 rounded-full" src={person.avatar} alt="" />
                  </div>
                  <div className="ml-4">
                    <div className="text-sm font-medium text-gray-900">{person.name}</div>
                    <div className="text-sm text-gray-500">{person.email}</div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  {person.role === 'Host' && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                      Host
                    </span>
                  )}
                  
                  <div className="flex space-x-2">
                    <button className="text-gray-400 hover:text-gray-500">
                      <MicrophoneIcon className="h-5 w-5" />
                    </button>
                    <button className="text-gray-400 hover:text-gray-500">
                      <VideoCameraIcon className="h-5 w-5" />
                    </button>
                    <button className="text-gray-400 hover:text-gray-500">
                      <EllipsisVerticalIcon className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}