import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Calendar, 
  Clock, 
  Share2, 
  Bookmark, 
  Download, 
  ChevronRight, 
  Sparkles, 
  ArrowRight, 
  CheckCircle, 
  BookOpen,
  X
} from 'lucide-react';

export default function CurrentAffairsPage() {
  const { showToast } = useApp();

  const [activeTab, setActiveTab] = useState('Daily'); // 'Daily' | 'Weekly' | 'Monthly' | 'Editorials'
  const [articles, setArticles] = useState([]);
  const [highlights, setHighlights] = useState([]);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savedArticles, setSavedArticles] = useState({});

  useEffect(() => {
    fetchCurrentAffairs();
  }, []);

  const fetchCurrentAffairs = async () => {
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

  const toggleBookmark = (id, e) => {
    e.stopPropagation();
    setSavedArticles(prev => {
      const next = { ...prev, [id]: !prev[id] };
      showToast(next[id] ? 'Article bookmarked for revision' : 'Bookmark removed', 'info');
      return next;
    });
  };

  const handleDownloadCompilation = () => {
    showToast('Downloading Current Affairs Daily Compilation PDF...');
    setTimeout(() => {
      showToast('Downloaded successfully!', 'success');
    }, 1200);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Header and Period Tabs matching Screenshot 1 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            Current Affairs
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Daily analysis, Prelims facts, and Mains issue-based editorials
          </p>
        </div>

        {/* Tabs: Daily, Weekly, Monthly, Editorials */}
        <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-semibold">
          {['Daily', 'Weekly', 'Monthly', 'Editorials'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg transition ${
                activeTab === tab
                  ? 'bg-zinc-950 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Date banner and View All link */}
      <div className="flex items-center justify-between text-xs font-bold text-slate-700">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[#5A4BDA]" />
          <span>25 June 2025</span>
        </div>
        <button
          onClick={() => showToast('Showing all archived current affairs')}
          className="text-[#5A4BDA] hover:underline flex items-center gap-0.5"
        >
          <span>View All</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Grid: Articles on Left, Highlights & Ticker on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Article Cards matching Screenshot 1 (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          {loading ? (
            <div className="py-12 text-center text-slate-400">
              <div className="w-8 h-8 border-2 border-[#5A4BDA] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
              <span className="text-xs">Loading latest briefs...</span>
            </div>
          ) : (
            articles.map(article => (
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
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-zinc-900 text-white px-2 py-0.5 rounded">
                        {article.category}
                      </span>
                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {article.readTime}
                      </span>
                    </div>

                    <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-[#5A4BDA] transition line-clamp-2">
                      {article.title}
                    </h3>

                    <p className="text-xs text-slate-500 line-clamp-1">
                      {article.excerpt}
                    </p>
                  </div>
                </div>

                {/* Right side actions */}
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

        {/* Right Sidebar: Today's Highlights & Info Banner (4 cols) matching Screenshot 1 */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Today's Highlights Card matching screenshot */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center justify-between">
              <span>Today's Highlights</span>
              <span className="text-[10px] bg-[#5A4BDA] text-white font-bold px-2 py-0.5 rounded-full uppercase">
                Live
              </span>
            </h3>

            <div className="space-y-3 text-xs text-slate-700">
              {highlights.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2.5 leading-snug">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#5A4BDA] mt-1.5 shrink-0" />
                  <p>{item}</p>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <button
                onClick={handleDownloadCompilation}
                className="w-full bg-slate-900 hover:bg-black text-white text-xs font-bold py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Daily PDF Summary</span>
              </button>
            </div>
          </div>

          {/* "Stay updated. Stay ahead." Banner */}
          <div className="bg-zinc-950 text-white rounded-3xl border border-zinc-800 p-6 space-y-3 relative overflow-hidden">
            <div className="w-10 h-10 rounded-2xl bg-zinc-900 border border-zinc-700 shadow-xs text-indigo-400 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>

            <div>
              <h4 className="text-sm font-bold text-white">
                Stay updated. Stay ahead.
              </h4>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                Read the latest current affairs and never miss an important update for UPSC & State PCS.
              </p>
            </div>

            <button
              onClick={() => showToast('Subscribed to daily WhatsApp and Telegram alerts!')}
              className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 hover:underline pt-1"
            >
              <span>Enable Daily Push Alerts</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>

      </div>

      {/* Full Article Reader Modal */}
      {selectedArticle && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="relative bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100 p-6 sm:p-8 animate-in fade-in zoom-in-95 space-y-6">
            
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
              <p className="text-xs text-slate-400 mt-1">
                By {selectedArticle.author} • {selectedArticle.readTime}
              </p>
            </div>

            <img
              src={selectedArticle.image}
              alt={selectedArticle.title}
              className="w-full h-48 sm:h-60 rounded-2xl object-cover"
            />

            <div className="text-xs sm:text-sm text-slate-700 leading-relaxed space-y-4">
              <p>{selectedArticle.content}</p>
            </div>

            {/* Prelims Pointers */}
            {selectedArticle.prelimsPointers && (
              <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-4 space-y-2">
                <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-wider">
                  🎯 Prelims High-Yield Facts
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

            {/* Mains Question */}
            {selectedArticle.mainsQuestion && (
              <div className="bg-indigo-50/70 border border-indigo-200/80 rounded-2xl p-4 space-y-2">
                <h4 className="text-xs font-bold text-indigo-950 uppercase tracking-wider">
                  ✍️ Mains Practice Question
                </h4>
                <p className="text-xs text-zinc-950 font-medium italic">
                  "{selectedArticle.mainsQuestion}"
                </p>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                onClick={() => {
                  showToast('Downloaded analytical note PDF');
                  setSelectedArticle(null);
                }}
                className="bg-[#5A4BDA] hover:bg-[#4938C7] text-white text-xs font-bold py-2.5 px-4 rounded-xl transition flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save to PDF</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
