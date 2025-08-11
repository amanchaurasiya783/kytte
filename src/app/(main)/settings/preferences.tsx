'use client'

import { useState } from 'react'

export default function Preferences() {
  const [joinBeforeHost, setJoinBeforeHost] = useState(false)
  const [muteOnEntry, setMuteOnEntry] = useState(true)
  const [enableWaitingRoom, setEnableWaitingRoom] = useState(false)
  const [timezone, setTimezone] = useState('UTC')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Save preferences
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        <div className="relative flex items-start">
          <div className="flex items-center h-5">
            <input
              id="join-before-host"
              name="join-before-host"
              type="checkbox"
              checked={joinBeforeHost}
              onChange={(e) => setJoinBeforeHost(e.target.checked)}
              className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300 rounded"
            />
          </div>
          <div className="ml-3 text-sm">
            <label htmlFor="join-before-host" className="font-medium text-gray-700">
              Allow participants to join before host
            </label>
            <p className="text-gray-500">Participants can join the meeting before the host arrives.</p>
          </div>
        </div>
        
        <div className="relative flex items-start">
          <div className="flex items-center h-5">
            <input
              id="mute-on-entry"
              name="mute-on-entry"
              type="checkbox"
              checked={muteOnEntry}
              onChange={(e) => setMuteOnEntry(e.target.checked)}
              className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300 rounded"
            />
          </div>
          <div className="ml-3 text-sm">
            <label htmlFor="mute-on-entry" className="font-medium text-gray-700">
              Mute participants upon entry
            </label>
            <p className="text-gray-500">Participants will join the meeting with their microphones muted.</p>
          </div>
        </div>
        
        <div className="relative flex items-start">
          <div className="flex items-center h-5">
            <input
              id="enable-waiting-room"
              name="enable-waiting-room"
              type="checkbox"
              checked={enableWaitingRoom}
              onChange={(e) => setEnableWaitingRoom(e.target.checked)}
              className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300 rounded"
            />
          </div>
          <div className="ml-3 text-sm">
            <label htmlFor="enable-waiting-room" className="font-medium text-gray-700">
              Enable waiting room
            </label>
            <p className="text-gray-500">Participants must wait until the host admits them to the meeting.</p>
          </div>
        </div>
      </div>
      
      <div>
        <label htmlFor="timezone" className="block text-sm font-medium text-gray-700">
          Timezone
        </label>
        <select
          id="timezone"
          name="timezone"
          value={timezone}
          onChange={(e) => setTimezone(e.target.value)}
          className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md transition"
        >
          <option value="UTC">UTC</option>
          <option value="EST">Eastern Time (EST)</option>
          <option value="CST">Central Time (CST)</option>
          <option value="PST">Pacific Time (PST)</option>
        </select>
      </div>
      
      <div className="pt-5">
        <div className="flex justify-end">
          <button
            type="button"
            className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition"
          >
            Save
          </button>
        </div>
      </div>
    </form>
  )
}