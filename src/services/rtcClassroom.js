// Real-time 2-Way WebRTC Peer Connection + Signaling over StudySaathi Express API
const ICE_CONFIG = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' }
  ]
};

export function createClassroomRtc({ roomId, role, localStream, onRemoteStream, onConnectionState }) {
  const pc = new RTCPeerConnection(ICE_CONFIG);
  let closed = false;
  let appliedOffer = false;
  let appliedAnswer = false;
  let appliedCandidatesCount = 0;

  if (localStream) {
    localStream.getTracks().forEach(track => pc.addTrack(track, localStream));
  }

  pc.ontrack = (event) => {
    if (event.streams && event.streams[0]) {
      onRemoteStream(event.streams[0]);
    }
  };

  pc.onconnectionstatechange = () => {
    if (onConnectionState) onConnectionState(pc.connectionState);
  };

  pc.onicecandidate = async (event) => {
    if (event.candidate && !closed) {
      try {
        await fetch(`/api/rtc/${encodeURIComponent(roomId)}/signal`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role, type: 'candidate', payload: event.candidate.toJSON() })
        });
      } catch (e) {}
    }
  };

  const startOffer = async () => {
    if (closed) return;
    try {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      await fetch(`/api/rtc/${encodeURIComponent(roomId)}/signal`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, type: 'offer', payload: offer })
      });
    } catch (e) {
      console.warn('WebRTC offer error:', e);
    }
  };

  const pollTimer = setInterval(async () => {
    if (closed) return;
    try {
      const res = await fetch(`/api/rtc/${encodeURIComponent(roomId)}/signal`);
      if (!res.ok) return;
      const sig = await res.json();

      if (role === 'student' && sig.offer && !appliedOffer) {
        appliedOffer = true;
        await pc.setRemoteDescription(new RTCSessionDescription(sig.offer));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        await fetch(`/api/rtc/${encodeURIComponent(roomId)}/signal`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role: 'student', type: 'answer', payload: answer })
        });
      }

      if (role === 'mentor' && sig.answer && !appliedAnswer) {
        appliedAnswer = true;
        await pc.setRemoteDescription(new RTCSessionDescription(sig.answer));
      }

      const remoteList = role === 'mentor' ? (sig.studentCandidates || []) : (sig.mentorCandidates || []);
      while (appliedCandidatesCount < remoteList.length) {
        const cand = remoteList[appliedCandidatesCount];
        appliedCandidatesCount++;
        if (cand && pc.remoteDescription) {
          await pc.addIceCandidate(new RTCIceCandidate(cand)).catch(() => {});
        }
      }
    } catch (e) {}
  }, 1500);

  if (role === 'mentor') {
    startOffer();
  }

  return {
    pc,
    replaceTrack: async (newTrack, kind) => {
      const sender = pc.getSenders().find(s => s.track && s.track.kind === kind);
      if (sender && newTrack) {
        await sender.replaceTrack(newTrack).catch(() => {});
      } else if (newTrack && localStream) {
        pc.addTrack(newTrack, localStream);
      }
    },
    close: () => {
      closed = true;
      clearInterval(pollTimer);
      try { pc.close(); } catch (e) {}
    }
  };
}
