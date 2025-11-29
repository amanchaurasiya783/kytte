"use client";
import { StreamCall, StreamTheme } from '@stream-io/video-react-sdk';
import { useSession } from 'next-auth/react';
import { useParams, useRouter } from 'next/navigation';
import React, { useState, useEffect } from 'react'
import MeetingRoom from '@/app/_components/MeetingRoom/page';
import MeetingSetup from '@/app/_components/MeetingSetup/page';
import { useGetCallByID } from 'hooks/useGetCallByID';
import { toast } from 'sonner'
import Loader from '@/app/_components/Loader/page';

const meetingRoom = () => {
  const meetingId = useParams<{ meetingId: string }>().meetingId;
  const { data: session, status } = useSession();
  const userID = session?.user?.id || 'Guest';
  const [isSetupDone, setIsSetupDone] = useState<boolean>(false);
  const { call, isCallLoading } = useGetCallByID(meetingId);
  const router = useRouter();

  useEffect(() => {
    const joinedAlready = localStorage.getItem(`joined-${meetingId}`) === 'true';
    if (joinedAlready) {
      setIsSetupDone(true);
    }
  }, [meetingId]);

  useEffect(() => {
    if (!isCallLoading && !call) {
      toast.warning('No Call found ! Check URL');
      router.push('/meetings');
    }
  }, [isCallLoading, call, router]);

  if (!status || status === 'loading' || isCallLoading) {
    return <Loader size="md" className="h-screen w-full" />;
  }
  return (
    <main className='h-screen w-full'>
      <StreamCall call={call}>
        <StreamTheme>
          {isSetupDone ? <MeetingRoom meetingId={meetingId} /> : <MeetingSetup setIsSetupDone={setIsSetupDone} />}
        </StreamTheme>
      </StreamCall>
    </main>
  )
}

export default meetingRoom;