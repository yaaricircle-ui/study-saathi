import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { createClassroomRtc } from '../services/rtcClassroom';
import { 
  Award, 
  Calendar, 
  Clock, 
  Video, 
  Users, 
  DollarSign, 
  Star, 
  CheckCircle, 
  ArrowLeft, 
  Sparkles,
  ExternalLink,
  MessageSquare,
  MapPin,
  ChevronRight,
  BookOpen,
  X,
  Send,
  PenTool,
  Maximize2,
  Mic,
  MicOff,
  VideoOff,
  Monitor
} from 'lucide-react';

function InteractiveWhiteboard({ topic, roomId }) {
  const canvasRef = React.useRef(null);
  const [isDrawing, setIsDrawing] = React.useState(false);
  const [color, setColor] = React.useState('#5A4BDA'); // Indigo Pen default
  const [lineWidth, setLineWidth] = React.useState(3);
  const [isEraser, setIsEraser] = React.useState(false);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    // Set internal resolution based on parent element
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width || 700;
    canvas.height = rect.height || 420;
    
    // Initial Blackboard Background
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Faint Math & Engineering Grid
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 1;
    const gridSize = 28;
    for (let x = 0; x < canvas.width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // Default title banner on canvas
    ctx.fillStyle = '#5A4BDA';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(`// LIVE MENTOR CANVAS: ${topic || 'Live Doubt Solving'}`, 18, 28);
    ctx.fillStyle = '#71717a';
    ctx.font = '11px sans-serif';
    ctx.fillText('Interactive whiteboard ready. Draw free body diagrams, derivations, and solutions below.', 18, 48);
  }, [topic]);

  const getCoordinates = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height)
    };
  };

  const startDrawing = (e) => {
    const { x, y } = getCoordinates(e);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = isEraser ? '#09090b' : color;
    ctx.lineWidth = isEraser ? lineWidth * 4 : lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    setIsDrawing(true);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    const { x, y } = getCoordinates(e);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    if (roomId && canvasRef.current) {
      try {
        const dataUrl = canvasRef.current.toDataURL('image/png');
        fetch(`/api/rtc/${encodeURIComponent(roomId)}/signal`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role: 'mentor', type: 'whiteboard', payload: dataUrl })
        }).catch(() => {});
      } catch (e) {}
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Redraw grid
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 1;
    const gridSize = 28;
    for (let x = 0; x < canvas.width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }
  };

  const colors = [
    { name: 'Indigo Pen', val: '#5A4BDA' },
    { name: 'White', val: '#FFFFFF' },
    { name: 'Teal Pen', val: '#0F766E' },
    { name: 'Silver Grey', val: '#94A3B8' },
    { name: 'Slate', val: '#CBD5E1' }
  ];

  return (
    <div className="w-full h-full flex flex-col justify-between">
      {/* Canvas Controls Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2 border-b border-zinc-800 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] uppercase font-bold text-zinc-400 mr-1">Pen:</span>
          {colors.map((c) => (
            <button
              key={c.val}
              type="button"
              onClick={() => { setColor(c.val); setIsEraser(false); }}
              className={`w-5 h-5 rounded-full border-2 transition ${color === c.val && !isEraser ? 'scale-115 border-white ring-2 ring-blue-500/50' : 'border-transparent opacity-80 hover:opacity-100'}`}
              style={{ backgroundColor: c.val }}
              title={c.name}
            />
          ))}
          <button
            type="button"
            onClick={() => setIsEraser(!isEraser)}
            className={`ml-2 px-2.5 py-1 rounded-lg text-[10px] font-bold border transition ${isEraser ? 'bg-zinc-100 text-zinc-900 border-white' : 'bg-zinc-800 text-zinc-300 border-zinc-700 hover:bg-zinc-700'}`}
          >
            {isEraser ? 'Eraser Active' : 'Eraser'}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-zinc-800 px-2.5 py-1 rounded-lg border border-zinc-700 text-[10px] text-zinc-300">
            <span>Size:</span>
            {[2, 4, 8].map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setLineWidth(size)}
                className={`px-1.5 py-0.5 rounded font-mono ${lineWidth === size ? 'bg-[#5A4BDA] text-white font-bold' : 'hover:bg-zinc-700'}`}
              >
                {size}px
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={clearCanvas}
            className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700 text-[10px] font-semibold transition"
          >
            Clear Board
          </button>
        </div>
      </div>

      {/* HTML5 Canvas Surface */}
      <div className="relative flex-1 min-h-[340px] w-full bg-zinc-950 rounded-xl overflow-hidden border border-zinc-800 cursor-crosshair">
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="w-full h-full block"
        />
      </div>
    </div>
  );
}

export default function MentorDashboardPage() {
  const { navigate, goBack, user, setUser, showToast, triggerConfetti, openCheckout } = useApp();
  const [subInfo, setSubInfo] = useState({ plans: [], activeSubscription: null, leadsRemaining: 5 });

  useEffect(() => {
    if (!user?.email) return;
    fetch(`/api/mentors/subscription?email=${encodeURIComponent(user.email)}`)
      .then(r => r.json())
      .then(d => setSubInfo(d))
      .catch(() => {});
  }, [user?.email]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming'); // 'upcoming' | 'completed'
  const [liveClassSession, setLiveClassSession] = useState(null); // active meeting modal
  const [liveWalletBalance, setLiveWalletBalance] = useState(user?.walletBalance || 0);
  const [mentorStats, setMentorStats] = useState({ rating: 4.9, sessionsTaken: 0, hourlyRate: 0 });
  const [rateInput, setRateInput] = useState('');
  const [savingRate, setSavingRate] = useState(false);

  // Whiteboard / Classroom persistent chat states
  const [chatMessages, setChatMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [meetLinkMap, setMeetLinkMap] = useState({});

  // Real Browser Camera, Mic & Screen Share state (2-way WebRTC)
  const localVideoRef = React.useRef(null);
  const remoteVideoRef = React.useRef(null);
  const screenVideoRef = React.useRef(null);
  const rtcRef = React.useRef(null);
  const [mediaStream, setMediaStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [screenStream, setScreenStream] = useState(null);
  const [camOn, setCamOn] = useState(false);
  const [micOn, setMicOn] = useState(false);

  const stopMentorMedia = () => {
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
    setCamOn(false);
    setMicOn(false);
  };

  useEffect(() => {
    if (localVideoRef.current && mediaStream) {
      localVideoRef.current.srcObject = mediaStream;
    }
  }, [mediaStream, camOn]);

  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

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
        showToast('Mentor Camera & Microphone connected!');
      } else {
        mediaStream.getVideoTracks().forEach(t => (t.enabled = wantVideo));
        mediaStream.getAudioTracks().forEach(t => (t.enabled = wantAudio));
        setCamOn(wantVideo);
        setMicOn(wantAudio);
      }
    } catch (err) {
      showToast('Allow browser Camera/Mic permission or launch Google Meet', 'error');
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
      showToast('Screen sharing active');
    } catch (err) {
      showToast('Screen share cancelled', 'info');
    }
  };

  const handleSaveMeetLink = async (bookingId, linkVal, newStatus = null) => {
    try {
      const res = await fetch(`/api/mentors/bookings/${bookingId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          meetingLink: linkVal || undefined,
          status: newStatus || undefined
        })
      });
      if (res.ok) {
        showToast(newStatus === 'Live Now' ? 'Class is now Live & Student notified!' : 'Google Meet link saved & Student notified!');
        fetchMentorBookings();
      }
    } catch (err) {
      showToast('Failed to update class link/status', 'error');
    }
  };

  useEffect(() => {
    if (user?.email) {
      fetchMentorBookings();
      const poll = setInterval(() => fetchMentorBookings(true), 8000);
      return () => clearInterval(poll);
    } else {
      setLoading(false);
    }
  }, [user?.email]);

  useEffect(() => {
    let mounted = true;
    if (liveClassSession?.id) {
      fetch(`/api/mentors/bookings/${liveClassSession.id}/messages`)
        .then(r => r.json())
        .then(d => { if (mounted) setChatMessages(d.messages || []); })
        .catch(console.error);

      const startMentorRtc = async () => {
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
          roomId: liveClassSession.id,
          role: 'mentor',
          localStream: stream,
          onRemoteStream: (rs) => { if (mounted) setRemoteStream(rs); }
        });
      };
      startMentorRtc();

      const msgPoll = setInterval(() => {
        fetch(`/api/mentors/bookings/${liveClassSession.id}/messages`)
          .then(r => r.json())
          .then(d => { if (mounted) setChatMessages(d.messages || []); })
          .catch(() => {});
      }, 3000);
      return () => {
        mounted = false;
        clearInterval(msgPoll);
        if (rtcRef.current) {
          rtcRef.current.close();
          rtcRef.current = null;
        }
      };
    } else {
      setChatMessages([]);
      stopMentorMedia();
    }
  }, [liveClassSession?.id]);

  const fetchMentorBookings = async (quiet = false) => {
    if (!quiet) setLoading(true);
    try {
      const res = await fetch(`/api/mentors/bookings?email=${encodeURIComponent(user.email)}`);
      const data = await res.json();
      setBookings(data.bookings || []);
      if (data.walletBalance !== null && data.walletBalance !== undefined) {
        setLiveWalletBalance(data.walletBalance);
        setUser(prev => (prev ? { ...prev, walletBalance: data.walletBalance } : prev));
      }
      if (data.mentorStats) {
        setMentorStats(data.mentorStats);
        setRateInput(String(data.mentorStats.hourlyRate ?? 0));
      }
    } catch (err) {
      console.error(err);
      if (!quiet) showToast('Could not load mentor bookings', 'error');
    } finally {
      if (!quiet) setLoading(false);
    }
  };

  const handleMarkCompleted = async (bookingId) => {
    try {
      const res = await fetch(`/api/mentors/bookings/${bookingId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Completed' })
      });
      const data = await res.json();
      if (data.success) {
        showToast('Session marked as completed!');
        setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: 'Completed' } : b));
      }
    } catch (err) {
      console.error(err);
      showToast('Error updating status', 'error');
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || !liveClassSession?.id) return;
    const text = inputMessage.trim();
    setInputMessage('');
    try {
      const res = await fetch(`/api/mentors/bookings/${liveClassSession.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderName: user?.name || 'Mentor',
          senderRole: 'mentor',
          message: text
        })
      });
      const data = await res.json();
      if (res.ok && data.chatMessage) {
        setChatMessages(prev => [...prev, data.chatMessage]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-100 py-8 px-4 sm:px-6 lg:px-8 text-zinc-900">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Top Header & Breadcrumbs */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-zinc-500 font-medium">
            <button onClick={() => navigate('home')} className="hover:text-[#5A4BDA] transition">Home</button>
            <span>/</span>
            <span className="text-zinc-900 font-bold">Mentor Studio</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('mentors')}
              className="text-xs text-[#5A4BDA] hover:text-[#4938C7] font-bold px-3 py-1.5 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 transition"
            >
              View Public Directory
            </button>
            <button
              onClick={() => goBack()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-700 text-xs font-semibold shadow-xs transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          </div>
        </div>

        {/* Profile & KPI Summary Banner - Jet Black with Blue & Grey Highlights */}
        <div className="rounded-3xl bg-black text-white p-8 shadow-2xl border border-zinc-800 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-[#5A4BDA]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            
            <div className="flex items-center gap-4">
              <img
                src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name || 'Mentor'}`}
                alt={user?.name}
                className="w-18 h-18 rounded-2xl object-cover border-2 border-[#5A4BDA] shadow-md"
              />
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-black">{user?.name || 'Mentor Studio'}</h1>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-zinc-900 text-zinc-200 text-[11px] font-bold border border-zinc-700">
                    <CheckCircle className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Verified Mentor</span>
                  </span>
                </div>
                <p className="text-xs text-zinc-300 font-medium">
                  {user?.title || 'Senior JEE & NEET Physics Faculty | AIR 142 IIT Bombay alum'}
                </p>
                <div className="text-[11px] text-zinc-400 flex items-center gap-3 pt-1">
                  <span>Account: {user?.email}</span>
                  <span>•</span>
                  <span className="text-indigo-400 font-semibold">Live 1-on-1 Video Classroom Active</span>
                </div>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setSavingRate(true);
                    try {
                      const res = await fetch('/api/mentors/rate', {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ email: user?.email, hourlyRate: rateInput === '' ? 0 : Math.max(0, Number(rateInput)) })
                      });
                      const data = await res.json();
                      if (res.ok && data.success) {
                        setMentorStats(prev => ({ ...prev, hourlyRate: data.hourlyRate }));
                        showToast(data.message);
                      }
                    } catch {
                      showToast('Could not update hourly rate', 'error');
                    } finally {
                      setSavingRate(false);
                    }
                  }}
                  className="flex flex-wrap items-center gap-2 pt-2"
                >
                  <label className="text-[11px] text-zinc-400 font-semibold">Hourly Fee (₹0 = Free):</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={rateInput}
                    onChange={(e) => setRateInput(e.target.value)}
                    className="w-24 px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-700 text-xs text-white font-bold focus:outline-none focus:border-indigo-400"
                  />
                  <button
                    type="submit"
                    disabled={savingRate}
                    className="px-3 py-1 rounded-lg bg-[#5A4BDA] hover:bg-[#4938C7] text-white text-[11px] font-bold transition"
                  >
                    {savingRate ? 'Saving...' : 'Update Fee'}
                  </button>
                </form>
              </div>
            </div>

            {/* Live Metrics Counter from SQLite */}
            <div className="grid grid-cols-3 gap-3 w-full md:w-auto">
              <div className="bg-zinc-900 border border-zinc-800 px-4 py-3 rounded-2xl text-center">
                <div className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Total Sessions</div>
                <div className="text-xl font-black text-white">{mentorStats.sessionsTaken || bookings.length}</div>
              </div>
              <div className="bg-zinc-900 border border-zinc-800 px-4 py-3 rounded-2xl text-center">
                <div className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Rating</div>
                <div className="text-xl font-black text-white flex items-center justify-center gap-1">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span>{Number(mentorStats.rating || 4.9).toFixed(1)}</span>
                </div>
              </div>
              <div className="bg-zinc-900 border border-zinc-800 px-4 py-3 rounded-2xl text-center">
                <div className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Live Earnings</div>
                <div className="text-xl font-black text-teal-400">₹{Number(liveWalletBalance || 0).toLocaleString('en-IN')}</div>
                <button
                  onClick={() => navigate('profile')}
                  className="text-[10px] text-indigo-400 hover:underline font-bold mt-0.5"
                >
                  Withdraw →
                </button>
              </div>
            </div>

          </div>

          {/* Offline Center Announcement */}
          <div className="mt-6 pt-6 border-t border-zinc-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-zinc-300">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>
                <strong className="text-white">StudySaathi Physical Learning Hubs:</strong> Launching in Kota, Delhi NCR, and Prayagraj in <strong className="text-indigo-400">November 2026</strong>. You are pre-shortlisted for on-site masterclasses.
              </span>
            </div>
            <span className="bg-zinc-900 text-zinc-200 px-3 py-1 rounded-full text-[10px] font-bold border border-zinc-700">
              Offline Faculty Enrolled
            </span>
          </div>
        </div>

        {/* UrbanPro-Style Mentor Subscription & Student Leads */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-zinc-200 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-100">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-[#5A4BDA]">
                Mentor Growth &amp; Student Lead Plans
              </span>
              <h2 className="text-lg font-black text-zinc-900">
                Active Plan: {subInfo.activeSubscription?.plan_name || 'Free Starter'} •{' '}
                <span className="text-[#0F766E]">
                  {subInfo.leadsRemaining >= 9999 ? 'Unlimited' : subInfo.leadsRemaining} Student Leads Remaining
                </span>
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(subInfo.plans || []).map((plan) => {
              const isCurrent = (subInfo.activeSubscription?.plan_id || 'free') === plan.id;
              return (
                <div
                  key={plan.id}
                  className={`p-5 rounded-2xl border flex flex-col justify-between gap-4 ${
                    isCurrent ? 'border-[#5A4BDA] bg-indigo-50/60 ring-1 ring-[#5A4BDA]' : 'border-zinc-200 bg-zinc-50/40'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-zinc-900 text-white">
                        {plan.badge}
                      </span>
                      {isCurrent && <span className="text-[10px] font-black text-[#0F766E]">ACTIVE</span>}
                    </div>
                    <div className="text-base font-black text-zinc-950">{plan.name}</div>
                    <div className="text-2xl font-black text-zinc-950">
                      {plan.price === 0 ? 'FREE' : `₹${plan.price}`}
                      {plan.price > 0 && <span className="text-xs font-normal text-zinc-500"> / month</span>}
                    </div>
                    <ul className="space-y-1.5 text-xs text-zinc-600 pt-1">
                      {(plan.features || []).map((f, idx) => (
                        <li key={idx} className="flex items-center gap-1.5">
                          <CheckCircle className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    disabled={isCurrent}
                    onClick={() => {
                      if (plan.price === 0) {
                        fetch('/api/mentors/subscription/upgrade', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ email: user?.email, planId: plan.id })
                        }).then(() => {
                          showToast('Switched to Free Starter plan');
                          setSubInfo(prev => ({ ...prev, activeSubscription: { ...prev.activeSubscription, plan_id: 'free', plan_name: 'Free Starter' }, leadsRemaining: 5 }));
                        });
                      } else {
                        openCheckout({
                          id: plan.id,
                          planId: plan.id,
                          title: `Mentor Subscription: ${plan.name} (30 Days)`,
                          amount: plan.price,
                          type: 'mentor_subscription'
                        });
                      }
                    }}
                    className={`w-full py-2.5 rounded-xl text-xs font-bold transition ${
                      isCurrent
                        ? 'bg-zinc-200 text-zinc-500 cursor-default'
                        : 'bg-[#5A4BDA] hover:bg-[#4938C7] text-white'
                    }`}
                  >
                    {isCurrent ? 'Current Plan' : plan.price === 0 ? 'Activate Free Plan' : `Upgrade • ₹${plan.price}/mo`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sessions & Bookings Management */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-zinc-200 space-y-6">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-100 pb-5">
            <div>
              <h2 className="text-xl font-black text-zinc-900">Student 1-on-1 Class Appointments</h2>
              <p className="text-xs text-zinc-500 mt-1">
                Manage upcoming live appointments, launch interactive virtual classrooms, and resolve student doubts.
              </p>
            </div>

            {/* Tab switchers */}
            <div className="flex gap-2 bg-zinc-100 p-1 rounded-xl">
              <button
                onClick={() => setActiveTab('upcoming')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                  activeTab === 'upcoming'
                    ? 'bg-zinc-950 text-white shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Active Bookings ({bookings.filter(b => b.status !== 'Completed').length})
              </button>
              <button
                onClick={() => setActiveTab('completed')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                  activeTab === 'completed'
                    ? 'bg-zinc-950 text-white shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Completed ({bookings.filter(b => b.status === 'Completed').length})
              </button>
            </div>
          </div>

          {loading ? (
            <div className="py-12 text-center">
              <div className="inline-block w-8 h-8 border-4 border-[#5A4BDA] border-t-transparent rounded-full animate-spin mb-2"></div>
              <p className="text-xs text-zinc-500">Loading student appointments...</p>
            </div>
          ) : bookings.length === 0 ? (
            <div className="text-center py-12 text-zinc-500">
              <Calendar className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
              <div className="font-bold text-zinc-800 text-sm">No session bookings found</div>
              <p className="text-xs text-zinc-500 mt-1">
                When students schedule 1-on-1 classes with you, their appointments and doubt briefs appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings
                .filter(b => activeTab === 'upcoming' ? b.status !== 'Completed' : b.status === 'Completed')
                .map((booking) => (
                  <div
                    key={booking.id}
                    className="p-5 rounded-2xl border border-zinc-200 hover:border-zinc-400 transition bg-zinc-50/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                  >
                    <div className="space-y-2 max-w-xl">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-zinc-600 bg-white px-2 py-0.5 rounded border border-zinc-200">{booking.id}</span>
                        <span className="px-2 py-0.5 rounded-md bg-black text-white text-[10px] font-bold">
                          {booking.exam}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-zinc-200 text-zinc-800 text-[10px] font-bold">
                          {booking.subject}
                        </span>
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          booking.status === 'Completed' ? 'bg-zinc-200 text-zinc-700' : 'bg-indigo-100 text-indigo-900'
                        }`}>
                          {booking.status}
                        </span>
                      </div>

                      <h3 className="font-black text-zinc-900 text-base">
                        Student: {booking.student_name}
                        <span className="text-xs font-normal text-zinc-500 ml-2">({booking.student_email})</span>
                      </h3>

                      <p className="text-xs text-zinc-700 bg-white p-3 rounded-xl border border-zinc-200 leading-relaxed font-medium">
                        <strong className="text-zinc-900">Student Objective: </strong>
                        {booking.topic_doubt || 'General concept revision and problem solving'}
                      </p>

                      <div className="flex items-center gap-4 text-xs text-zinc-500">
                        <span className="flex items-center gap-1 font-semibold text-zinc-700">
                          <Calendar className="w-3.5 h-3.5 text-zinc-600" />
                          {booking.date}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1 font-semibold text-zinc-700">
                          <Clock className="w-3.5 h-3.5 text-zinc-600" />
                          {booking.time_slot}
                        </span>
                        <span>•</span>
                        <span className="font-bold text-zinc-900">
                          Earned: ₹{booking.amount}
                        </span>
                      </div>
                    </div>

                    {/* Actions & Google Meet Sync */}
                    <div className="flex flex-col items-stretch gap-2 w-full md:w-72 shrink-0">
                      {booking.status !== 'Completed' && booking.status !== 'Cancelled' && (
                        <>
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                handleSaveMeetLink(booking.id, null, 'Live Now');
                                setLiveClassSession(booking);
                              }}
                              className="flex-1 px-3 py-2.5 rounded-xl bg-[#5A4BDA] hover:bg-[#4938C7] text-white text-xs font-bold transition shadow-sm flex items-center justify-center gap-1.5"
                            >
                              <Video className="w-4 h-4" />
                              <span>Start Live Class</span>
                            </button>
                            <a
                              href={booking.meeting_link || 'https://meet.google.com/new'}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-2.5 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white text-xs font-bold transition flex items-center gap-1"
                              title="Open Google Meet"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>Meet ↗</span>
                            </a>
                          </div>

                          <div className="flex gap-1.5">
                            <input
                              type="url"
                              placeholder={booking.meeting_link || 'Paste Google Meet URL...'}
                              value={meetLinkMap[booking.id] || ''}
                              onChange={e => setMeetLinkMap(prev => ({ ...prev, [booking.id]: e.target.value }))}
                              className="flex-1 px-2.5 py-1.5 bg-white border border-zinc-200 rounded-lg text-[11px] focus:outline-none focus:border-[#5A4BDA]"
                            />
                            <button
                              onClick={() => handleSaveMeetLink(booking.id, meetLinkMap[booking.id])}
                              className="px-2.5 py-1.5 bg-zinc-900 hover:bg-black text-white rounded-lg text-[11px] font-bold"
                            >
                              Save Link
                            </button>
                          </div>

                          <button
                            onClick={() => handleMarkCompleted(booking.id)}
                            className="px-3.5 py-2 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-800 text-xs font-bold transition"
                          >
                            Mark Completed
                          </button>
                        </>
                      )}
                      {booking.status === 'Completed' && (
                        <div className="text-xs text-zinc-500 font-bold px-3 py-1.5 rounded-xl bg-zinc-200 text-center">
                          Session Concluded
                        </div>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          )}

        </div>

      </div>

      {/* Live Classroom / Whiteboard Simulator Modal - Jet Black & Blue */}
      {liveClassSession && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6">
          <div className="bg-zinc-950 rounded-3xl max-w-5xl w-full h-[85vh] shadow-2xl border border-zinc-800 flex flex-col overflow-hidden animate-in fade-in zoom-in-95">
            
            {/* Classroom Header */}
            <div className="bg-black px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-[#5A4BDA] animate-pulse"></div>
                <div>
                  <div className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">1-on-1 Live Mentorship Room</div>
                  <h3 className="text-white font-bold text-sm">
                    {liveClassSession.student_name} • {liveClassSession.exam} ({liveClassSession.subject})
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={liveClassSession.meeting_link || 'https://meet.google.com/new'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#0F766E] hover:bg-teal-700 text-white text-xs px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Google Meet ↗</span>
                </a>
                <button
                  onClick={() => setLiveClassSession(null)}
                  className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Main Stage: Whiteboard / Screen & Video feeds */}
            <div className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
              
              {/* Whiteboard / Teaching Canvas (8 cols) */}
              <div className="md:col-span-8 bg-zinc-900 p-4 flex flex-col justify-between border-b md:border-b-0 md:border-r border-zinc-800 relative">
                
                {/* Real Interactive Whiteboard or Shared Screen */}
                <div className="w-full h-full bg-black rounded-2xl border border-zinc-800 p-4 flex flex-col justify-between">
                  <div className="flex-1 flex flex-col overflow-hidden">
                    {screenStream ? (
                      <video ref={screenVideoRef} autoPlay playsInline className="w-full h-full object-contain rounded-xl bg-black" />
                    ) : (
                      <InteractiveWhiteboard topic={liveClassSession.topic_doubt} roomId={liveClassSession.id} />
                    )}
                  </div>

                  {/* Live Camera Feed & AV Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
                    <div className="flex items-center gap-3">
                      <div className="relative w-36 h-24 rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden shadow-md">
                        {camOn && mediaStream ? (
                          <video ref={localVideoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
                        ) : (
                          <img
                            src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=Mentor`}
                            alt="Mentor"
                            className="w-full h-full object-cover"
                          />
                        )}
                        <span className="absolute bottom-1 left-1.5 text-[9px] bg-black/80 text-white px-1.5 py-0.5 rounded font-bold">
                          You (Mentor) {micOn ? '• Mic On' : ''}
                        </span>
                      </div>

                      <div className="relative w-36 h-24 rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden shadow-md">
                        {remoteStream ? (
                          <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover" />
                        ) : (
                          <img
                            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${liveClassSession.student_name}`}
                            alt="Student"
                            className="w-full h-full object-cover"
                          />
                        )}
                        <span className="absolute bottom-1 left-1.5 text-[9px] bg-black/80 text-white px-1.5 py-0.5 rounded font-bold">
                          {liveClassSession.student_name} {remoteStream ? '• Live' : ''}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => handleToggleCameraMic(camOn, !micOn)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                          micOn ? 'bg-zinc-800 text-white border border-zinc-700' : 'bg-rose-600 text-white'
                        }`}
                      >
                        {micOn ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
                        <span>{micOn ? 'Mic On' : 'Mic Off'}</span>
                      </button>
                      <button
                        onClick={() => handleToggleCameraMic(!camOn, micOn)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                          camOn ? 'bg-zinc-800 text-white border border-zinc-700' : 'bg-rose-600 text-white'
                        }`}
                      >
                        {camOn ? <Video className="w-3.5 h-3.5" /> : <VideoOff className="w-3.5 h-3.5" />}
                        <span>{camOn ? 'Cam On' : 'Cam Off'}</span>
                      </button>
                      <button
                        onClick={handleToggleScreenShare}
                        className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                          screenStream ? 'bg-[#5A4BDA] text-white' : 'bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-700'
                        }`}
                      >
                        <Monitor className="w-3.5 h-3.5" />
                        <span>{screenStream ? 'Stop Share' : 'Share Screen'}</span>
                      </button>
                    </div>
                  </div>
                </div>

              </div>

              {/* Live Classroom Chat & Doubt Stream (4 cols) */}
              <div className="md:col-span-4 bg-zinc-950 p-4 flex flex-col justify-between">
                <div>
                  <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider mb-3">
                    In-Class Chat & Q&A
                  </h4>

                  <div className="space-y-3 max-h-[48vh] overflow-y-auto pr-1">
                    {chatMessages.length === 0 ? (
                      <div className="text-xs text-zinc-500 py-6 text-center">
                        No messages yet in this classroom session.
                      </div>
                    ) : (
                      chatMessages.map((msg, idx) => (
                        <div
                          key={msg.id || idx}
                          className={`p-2.5 rounded-xl text-xs ${
                            msg.sender_role === 'mentor'
                              ? 'bg-[#5A4BDA] text-white ml-4'
                              : 'bg-zinc-800 text-zinc-200 mr-4'
                          }`}
                        >
                          <div className="text-[10px] opacity-80 font-bold mb-0.5 flex justify-between">
                            <span>{msg.sender_name || msg.sender}</span>
                            {msg.created_at && <span>{msg.created_at}</span>}
                          </div>
                          <div>{msg.message || msg.text}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <form onSubmit={handleSendMessage} className="mt-4 flex gap-2">
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder="Type doubt note or formula..."
                    className="flex-1 px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-xs text-white focus:outline-none focus:border-[#5A4BDA]"
                  />
                  <button
                    type="submit"
                    className="p-2 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl transition"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>

            </div>

            {/* Bottom Controls */}
            <div className="bg-black px-6 py-3 border-t border-zinc-800 flex items-center justify-between text-xs">
              <span className="text-zinc-400 font-mono text-[11px]">Room URL: {liveClassSession.meeting_link}</span>
              <button
                onClick={() => {
                  handleMarkCompleted(liveClassSession.id);
                  setLiveClassSession(null);
                }}
                className="px-4 py-2 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl font-bold transition shadow-sm shadow-[#5A4BDA]/40"
              >
                End & Conclude Session
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
