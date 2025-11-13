"use client"
import JoinMeetingModal from '@/app/_components/JoinMeetingModal/page'
import { CalendarIcon, ClockIcon, UsersIcon, VideoCameraIcon } from '@heroicons/react/24/outline'
import { useGetCalls } from 'hooks/useGetCalls'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import UpComingListCard from '../../_components/upComingListCard/page'
import RecentMeetingListCard from '@/app/_components/RecentMeetingListCard/page'

export default function DashboardPage() {
  const { upComingCalls, endedCalls, calls, isLoading } = useGetCalls();

  const stats = [
    { id: 1, name: 'Total Meetings', value: calls.length, icon: VideoCameraIcon, change: '+4', changeType: 'positive' },
    { id: 2, name: 'Upcoming Meetings', value: upComingCalls.length, icon: CalendarIcon, change: '+1', changeType: 'positive' },
    { id: 3, name: 'Ongoing Meeting', value: '24.5', icon: ClockIcon, change: '+5.5', changeType: 'positive' },
    { id: 4, name: 'Contacts', value: '84', icon: UsersIcon, change: '+12', changeType: 'positive' },
  ]

  const [joinMeetingModal, setJoinMeetingModal] = useState<boolean>(false);

  return (
    <>
      <div className="px-4 sm:px-6 lg:px-8 py-8">

        <div className="sm:flex sm:items-center mb-8">
          <div className="sm:flex-auto">
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="mt-2 text-sm text-gray-600">
              Welcome back! Here's what's happening with your meetings.
            </p>
          </div>

          <button
            onClick={() => (setJoinMeetingModal(true))}
            className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition">
            Join Meeting
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          {stats.map((stat) => (
            <div key={stat.id} className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <stat.icon className="h-6 w-6 text-gray-400" aria-hidden="true" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">{stat.name}</dt>
                      <dd>
                        <div className="text-lg font-medium text-gray-900">{stat.value}</div>
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
              {/* <div className="bg-gray-50 px-5 py-3">
                <div className="text-sm">
                  <span className={`font-medium ${stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'}`}>
                    {stat.change}
                  </span>{' '}
                  <span className="text-gray-500">from last week</span>
                </div>
              </div> */}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 mb-8">
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
              <h3 className="text-lg font-medium leading-6 text-gray-900">Upcoming Meetings</h3>
            </div>
            <div className="bg-white overflow-hidden">
              <ul className="divide-y divide-gray-200">
                {isLoading ?
                  <div className="bg-gray-50 px-4 py-4 sm:px-6 text-center text-sm font-medium text-blue-600 hover:text-blue-500">
                    Loading...
                  </div> : !upComingCalls.length ? <div className="bg-gray-50 px-4 py-4 sm:px-6 text-center text-sm font-medium text-gray-600 hover:text-blue-500">
                    No Recent Meetings
                  </div> : upComingCalls.slice(0, 4).map((meeting) => (
                    <UpComingListCard call={meeting} key={meeting.id} />
                  ))}
              </ul>
              {upComingCalls.length > 4 &&
                <div className="bg-gray-50 px-4 py-4 sm:px-6 text-center">
                  <a href="/meetings" className="text-sm font-medium text-blue-600 hover:text-blue-500">
                    View all meetings
                  </a>
                </div>}
            </div>
          </div>

          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
              <h3 className="text-lg font-medium leading-6 text-gray-900">Recent Meetings</h3>
            </div>
            <div className="bg-white overflow-hidden">
              <ul className="divide-y divide-gray-200">
                {isLoading ?
                  <div className="bg-gray-50 px-4 py-4 sm:px-6 text-center text-sm font-medium text-blue-600 hover:text-blue-500">
                    Loading...
                  </div>
                  : !endedCalls.length ? <div className="bg-gray-50 px-4 py-4 sm:px-6 text-center text-sm font-medium text-gray-600 hover:text-blue-500">
                    No Recent Meetings
                  </div> : endedCalls.slice(0, 4).map((meeting) => (
                    <RecentMeetingListCard key={meeting.id} call={meeting} />
                  ))}
              </ul>
              {endedCalls.length > 4 &&
                <div className="bg-gray-50 px-4 py-4 sm:px-6 text-center">
                  <a href="/meetings" className="text-sm font-medium text-blue-600 hover:text-blue-500">
                    View all recordings
                  </a>
                </div>}
            </div>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
            <h3 className="text-lg font-medium leading-6 text-gray-900">Quick Actions</h3>
          </div>
          <div className="bg-gray-50 px-4 py-5 sm:p-6">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 bg-blue-500 rounded-md p-3">
                      <svg className="h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <h3 className="text-lg font-medium text-gray-900">New Meeting</h3>
                      <p className="mt-1 text-sm text-gray-500">Start an instant meeting or schedule for later</p>
                    </div>
                  </div>
                  <div className="mt-6">
                    <a
                      href="/meetings/new"
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition"
                    >
                      Create Meeting
                    </a>
                  </div>
                </div>
              </div>

              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 bg-indigo-500 rounded-md p-3">
                      <svg className="h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <h3 className="text-lg font-medium text-gray-900">Ongoing Meeting</h3>
                      <p className="mt-1 text-sm text-gray-500">Join Ongoing Meeting You are a participant in.</p>
                    </div>
                  </div>
                  <div className="mt-6">
                    <a
                      href="#"
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition"
                    >
                      Join Meeting
                    </a>
                  </div>
                </div>
              </div>

              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 bg-purple-500 rounded-md p-3">
                      <svg className="h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <h3 className="text-lg font-medium text-gray-900">Share Screen</h3>
                      <p className="mt-1 text-sm text-gray-500">Present your screen in an active meeting</p>
                    </div>
                  </div>
                  <div className="mt-6">
                    <a
                      href="#"
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition"
                    >
                      Start Sharing
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <JoinMeetingModal isOpen={joinMeetingModal} onClose={() => setJoinMeetingModal(false)} />
      </div>
    </>
  )
}