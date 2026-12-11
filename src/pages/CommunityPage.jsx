import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Users, 
  MessageSquare, 
  ThumbsUp, 
  Share2, 
  Search, 
  Send, 
  Plus, 
  CheckCircle, 
  Sparkles,
  HelpCircle,
  X
} from 'lucide-react';

export default function CommunityPage() {
  const { user, showToast } = useApp();

  const [discussions, setDiscussions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [newSubject, setNewSubject] = useState('Polity');
  const [guestName, setGuestName] = useState('');
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [replyTextMap, setReplyTextMap] = useState({});

  useEffect(() => {
    fetchDiscussions();
  }, []);

  const fetchDiscussions = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/community');
      const data = await res.json();
      setDiscussions(data.discussions || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleUpvote = async (id) => {
    try {
      const res = await fetch(`/api/community/${id}/upvote`, { method: 'POST' });
      const data = await res.json();
      setDiscussions(prev => prev.map(d => d.id === id ? { ...d, upvotes: data.upvotes } : d));
      showToast('Upvoted question');
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      showToast('Please enter your doubt question title', 'error');
      return;
    }
    const authorName = user?.name || guestName.trim() || 'Student';
    const authorRole = user ? (user.title || user.role || 'Student') : 'Student';

    try {
      const res = await fetch('/api/community', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle,
          body: newBody,
          subject: newSubject,
          author: authorName,
          authorId: user?.id || '',
          authorRole
        })
      });
      const data = await res.json();
      if (res.ok && data.post) {
        setDiscussions(prev => [data.post, ...prev]);
        showToast('Doubt posted to Doubt & Community section!');
        setIsPostModalOpen(false);
        setNewTitle('');
        setNewBody('');
      }
    } catch (e) {
      console.error(e);
      showToast('Could not post doubt', 'error');
    }
  };

  const handleAddReply = async (postId) => {
    if (!user) {
      showToast('Please sign in to reply', 'error');
      return;
    }
    const text = replyTextMap[postId];
    if (!text || !text.trim()) return;

    try {
      const res = await fetch(`/api/community/${postId}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          body: text,
          author: user.name,
          authorRole: user.title || user.role || 'Aspirant'
        })
      });
      const data = await res.json();
      if (res.ok && data.reply) {
        setDiscussions(prev => prev.map(d => {
          if (d.id === postId) {
            return {
              ...d,
              repliesCount: d.repliesCount + 1,
              replies: [...d.replies, data.reply]
            };
          }
          return d;
        }));
        setReplyTextMap(prev => ({ ...prev, [postId]: '' }));
        showToast('Reply added to discussion');
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Header */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[#5A4BDA] text-xs font-bold uppercase tracking-wider mb-1">
            <Users className="w-4 h-4" />
            <span>StudySaathi Community Forum</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            Aspirant Doubts & Peer Discussions
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Discuss tough questions, share preparation strategies, and get answers from toppers
          </p>
        </div>

        <button
          onClick={() => setIsPostModalOpen(true)}
          className="bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition flex items-center gap-1.5 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Ask a Doubt</span>
        </button>
      </div>

      {/* Inline Quick Ask a Doubt Box */}
      <form onSubmit={handleCreatePost} className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-[#5A4BDA]" />
            <span>Ask a Doubt Instantly</span>
          </h2>
          <span className="text-[11px] text-slate-400">Peers &amp; Mentors answer live</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 text-xs">
          <select
            value={newSubject}
            onChange={(e) => setNewSubject(e.target.value)}
            className="sm:col-span-3 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold focus:outline-none focus:border-[#5A4BDA]"
          >
            {['Polity', 'Economy', 'History', 'Geography', 'Physics', 'Chemistry', 'Biology', 'Mathematics', 'Science', 'CSAT', 'General'].map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Write your doubt question here (e.g. Difference between Repo Rate and Bank Rate?)"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="sm:col-span-6 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#5A4BDA]"
          />
          {!user ? (
            <input
              type="text"
              placeholder="Your Name"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              className="sm:col-span-3 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#5A4BDA]"
            />
          ) : (
            <button
              type="submit"
              className="sm:col-span-3 bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold px-4 py-2.5 rounded-xl transition flex items-center justify-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Post Doubt</span>
            </button>
          )}
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <input
            type="text"
            placeholder="Optional: Add extra details, chapter name, or what you tried..."
            value={newBody}
            onChange={(e) => setNewBody(e.target.value)}
            className="flex-1 px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#5A4BDA]"
          />
          {!user && (
            <button
              type="submit"
              className="bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold text-xs px-5 py-2 rounded-xl transition flex items-center justify-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Post Doubt</span>
            </button>
          )}
        </div>
      </form>

      {/* Filter Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200/80">
        <div className="flex items-center gap-1 text-xs overflow-x-auto">
          {['All', 'Polity', 'Economy', 'History', 'Geography', 'Physics', 'Chemistry', 'Biology', 'Mathematics', 'Science', 'CSAT'].map(sub => (
            <button
              key={sub}
              onClick={() => setSelectedSubject(sub)}
              className={`px-3 py-1.5 rounded-xl font-semibold transition ${
                selectedSubject === sub
                  ? 'bg-zinc-950 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>

        <div className="relative text-xs min-w-[200px]">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search doubts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#5A4BDA]"
          />
        </div>
      </div>

      {/* Discussions Feed */}
      <div className="space-y-4">
        {loading ? (
          <div className="py-12 text-center text-slate-400">
            <div className="w-8 h-8 border-2 border-[#5A4BDA] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <span className="text-xs">Loading community discussions...</span>
          </div>
        ) : (
          discussions
            .filter(d => selectedSubject === 'All' || d.subject === selectedSubject)
            .filter(d => !search || d.title.toLowerCase().includes(search.toLowerCase()) || d.body.toLowerCase().includes(search.toLowerCase()))
            .map(item => (
              <div
                key={item.id}
                className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-2xs space-y-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={item.authorAvatar}
                      alt={item.author}
                      className="w-9 h-9 rounded-full object-cover"
                    />
                    <div>
                      <div className="text-xs font-bold text-slate-900">{item.author}</div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-1.5">
                        <span className="bg-zinc-100 text-zinc-800 px-1.5 py-0.5 rounded font-semibold">{item.subject}</span>
                        <span>•</span>
                        <span>{item.time}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleUpvote(item.id)}
                    className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-[#5A4BDA] border border-slate-200 transition"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>{item.upvotes}</span>
                  </button>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                    {item.body}
                  </p>
                </div>

                {/* Replies section */}
                {item.replies && item.replies.length > 0 && (
                  <div className="bg-slate-50 rounded-2xl p-4 space-y-3 text-xs border border-slate-100">
                    <div className="font-bold text-slate-700 text-[11px] uppercase tracking-wider">
                      Replies ({item.replies.length})
                    </div>
                    {item.replies.map((rep, rIdx) => (
                      <div key={rep.id || rIdx} className="space-y-1 border-l-2 border-[#5A4BDA] pl-3">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">{rep.author}</span>
                          {rep.authorRole && (
                            <span className="text-[9px] bg-zinc-900 text-white font-bold px-1.5 py-0.5 rounded">
                              {rep.authorRole}
                            </span>
                          )}
                          <span className="text-[10px] text-slate-400">{rep.time}</span>
                        </div>
                        <p className="text-slate-700 leading-relaxed">{rep.body}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Reply Form */}
                <div className="flex gap-2 pt-2 border-t border-slate-100">
                  <input
                    type="text"
                    placeholder="Write a constructive answer..."
                    value={replyTextMap[item.id] || ''}
                    onChange={(e) => setReplyTextMap({ ...replyTextMap, [item.id]: e.target.value })}
                    className="flex-1 text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#5A4BDA]"
                  />
                  <button
                    onClick={() => handleAddReply(item.id)}
                    className="bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold text-xs px-4 py-2 rounded-xl transition flex items-center gap-1 shadow-xs"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Reply</span>
                  </button>
                </div>
              </div>
            ))
        )}
      </div>

      {/* Post Modal */}
      {isPostModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Ask a Question / Post a Doubt</h3>
              <button onClick={() => setIsPostModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Subject</label>
                <select
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                >
                  {['Polity', 'History', 'Geography', 'Economy', 'CSAT', 'General Studies'].map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Question / Doubt Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. How to remember landmark judgments on Article 21?"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#5A4BDA]"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Elaborate your doubt</label>
                <textarea
                  rows="4"
                  placeholder="Provide background context or past question references..."
                  value={newBody}
                  onChange={(e) => setNewBody(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#5A4BDA]"
                ></textarea>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsPostModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold shadow-xs"
                >
                  Post Question
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
