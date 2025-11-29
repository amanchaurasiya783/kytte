import { useCalls, CallingState } from "@stream-io/video-react-sdk";
import { MyIncomingCallUI } from "./MyIncomingCallUI/page";
import { MyOutgoingCallUI } from "./MyOutgoingCallUI/page";

export const MyCallUI = () => {
    const calls = useCalls();

    // handle incoming ring calls
    const incomingCalls = calls.filter(
        (call) =>
            call.isCreatedByMe === false &&
            call.state.callingState === CallingState.RINGING,
    );

    const [incomingCall] = incomingCalls;
    if (incomingCall) {
        // render the incoming call UI
        return <MyIncomingCallUI call={incomingCall} />;
    }

    // handle outgoing ring calls
    const outgoingCalls = calls.filter(
        (call) =>
            call.isCreatedByMe === true &&
            call.state.callingState === CallingState.RINGING,
    );

    const [outgoingCall] = outgoingCalls;
    if (outgoingCall) {
        // render the outgoing call UI
        return <MyOutgoingCallUI call={outgoingCall} />;
    }

    return null;
};