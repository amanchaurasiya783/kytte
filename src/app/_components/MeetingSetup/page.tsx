// Meeting setup component - configure audio/video before joining call
import React, { useEffect } from 'react'
import { DeviceSettings, useCall, VideoPreview } from '@stream-io/video-react-sdk'

const MeetingSetup = ({ setIsSetupDone }: { setIsSetupDone: React.Dispatch<React.SetStateAction<boolean>> }) => {
    const [isMicCamToggleOn, setIsMicCamToggleOn] = React.useState<boolean>(false);
    const call = useCall();
    if (!call) throw new Error("No call found in MeetingSetup component in Stream Call component");

    useEffect(() => {
        if (isMicCamToggleOn) {
            call?.camera?.disable();
            call?.microphone?.disable();
        } else {
            call?.camera?.enable();
            call?.microphone?.enable();
        }
    }, [isMicCamToggleOn, call?.camera, call?.microphone]);
    return (
        <div className='flex h-screen w-full flex-col items-center justify-center gap-3 bg-gray-100'>
            <h1 className='text-2xl font-bold'>Meeting Setup</h1>
            <VideoPreview />
            <div className='flex h-16 items-center justify-center gap-3'>
                <label className='flex items-center justify-center gap-2 font-medium'>
                    <input type="checkbox" checked={isMicCamToggleOn} onChange={(e) => { setIsMicCamToggleOn(e.target.checked) }} />
                    Join with Mic & Cam Off
                </label>
                <DeviceSettings />
            </div>
            <button className='rounded bg-blue-500 px-4 py-2 text-white cursor-pointer' onClick={() => { call.join(); localStorage.setItem(`joined-${call.id}`, 'true'); setIsSetupDone(true) }}>Join Meeting</button>
        </div>
    )
}

export default MeetingSetup