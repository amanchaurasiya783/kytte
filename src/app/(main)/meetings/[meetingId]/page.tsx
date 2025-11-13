"use client";
import { CalendarIcon, ClockIcon, UsersIcon, VideoCameraIcon } from '@heroicons/react/24/outline'
import Participants from './participants'
import { useParams } from 'next/navigation';
import { useGetCallByID } from 'hooks/useGetCallByID';
import { useGetCalls } from 'hooks/useGetCalls';
import { useEffect, useState } from 'react';
import { PlayCircleIcon } from 'lucide-react';

export default function MeetingDetailPage() {
  const params = useParams();
  const meetingId = params.meetingId as string;
  const { call, isCallLoading } = useGetCallByID(meetingId);
  const { recCallIdURL } = useGetCalls();
  const [callRecURL, setCallRecURL] = useState("");

  useEffect(() => {
    if (recCallIdURL[meetingId]) setCallRecURL(recCallIdURL[meetingId]);
  }, [recCallIdURL, meetingId])
  const endedAt = call?.state?.endedAt;

  const meeting = (() => {
    const startsAt = call?.state?.startsAt;
    let durationStr = "--|--";
    if (startsAt != null && endedAt != null) {
      const startMs = startsAt instanceof Date ? startsAt.getTime() : Number(startsAt);
      const endMs = endedAt instanceof Date ? endedAt.getTime() : Number(endedAt);
      if (!Number.isNaN(startMs) && !Number.isNaN(endMs) && endMs >= startMs) {
        durationStr = `${Math.round((endMs - startMs) / 60000)} min`;
      }
    } else if (call?.state?.custom?.duration) {
      durationStr = `${call.state.custom.duration} min`;
    }

    return {
      id: meetingId,
      name: call?.state?.custom?.title || "Meeting Title",
      description: call?.state?.custom?.description || "No Description",
      date: startsAt ? (startsAt instanceof Date ? startsAt.toDateString() : new Date(startsAt).toDateString()) : undefined,
      time: startsAt ? (startsAt instanceof Date ? startsAt.toLocaleTimeString() : new Date(startsAt).toLocaleTimeString()) : undefined,
      link: `${process.env.NEXT_PUBLIC_SOCKET_URL}${call?.state?.custom?.link}/room`,
      duration: durationStr,
      participants: [
        { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Host', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80' },
        { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'Participant', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80' },
        { id: 3, name: 'Mike Johnson', email: 'mike@example.com', role: 'Participant', avatar: 'https://images.unsplash.com/photo-1519244703995-f4e0f30006d5?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80' },
        { id: 4, name: 'Sarah Williams', email: 'sarah@example.com', role: 'Participant', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80' },
      ],
      agenda: [
        'Project updates',
        'Roadmap review',
        'Q2 planning',
        'Open discussion'
      ],
      status: 'upcoming'
    }
  })();

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">{meeting.name}</h1>
        <p className="mt-2 text-sm text-gray-600">{meeting.description}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="bg-white shadow rounded-lg overflow-hidden mb-6">
            <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
              <h3 className="text-lg font-medium leading-6 text-gray-900">Meeting Details</h3>
            </div>
            <div className="px-4 py-5 sm:p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <h4 className="text-sm font-medium text-gray-500">Date</h4>
                  <div className="mt-1 flex items-center text-sm text-gray-900">
                    <CalendarIcon className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" />
                    {meeting.date}
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-gray-500">Time</h4>
                  <div className="mt-1 flex items-center text-sm text-gray-900">
                    <ClockIcon className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" />
                    {meeting.time}
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-gray-500">Duration</h4>
                  <p className="mt-1 text-sm text-gray-900">{meeting.duration}</p>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-gray-500">Participants</h4>
                  <div className="mt-1 flex items-center text-sm text-gray-900">
                    <UsersIcon className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" />
                    {meeting.participants.length} people
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <h4 className="text-sm font-medium text-gray-500">Agenda</h4>
                <ul className="mt-2 space-y-2">
                  {meeting.agenda.map((item, index) => (
                    <li key={index} className="flex items-start">
                      <div className="flex-shrink-0 h-5 w-5 text-blue-500">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <p className="ml-2 text-sm text-gray-700">{item}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {endedAt
            ? !callRecURL ? '' : (<div className="bg-white shadow rounded-lg overflow-hidden">
              <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
                <h3 className="text-lg font-medium leading-6 text-gray-900">Meeting Recordings</h3>
              </div>

              <div className="px-4 py-5 sm:p-6">
                <div className="text-center">
                  <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-blue-100">
                    <PlayCircleIcon className="h-6 w-6 text-blue-600" />
                  </div>
                  <h3 className="mt-2 text-lg font-medium text-gray-900">Meeting Recording</h3>
                  <p className="mt-1 text-sm text-gray-500">You can watch meeting recording.</p>
                  <div className="mt-6">
                    <button
                      type="button"
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition"
                    >
                      <PlayCircleIcon className="-ml-1 mr-2 h-5 w-5" />
                      Play Recording
                    </button>
                  </div>
                </div>
              </div>
            </div>)
            : (<div className="bg-white shadow rounded-lg overflow-hidden">
              <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
                <h3 className="text-lg font-medium leading-6 text-gray-900">Meeting Controls</h3>
              </div>

              <div className="px-4 py-5 sm:p-6">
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
              </div>
            </div>)}
        </div>

        <div>
          <Participants participants={meeting.participants} />

          {!endedAt && <div className="bg-white shadow rounded-lg overflow-hidden mt-6">
            <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
              <h3 className="text-lg font-medium leading-6 text-gray-900">Meeting Link</h3>
            </div>
            <div className="px-4 py-5 sm:p-6">
              <div className="flex rounded-md shadow-sm">
                <div className="relative flex-grow focus-within:z-10">
                  <input
                    type="text"
                    readOnly
                    className="block w-full rounded-none rounded-l-md pl-3 pr-12 py-2 border border-gray-300 text-gray-500 focus:ring-blue-500 focus:border-blue-500"
                    value={meeting.link}
                  />
                </div>
                <button
                  type="button"
                  className="-ml-px relative inline-flex items-center space-x-2 px-4 py-2 border border-gray-300 text-sm font-medium rounded-r-md text-gray-700 bg-gray-50 hover:bg-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition"
                  onClick={() => navigator.clipboard.writeText(meeting.link)}
                >
                  <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                    <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
                  </svg>
                  <span>Copy</span>
                </button>
              </div>

              <div className="mt-4">
                <button
                  type="button"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition"
                >
                  <VideoCameraIcon className="-ml-1 mr-2 h-5 w-5" />
                  Send Invitation
                </button>
              </div>
            </div>
          </div>}
        </div>
      </div>
    </div>
  )
}