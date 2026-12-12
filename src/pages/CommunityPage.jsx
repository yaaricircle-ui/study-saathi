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

  const [communityTab, setCommunityTab] = useState('doubts'); // 'doubts' | 'groups'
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

  // Study Groups & Group Chat states
  const [groups, setGroups] = useState([]);
  const [groupSearch, setGroupSearch] = useState('');
  const [activeGroup, setActiveGroup] = useState(null);
  const [groupMessages, setGroupMessages] = useState([]);
  const [groupMsgInput, setGroupMsgInput] = useState('');
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupSubject, setNewGroupSubject] = useState('Polity');
  const [newGroupDesc, setNewGroupDesc] = useState('');

  useEffect(() => {
    fetchDiscussions();
    fetchGroups();
  }, []);

  const fetchGroups = async () => {
    try {
      const res = await fetch('/api/community/groups');
      const data = await res.json();
      setGroups(data.groups || []);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchGroupMessages = async (groupId) => {
    try {
      const res = await fetch(`/api/community/groups/${groupId}/messages`);
      const data = await res.json();
      setGroupMessages(data.messages || []);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (!activeGroup) return;
    fetchGroupMessages(activeGroup.id);
    const interval = setInterval(() => fetchGroupMessages(activeGroup.id), 3000);
    return () => clearInterval(interval);
  }, [activeGroup?.id]);

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    if (!newGroupName.trim()) {
      showToast('Please enter a Study Group name', 'error');
      return;
    }
    try {
      const res = await fetch('/api/community/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newGroupName,
          subject: newGroupSubject,
          description: newGroupDesc,
          creatorName: user?.name || guestName.trim() || 'Student',
          creatorEmail: user?.email || ''
        })
      });
      const data = await res.json();
      if (res.ok && data.group) {
        setGroups(prev => [data.group, ...prev]);
        setActiveGroup(data.group);
        setIsCreateGroupOpen(false);
        setNewGroupName('');
        setNewGroupDesc('');
        showToast(`Created study group "${data.group.name}"!`);
      }
    } catch {
      showToast('Could not create study group', 'error');
    }
  };

  const handleJoinGroup = async (grp) => {
    setActiveGroup(grp);
    try {
      const res = await fetch(`/api/community/groups/${grp.id}/join`, { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setGroups(prev => prev.map(g => g.id === grp.id ? { ...g, members_count: data.members_count } : g));
      }
    } catch {}
  };

  const handleSendGroupMessage = async (e) => {
    e.preventDefault();
    if (!activeGroup || !groupMsgInput.trim()) return;
    try {
      const res = await fetch(`/api/community/groups/${activeGroup.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: groupMsgInput,
          senderName: user?.name || guestName.trim() || 'Student',
          senderRole: user?.role === 'mentor' ? 'Mentor' : user?.role === 'admin' ? 'Admin' : 'Student'
        })
      });
      const data = await res.json();
      if (res.ok && data.messageObj) {
        setGroupMessages(prev => [...prev, data.messageObj]);
        setGroupMsgInput('');
      }
    } catch {
      showToast('Failed to send group message', 'error');
    }
  };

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

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-bold">
            <button
              onClick={() => setCommunityTab('doubts')}
              className={`px-3.5 py-2 rounded-lg transition ${communityTab === 'doubts' ? 'bg-zinc-950 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
            >
              Public Doubts Q&amp;A
            </button>
            <button
              onClick={() => setCommunityTab('groups')}
              className={`px-3.5 py-2 rounded-lg transition ${communityTab === 'groups' ? 'bg-[#5A4BDA] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
            >
              Study Groups &amp; Chat ({groups.length})
            </button>
          </div>
          {communityTab === 'groups' ? (
            <button
              onClick={() => setIsCreateGroupOpen(true)}
              className="bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition flex items-center gap-1.5 shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Create Group</span>
            </button>
          ) : (
            <button
              onClick={() => setIsPostModalOpen(true)}
              className="bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition flex items-center gap-1.5 shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Ask a Doubt</span>
            </button>
          )}
        </div>
      </div>

      {communityTab === 'groups' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Groups Directory */}
          <div className={`lg:col-span-5 space-y-3 ${activeGroup ? 'hidden lg:block' : 'block'}`}>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-slate-900">Student Study Groups</h2>
              <button
                onClick={() => setIsCreateGroupOpen(true)}
                className="text-xs font-bold text-[#075E54] hover:underline"
              >
                + New Group
              </button>
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search study groups..."
                value={groupSearch}
                onChange={(e) => setGroupSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:border-[#075E54]"
              />
            </div>
            {groups.filter(g => !groupSearch.trim() || String(g.name + ' ' + g.subject).toLowerCase().includes(groupSearch.toLowerCase())).length === 0 ? (
              <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-8 text-center space-y-2">
                <Users className="w-9 h-9 text-slate-400 mx-auto" />
                <div className="text-sm font-bold text-slate-800">No study groups found</div>
                <p className="text-xs text-slate-500">Create a WhatsApp-style study group to discuss doubts and chat with peers!</p>
                <button
                  onClick={() => setIsCreateGroupOpen(true)}
                  className="px-4 py-2 bg-[#075E54] text-white rounded-xl text-xs font-bold"
                >
                  Create Study Group
                </button>
              </div>
            ) : (
              groups
                .filter(g => !groupSearch.trim() || String(g.name + ' ' + g.subject).toLowerCase().includes(groupSearch.toLowerCase()))
                .map(grp => (
                <div
                  key={grp.id}
                  onClick={() => handleJoinGroup(grp)}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition flex items-center gap-3 ${
                    activeGroup?.id === grp.id
                      ? 'bg-[#E7FCEB] border-[#075E54] ring-1 ring-[#075E54]'
                      : 'bg-white border-slate-200 hover:border-emerald-400'
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-[#075E54] text-white font-black text-sm flex items-center justify-center shrink-0">
                    {String(grp.name || 'G').charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-sm font-extrabold text-slate-900 truncate">{grp.name}</div>
                      <span className="text-[10px] font-bold text-slate-400 shrink-0">{grp.messagesCount || 0} msgs</span>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500">
                      <span className="font-bold text-[#075E54]">{grp.subject}</span>
                      <span>•</span>
                      <span>{grp.members_count || 1} members</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* WhatsApp-Style Live Group Chat Panel */}
          <div className={`lg:col-span-7 bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden flex flex-col min-h-[480px] max-h-[580px] ${activeGroup ? 'flex' : 'hidden lg:flex'}`}>
            {!activeGroup ? (
              <div className="flex-1 flex flex-col items-center justify-center p-10 text-center space-y-2 text-slate-400 bg-[#EFEAE2]/50">
                <MessageSquare className="w-10 h-10 text-[#075E54]" />
                <p className="text-sm font-bold text-slate-700">Select or Create a Study Group</p>
                <p className="text-xs max-w-xs">Click any group on the left to open the WhatsApp-style live chat room and discuss doubts with peers.</p>
              </div>
            ) : (
              <>
                <div className="bg-[#075E54] text-white px-4 sm:px-5 py-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => setActiveGroup(null)}
                      className="lg:hidden px-2 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-bold shrink-0"
                    >
                      ← Groups
                    </button>
                    <div className="w-9 h-9 rounded-full bg-white/20 text-white font-black text-sm flex items-center justify-center shrink-0">
                      {String(activeGroup.name || 'G').charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold truncate">{activeGroup.name}</div>
                      <div className="text-[11px] text-emerald-100 truncate">
                        {activeGroup.subject} • {activeGroup.members_count || 1} participants • Live Group
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(`${window.location.origin}/?group=${activeGroup.id}`);
                      showToast('Group invite link copied!');
                    }}
                    className="text-[11px] font-bold bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-xl flex items-center gap-1 shrink-0 transition"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Invite</span>
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-[#EFEAE2]">
                  {groupMessages.map(m => {
                    const isMine = user && (m.sender_name === user.name || m.sender_email === user.email);
                    return (
                      <div key={m.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[82%] rounded-2xl px-3.5 py-2 shadow-xs space-y-1 ${
                          isMine ? 'bg-[#D9FDD3] text-slate-900 rounded-tr-xs' : 'bg-white text-slate-900 rounded-tl-xs'
                        }`}>
                          {!isMine && (
                            <div className="flex items-center gap-1.5 text-[10px]">
                              <span className="font-extrabold text-[#075E54]">{m.sender_name}</span>
                              <span className="text-[9px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">{m.sender_role}</span>
                            </div>
                          )}
                          <p className="text-xs leading-relaxed break-words">{m.message}</p>
                          <div className="text-[9px] text-slate-500 text-right">
                            {String(m.created_at || '').slice(11, 16) || 'Now'} {isMine ? '✓✓' : ''}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="px-3 pt-2 bg-[#F0F2F5] flex items-center gap-1.5">
                  {['👍', '🔥', '🎯', '💡', '✅'].map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setGroupMsgInput((prev) => prev + em)}
                      className="px-2 py-0.5 rounded-lg bg-white hover:bg-slate-100 text-xs border border-slate-200 transition"
                    >
                      {em}
                    </button>
                  ))}
                </div>
                <form onSubmit={handleSendGroupMessage} className="p-3 bg-[#F0F2F5] flex gap-2">
                  {!user && (
                    <input
                      type="text"
                      placeholder="Your Name"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      className="w-28 text-xs px-3 py-2 border border-slate-200 rounded-xl bg-white"
                    />
                  )}
                  <input
                    type="text"
                    placeholder="Type a message..."
                    value={groupMsgInput}
                    onChange={(e) => setGroupMsgInput(e.target.value)}
                    className="flex-1 text-xs px-3.5 py-2.5 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#075E54]"
                  />
                  <button
                    type="submit"
                    className="bg-[#075E54] hover:bg-[#054c44] text-white font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send</span>
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {communityTab === 'doubts' && (
        <>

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
        </>
      )}

      {/* Create Study Group Modal */}
      {isCreateGroupOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Create Student Study Group</h3>
              <button onClick={() => setIsCreateGroupOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateGroup} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Group Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. UPSC Polity & Constitution Squad"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#5A4BDA]"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Subject</label>
                <select
                  value={newGroupSubject}
                  onChange={(e) => setNewGroupSubject(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 font-semibold"
                >
                  {['Polity', 'Economy', 'History', 'Geography', 'Physics', 'Chemistry', 'Biology', 'Mathematics', 'Science', 'CSAT', 'General'].map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Group Description</label>
                <textarea
                  rows="3"
                  placeholder="What doubts or exam goals will this group focus on?"
                  value={newGroupDesc}
                  onChange={(e) => setNewGroupDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#5A4BDA]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold rounded-xl transition"
              >
                Create &amp; Open Group Chat
              </button>
            </form>
          </div>
        </div>
      )}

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
