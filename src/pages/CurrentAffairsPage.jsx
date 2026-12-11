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
  X
} from 'lucide-react';

export default function CurrentAffairsPage() {
  const { user, showToast } = useApp();

  const [activeTab, setActiveTab] = useState('All'); // 'All' | 'Daily' | 'Weekly' | 'Monthly' | 'Editorials' | 'Community'
  const [articles, setArticles] = useState([]);
  const [highlights, setHighlights] = useState([]);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savedArticles, setSavedArticles] = useState({});

  // Publish Newsletter Modal
  const [isPublishOpen, setIsPublishOpen] = useState(false);
  const [postTitle, setPostTitle] = useState('');
  const [postCategory, setPostCategory] = useState('Polity');
  const [postPeriod, setPostPeriod] = useState('Community');
  const [postExcerpt, setPostExcerpt] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postPointers, setPostPointers] = useState('');
  const [postMainsQ, setPostMainsQ] = useState('');
  const [guestAuthor, setGuestAuthor] = useState('');
  const [publishing, setPublishing] = useState(false);

  // Subscribe Newsletter
  const [subEmail, setSubEmail] = useState(user?.email || '');
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    fetchNewsletter();
  }, []);

  const fetchNewsletter = async () => {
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

  const handlePublishPost = async (e) => {
    e.preventDefault();
    if (!postTitle.trim() || !postContent.trim()) {
      showToast('Please enter both a Newsletter title and content', 'error');
      return;
    }
    setPublishing(true);
    try {
      const pointers = postPointers
        .split('\n')
        .map(s => s.trim())
        .filter(Boolean);

      const res = await fetch('/api/current-affairs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: postTitle,
          category: postCategory,
          period: postPeriod,
          excerpt: postExcerpt,
          content: postContent,
          prelimsPointers: pointers,
          mainsQuestion: postMainsQ,
          author: user?.name || guestAuthor.trim() || 'Community Contributor',
          authorRole: user?.role === 'admin' ? 'Admin' : user?.role === 'mentor' ? 'Mentor' : 'Student',
          authorEmail: user?.email || ''
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showToast(data.error || 'Could not publish newsletter post', 'error');
        return;
      }
      if (data.article) {
        setArticles(prev => [data.article, ...prev]);
      } else {
        fetchNewsletter();
      }
      showToast('Newsletter post published live!');
      setIsPublishOpen(false);
      setPostTitle('');
      setPostExcerpt('');
      setPostContent('');
      setPostPointers('');
      setPostMainsQ('');
    } catch {
      showToast('Network error publishing newsletter', 'error');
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
        showToast(data.message || 'Subscribed to StudySaathi Newsletter!');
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
      showToast(next[id] ? 'Newsletter post bookmarked' : 'Bookmark removed', 'info');
      return next;
    });
  };

  const filteredArticles = articles.filter(a => {
    if (activeTab === 'All') return true;
    return (a.period || 'Daily').toLowerCase() === activeTab.toLowerCase();
  });

  const handleDownloadCompilation = () => {
    const list = filteredArticles.length > 0 ? filteredArticles : articles;
    if (list.length === 0) {
      showToast('No newsletter posts available to download yet', 'info');
      return;
    }
    const text = [
      'STUDYSAATHI NEWSLETTER DIGEST',
      `Generated: ${new Date().toLocaleDateString('en-IN')}`,
      '========================================',
      ...list.map(a => [
        `\n[${a.category}] ${a.title}`,
        `By ${a.author} (${a.authorRole || 'Contributor'}) • ${a.date}`,
        a.content || a.excerpt || '',
        a.prelimsPointers?.length ? `Key Facts:\n${a.prelimsPointers.map(p => `  • ${p}`).join('\n')}` : '',
        a.mainsQuestion ? `Practice Question: ${a.mainsQuestion}` : ''
      ].join('\n'))
    ].join('\n');

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `StudySaathi_Newsletter_${activeTab}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded Newsletter Digest!');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

      {/* Header & Publish CTA */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-[#5A4BDA] text-xs font-bold uppercase tracking-wider mb-1">
            <Newspaper className="w-4 h-4" />
            <span>StudySaathi Open Newsletter</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Newsletter &amp; Exam Briefs
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Official Admin dispatches, student insights, mentor notes, and daily exam briefs — open for everyone to publish &amp; read.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-semibold overflow-x-auto">
            {['All', 'Daily', 'Weekly', 'Monthly', 'Editorials', 'Community'].map(tab => (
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
            <span>Publish Post</span>
          </button>
        </div>
      </div>

      {/* Date & Count Bar */}
      <div className="flex items-center justify-between text-xs font-bold text-slate-700">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[#5A4BDA]" />
          <span>{new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}</span>
          <span className="text-slate-400 font-normal">• {filteredArticles.length} posts</span>
        </div>
        {activeTab !== 'All' && (
          <button onClick={() => setActiveTab('All')} className="text-[#5A4BDA] hover:underline">
            Show All Posts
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
              <span className="text-xs">Loading newsletter feed...</span>
            </div>
          ) : filteredArticles.length === 0 ? (
            <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-10 text-center space-y-3">
              <Newspaper className="w-10 h-10 text-slate-400 mx-auto" />
              <div className="text-sm font-bold text-slate-800">No posts in "{activeTab}" yet</div>
              <p className="text-xs text-slate-500">Be the first to share an insight, summary, or exam brief with the StudySaathi community!</p>
              <button
                onClick={() => setIsPublishOpen(true)}
                className="px-4 py-2 bg-[#5A4BDA] text-white rounded-xl text-xs font-bold"
              >
                + Write a Newsletter Post
              </button>
            </div>
          ) : (
            filteredArticles.map(article => (
              <div
                key={article.id}
                onClick={() => setSelectedArticle(article)}
                className="bg-white rounded-2xl border border-slate-200/90 hover:border-indigo-400 hover:shadow-md transition p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between cursor-pointer group"
              >
                <div className="flex gap-4 items-start flex-1 min-w-0">
                  <img
                    src={article.image}
                    alt={article.title}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover shrink-0 border border-slate-100 group-hover:scale-105 transition duration-300"
                  />
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-zinc-900 text-white px-2 py-0.5 rounded">
                        {article.category}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-[#4938C7]">
                        {article.period || 'Daily'}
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
                  <button
                    onClick={() => setSelectedArticle(article)}
                    className="text-xs font-bold text-[#5A4BDA] hover:text-[#4938C7] flex items-center gap-1 py-1 px-2.5 rounded-lg hover:bg-indigo-50 transition"
                  >
                    <span>Read</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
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
                <span>Download Newsletter Digest</span>
              </button>
            </div>
          </div>

          {/* Real Newsletter Subscription Card */}
          <form onSubmit={handleSubscribe} className="bg-zinc-950 text-white rounded-3xl border border-zinc-800 p-6 space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-zinc-900 border border-zinc-700 text-indigo-400 flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Subscribe to StudySaathi Newsletter</h4>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                Get curated exam briefs, NCERT summaries, and community insights delivered straight to your inbox.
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

      {/* Publish Newsletter Modal */}
      {isPublishOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="relative bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-100 p-6 sm:p-7 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#5A4BDA]" />
                <span>Publish to StudySaathi Newsletter</span>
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

              <div>
                <label className="font-bold text-slate-700 block mb-1">Headline / Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. RBI Monetary Policy Highlights & Exam Takeaways"
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#5A4BDA]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Subject / Category</label>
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
                  <label className="font-bold text-slate-700 block mb-1">Edition Type</label>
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
                <label className="font-bold text-slate-700 block mb-1">Short Summary (Optional)</label>
                <input
                  type="text"
                  placeholder="1-line summary shown in the newsletter feed"
                  value={postExcerpt}
                  onChange={(e) => setPostExcerpt(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-[#5A4BDA]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Full Newsletter Content *</label>
                <textarea
                  rows="4"
                  required
                  placeholder="Write your full analysis, study notes, or exam update..."
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#5A4BDA]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Key Pointers (1 per line, optional)</label>
                <textarea
                  rows="2"
                  placeholder="Point 1&#10;Point 2"
                  value={postPointers}
                  onChange={(e) => setPostPointers(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-[#5A4BDA]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Practice Question (Optional)</label>
                <input
                  type="text"
                  placeholder="Add a Mains or analytical question for readers..."
                  value={postMainsQ}
                  onChange={(e) => setPostMainsQ(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-[#5A4BDA]"
                />
              </div>

              <button
                type="submit"
                disabled={publishing}
                className="w-full py-3 bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold rounded-xl transition flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{publishing ? 'Publishing...' : 'Publish Newsletter Post Live'}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Full Article Reader Modal */}
      {selectedArticle && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="relative bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100 p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-xs font-bold uppercase tracking-wider bg-zinc-900 text-white px-2.5 py-1 rounded-md">
                {selectedArticle.category} • {selectedArticle.date}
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

            <img
              src={selectedArticle.image}
              alt={selectedArticle.title}
              className="w-full h-48 sm:h-60 rounded-2xl object-cover"
            />

            <div className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {selectedArticle.content}
            </div>

            {selectedArticle.prelimsPointers && selectedArticle.prelimsPointers.length > 0 && (
              <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-4 space-y-2">
                <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-wider">
                  Key Takeaways
                </h4>
                <ul className="text-xs text-zinc-700 space-y-1.5">
                  {selectedArticle.prelimsPointers.map((ptr, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-[#5A4BDA] font-bold">•</span>
                      <span>{ptr}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {selectedArticle.mainsQuestion && (
              <div className="bg-indigo-50/70 border border-indigo-200/80 rounded-2xl p-4 space-y-2">
                <h4 className="text-xs font-bold text-indigo-950 uppercase tracking-wider">
                  Practice Question
                </h4>
                <p className="text-xs text-zinc-950 font-medium italic">
                  "{selectedArticle.mainsQuestion}"
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
