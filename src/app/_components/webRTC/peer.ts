"use client";

interface PeerCallbacks {
  onTrack?: (stream: MediaStream, userId: string) => void;
  onIceCandidate?: (candidate: RTCIceCandidate) => void;
  onConnectionStateChange?: (state: RTCPeerConnectionState) => void;
  onDataChannel?: (channel: RTCDataChannel) => void;
  onError?: (error: Error) => void;
}

const PeerService = (() => {
  let peer: RTCPeerConnection | null = null;
  let dataChannel: RTCDataChannel | null = null;
  let callbacks: PeerCallbacks = {};

  const createPeerConnection = (): RTCPeerConnection => {
    if (typeof window === "undefined") {
      throw new Error("RTCPeerConnection can only be used in the browser");
    }

    const newPeer = new RTCPeerConnection({
      iceServers: [
        {
          urls: [
            "stun:stun.l.google.com:19302",
            "stun:global.stun.twilio.com:3478",
          ],
        },
        // Add your TURN servers here if needed
        // {
        //   urls: "turn:your.turn.server:3478",
        //   username: "username",
        //   credential: "password"
        // }
      ],
      iceCandidatePoolSize: 10,
    });

    // Setup event listeners
    newPeer.onicecandidate = (event) => {
      if (event.candidate && callbacks.onIceCandidate) {
        callbacks.onIceCandidate(event.candidate);
      }
    };

    newPeer.ontrack = (event) => {
      const stream = event.streams[0];
      if (stream && callbacks.onTrack) {
        callbacks.onTrack(stream, event.track.id);
      }
    };

    newPeer.onconnectionstatechange = () => {
      if (callbacks.onConnectionStateChange) {
        callbacks.onConnectionStateChange(newPeer.connectionState);
      }
    };

    newPeer.ondatachannel = (event) => {
      dataChannel = event.channel;
      if (callbacks.onDataChannel) {
        callbacks.onDataChannel(dataChannel);
      }
    };

    newPeer.oniceconnectionstatechange = () => {
      if (newPeer.iceConnectionState === 'failed') {
        if (callbacks.onError) {
          callbacks.onError(new Error('ICE connection failed'));
        }
      }
    };

    return newPeer;
  };

  const init = (options: PeerCallbacks = {}): void => {
    callbacks = options;
    if (!peer) {
      peer = createPeerConnection();
    }

    // Create a default data channel if none exists
    if (!dataChannel && peer.connectionState === 'new') {
      dataChannel = peer.createDataChannel('chat');
      if (callbacks.onDataChannel) {
        callbacks.onDataChannel(dataChannel);
      }
    }
  };

  const getAnswer = async (offer: RTCSessionDescriptionInit): Promise<RTCSessionDescriptionInit> => {
    if (!peer) {
      throw new Error("Peer connection not initialized. Call init() first.");
    }

    try {
      await peer.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await peer.createAnswer();
      await peer.setLocalDescription(answer);
      return answer;
    } catch (error) {
      if (callbacks.onError) {
        callbacks.onError(error as Error);
      }
      throw error;
    }
  };

  const setLocalDescription = async (description: RTCSessionDescriptionInit): Promise<void> => {
    if (!peer) {
      throw new Error("Peer connection not initialized. Call init() first.");
    }

    try {
      await peer.setRemoteDescription(new RTCSessionDescription(description));
    } catch (error) {
      if (callbacks.onError) {
        callbacks.onError(error as Error);
      }
      throw error;
    }
  };

  const getOffer = async (): Promise<RTCSessionDescriptionInit> => {
    if (!peer) {
      throw new Error("Peer connection not initialized. Call init() first.");
    }

    try {
      const offer = await peer.createOffer({
        offerToReceiveAudio: true,
        offerToReceiveVideo: true
      });
      await peer.setLocalDescription(offer);
      return offer;
    } catch (error) {
      if (callbacks.onError) {
        callbacks.onError(new Error("Failed to create offer. Media permissions may be denied."));
      }
      throw error;
    }
  };

  const addIceCandidate = async (candidate: RTCIceCandidate): Promise<void> => {
    if (!peer) {
      throw new Error("Peer connection not initialized. Call init() first.");
    }

    try {
      await peer.addIceCandidate(candidate);
    } catch (error) {
      if (callbacks.onError) {
        callbacks.onError(error as Error);
      }
      throw error;
    }
  };

  const restartIce = async (): Promise<RTCSessionDescriptionInit> => {
    if (!peer) {
      throw new Error("Peer connection not initialized. Call init() first.");
    }

    try {
      const newOffer = await peer.createOffer({ iceRestart: true });
      await peer.setLocalDescription(newOffer);
      return newOffer;
    } catch (error) {
      if (callbacks.onError) {
        callbacks.onError(error as Error);
      }
      throw error;
    }
  };

  const cleanup = (): void => {
    if (dataChannel) {
      dataChannel.close();
      dataChannel = null;
    }

    if (peer) {
      peer.close();
      peer = null;
    }

    callbacks = {};
  };

  return {
    init,
    get peer(): RTCPeerConnection {
      if (!peer) {
        peer = createPeerConnection();
      }
      return peer;
    },
    getAnswer,
    setLocalDescription,
    getOffer,
    addIceCandidate,
    restartIce,
    cleanup,
    getDataChannel: () => dataChannel,
  };
})();

export default PeerService;