import dynamic from "next/dynamic";

const ParticipantsGrid = dynamic(() => import("../_components/ParticipantsGrid/page"), {
    loading: () => ( <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="aspect-video bg-gray-800 rounded-lg animate-pulse" />
        ))}
      </div>)
});

export default function MeetingRoom (){
    return (
        <div className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-6">Meeting Room</h1>
        <ParticipantsGrid />
      </div>
    );
}