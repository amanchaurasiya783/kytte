import { CalendarIcon, ChevronRightIcon, ClockIcon, VideoCameraIcon } from '@heroicons/react/24/outline'

export default function MeetingsPage() {
  const meetings = [
    {
      id: 1,
      name: 'Product Team Sync',
      href: '/meetings/1',
      status: 'upcoming',
      date: 'Jan 21, 2023',
      datetime: '2023-01-21T13:00',
      duration: '1.5h',
      participants: 8,
    },
    {
      id: 2,
      name: 'Client Demo',
      href: '/meetings/2',
      status: 'upcoming',
      date: 'Jan 21, 2023',
      datetime: '2023-01-21T15:00',
      duration: '1h',
      participants: 5,
    },
    {
      id: 3,
      name: 'Engineering Standup',
      href: '/meetings/3',
      status: 'upcoming',
      date: 'Jan 22, 2023',
      datetime: '2023-01-22T09:00',
      duration: '30m',
      participants: 12,
    },
    {
      id: 4,
      name: 'Weekly Sync',
      href: '/meetings/4',
      status: 'completed',
      date: 'Jan 20, 2023',
      datetime: '2023-01-20T13:00',
      duration: '1h',
      participants: 8,
    },
    {
      id: 5,
      name: 'Project Kickoff',
      href: '/meetings/5',
      status: 'completed',
      date: 'Jan 18, 2023',
      datetime: '2023-01-18T10:00',
      duration: '2h',
      participants: 12,
    },
    {
      id: 6,
      name: 'Design Review',
      href: '/meetings/6',
      status: 'completed',
      date: 'Jan 16, 2023',
      datetime: '2023-01-16T14:00',
      duration: '1.5h',
      participants: 6,
    },
  ]

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8">
      <div className="sm:flex sm:items-center mb-8">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-bold text-gray-900">Meetings</h1>
          <p className="mt-2 text-sm text-gray-600">All your scheduled and past meetings in one place.</p>
        </div>
        <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
          <a
            href="/meetings/new"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition"
          >
            New Meeting
          </a>
        </div>
      </div>
      
      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <ul className="divide-y divide-gray-200">
          {meetings.map((meeting) => (
            <li key={meeting.id} className="hover:bg-gray-50 transition">
              <a href={meeting.href} className="block">
                <div className="px-4 py-4 sm:px-6">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-blue-600 truncate">{meeting.name}</p>
                    <div className="ml-2 flex-shrink-0 flex">
                      {meeting.status === 'upcoming' ? (
                        <p className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                          Upcoming
                        </p>
                      ) : (
                        <p className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                          Completed
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="mt-2 sm:flex sm:justify-between">
                    <div className="sm:flex">
                      <p className="flex items-center text-sm text-gray-500">
                        <CalendarIcon className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" aria-hidden="true" />
                        {meeting.date}
                      </p>
                      <p className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0 sm:ml-6">
                        <ClockIcon className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" aria-hidden="true" />
                        {meeting.duration}
                      </p>
                    </div>
                    <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                      <VideoCameraIcon className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" aria-hidden="true" />
                      <p>
                        {meeting.participants} {meeting.participants === 1 ? 'participant' : 'participants'}
                      </p>
                    </div>
                  </div>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}