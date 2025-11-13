'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { type Call, useStreamVideoClient } from '@stream-io/video-react-sdk';
import { toast } from 'sonner'

export default function NewMeetingPage() {

  const router = useRouter();
  const { data: session, status } = useSession();
  const client = useStreamVideoClient();
  const [meetingState, setMeetingState] = useState<'InstantMeeting' | 'ScheduledMeeting' | 'JoiningMeeting' | undefined>("InstantMeeting");
  const [values, setValues] = useState<{
    date: Date;
    time: Date;
    duration: number;
    timezone: string;
    title: string;
    description: string;
    link: string;
  }>({
    date: new Date(),
    time: new Date(),
    description: '',
    link: '',
    title: '',
    duration: 30,
    timezone: 'UTC',
  });
  const [callDetails, setCallDetails] = useState<Call>();

  const createMeeting = async () => {
    if (!client || status !== 'authenticated' || !session) return;
    try {
      const callID = crypto.randomUUID();
      const call = client.call("default", callID);
      if (!call) throw new Error("Call creation failed");
      const startAt = values.date || new Date(Date.now());
      const description =
        values.description ||
        (meetingState === 'InstantMeeting' ? 'Instant Meeting' : 'No description provided');
      const link = (`/meetings/${callID}`) || '#';
      const title =
        values.title ||
        (meetingState === 'InstantMeeting' ? 'Instant Meeting' : 'Untitled Meeting');

      await call.getOrCreate({
        data: {
          starts_at: startAt.toISOString(),
          custom: {
            title,
            description,
            link,
            duration: values.duration,
            timezone: values.timezone,
          }
        }
      });

      setCallDetails(call);
      setMeetingState('JoiningMeeting');
      if (!values.description) {
        router.push(`/meetings/${callID}/room`);
        toast.success("Instant meeting created successfully!");
      } else {
        router.push(`/meetings/${callID}`);
        toast.success("Scheduled meeting created successfully!");
      }
    } catch (error) {
      console.log("Error on createMeeting() : ", error);
      toast.error("Failed to create meeting. Please try again.");
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    createMeeting();
  }

  const handleCancel = () => {
    setValues({
      date: new Date(),
      time: new Date(),
      description: '',
      link: '',
      title: '',
      duration: 30,
      timezone: 'UTC',
    });
    router.replace('/meetings');
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">New Meeting</h1>
          <p className="mt-2 text-sm text-gray-600">Schedule a new meeting or start an instant one.</p>
        </div>

        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="p-6">
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8">
                <button
                  onClick={() => setMeetingState('InstantMeeting')}
                  className={`${meetingState === 'InstantMeeting' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition`}
                >
                  Instant Meeting
                </button>
                <button
                  onClick={() => setMeetingState('ScheduledMeeting')}
                  className={`${meetingState === 'ScheduledMeeting' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition`}
                >
                  Scheduled Meeting
                </button>
              </nav>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-6">
              {meetingState === 'ScheduledMeeting' && (
                <>
                  <div>
                    <label htmlFor="title" className="block text-sm font-medium text-gray-700">
                      Meeting Title
                    </label>
                    <div className="mt-1">
                      <input
                        type="text"
                        id="title"
                        value={values.title}
                        onChange={(e) => setValues({ ...values, title: e.target.value })}
                        className="block w-full outline-blue-300 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm transition p-2"
                        required
                      />
                    </div>
                    <label htmlFor="description" className="block text-sm font-medium text-gray-700 mt-3">
                      Meeting Description
                    </label>
                    <div className="mt-1">
                      <input
                        type="text"
                        id="description"
                        value={values.description}
                        onChange={(e) => setValues({ ...values, description: e.target.value })}
                        className="block w-full outline-blue-300 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm transition p-2"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <label htmlFor="date" className="block text-sm font-medium text-gray-700">
                        Date
                      </label>
                      <div className="mt-1">
                        <input
                          type="date"
                          id="date"
                          value={values.date.toISOString().split('T')[0]}
                          onChange={(e) => setValues({ ...values, date: new Date(e.target.value) })}
                          className="block outline-blue-300 w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm transition p-2"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="time" className="block text-sm font-medium text-gray-700">
                        Time
                      </label>
                      <div className="mt-1">
                        <input
                          type="time"
                          id="time"
                          value={values.time.toISOString().substring(11, 16)}
                          onChange={(e) => setValues({ ...values, time: new Date(`1970-01-01T${e.target.value}:00`) })}
                          className="block outline-blue-300 w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm transition p-2"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <label htmlFor="duration" className="block text-sm font-medium text-gray-700">
                        Duration
                      </label>
                      <div className="mt-1">
                        <select
                          id="duration"
                          value={values.duration}
                          onChange={(e) => setValues({ ...values, duration: Number(e.target.value) })}
                          className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm transition p-2 outline-blue-300"
                        >
                          <option value="15">15 minutes</option>
                          <option value="30">30 minutes</option>
                          <option value="45">45 minutes</option>
                          <option value="60">1 hour</option>
                          <option value="90">1.5 hours</option>
                          <option value="120">2 hours</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="timezone" className="block text-sm font-medium text-gray-700">
                        Timezone
                      </label>
                      <div className="mt-1">
                        <select
                          id="timezone"
                          value={values.timezone}
                          onChange={(e) => setValues({ ...values, timezone: e.target.value })}
                          className="block w-full outline-blue-300 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm transition p-2"
                        >
                          <option value="UTC">UTC</option>
                          <option value="EST">Eastern Time (EST)</option>
                          <option value="CST">Central Time (CST)</option>
                          <option value="PST">Pacific Time (PST)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </>
              )}

              <div className="pt-5">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition"
                  >
                    {meetingState === 'InstantMeeting' ? 'Start Meeting' : 'Schedule Meeting'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}