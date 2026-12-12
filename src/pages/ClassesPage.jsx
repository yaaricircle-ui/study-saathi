import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { createClassroomRtc } from '../services/rtcClassroom';
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  Monitor,
  Calendar,
  Clock,
  ExternalLink,
  Plus,
  Send,
  X,
  ArrowLeft,
  CheckCircle,
  RefreshCw,
  BookOpen
} from 'lucide-react';

export default function ClassesPage() {
  const { user, navigate, goBack, showToast } = useApp();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterTab, setFilterTab] = useState('upcoming'); // 'all' | 'upcoming' | 'completed'

  // Reschedule & Review modals
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [newTimeSlot, setNewTimeSlot] = useState('04:00 PM - 05:00 PM');
  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  // Live Classroom Video/Audio + Chat Modal
  const [activeRoom, setActiveRoom] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');

  // Real WebRTC Media Stream State (2-way Video/Audio + Whiteboard Sync)
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const screenVideoRef = useRef(null);
  const rtcRef = useRef(null);
  const [mediaStream, setMediaStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [screenStream, setScreenStream] = useState(null);
  const [camOn, setCamOn] = useState(false);
  const [micOn, setMicOn] = useState(false);
  const [rtcState, setRtcState] = useState('connecting');
  const [boardSnapshot, setBoardSnapshot] = useState(null);
  const [stageMode, setStageMode] = useState('video'); // 'video' | 'board' | 'notes'
  const [classNotes, setClassNotes] = useState('');
  const [classSeconds, setClassSeconds] = useState(0);

  useEffect(() => {
    if (!activeRoom) {
      setClassSeconds(0);
      return;
    }
    const timer = setInterval(() => setClassSeconds(s => s + 1), 1000);
    return () => clearInterval(timer);
  }, [activeRoom?.id]);

  const handleRaiseHand = async () => {
    if (!activeRoom) return;
    try {
      await fetch(`/api/mentors/bookings/${activeRoom.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderName: user?.name || 'Student',
          senderRole: 'student',
          message: '✋ Raised Hand — I have a question on this topic!'
        })
      });
      showToast('Raised hand sent to Mentor!');
    } catch {}
  };

  const handleDownloadClassNotes = () => {
    const content = `StudySaathi Live Class Notes\nMentor: ${activeRoom?.mentor_name || ''}\nSubject: ${activeRoom?.subject || ''}\nDate: ${activeRoom?.date || ''}\n\n${classNotes || 'No notes recorded yet.'}`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Class_Notes_${(activeRoom?.subject || 'Session').replace(/\s+/g, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded Class Notes!');
  };

  const fetchClasses = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const q = user.id
        ? `studentId=${encodeURIComponent(user.id)}`
        : `email=${encodeURIComponent(user.email)}`;
      const res = await fetch(`/api/mentors/bookings?${q}`);
      const data = await res.json();
      setBookings(data.bookings || []);
    } catch (err) {
      console.error('Error loading classes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, [user]);

  // Stop local media tracks safely when leaving room
  const stopAllMedia = () => {
    if (rtcRef.current) {
      rtcRef.current.close();
      rtcRef.current = null;
    }
    if (mediaStream) {
      mediaStream.getTracks().forEach(t => t.stop());
      setMediaStream(null);
    }
    if (screenStream) {
      screenStream.getTracks().forEach(t => t.stop());
      setScreenStream(null);
    }
    setRemoteStream(null);
    setBoardSnapshot(null);
    setCamOn(false);
    setMicOn(false);
  };

  useEffect(() => {
    if (!activeRoom) {
      stopAllMedia();
      return;
    }
    let mounted = true;

    const setupRoom = async () => {
      let stream = mediaStream;
      if (!stream) {
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
          if (mounted) {
            setMediaStream(stream);
            setCamOn(true);
            setMicOn(true);
          }
        } catch (e) {
          stream = null;
        }
      }
      if (!mounted) return;
      rtcRef.current = createClassroomRtc({
        roomId: activeRoom.id,
        role: 'student',
        localStream: stream,
        onRemoteStream: (rs) => { if (mounted) setRemoteStream(rs); },
        onConnectionState: (st) => { if (mounted) setRtcState(st); }
      });
    };
    setupRoom();

    const loadMsgsAndBoard = async () => {
      try {
        const [mRes, bRes] = await Promise.all([
          fetch(`/api/mentors/bookings/${activeRoom.id}/messages`),
          fetch(`/api/rtc/${activeRoom.id}/signal`)
        ]);
        if (mRes.ok && mounted) {
          const data = await mRes.json();
          setChatMessages(data.messages || []);
        }
        if (bRes.ok && mounted) {
          const sig = await bRes.json();
          if (sig.whiteboardDataUrl) setBoardSnapshot(sig.whiteboardDataUrl);
        }
      } catch (e) {}
    };
    loadMsgsAndBoard();
    const timer = setInterval(loadMsgsAndBoard, 3000);
    return () => {
      mounted = false;
      clearInterval(timer);
      if (rtcRef.current) {
        rtcRef.current.close();
        rtcRef.current = null;
      }
    };
  }, [activeRoom?.id]);

  // Attach streams to <video> whenever they change
  useEffect(() => {
    if (localVideoRef.current && mediaStream) {
      localVideoRef.current.srcObject = mediaStream;
    }
  }, [mediaStream, camOn]);

  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream, stageMode]);

  useEffect(() => {
    if (screenVideoRef.current && screenStream) {
      screenVideoRef.current.srcObject = screenStream;
    }
  }, [screenStream]);

  const handleToggleCameraMic = async (wantVideo, wantAudio) => {
    try {
      if (!mediaStream) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        stream.getVideoTracks().forEach(t => (t.enabled = wantVideo));
        stream.getAudioTracks().forEach(t => (t.enabled = wantAudio));
        setMediaStream(stream);
        setCamOn(wantVideo);
        setMicOn(wantAudio);
        showToast('Camera & Microphone connected!');
      } else {
        mediaStream.getVideoTracks().forEach(t => (t.enabled = wantVideo));
        mediaStream.getAudioTracks().forEach(t => (t.enabled = wantAudio));
        setCamOn(wantVideo);
        setMicOn(wantAudio);
      }
    } catch (err) {
      showToast('Please allow browser camera/mic permissions or launch Google Meet', 'error');
    }
  };

  const handleToggleScreenShare = async () => {
    if (screenStream) {
      screenStream.getTracks().forEach(t => t.stop());
      setScreenStream(null);
      return;
    }
    try {
      const display = await navigator.mediaDevices.getDisplayMedia({ video: true });
      display.getVideoTracks()[0].onended = () => setScreenStream(null);
      setScreenStream(display);
      showToast('Screen sharing active in classroom');
    } catch (err) {
      showToast('Screen share cancelled or blocked by browser', 'info');
    }
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (!rescheduleTarget || !newDate) return;
    try {
      const res = await fetch(`/api/mentors/bookings/${rescheduleTarget.id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: newDate,
          timeSlot: newTimeSlot,
          status: 'Confirmed'
        })
      });
      if (res.ok) {
        showToast('Class rescheduled successfully!');
        setRescheduleTarget(null);
        fetchClasses();
      }
    } catch (err) {
      showToast('Failed to reschedule class', 'error');
    }
  };

  const handleCancelBooking = async (bookingId) => {
    try {
      const res = await fetch(`/api/mentors/bookings/${bookingId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Cancelled' })
      });
      if (res.ok) {
        showToast('Class cancelled');
        fetchClasses();
      }
    } catch (err) {
      showToast('Could not cancel class', 'error');
    }
  };

  const handleSendChat = async (e) => {
    e.preventDefault();
    if (!chatInput.trim() || !activeRoom) return;
    const text = chatInput.trim();
    setChatInput('');
    try {
      const res = await fetch(`/api/mentors/bookings/${activeRoom.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderName: user?.name || 'Student',
          senderRole: 'student',
          message: text
        })
      });
      if (res.ok) {
        const data = await res.json();
        setChatMessages(prev => [...prev, data.message]);
      }
    } catch (err) {
      showToast('Failed to send message', 'error');
    }
  };

  const filteredBookings = bookings.filter(b => {
    if (filterTab === 'upcoming') return b.status !== 'Completed' && b.status !== 'Cancelled';
    if (filterTab === 'completed') return b.status === 'Completed';
    return true;
  });

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
              <button onClick={() => navigate('home')} className="hover:text-[#5A4BDA] font-bold">Home</button>
              <span>/</span>
              <span className="font-bold text-[#1B2124]">My Classes &amp; Schedule</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#1B2124] flex items-center gap-2.5">
              <Video className="w-7 h-7 text-[#5A4BDA]" />
              <span>1-on-1 Live Classes &amp; Schedule</span>
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Join live video &amp; audio classes directly inside StudySaathi, launch Google Meet, or reschedule slots anytime.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => goBack()}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            <button
              onClick={() => navigate('mentors')}
              className="px-4 py-2 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Schedule New Class</span>
            </button>
          </div>
        </div>

        {!user ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-4 shadow-xs">
            <Video className="w-12 h-12 text-[#5A4BDA] mx-auto" />
            <h2 className="text-lg font-black text-[#1B2124]">Sign in to view your scheduled classes</h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Access your upcoming 1-on-1 mentorship sessions, reschedule dates, and launch live Google Meet or StudySaathi Video classrooms.
            </p>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => navigate('login')}
                className="px-5 py-2.5 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl text-xs font-bold"
              >
                Login / Google Sign-In
              </button>
              <button
                onClick={() => navigate('mentors')}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold"
              >
                Browse Mentors
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Filter Bar */}
            <div className="bg-white rounded-2xl border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-1.5">
                {[
                  { id: 'upcoming', label: 'Upcoming & Live' },
                  { id: 'completed', label: 'Completed' },
                  { id: 'all', label: `All (${bookings.length})` }
                ].map(t => (
                  <button
                    key={t.id}
                    onClick={() => setFilterTab(t.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                      filterTab === t.id
                        ? 'bg-[#5A4BDA] text-white shadow-xs'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <button
                onClick={fetchClasses}
                className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:text-[#5A4BDA] flex items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh</span>
              </button>
            </div>

            {/* Classes List */}
            {loading ? (
              <div className="py-16 text-center text-xs text-slate-500">Loading your class schedule...</div>
            ) : filteredBookings.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
                <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
                <h3 className="text-base font-bold text-[#1B2124]">No classes in this view</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Book a 1-on-1 doubt clearing session with a verified JEE, NEET, UPSC, SSC, or Defense mentor.
                </p>
                <button
                  onClick={() => navigate('mentors')}
                  className="px-5 py-2.5 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl text-xs font-bold"
                >
                  Find &amp; Book a Mentor
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredBookings.map(b => (
                  <div
                    key={b.id}
                    className="bg-white rounded-3xl border border-slate-200 hover:border-indigo-300 p-6 shadow-2xs flex flex-col justify-between space-y-4 transition"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#5A4BDA]">
                              {b.exam}
                            </span>
                            <span className="text-xs font-bold text-slate-600">{b.subject}</span>
                          </div>
                          <h3 className="text-base font-black text-[#1B2124] mt-1">
                            1-on-1 Session with {b.mentor_name}
                          </h3>
                        </div>
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 ${
                          b.status === 'Live Now'
                            ? 'bg-rose-50 text-rose-600 border border-rose-200 animate-pulse'
                            : b.status === 'Completed'
                              ? 'bg-teal-50 text-[#0F766E] border border-teal-200'
                              : b.status === 'Cancelled'
                                ? 'bg-slate-100 text-slate-500'
                                : 'bg-indigo-50 text-[#4938C7] border border-indigo-200'
                        }`}>
                          {b.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-2xl border border-slate-100">
                        <div className="flex items-center gap-1.5 text-slate-700 font-semibold">
                          <Calendar className="w-3.5 h-3.5 text-[#5A4BDA]" />
                          <span>{b.date}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-700 font-semibold">
                          <Clock className="w-3.5 h-3.5 text-[#0F766E]" />
                          <span>{b.time_slot}</span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed">
                        <strong className="text-[#1B2124]">Topic / Doubt:</strong> {b.topic_doubt}
                      </p>
                    </div>

                    {b.status !== 'Cancelled' && b.status !== 'Completed' ? (
                      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => setActiveRoom(b)}
                          className="flex-1 min-w-[160px] py-2.5 px-3 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition"
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>Join Live Video Room</span>
                        </button>
                        <a
                          href={b.meeting_link && !b.meeting_link.endsWith('/new') ? b.meeting_link : `https://meet.jit.si/StudySaathi-${b.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="py-2.5 px-3 bg-[#0F766E] hover:bg-teal-800 text-white rounded-xl text-xs font-bold flex items-center gap-1 transition"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Live Video Room ↗</span>
                        </a>
                        <button
                          onClick={() => {
                            setRescheduleTarget(b);
                            setNewDate(b.date);
                            setNewTimeSlot(b.time_slot);
                          }}
                          className="py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition"
                        >
                          Reschedule
                        </button>
                        <button
                          onClick={() => handleCancelBooking(b.id)}
                          className="py-2 px-3 text-xs font-semibold text-slate-500 hover:text-rose-600 transition"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : b.status === 'Completed' ? (
                      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#0F766E] flex items-center gap-1.5">
                          <CheckCircle className="w-4 h-4" />
                          <span>Session Completed</span>
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setReviewTarget(b)}
                            className="py-2 px-3.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-xl text-xs font-bold transition"
                          >
                            ★ Rate Mentor
                          </button>
                          <button
                            onClick={() => navigate('mentors')}
                            className="py-2 px-3.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition"
                          >
                            Book Again
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-400">Session Cancelled</span>
                        <button
                          onClick={() => navigate('mentors')}
                          className="py-2 px-3.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition"
                        >
                          Book Another Slot
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Rate & Review Mentor Modal */}
      {reviewTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-black text-[#1B2124] text-base">Rate Session with {reviewTarget.mentor_name}</h3>
              <button onClick={() => setReviewTarget(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  const res = await fetch(`/api/mentors/${reviewTarget.mentor_id}/reviews`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      userName: user?.name || 'Student',
                      userEmail: user?.email,
                      rating: reviewRating,
                      comment: reviewComment.trim() || 'Great 1-on-1 mentorship session!'
                    })
                  });
                  if (res.ok) {
                    showToast('Thank you! Your mentor review is published.');
                    setReviewTarget(null);
                    setReviewComment('');
                  } else {
                    showToast('Could not submit review', 'error');
                  }
                } catch {
                  showToast('Network error submitting review', 'error');
                }
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="font-bold text-slate-700 block mb-1">Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(num => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setReviewRating(num)}
                      className={`px-3 py-1.5 rounded-xl font-bold border ${
                        reviewRating >= num ? 'bg-amber-400 border-amber-500 text-black' : 'bg-slate-50 border-slate-200 text-slate-500'
                      }`}
                    >
                      {num} ★
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Your Feedback</label>
                <textarea
                  rows="3"
                  required
                  value={reviewComment}
                  onChange={e => setReviewComment(e.target.value)}
                  placeholder="How was the mentor's explanation and doubt resolution?"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                />
              </div>
              <div className="flex gap-2 pt-1">
                <button type="button" onClick={() => setReviewTarget(null)} className="flex-1 py-2 border rounded-xl font-bold">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-[#5A4BDA] text-white rounded-xl font-bold">Submit Review</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-black text-[#1B2124] text-base">Reschedule Class</h3>
              <button onClick={() => setRescheduleTarget(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleRescheduleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">New Date</label>
                <input
                  type="date"
                  required
                  value={newDate}
                  onChange={e => setNewDate(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">New Time Slot</label>
                <select
                  value={newTimeSlot}
                  onChange={e => setNewTimeSlot(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value="10:00 AM - 11:00 AM">10:00 AM - 11:00 AM</option>
                  <option value="02:00 PM - 03:00 PM">02:00 PM - 03:00 PM</option>
                  <option value="04:00 PM - 05:00 PM">04:00 PM - 05:00 PM</option>
                  <option value="06:00 PM - 07:00 PM">06:00 PM - 07:00 PM</option>
                  <option value="08:00 PM - 09:00 PM">08:00 PM - 09:00 PM</option>
                </select>
              </div>
              <div className="pt-2 flex gap-2">
                <button type="button" onClick={() => setRescheduleTarget(null)} className="flex-1 py-2.5 border rounded-xl font-bold text-slate-600">
                  Cancel
                </button>
                <button type="submit" className="flex-1 py-2.5 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl font-bold">
                  Confirm Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Live Video/Audio & Google Meet Classroom Modal */}
      {activeRoom && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6">
          <div className="bg-zinc-950 rounded-3xl max-w-5xl w-full h-[86vh] shadow-2xl border border-zinc-800 flex flex-col overflow-hidden">
            {/* Room Header */}
            <div className="bg-black px-6 py-4 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-teal-400 animate-pulse"></div>
                <div>
                  <div className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">1-on-1 Live Video Classroom</div>
                  <h3 className="text-white font-bold text-sm">
                    Mentor: {activeRoom.mentor_name} • {activeRoom.subject} ({activeRoom.date})
                  </h3>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-700 text-amber-300 font-mono text-xs font-bold">
                  {String(Math.floor(classSeconds / 60)).padStart(2, '0')}:{String(classSeconds % 60).padStart(2, '0')}
                </span>
                <a
                  href={activeRoom.meeting_link || 'https://meet.google.com/new'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#0F766E] hover:bg-teal-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Google Meet ↗</span>
                </a>
                <button
                  onClick={() => setActiveRoom(null)}
                  className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Stage + Chat */}
            <div className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
              {/* Video & Controls (8 cols) */}
              <div className="md:col-span-8 bg-zinc-900 p-4 flex flex-col justify-between border-b md:border-b-0 md:border-r border-zinc-800">
                {/* View Toggle: Mentor Live Video vs Mentor Live Whiteboard */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex gap-1.5 text-[11px]">
                    <button
                      onClick={() => setStageMode('video')}
                      className={`px-3 py-1 rounded-lg font-bold transition ${stageMode === 'video' ? 'bg-[#5A4BDA] text-white' : 'bg-zinc-800 text-zinc-300'}`}
                    >
                      Live Video Call ({rtcState})
                    </button>
                    <button
                      onClick={() => setStageMode('board')}
                      className={`px-3 py-1 rounded-lg font-bold transition ${stageMode === 'board' ? 'bg-[#5A4BDA] text-white' : 'bg-zinc-800 text-zinc-300'}`}
                    >
                      Mentor Whiteboard {boardSnapshot ? '• Live' : ''}
                    </button>
                    <button
                      onClick={() => setStageMode('notes')}
                      className={`px-3 py-1 rounded-lg font-bold transition ${stageMode === 'notes' ? 'bg-[#5A4BDA] text-white' : 'bg-zinc-800 text-zinc-300'}`}
                    >
                      Class Notes Pad
                    </button>
                  </div>
                  <button
                    onClick={handleRaiseHand}
                    className="px-3 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-300 text-[11px] font-bold transition"
                  >
                    ✋ Raise Hand
                  </button>
                </div>

                <div className="flex-1 bg-black rounded-2xl border border-zinc-800 overflow-hidden relative flex items-center justify-center">
                  {stageMode === 'notes' ? (
                    <div className="w-full h-full p-4 flex flex-col gap-3 bg-zinc-950">
                      <div className="flex items-center justify-between text-xs text-zinc-300">
                        <span className="font-bold">Live Class Study Notes ({activeRoom.subject})</span>
                        <button
                          onClick={handleDownloadClassNotes}
                          className="px-3 py-1.5 rounded-lg bg-[#0F766E] hover:bg-teal-700 text-white font-bold text-[11px]"
                        >
                          Download Notes (.txt)
                        </button>
                      </div>
                      <textarea
                        value={classNotes}
                        onChange={(e) => setClassNotes(e.target.value)}
                        placeholder="Take notes while your mentor teaches..."
                        className="flex-1 w-full p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-[#5A4BDA] resize-none"
                      />
                    </div>
                  ) : stageMode === 'board' && boardSnapshot ? (
                    <img src={boardSnapshot} alt="Mentor Whiteboard" className="w-full h-full object-contain bg-zinc-950" />
                  ) : screenStream ? (
                    <video ref={screenVideoRef} autoPlay playsInline className="w-full h-full object-contain" />
                  ) : remoteStream ? (
                    <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover" />
                  ) : camOn && mediaStream ? (
                    <video ref={localVideoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-center space-y-3 p-6">
                      <div className="w-16 h-16 rounded-full bg-zinc-800 text-indigo-400 flex items-center justify-center mx-auto">
                        <Video className="w-8 h-8" />
                      </div>
                      <h4 className="text-white font-bold text-sm">Connected to {activeRoom.mentor_name}&apos;s Classroom</h4>
                      <p className="text-xs text-zinc-400 max-w-sm">
                        Enable your Camera &amp; Mic below to talk live with {activeRoom.mentor_name}, or click <strong>Open Google Meet ↗</strong> above.
                      </p>
                      <button
                        onClick={() => handleToggleCameraMic(true, true)}
                        className="px-4 py-2 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl text-xs font-bold"
                      >
                        Enable Camera &amp; Mic
                      </button>
                    </div>
                  )}

                  {/* Student Self PiP View when Remote Mentor Stream is Main */}
                  {(remoteStream || (stageMode === 'board' && boardSnapshot)) && camOn && mediaStream && (
                    <div className="absolute bottom-3 right-3 w-36 h-24 rounded-xl overflow-hidden border-2 border-zinc-700 shadow-xl bg-zinc-900">
                      <video ref={localVideoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
                      <span className="absolute bottom-1 left-1 text-[9px] bg-black/80 text-white px-1.5 py-0.5 rounded font-bold">
                        You
                      </span>
                    </div>
                  )}

                  <span className="absolute bottom-3 left-3 bg-black/75 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg">
                    {remoteStream ? `Mentor: ${activeRoom.mentor_name} (Live)` : `You (${user?.name || 'Student'})`} {micOn ? '• Mic On' : '• Mic Muted'}
                  </span>
                </div>

                {/* Live Audio/Video Controls */}
                <div className="pt-3 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    onClick={() => handleToggleCameraMic(camOn, !micOn)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                      micOn ? 'bg-zinc-800 text-white border border-zinc-700' : 'bg-rose-600 text-white'
                    }`}
                  >
                    {micOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                    <span>{micOn ? 'Mute Mic' : 'Unmute Mic'}</span>
                  </button>
                  <button
                    onClick={() => handleToggleCameraMic(!camOn, micOn)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                      camOn ? 'bg-zinc-800 text-white border border-zinc-700' : 'bg-rose-600 text-white'
                    }`}
                  >
                    {camOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                    <span>{camOn ? 'Turn Camera Off' : 'Turn Camera On'}</span>
                  </button>
                  <button
                    onClick={handleToggleScreenShare}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                      screenStream ? 'bg-[#5A4BDA] text-white' : 'bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-700'
                    }`}
                  >
                    <Monitor className="w-4 h-4" />
                    <span>{screenStream ? 'Stop Sharing' : 'Share Screen'}</span>
                  </button>
                  <button
                    onClick={() => setActiveRoom(null)}
                    className="px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-xl text-xs font-bold"
                  >
                    Leave Room
                  </button>
                </div>
              </div>

              {/* Live Chat (4 cols) */}
              <div className="md:col-span-4 bg-zinc-950 p-4 flex flex-col justify-between">
                <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                  <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2">Class Chat &amp; Notes</h4>
                  {chatMessages.length === 0 ? (
                    <p className="text-xs text-zinc-500 text-center py-8">Ask doubts or share links with {activeRoom.mentor_name}.</p>
                  ) : (
                    chatMessages.map((msg, idx) => (
                      <div
                        key={msg.id || idx}
                        className={`p-2.5 rounded-xl text-xs ${
                          msg.sender_role === 'student'
                            ? 'bg-[#5A4BDA] text-white ml-4'
                            : 'bg-zinc-800 text-zinc-200 mr-4'
                        }`}
                      >
                        <div className="text-[10px] opacity-80 font-bold mb-0.5 flex justify-between">
                          <span>{msg.sender_name}</span>
                          {msg.created_at && <span>{msg.created_at}</span>}
                        </div>
                        <div className="break-words">{msg.message}</div>
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={handleSendChat} className="pt-3 border-t border-zinc-800 flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    placeholder="Type message to mentor..."
                    className="flex-1 px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-xs text-white focus:outline-none focus:border-[#5A4BDA]"
                  />
                  <button type="submit" className="p-2 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl">
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
