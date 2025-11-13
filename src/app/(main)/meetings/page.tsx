"use client";
import {
  VideoCameraIcon,
} from "@heroicons/react/24/outline";
import { useEffect, useState } from "react";
import { useGetCalls } from "hooks/useGetCalls";
import MeetingCard from "@/app/_components/MeetingCard/page";

export default function MeetingsPage() {
  const { calls, endedCalls, upComingCalls, isLoading } = useGetCalls();
  const callTypeArr = ["All", "Upcoming", "Completed"];
  const [callType, setCallType] = useState<string>(callTypeArr[0] ?? "All");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const getCalls = () => {
    switch (callType) {
      case "Upcoming":
        return upComingCalls;
      case "Completed":
        return endedCalls;
      default:
        return calls;
    }
  };

  const meetings = getCalls() || [];
  const totalPages = Math.ceil(meetings.length / itemsPerPage);
  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentMeetings = meetings.slice(indexOfFirst, indexOfLast);

  useEffect(() => {
    setCurrentPage(1);
  }, [callType]);

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="sm:flex sm:items-center mb-8">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-bold text-gray-900">Meetings</h1>
          <p className="mt-2 text-sm text-gray-600">
            All your scheduled, upcoming, and completed meetings in one place.
          </p>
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

      {/* Filter Buttons */}
      <div className="flex gap-3 mb-4">
        {callTypeArr.map((type) => (
          <button
            key={type}
            onClick={() => setCallType(type)}
            className={`px-4 py-1 cursor-pointer text-sm font-medium rounded-md border transition ${callType === type
              ? "bg-blue-600 text-white border-blue-600"
              : "border-gray-300 text-gray-700 hover:bg-gray-50"
              }`}
          >
            {type}
          </button>
        ))}
      </div>

      {/* Loader */}
      {isLoading
        ? (
          <div className="flex justify-center items-center h-64">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )
        : currentMeetings.length === 0
          ? (
            // No meetings UI
            <div className="bg-white shadow-sm rounded-lg p-12 text-center border border-gray-200">
              <VideoCameraIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-4 text-lg font-semibold text-gray-700">
                No meetings found
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                You don’t have any {callType.toLowerCase()} meetings yet.
              </p>
              <a
                href="/meetings/new"
                className="inline-flex mt-6 px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
              >
                Schedule a Meeting
              </a>
            </div>
          )
          : (
            // Meeting Cards
            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
              <ul className="divide-y divide-gray-200">
                {currentMeetings.map((meeting) => <MeetingCard key={meeting.id} call={meeting} />)}
              </ul>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-between items-center p-4 bg-gray-50 border-t">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    className={`px-3 py-1 text-sm font-medium rounded-md ${currentPage === 1
                      ? "text-gray-400 cursor-not-allowed"
                      : "text-blue-600 hover:text-blue-800"
                      }`}
                  >
                    Previous
                  </button>

                  <p className="text-sm text-gray-600">
                    Page {currentPage} of {totalPages}
                  </p>

                  <button
                    disabled={currentPage === totalPages}
                    onClick={() =>
                      setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                    }
                    className={`px-3 py-1 text-sm font-medium rounded-md ${currentPage === totalPages
                      ? "text-gray-400 cursor-not-allowed"
                      : "text-blue-600 hover:text-blue-800"
                      }`}
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}
    </div>
  );
}
