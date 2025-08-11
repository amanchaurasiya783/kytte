import { VideoRoom } from '@/app/_components/webRTC/VideoRoom/page';

export default function MeetingRoom({ params }: { params: { meetingId: string } }) {
  return <VideoRoom roomId={params.meetingId} />;
}