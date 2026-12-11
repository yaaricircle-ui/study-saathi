import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import {
  Headphones,
  Send,
  Plus,
  MessageSquare,
  CheckCircle2,
  Clock,
  ArrowLeft,
  ShieldCheck,
  RefreshCw,
  AlertCircle
} from 'lucide-react';

export default function SupportPage() {
  const { user, navigate, goBack, showToast } = useApp();

  const [tickets, setTickets] = useState([]);
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const [chatInput, setChatInput] = useState('');
  const [showNewTicketModal, setShowNewTicketModal] = useState(false);

  // New complaint form
  const [guestName, setGuestName] = useState(user?.name || '');
  const [guestEmail, setGuestEmail] = useState(user?.email || '');
  const [category, setCategory] = useState('general');
  const [subject, setSubject] = useState('');
  const [initialMessage, setInitialMessage] = useState('');

  const chatEndRef = useRef(null);
  const activeEmail = (user?.email || guestEmail || '').trim().toLowerCase();

  const fetchMyTickets = async (quiet = false) => {
    if (!activeEmail) {
      setLoading(false);
      return;
    }
    if (!quiet) setLoading(true);
    try {
      const res = await fetch(`/api/tickets/my?email=${encodeURIComponent(activeEmail)}`);
      const data = await res.json();
      const list = data.tickets || [];
      setTickets(list);
      if (list.length > 0 && !selectedTicketId) {
        setSelectedTicketId(list[0].id);
        setMessages(list[0].messages || []);
      } else if (selectedTicketId) {
        const current = list.find(t => t.id === selectedTicketId);
        if (current) setMessages(current.messages || []);
      }
    } catch (err) {
      console.error('Failed to fetch tickets:', err);
    } finally {
      if (!quiet) setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.email) {
      setGuestEmail(user.email);
      setGuestName(user.name || '');
    }
  }, [user]);

  useEffect(() => {
    fetchMyTickets();
  }, [activeEmail]);

  // Live poll every 5s so Admin replies show up automatically in chat
  useEffect(() => {
    if (!selectedTicketId) return;
    const timer = setInterval(async () => {
      try {
        const res = await fetch(`/api/tickets/${selectedTicketId}/messages`);
        if (res.ok) {
          const data = await res.json();
          setMessages(data.messages || []);
        }
      } catch (e) {
        // silent poll
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [selectedTicketId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const selectedTicket = tickets.find(t => t.id === selectedTicketId) || null;

  const handleSelectTicket = async (t) => {
    setSelectedTicketId(t.id);
    setMessages(t.messages || []);
    try {
      const res = await fetch(`/api/tickets/${t.id}/messages`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      }
    } catch (e) {
      // keep existing
    }
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!guestEmail.trim()) {
      showToast('Please enter your email so we can link your complaint thread', 'error');
      return;
    }
    setSending(true);
    try {
      const res = await fetch('/api/admin/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userName: guestName.trim() || 'Aspirant',
          userEmail: guestEmail.trim(),
          category,
          subject: subject.trim(),
          message: initialMessage.trim()
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Complaint ${data.ticketId} created! Live chat is open.`);
        setShowNewTicketModal(false);
        setSubject('');
        setInitialMessage('');
        setSelectedTicketId(data.ticketId);
        await fetchMyTickets();
      } else {
        showToast(data.error || 'Could not submit ticket', 'error');
      }
    } catch (err) {
      showToast('Network error submitting complaint', 'error');
    } finally {
      setSending(false);
    }
  };

  const handleSendChat = async (e) => {
    e.preventDefault();
    if (!chatInput.trim() || !selectedTicketId) return;
    const text = chatInput.trim();
    setChatInput('');
    try {
      const res = await fetch(`/api/tickets/${selectedTicketId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderName: user?.name || guestName || 'Aspirant',
          senderRole: 'student',
          message: text
        })
      });
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
        fetchMyTickets(true);
      }
    } catch (err) {
      showToast('Failed to send message', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top Breadcrumb & Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
              <button onClick={() => navigate('home')} className="hover:text-[#5A4BDA] font-bold">Home</button>
              <span>/</span>
              <span className="font-bold text-[#1B2124]">Support &amp; Complaint Chat</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#1B2124] flex items-center gap-2.5">
              <Headphones className="w-7 h-7 text-[#5A4BDA]" />
              <span>Student Support &amp; Grievance Desk</span>
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Raise a complaint or payment/notes query and chat directly with StudySaathi Administrators in real time.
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
              onClick={() => setShowNewTicketModal(true)}
              className="px-4 py-2 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 transition"
            >
              <Plus className="w-4 h-4" />
              <span>New Complaint / Ticket</span>
            </button>
          </div>
        </div>

        {/* Main 2-Column Chat Interface */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Ticket List (4 cols) */}
          <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden flex flex-col max-h-[640px]">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                Your Tickets ({tickets.length})
              </span>
              <button
                onClick={() => fetchMyTickets()}
                className="p-1.5 text-slate-500 hover:text-[#5A4BDA] rounded-lg transition"
                title="Refresh Tickets"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>

            {!activeEmail ? (
              <div className="p-6 text-center space-y-3 text-xs text-slate-500">
                <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
                <p>Sign in or click <strong>New Complaint / Ticket</strong> with your email to start a support conversation.</p>
                <button
                  onClick={() => navigate('login')}
                  className="px-4 py-2 bg-[#5A4BDA] text-white rounded-xl font-bold"
                >
                  Login to Account
                </button>
              </div>
            ) : loading ? (
              <div className="p-10 text-center text-xs text-slate-400">Loading your support threads...</div>
            ) : tickets.length === 0 ? (
              <div className="p-8 text-center space-y-3 text-xs text-slate-500">
                <MessageSquare className="w-9 h-9 text-slate-300 mx-auto" />
                <p className="font-semibold text-slate-700">No complaints raised yet</p>
                <p>Need help with a payment, PDF download, or mentor session? Start a chat anytime.</p>
                <button
                  onClick={() => setShowNewTicketModal(true)}
                  className="px-4 py-2 bg-[#5A4BDA] text-white rounded-xl font-bold"
                >
                  Raise Complaint
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 overflow-y-auto flex-1">
                {tickets.map(t => (
                  <button
                    key={t.id}
                    onClick={() => handleSelectTicket(t)}
                    className={`w-full text-left p-4 transition space-y-1.5 ${
                      selectedTicketId === t.id
                        ? 'bg-indigo-50/70 border-l-4 border-[#5A4BDA]'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-bold text-[#5A4BDA]">{t.id}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        t.status === 'Resolved'
                          ? 'bg-teal-50 text-[#0F766E] border border-teal-200'
                          : t.status === 'In Progress'
                            ? 'bg-indigo-100 text-[#4938C7]'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        {t.status}
                      </span>
                    </div>
                    <h4 className="font-bold text-xs text-[#1B2124] line-clamp-1">{t.subject}</h4>
                    <p className="text-[11px] text-slate-500 line-clamp-1">
                      {(t.messages && t.messages.length > 0) ? t.messages[t.messages.length - 1].message : t.message}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Live 2-Way Chat Window (8 cols) */}
          <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 shadow-xs flex flex-col h-[640px] overflow-hidden">
            {!selectedTicket ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3 text-slate-500">
                <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-[#5A4BDA] flex items-center justify-center">
                  <ShieldCheck className="w-7 h-7" />
                </div>
                <h3 className="text-base font-black text-[#1B2124]">Select a ticket or start a new complaint</h3>
                <p className="text-xs max-w-sm">
                  All replies from StudySaathi Support Desk appear here live with instant notifications.
                </p>
              </div>
            ) : (
              <>
                {/* Chat Header */}
                <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#5A4BDA]">{selectedTicket.id}</span>
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                        {selectedTicket.category}
                      </span>
                    </div>
                    <h3 className="font-extrabold text-sm sm:text-base text-[#1B2124] mt-0.5">
                      {selectedTicket.subject}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    {selectedTicket.status === 'Resolved' ? (
                      <span className="inline-flex items-center gap-1 text-[#0F766E] bg-teal-50 border border-teal-200 px-3 py-1 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Resolved
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">
                        <Clock className="w-3.5 h-3.5" /> {selectedTicket.status}
                      </span>
                    )}
                  </div>
                </div>

                {/* Messages Thread */}
                <div className="flex-1 p-5 overflow-y-auto space-y-3 bg-[#F8FAFC]">
                  {messages.map((m, idx) => {
                    const isStudent = m.sender_role !== 'admin';
                    return (
                      <div key={m.id || idx} className={`flex flex-col ${isStudent ? 'items-end' : 'items-start'}`}>
                        <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs shadow-2xs ${
                          isStudent
                            ? 'bg-[#5A4BDA] text-white rounded-br-xs'
                            : 'bg-white border border-slate-200 text-[#1B2124] rounded-bl-xs'
                        }`}>
                          <div className={`text-[10px] font-bold mb-1 ${isStudent ? 'text-indigo-200' : 'text-[#0F766E]'}`}>
                            {m.sender_name} {isStudent ? '(You)' : '• Admin Support'}
                          </div>
                          <p className="leading-relaxed whitespace-pre-line">{m.message}</p>
                        </div>
                        <span className="text-[10px] text-slate-400 mt-1 px-1">{m.created_at}</span>
                      </div>
                    );
                  })}
                  <div ref={chatEndRef} />
                </div>

                {/* Chat Input Box */}
                <form onSubmit={handleSendChat} className="p-4 border-t border-slate-100 bg-white flex items-center gap-2.5">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Type a message or follow-up detail for the admin..."
                    className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:border-[#5A4BDA] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send</span>
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>

      {/* New Complaint Modal */}
      {showNewTicketModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-black text-[#1B2124] text-base">Raise New Support Complaint</h3>
              <button onClick={() => setShowNewTicketModal(false)} className="text-slate-400 hover:text-slate-700 text-sm font-bold">✕</button>
            </div>
            <form onSubmit={handleCreateTicket} className="space-y-3 text-xs">
              {!user && (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Your Name</label>
                    <input type="text" required value={guestName} onChange={e => setGuestName(e.target.value)} placeholder="Full Name" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Your Email</label>
                    <input type="email" required value={guestEmail} onChange={e => setGuestEmail(e.target.value)} placeholder="email@example.com" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
                  </div>
                </div>
              )}
              <div>
                <label className="font-bold text-slate-700 block mb-1">Category</label>
                <select value={category} onChange={e => setCategory(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold">
                  <option value="payment">Payment / Razorpay Order Issue</option>
                  <option value="notes">Broken Note / PDF Download Issue</option>
                  <option value="mentor">Mentor 1-on-1 Session Issue</option>
                  <option value="account">Account / Login Help</option>
                  <option value="general">General Complaint / Feedback</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Subject *</label>
                <input type="text" required value={subject} onChange={e => setSubject(e.target.value)} placeholder="Brief summary of your issue" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl" />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Describe your complaint *</label>
                <textarea rows="4" required value={initialMessage} onChange={e => setInitialMessage(e.target.value)} placeholder="Share order ID, note title, or details so we can resolve it quickly..." className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"></textarea>
              </div>
              <div className="pt-2 flex gap-2">
                <button type="button" onClick={() => setShowNewTicketModal(false)} className="flex-1 py-2.5 border border-slate-200 rounded-xl font-bold text-slate-600">Cancel</button>
                <button type="submit" disabled={sending} className="flex-1 py-2.5 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl font-bold">
                  {sending ? 'Submitting...' : 'Start Support Chat'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
