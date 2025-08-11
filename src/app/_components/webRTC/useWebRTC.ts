"use client";
import { useSocket } from '@/app/context/SocketContext';
import { useState, useRef, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import PeerService from '@/app/_components/webRTC/peer';
import { useRouter } from 'next/navigation';

export type Participant = {
    id: string;
    name: string;
    isMe: boolean;
    videoOn: boolean;
    audioOn: boolean;
    isSpeaking: boolean;
    isHost: boolean;
    avatar: string;
    stream?: MediaStream;
};

type ChatMessage = {
    id: string;
    sender: string;
    message: string;
    timestamp: Date;
    isMe: boolean;
};

export const useWebRTC = (isOneOnOne = false) => {
    const { data: session } = useSession();
    const user = session?.user;
    const router = useRouter();
    const { socket, isConnected } = useSocket();

    // State variables
    const [participants, setParticipants] = useState<Participant[]>([]);
    const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
    const [isMicOn, setisMicOn] = useState(false);
    const [isVideoOn, setIsVideoOn] = useState(false); // Default to false
    const [isSharing, setIsSharing] = useState(false);
    const [callStatus, setCallStatus] = useState<'idle' | 'calling' | 'ringing' | 'in-call' | 'ended'>('idle');
    const [callDuration, setCallDuration] = useState(0);
    const [callStartTime, setCallStartTime] = useState<Date | null>(null);
    const [incomingCall, setIncomingCall] = useState(false);
    const [outgoingCall, setOutgoingCall] = useState(false);
    const [offer, setOffer] = useState<RTCSessionDescriptionInit | null>(null);
    const [remoteSocketId, setRemoteSocketId] = useState<string | null>(null);
    const [remoteSocketEmailId, setRemoteSocketEmailId] = useState<string | null>(null);
    const [roomId, setRoomId] = useState<string | null>(null);

    // Refs
    const localStreamRef = useRef<MediaStream | null>(null);
    const screenStreamRef = useRef<MediaStream | null>(null);
    const dataChannelsRef = useRef<Record<string, RTCDataChannel>>({});
    const videoRef = useRef<HTMLVideoElement | null>(null);

    // Initialize media stream only when needed
    const initializeMediaStream = useCallback(async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: false,
                audio: true
            });
            localStreamRef.current = stream;
            setIsVideoOn(false);

            // Add local participant
            setParticipants(prev => {
                const existing = prev.find(p => p.isMe);
                if (existing) {
                    return prev.map(p =>
                        p.id === 'local' ? { ...p, stream, videoOn: true, audioOn: !isMicOn } : p
                    );
                }
                return [...prev, {
                    id: 'local',
                    name: 'You',
                    isMe: true,
                    videoOn: true,
                    audioOn: !isMicOn,
                    isSpeaking: false,
                    isHost: true,
                    avatar: user?.email || '',
                    stream
                }];
            });

            return stream;
        } catch (error) {
            console.error('Error initializing media stream:', error);
            throw error;
        }
    }, [isMicOn, user?.email]);

    // Initialize PeerService with callbacks
    const initPeerService = useCallback(() => {
        PeerService.init({
            onTrack: (stream, userId) => {
                setParticipants(prev => {
                    const existing = prev.find(p => p.id === userId);
                    if (existing) {
                        return prev.map(p =>
                            p.id === userId ? { ...p, stream } : p
                        );
                    }
                    return [...prev, {
                        id: userId,
                        name: userId === remoteSocketId ? remoteSocketEmailId || 'Remote' : 'Unknown',
                        isMe: false,
                        videoOn: true,
                        audioOn: true,
                        isSpeaking: false,
                        isHost: false,
                        avatar: '',
                        stream
                    }];
                });
            },
            onIceCandidate: (candidate) => {
                if (socket && remoteSocketId) {
                    socket.emit("peer:ice:candidate", {
                        candidate,
                        to: remoteSocketId
                    });
                }
            },
            onConnectionStateChange: (state) => {
                if (state === 'connected') {
                    setCallStatus('in-call');
                    setCallStartTime(new Date());
                } else if (state === 'disconnected') {
                    handleEndCall();
                }
            },
            onDataChannel: (channel) => {
                channel.onmessage = (event) => {
                    const message = JSON.parse(event.data);
                    if (message.type === 'chat') {
                        setChatMessages(prev => [...prev, {
                            id: Date.now().toString(),
                            sender: remoteSocketEmailId || 'Remote',
                            message: message.text,
                            timestamp: new Date(),
                            isMe: false
                        }]);
                    }
                };
                dataChannelsRef.current[channel.label] = channel;
            }
        });
    }, [socket, remoteSocketId, remoteSocketEmailId]);

    // Toggle audio mute
    const toggleMuted = useCallback(() => {
        const newState = !isMicOn;
        // newState ? localStreamRef.current?.getAudioTracks().forEach(track) : localStreamRef.current?.getAudioTracks().forEach(track => track.stop());
        setisMicOn(newState);
    }, [isMicOn]);

    // Toggle audio mute with proper hardware management
    const secondtoggleMute = useCallback(async () => {
        if (!localStreamRef.current) {
            try {
                await initializeMediaStream(); return;
            } catch (error) {
                console.error("Couldn't initialize audio:", error);
                return;
            }
        }
        const newState = !isMicOn;
        console.log("Toggling audio to:", newState);


        try {
            if (newState) {
                // Unmuting - need to reacquire audio track
                const stream = await navigator.mediaDevices.getUserMedia({
                    audio: true,
                    video: isVideoOn  // Maintain current video state
                });

                localStreamRef.current?.getAudioTracks().forEach(track => track.stop());

                // Replace the audio tracks in our local stream
                const audioTracks = stream.getAudioTracks();
                if (audioTracks[0]) {
                    localStreamRef.current?.addTrack(audioTracks[0]);
                }

                // Update peer connection
                const senders = PeerService.peer?.getSenders();
                const audioSender = senders?.find(s => s.track?.kind === 'audio');
                if (audioSender && audioTracks[0]) {
                    audioSender.replaceTrack(audioTracks[0]);
                }
                stream.getTracks().slice(1).forEach(track => track.stop());
                console.log("Audio tracks on:", audioTracks[0]);
            } else {
                // Muting - stop all audio tracks
                localStreamRef.current?.getAudioTracks().forEach(track => track.stop());
                console.log("Audio tracks stopped");
            }

            setisMicOn(newState);
            setParticipants(prev => prev.map(p =>
                p.isMe ? { ...p, audioOn: newState } : p
            ));
        } catch (error) {
            console.error("Error toggling audio:", error);
            setisMicOn(!newState);
        }
        console.log("Active tracks after operation:",
            localStreamRef.current?.getTracks().map(t => ({
                kind: t.kind,
                id: t.id,
                enabled: t.enabled,
                readyState: t.readyState
            }))
        );
    }, [isMicOn, isVideoOn]);

    const toggleMute = async () => {
        if (!localStreamRef.current) {
            try {
                console.log(1, "Initializing media stream for audio toggle");

                await initializeMediaStream(); return;
            } catch (error) {
                console.error("Couldn't initialize audio:", error);
                return;
            }
        }
        const newState = !isMicOn;
        console.log("Toggling audio to:", newState);
        if (newState) {
            console.log(2, "Reacquiring audio stream");
            await navigator.mediaDevices.getUserMedia({ audio: true, video: isVideoOn });
            // localStreamRef.current.getAudioTracks().forEach(track => {
            //     track.enabled = true;
            // });
            console.log(3, "Audio tracks enabled");
            setisMicOn(true);
        } else {
            console.log(4, "getting autdio tacs");
            localStreamRef.current.getAudioTracks().forEach(track => track.stop());
            console.log(5, "mic false");
            setisMicOn(false);
        }
    }

    // Toggle video
    const toggleVideo = useCallback(async () => {
        if (!localStreamRef.current) {
            try {
                await initializeMediaStream();
                return;
            } catch (error) {
                console.error("Couldn't initialize video:", error);
                return;
            }
        }

        const newState = !isVideoOn;
        if (newState) {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true });
                const videoTrack = stream.getVideoTracks()[0];
                const currentStream = localStreamRef.current;

                if (currentStream && videoTrack) {
                    currentStream.getVideoTracks().forEach(track => track.stop());
                    currentStream.addTrack(videoTrack);
                    if (videoRef.current) {
                        videoRef.current.srcObject = currentStream;
                    }
                }
                setIsVideoOn(true);
            } catch (err) {
                console.error("Couldn't restart video:", err);
                setIsVideoOn(false);
            }
        } else {
            localStreamRef.current?.getVideoTracks().forEach(track => track.stop());
            setIsVideoOn(false);
        }
        setParticipants(prev => prev.map(p =>
            p.isMe ? { ...p, videoOn: newState } : p)
        )
    }, [isVideoOn, initializeMediaStream]);

    // Handle user leaving
    const handleUserLeft = useCallback(() => {
        console.log("User left the call");
        handleEndCall();
    }, []);

    // Send chat message
    const sendChatMessage = useCallback((message: string) => {
        const newMessage = {
            id: Date.now().toString(),
            sender: 'You',
            message,
            timestamp: new Date(),
            isMe: true
        };
        setChatMessages(prev => [...prev, newMessage]);

        Object.values(dataChannelsRef.current).forEach(channel => {
            if (channel.readyState === 'open') {
                channel.send(JSON.stringify({ type: 'chat', text: message }));
            }
        });
    }, []);

    // Toggle screen sharing
    const toggleScreenShare = useCallback(async () => {
        if (isSharing) {
            screenStreamRef.current?.getTracks().forEach(track => track.stop());
            setIsSharing(false);
        } else {
            try {
                const stream = await navigator.mediaDevices.getDisplayMedia({
                    video: true,
                    audio: true
                });
                screenStreamRef.current = stream;
                setIsSharing(true);

                // Replace video track in peer connection
                const videoTrack = stream.getVideoTracks()[0];
                if (PeerService.peer && videoTrack) {
                    const sender = PeerService.peer.getSenders().find(s => s.track?.kind === 'video');
                    if (sender) {
                        sender.replaceTrack(videoTrack);
                    }
                }
            } catch (error) {
                console.error("Error sharing screen:", error);
            }
        }
    }, [isSharing]);

    // Leave room and clean up
    const leaveRoom = useCallback(() => {
        handleEndCall();
        router.push('/contacts');
    }, [router]);

    // Handle call request
    const handleRequestCall = useCallback(async (email: string) => {
        if (!email) {
            alert('Please select a contact to call');
            return;
        }

        try {
            // Initialize media stream before making call
            await initializeMediaStream();

            setCallStatus('calling');
            initPeerService();

            const offer = await PeerService.getOffer();
            const newRoomId = crypto.randomUUID();

            socket?.emit("user:call", { to: email, offer, roomId: newRoomId });
            setOutgoingCall(true);
            setOffer(offer);
            setRemoteSocketEmailId(email);
            setRoomId(newRoomId);
            // router.push(`/contacts/${roomId}`);
        } catch (error) {
            console.error("Error requesting call:", error);
            setCallStatus('idle');
        }
    }, [initializeMediaStream, initPeerService, router, socket]);

    // Handle incoming call
    const handleIncomingCall = useCallback(({ from, fromEmail, offer, roomId }: {
        from: string,
        fromEmail: string,
        offer: RTCSessionDescriptionInit,
        roomId: string
    }) => {
        setCallStatus('ringing');
        setOffer(offer);
        setRoomId(roomId);
        setRemoteSocketId(from);
        setRemoteSocketEmailId(fromEmail);
        setIncomingCall(true);
    }, []);

    // Handle call answer
    const handleAnswerCall = useCallback(async (isAnswered: boolean) => {

        if (!socket) return;

        if (isAnswered) {
            try {
                if (!offer || !remoteSocketId || !roomId) return;
                // Initialize media stream before answering
                await initializeMediaStream();
                initPeerService();

                setCallStatus('in-call');
                const ans = await PeerService.getAnswer(offer);
                socket.emit("call:accept", {
                    to: remoteSocketId,
                    toEmail: remoteSocketEmailId,
                    ans
                });
                setIncomingCall(false);
                router.push(`/contacts/${roomId}`);
            } catch (error) {
                console.error("Error accepting call:", error);
                setCallStatus('idle');
            }
        } else {
            socket.emit("call:reject", {
                to: remoteSocketId,
                toEmail: remoteSocketEmailId,
                ans: null
            });
            setCallStatus('idle');
            setIncomingCall(false);
            setRemoteSocketId(null);
            setRemoteSocketEmailId(null);
            setOffer(null);
        }
    }, [initializeMediaStream, initPeerService, socket, offer, remoteSocketId, remoteSocketEmailId, roomId]);

    // Handle accepted call
    const handleAcceptedCall = useCallback(({ ans }: { ans: RTCSessionDescriptionInit }) => {
        console.log("roomId : ", roomId, " ans : ", ans);

        // PeerService.setLocalDescription(ans);
        // setOutgoingCall(false);
        // setCallStatus('in-call');
        // router.push(`/contacts/${roomId}`);
        // setCallStartTime(new Date());
    }, []);

    // Handle rejected call
    const handleRejectedCall = useCallback(() => {
        setOutgoingCall(false);
        setCallStatus('idle');
        handleEndCall();
    }, []);

    // Handle negotiation needed
    const handleNegoNeeded = useCallback(async () => {
        if (!socket || !remoteSocketId) return;

        try {
            console.log("Negotiation needed for remote socket:", remoteSocketId);

            const offer = await PeerService.getOffer();
            socket.emit("peer:nego:needed", { offer, to: remoteSocketId, roomId });
        } catch (error) {
            console.error("Error in negotiation:", error);
        }
    }, [remoteSocketId, socket, roomId]);

    // Handle incoming negotiation
    const handleNegoNeedIncomming = useCallback(async ({ offer, from }: {
        offer: RTCSessionDescriptionInit,
        from: string
    }) => {
        if (!socket) return;
        try {
            console.log("Handling negotiation needed from:", from);

            const ans = await PeerService.getAnswer(offer);
            socket.emit("peer:nego:done", { to: from, ans, roomId });
        } catch (error) {
            console.error("Error handling negotiation:", error);
        }
    }, [socket, roomId]);

    // Handle final negotiation
    const handleNegoFinal = useCallback(async ({ ans }: { ans: RTCSessionDescriptionInit }) => {
        try {
            console.log("Setting local description for negotiation finalization");

            await PeerService.setLocalDescription(ans);
        } catch (error) {
            console.error("Error setting local description:", error);
        }
    }, []);

    // Handle ICE candidates
    const handleIceCandidate = useCallback(({ candidate, from }: {
        candidate: RTCIceCandidate,
        from: string
    }) => {
        try {
            if (!candidate) {
                console.log("ICE gathering complete");
                return;
            }
            PeerService.addIceCandidate(candidate);
            console.log("Received ICE candidate:", candidate.candidate);
        } catch (error) {
            console.error("Error adding ICE candidate:", error);
        }
    }, []);

    // Handle call end
    const handleEndCall = useCallback(() => {
        console.log("Local tracks being stopped:", localStreamRef.current?.getTracks());
        setCallStatus('ended');
        setCallDuration(0);
        setCallStartTime(null);
        setRemoteSocketId(null);
        setRemoteSocketEmailId(null);
        setOffer(null);
        setIncomingCall(false);
        setOutgoingCall(false);

        // Clean up streams
        localStreamRef.current?.getTracks().forEach(track => track.stop());
        screenStreamRef.current?.getTracks().forEach(track => track.stop());
        navigator.mediaDevices.getUserMedia({ audio: true })
            .then(stream => {
                stream.getTracks().forEach(track => track.stop());
            }).catch(err => {
                console.warn("Failed to access media devices during cleanup:", err);
            });
        localStreamRef.current = null;
        screenStreamRef.current = null;
        setIsVideoOn(false);

        // Reset participants to only local (without stream)
        setParticipants(prev => prev.filter(p => p.isMe).map(p => ({
            ...p,
            stream: undefined,
            videoOn: false,
            audioOn: false
        })));

        // Clean up PeerService
        PeerService.cleanup();
    }, []);

    const handleCancelCall = useCallback(() => {
        console.log("Canceling call : ", outgoingCall, remoteSocketId, remoteSocketEmailId);

        if (outgoingCall) {
            socket?.emit("call:cancel", {
                to: remoteSocketId,
                toEmail: remoteSocketEmailId
            });
            setOutgoingCall(false);
            setCallStatus('idle');
            setOffer(null);
            setRemoteSocketId(null);
            setRemoteSocketEmailId(null);
            setIncomingCall(false);

            // Clean up streams
            localStreamRef.current?.getTracks().forEach(track => track.stop());
            screenStreamRef.current?.getTracks().forEach(track => track.stop());
            localStreamRef.current = null;
            screenStreamRef.current = null;

        } else {
            alert("No outgoing call to cancel");
        }
    }, [outgoingCall, socket]);

    const handleCancelledCall = useCallback(() => {
        // if (!socket || callStatus === 'ended') return;
        console.log("Call cancelled by remote user");
        setRoomId(null);
        setCallStatus('idle');
        setOffer(null);
        setOutgoingCall(false);
        setRemoteSocketId(null);
        setRemoteSocketEmailId(null);

        // // Clean up streams
        // localStreamRef.current?.getTracks().forEach(track => track.stop());
        // screenStreamRef.current?.getTracks().forEach(track => track.stop());
        // localStreamRef.current = null;
        // screenStreamRef.current = null;
    }, []);

    // Update call duration timer
    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (callStatus === 'in-call' && callStartTime) {
            interval = setInterval(() => {
                setCallDuration(Math.floor((new Date().getTime() - callStartTime.getTime()) / 1000));
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [callStatus, callStartTime]);

    // Initialize socket listeners (without media initialization)
    useEffect(() => {
        if (!socket) return;

        // Set up socket listeners
        socket.on("call:disconnect", handleUserLeft);
        socket.on("call:incoming", handleIncomingCall);
        socket.on("call:cancelled", handleCancelledCall);
        socket.on("call:accepted", handleAcceptedCall);
        socket.on("call:rejected", handleRejectedCall);
        socket.on("peer:nego:needed", handleNegoNeedIncomming);
        socket.on("peer:nego:done", handleNegoFinal);
        socket.on("peer:ice:candidate", handleIceCandidate);

        // Add local participant without stream initially
        setParticipants(prev => {
            const existing = prev.find(p => p.isMe);
            if (existing) {
                return prev;
            }
            return [...prev, {
                id: 'local',
                name: 'You',
                isMe: true,
                videoOn: false,
                audioOn: false,
                isSpeaking: false,
                isHost: true,
                avatar: user?.email || '',
                stream: undefined
            }];
        });

        return () => {
            socket.off("call:disconnect", handleUserLeft);
            socket.off("call:incoming", handleIncomingCall);
            socket.off("call:cancelled", handleCancelledCall);
            socket.off("call:accepted", handleAcceptedCall);
            socket.off("call:rejected", handleRejectedCall);
            socket.off("peer:nego:needed", handleNegoNeedIncomming);
            socket.off("peer:nego:done", handleNegoFinal);
            socket.off("peer:ice:candidate", handleIceCandidate);
        };
    }, [
        socket,
        handleUserLeft,
        handleIncomingCall,
        handleAcceptedCall,
        handleRejectedCall,
        handleNegoNeedIncomming,
        handleNegoFinal,
        handleIceCandidate,
        user?.email
    ]);

    // Add negotiationneeded event listener
    useEffect(() => {
        const peer = PeerService.peer;
        const handler = () => handleNegoNeeded();
        peer.addEventListener("negotiationneeded", handler);

        return () => {
            peer.removeEventListener("negotiationneeded", handler);
        };
    }, [handleNegoNeeded]);

    useEffect(() => {
        console.log("Room ID changed:", roomId);
    }, [roomId]);

    return {
        participants,
        chatMessages,
        isMicOn,
        isVideoOn,
        isSharing,
        callStatus,
        callDuration,
        incomingCall,
        outgoingCall,
        remoteSocketId,
        remoteSocketEmailId,
        toggleMute,
        toggleVideo,
        toggleScreenShare,
        sendChatMessage,
        leaveRoom,
        handleAnswerCall,
        handleRequestCall,
        handleEndCall,
        handleIceCandidate,
        handleCancelCall
    };
};