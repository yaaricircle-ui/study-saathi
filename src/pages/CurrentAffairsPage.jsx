import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  Calendar,
  Clock,
  Bookmark,
  Download,
  ChevronRight,
  Sparkles,
  Plus,
  Send,
  Mail,
  Newspaper,
  User,
  Image as ImageIcon,
  Video,
  Mic,
  FileText,
  MessageSquare,
  X
} from 'lucide-react';

function renderMediaPreview(article, compact = false) {
  const type = article.mediaType || 'article';
  const url = article.mediaUrl || '';
  if (!url && type === 'article') return null;

  if (type === 'video' && url) {
    const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{6,})/);
    if (ytMatch) {
      return (
        <iframe
          src={`https://www.youtube.com/embed/${ytMatch[1]}`}
          title={article.title}
          className={`w-full ${compact ? 'h-44' : 'h-64'} rounded-2xl border border-slate-200`}
          allowFullScreen
        />
      );
    }
    return (
      <video
        src={url}
        controls
        className={`w-full ${compact ? 'max-h-48' : 'max-h-72'} rounded-2xl bg-black border border-slate-200`}
      />
    );
  }

  if (type === 'audio' && url) {
    return (
      <div className="p-3 rounded-2xl bg-slate-100 border border-slate-200 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-[#5A4BDA] text-white flex items-center justify-center shrink-0">
          <Mic className="w-4 h-4" />
        </div>
        <audio src={url} controls className="w-full h-9" />
      </div>
    );
  }

  if (type === 'photo' && url) {
    return (
      <img
        src={url}
        alt={article.title}
        className={`w-full ${compact ? 'h-44' : 'h-64'} rounded-2xl object-cover border border-slate-200`}
      />
    );
  }

  return null;
}

export default function CurrentAffairsPage() {
  const { user, showToast } = useApp();

  const [activeTab, setActiveTab] = useState('All');
  const [articles, setArticles] = useState([]);
  const [highlights, setHighlights] = useState([]);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savedArticles, setSavedArticles] = useState({});

  // Publish NEWS & MEDIA Modal
  const [isPublishOpen, setIsPublishOpen] = useState(false);
  const [postTitle, setPostTitle] = useState('');
  const [postCategory, setPostCategory] = useState('Polity');
  const [postPeriod, setPostPeriod] = useState('Community');
  const [postMediaType, setPostMediaType] = useState('article'); // 'article' | 'photo' | 'video' | 'audio'
  const [postMediaUrl, setPostMediaUrl] = useState('');
  const [postMediaFile, setPostMediaFile] = useState(null);
  const [postExcerpt, setPostExcerpt] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postPointers, setPostPointers] = useState('');
  const [postMainsQ, setPostMainsQ] = useState('');
  const [guestAuthor, setGuestAuthor] = useState('');
  const [publishing, setPublishing] = useState(false);

  // Messaging / Comments on News Post
  const [articleComments, setArticleComments] = useState([]);
  const [commentInput, setCommentInput] = useState('');

  // Subscribe Newsletter
  const [subEmail, setSubEmail] = useState(user?.email || '');
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    fetchNewsMedia();
  }, []);

  const fetchNewsMedia = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/current-affairs');
      const data = await res.json();
      setArticles(data.articles || []);
      setHighlights(data.todayHighlights || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const openArticleWithComments = async (article) => {
    setSelectedArticle(article);
    setArticleComments([]);
    try {
      const res = await fetch(`/api/current-affairs/${article.id}/comments`);
      const data = await res.json();
      setArticleComments(data.comments || []);
    } catch {}
  };

  const handleSendNewsComment = async (e) => {
    e.preventDefault();
    if (!selectedArticle || !commentInput.trim()) return;
    try {
      const res = await fetch(`/api/current-affairs/${selectedArticle.id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: commentInput,
          senderName: user?.name || guestAuthor.trim() || 'Reader',
          senderRole: user?.role === 'admin' ? 'Admin' : user?.role === 'mentor' ? 'Mentor' : 'Student'
        })
      });
      const data = await res.json();
      if (res.ok && data.comment) {
        setArticleComments(prev => [...prev, data.comment]);
        setArticles(prev => prev.map(a => a.id === selectedArticle.id ? { ...a, commentsCount: (a.commentsCount || 0) + 1 } : a));
        setCommentInput('');
      }
    } catch {
      showToast('Could not send message', 'error');
    }
  };

  const handlePublishPost = async (e) => {
    e.preventDefault();
    if (!postTitle.trim() || !postContent.trim()) {
      showToast('Please enter both a Headline and Descriptive Content', 'error');
      return;
    }
    setPublishing(true);
    try {
      const pointers = postPointers.split('\n').map(s => s.trim()).filter(Boolean);
      const formData = new FormData();
      formData.append('title', postTitle);
      formData.append('category', postCategory);
      formData.append('period', postPeriod);
      formData.append('mediaType', postMediaType);
      formData.append('mediaUrl', postMediaUrl);
      formData.append('excerpt', postExcerpt);
      formData.append('content', postContent);
      formData.append('prelimsPointers', JSON.stringify(pointers));
      formData.append('mainsQuestion', postMainsQ);
      formData.append('author', user?.name || guestAuthor.trim() || 'Community Reporter');
      formData.append('authorRole', user?.role === 'admin' ? 'Admin' : user?.role === 'mentor' ? 'Mentor' : 'Student');
      formData.append('authorEmail', user?.email || '');
      if (postMediaFile) {
        formData.append('mediaFile', postMediaFile);
      }

      const res = await fetch('/api/current-affairs', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showToast(data.error || 'Could not publish to NEWS & MEDIA', 'error');
        return;
      }
      if (data.article) {
        setArticles(prev => [data.article, ...prev]);
      } else {
        fetchNewsMedia();
      }
      showToast('Published live to NEWS & MEDIA!');
      setIsPublishOpen(false);
      setPostTitle('');
      setPostExcerpt('');
      setPostContent('');
      setPostPointers('');
      setPostMainsQ('');
      setPostMediaUrl('');
      setPostMediaFile(null);
      setPostMediaType('article');
    } catch {
      showToast('Network error publishing post', 'error');
    } finally {
      setPublishing(false);
    }
  };

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!subEmail.trim() || !subEmail.includes('@')) {
      showToast('Please enter a valid email address', 'error');
      return;
    }
    setSubscribing(true);
    try {
      const res = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: subEmail.trim(), name: user?.name || '' })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(data.message || 'Subscribed to StudySaathi NEWS & MEDIA!');
      } else {
        showToast(data.error || 'Subscription failed', 'error');
      }
    } catch {
      showToast('Network error subscribing', 'error');
    } finally {
      setSubscribing(false);
    }
  };

  const toggleBookmark = (id, e) => {
    e.stopPropagation();
    setSavedArticles(prev => {
      const next = { ...prev, [id]: !prev[id] };
      showToast(next[id] ? 'Post bookmarked' : 'Bookmark removed', 'info');
      return next;
    });
  };

  const filteredArticles = articles.filter(a => {
    if (activeTab === 'All') return true;
    if (['Photo', 'Video', 'Audio'].includes(activeTab)) {
      return (a.mediaType || 'article').toLowerCase() === activeTab.toLowerCase();
    }
    return (a.period || 'Daily').toLowerCase() === activeTab.toLowerCase();
  });

  const handleDownloadCompilation = () => {
    const list = filteredArticles.length > 0 ? filteredArticles : articles;
    if (list.length === 0) {
      showToast('No posts available to download yet', 'info');
      return;
    }
    const text = [
      'STUDYSAATHI NEWS & MEDIA DIGEST',
      `Generated: ${new Date().toLocaleDateString('en-IN')}`,
      '========================================',
      ...list.map(a => [
        `\n[${a.category} • ${(a.mediaType || 'article').toUpperCase()}] ${a.title}`,
        `By ${a.author} (${a.authorRole || 'Contributor'}) • ${a.date}`,
        a.content || a.excerpt || '',
        a.mediaUrl ? `Media Link: ${a.mediaUrl}` : ''
      ].join('\n'))
    ].join('\n');

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `StudySaathi_News_Media_${activeTab}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded NEWS & MEDIA Digest!');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-[#5A4BDA] text-xs font-bold uppercase tracking-wider mb-1">
            <Newspaper className="w-4 h-4" />
            <span>StudySaathi NEWS &amp; MEDIA</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            NEWS &amp; MEDIA • Newsletter &amp; Multimedia Desk
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Post descriptive news, photos, videos, or audio briefs — open for Students, Mentors, and Admin with live discussion messaging.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-semibold overflow-x-auto">
            {['All', 'Daily', 'Community', 'Video', 'Audio', 'Photo'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded-lg transition whitespace-nowrap ${
                  activeTab === tab
                    ? 'bg-zinc-950 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <button
            onClick={() => setIsPublishOpen(true)}
            className="bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Post to News &amp; Media</span>
          </button>
        </div>
      </div>

      {/* Date & Count Bar */}
      <div className="flex items-center justify-between text-xs font-bold text-slate-700">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[#5A4BDA]" />
          <span>{new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}</span>
          <span className="text-slate-400 font-normal">• {filteredArticles.length} dispatches</span>
        </div>
        {activeTab !== 'All' && (
          <button onClick={() => setActiveTab('All')} className="text-[#5A4BDA] hover:underline">
            Show All
          </button>
        )}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* Left Feed */}
        <div className="lg:col-span-8 space-y-4">
          {loading ? (
            <div className="py-12 text-center text-slate-400">
              <div className="w-8 h-8 border-2 border-[#5A4BDA] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
              <span className="text-xs">Loading NEWS &amp; MEDIA feed...</span>
            </div>
          ) : filteredArticles.length === 0 ? (
            <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-10 text-center space-y-3">
              <Newspaper className="w-10 h-10 text-slate-400 mx-auto" />
              <div className="text-sm font-bold text-slate-800">No posts in "{activeTab}" yet</div>
              <p className="text-xs text-slate-500">Share descriptive news, a photo, video, or audio brief with the community!</p>
              <button
                onClick={() => setIsPublishOpen(true)}
                className="px-4 py-2 bg-[#5A4BDA] text-white rounded-xl text-xs font-bold"
              >
                + Post to News &amp; Media
              </button>
            </div>
          ) : (
            filteredArticles.map(article => (
              <div
                key={article.id}
                onClick={() => openArticleWithComments(article)}
                className="bg-white rounded-2xl border border-slate-200/90 hover:border-indigo-400 hover:shadow-md transition p-4 sm:p-5 space-y-3 cursor-pointer group"
              >
                <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                  <div className="flex gap-4 items-start flex-1 min-w-0">
                    {article.mediaType !== 'video' && article.mediaType !== 'audio' && (
                      <img
                        src={article.mediaType === 'photo' && article.mediaUrl ? article.mediaUrl : article.image}
                        alt={article.title}
                        className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover shrink-0 border border-slate-100 group-hover:scale-105 transition duration-300"
                      />
                    )}
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-zinc-900 text-white px-2 py-0.5 rounded">
                          {article.category}
                        </span>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-indigo-50 text-[#4938C7]">
                          {article.mediaType || 'article'}
                        </span>
                        <span className="text-[11px] text-slate-400 flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {article.author} ({article.authorRole || 'Editorial'})
                        </span>
                        <span className="text-[11px] text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {article.readTime}
                        </span>
                      </div>

                      <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-[#5A4BDA] transition line-clamp-2">
                        {article.title}
                      </h3>

                      <p className="text-xs text-slate-500 line-clamp-2">
                        {article.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center justify-between sm:justify-center gap-2 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 shrink-0">
                    <button
                      onClick={(e) => toggleBookmark(article.id, e)}
                      className="p-2 text-slate-400 hover:text-[#5A4BDA] hover:bg-slate-50 rounded-xl transition"
                      title="Bookmark"
                    >
                      <Bookmark className={`w-4 h-4 ${savedArticles[article.id] ? 'fill-[#5A4BDA] text-[#5A4BDA]' : ''}`} />
                    </button>
                    <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5" />
                      {article.commentsCount || 0}
                    </span>
                  </div>
                </div>

                {/* Inline Video / Audio player preview */}
                {(article.mediaType === 'video' || article.mediaType === 'audio') && article.mediaUrl && (
                  <div onClick={(e) => e.stopPropagation()}>
                    {renderMediaPreview(article, true)}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Right Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center justify-between">
              <span>Top Highlights</span>
              <span className="text-[10px] bg-[#5A4BDA] text-white font-bold px-2 py-0.5 rounded-full uppercase">
                Live
              </span>
            </h3>

            <div className="space-y-3 text-xs text-slate-700">
              {highlights.length === 0 ? (
                <p className="text-slate-400">Latest headlines and admin dispatches appear here.</p>
              ) : (
                highlights.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 leading-snug">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#5A4BDA] mt-1.5 shrink-0" />
                    <p>{item}</p>
                  </div>
                ))
              )}
            </div>

            <div className="pt-2">
              <button
                onClick={handleDownloadCompilation}
                className="w-full bg-slate-900 hover:bg-black text-white text-xs font-bold py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download News &amp; Media Digest</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubscribe} className="bg-zinc-950 text-white rounded-3xl border border-zinc-800 p-6 space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-zinc-900 border border-zinc-700 text-indigo-400 flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Subscribe to NEWS &amp; MEDIA</h4>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                Receive curated exam newsletters, multimedia briefs, and community highlights directly.
              </p>
            </div>
            <input
              type="email"
              required
              placeholder="Enter your email..."
              value={subEmail}
              onChange={(e) => setSubEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-400"
            />
            <button
              type="submit"
              disabled={subscribing}
              className="w-full py-2.5 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl text-xs font-bold transition"
            >
              {subscribing ? 'Subscribing...' : 'Subscribe Free →'}
            </button>
          </form>
        </div>
      </div>

      {/* Publish Rich Media Post Modal */}
      {isPublishOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="relative bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-100 p-6 sm:p-7 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#5A4BDA]" />
                <span>Post to NEWS &amp; MEDIA</span>
              </h3>
              <button onClick={() => setIsPublishOpen(false)} className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePublishPost} className="space-y-3 text-xs">
              {!user && (
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Your Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Ankit Kumar"
                    value={guestAuthor}
                    onChange={(e) => setGuestAuthor(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#5A4BDA]"
                  />
                </div>
              )}

              {/* Media Format Selector */}
              <div>
                <label className="font-bold text-slate-700 block mb-1.5">Post Format</label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: 'article', label: 'Descriptive', icon: FileText },
                    { id: 'photo', label: 'Photo', icon: ImageIcon },
                    { id: 'video', label: 'Video', icon: Video },
                    { id: 'audio', label: 'Audio', icon: Mic }
                  ].map(fmt => {
                    const Icon = fmt.icon;
                    return (
                      <button
                        type="button"
                        key={fmt.id}
                        onClick={() => setPostMediaType(fmt.id)}
                        className={`p-2.5 rounded-xl border font-bold flex flex-col items-center gap-1 transition ${
                          postMediaType === fmt.id
                            ? 'bg-[#5A4BDA] text-white border-[#5A4BDA]'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{fmt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {postMediaType !== 'article' && (
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Upload {postMediaType.toUpperCase()} File
                    </label>
                    <input
                      type="file"
                      accept={postMediaType === 'photo' ? 'image/*' : postMediaType === 'video' ? 'video/*' : 'audio/*'}
                      onChange={(e) => setPostMediaFile(e.target.files?.[0] || null)}
                      className="w-full text-[11px] bg-white border border-slate-200 rounded-xl p-2"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Or Paste {postMediaType.toUpperCase()} / YouTube URL
                    </label>
                    <input
                      type="url"
                      placeholder={postMediaType === 'video' ? 'https://youtube.com/watch?v=... or .mp4 URL' : 'https://...'}
                      value={postMediaUrl}
                      onChange={(e) => setPostMediaUrl(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#5A4BDA]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="font-bold text-slate-700 block mb-1">Headline / Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Union Budget Highlights & Exam Brief"
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#5A4BDA]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Category</label>
                  <select
                    value={postCategory}
                    onChange={(e) => setPostCategory(e.target.value)}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 font-semibold"
                  >
                    {['Polity', 'Economy', 'Science & Tech', 'History', 'Geography', 'Environment', 'Exam Strategy', 'General'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Section</label>
                  <select
                    value={postPeriod}
                    onChange={(e) => setPostPeriod(e.target.value)}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 font-semibold"
                  >
                    {['Community', 'Daily', 'Weekly', 'Monthly', 'Editorials'].map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Descriptive News / Content *</label>
                <textarea
                  rows="4"
                  required
                  placeholder="Write your full descriptive news, explanation, or summary..."
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#5A4BDA]"
                />
              </div>

              <button
                type="submit"
                disabled={publishing}
                className="w-full py-3 bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold rounded-xl transition flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{publishing ? 'Publishing...' : 'Publish to NEWS & MEDIA'}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Full Reader + Messaging Modal */}
      {selectedArticle && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="relative bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100 p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-xs font-bold uppercase tracking-wider bg-zinc-900 text-white px-2.5 py-1 rounded-md">
                {selectedArticle.category} • {(selectedArticle.mediaType || 'article').toUpperCase()} • {selectedArticle.date}
              </span>
              <button
                onClick={() => setSelectedArticle(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
                {selectedArticle.title}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                By <strong>{selectedArticle.author}</strong> ({selectedArticle.authorRole || 'Editorial Desk'}) • {selectedArticle.readTime}
              </p>
            </div>

            {renderMediaPreview(selectedArticle, false) || (
              <img
                src={selectedArticle.image}
                alt={selectedArticle.title}
                className="w-full h-48 sm:h-60 rounded-2xl object-cover"
              />
            )}

            <div className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {selectedArticle.content}
            </div>

            {/* Live Messaging / Discussion on this Post */}
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-[#5A4BDA]" />
                <span>Discussion &amp; Messages ({articleComments.length})</span>
              </h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {articleComments.length === 0 ? (
                  <p className="text-xs text-slate-400">No messages yet. Start the discussion below!</p>
                ) : (
                  articleComments.map(c => (
                    <div key={c.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                      <div className="font-bold text-slate-900">
                        {c.sender_name}{' '}
                        <span className="text-[10px] font-semibold text-[#5A4BDA] bg-indigo-50 px-1.5 py-0.5 rounded ml-1">
                          {c.sender_role}
                        </span>
                      </div>
                      <p className="text-slate-700">{c.message}</p>
                    </div>
                  ))
                )}
              </div>
              <form onSubmit={handleSendNewsComment} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Write a message or question on this news..."
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  className="flex-1 text-xs px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-[#5A4BDA]"
                />
                <button
                  type="submit"
                  className="bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
