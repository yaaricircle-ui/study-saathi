import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { ACADEMIC_EXAM_GROUPS, getSubjectsForExam, matchesTrack } from '../constants/exams';
import { 
  Home, 
  BookOpen, 
  FileText, 
  Calendar, 
  HelpCircle, 
  Layers, 
  ShoppingCart, 
  Wallet, 
  Search, 
  Filter, 
  Star, 
  CheckCircle, 
  Eye, 
  Upload, 
  ArrowUpDown,
  ShoppingBag
} from 'lucide-react';

export default function NotesMarketplacePage() {
  const { navigate, pageParams, addToCart, showToast, targetTrack } = useApp();
  
  const [activeTab, setActiveTab] = useState('buy'); // 'buy' | 'sell'
  const [search, setSearch] = useState(pageParams.search || '');
  const [selectedExam, setSelectedExam] = useState(pageParams.exam || 'All Exams');
  const [selectedSubject, setSelectedSubject] = useState('All Subjects');
  const [sortBy, setSortBy] = useState('Latest');
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotes();
  }, [search, selectedExam, selectedSubject, sortBy, targetTrack]);

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (selectedExam !== 'All Exams') params.append('exam', selectedExam);
      if (selectedSubject !== 'All Subjects') params.append('subject', selectedSubject);
      
      if (sortBy === 'Price: Low to High') params.append('sort', 'priceLow');
      else if (sortBy === 'Price: High to Low') params.append('sort', 'priceHigh');
      else if (sortBy === 'Highest Rated') params.append('sort', 'rating');
      else params.append('tab', 'latest');

      const res = await fetch(`/api/notes?${params.toString()}`);
      const data = await res.json();
      let loaded = data.notes || [];
      if (selectedExam === 'All Exams' && targetTrack && targetTrack !== 'all') {
        loaded = loaded.filter((n) => matchesTrack(`${n.exam || ''} ${n.title || ''}`, targetTrack));
      }
      setNotes(loaded);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const sortOptions = ['Latest', 'Highest Rated', 'Price: Low to High', 'Price: High to Low'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-zinc-900">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Sidebar Navigation (3 cols) */}
        <aside className="lg:col-span-3 bg-white rounded-2xl border border-zinc-200 p-4 shadow-2xs space-y-1">
          <div className="px-3 py-2 text-xs font-bold text-zinc-400 uppercase tracking-wider">
            Explore Portal
          </div>

          <button
            onClick={() => navigate('home')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-zinc-600 hover:text-black hover:bg-zinc-50 transition"
          >
            <Home className="w-4 h-4 text-zinc-400" />
            <span>Home</span>
          </button>

          <button
            onClick={() => navigate('notes')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-[#5A4BDA] bg-indigo-50 border-l-2 border-[#5A4BDA] transition"
          >
            <FileText className="w-4 h-4 text-[#5A4BDA]" />
            <span>Notes Marketplace</span>
          </button>

          <button
            onClick={() => navigate('study-materials')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-zinc-600 hover:text-black hover:bg-zinc-50 transition"
          >
            <BookOpen className="w-4 h-4 text-[#5A4BDA]" />
            <span>Study Materials</span>
          </button>

          <button
            onClick={() => navigate('mentors')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-zinc-600 hover:text-black hover:bg-zinc-50 transition"
          >
            <CheckCircle className="w-4 h-4 text-zinc-400" />
            <span>1-on-1 Mentors</span>
          </button>

          <button
            onClick={() => navigate('ncert')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-zinc-600 hover:text-black hover:bg-zinc-50 transition"
          >
            <BookOpen className="w-4 h-4 text-zinc-400" />
            <span>NCERT Books</span>
          </button>

          <button
            onClick={() => navigate('current-affairs')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-zinc-600 hover:text-black hover:bg-zinc-50 transition"
          >
            <Calendar className="w-4 h-4 text-zinc-400" />
            <span>News</span>
          </button>

          <button
            onClick={() => navigate('pyqs')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-zinc-600 hover:text-black hover:bg-zinc-50 transition"
          >
            <HelpCircle className="w-4 h-4 text-zinc-400" />
            <span>PYQs Repository</span>
          </button>

          <div className="pt-3 border-t border-zinc-100 my-2"></div>

          <button
            onClick={() => navigate('profile')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-zinc-600 hover:text-black hover:bg-zinc-50 transition"
          >
            <ShoppingBag className="w-4 h-4 text-zinc-400" />
            <span>My Orders</span>
          </button>

          <button
            onClick={() => navigate('profile')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-zinc-600 hover:text-black hover:bg-zinc-50 transition"
          >
            <Wallet className="w-4 h-4 text-zinc-400" />
            <span>My Wallet</span>
          </button>
        </aside>

        {/* Main Content: Notes Marketplace (9 cols) */}
        <main className="lg:col-span-9 space-y-6">
          
          {/* Header Bar with Buy Notes / Sell Notes switcher */}
          <div className="bg-white rounded-2xl border border-zinc-200 p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-zinc-900">
                Notes Marketplace
              </h1>
              <p className="text-xs text-zinc-500 mt-0.5">
                Discover peer-reviewed notes, topper handwritten summaries, and exam mindmaps
              </p>
            </div>

            {/* Switcher Buttons */}
            <div className="flex bg-zinc-100 p-1 rounded-xl">
              <button
                onClick={() => setActiveTab('buy')}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition ${
                  activeTab === 'buy' ? 'bg-[#5A4BDA] text-white shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Buy Notes
              </button>
              <button
                onClick={() => {
                  setActiveTab('sell');
                  navigate('sell-notes');
                }}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition ${
                  activeTab === 'sell' ? 'bg-[#5A4BDA] text-white shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Sell Notes
              </button>
            </div>
          </div>

          {/* Filters Bar */}
          <div className="bg-white rounded-2xl border border-zinc-200 p-4 shadow-2xs space-y-3">
            
            {/* Search Input */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notes by subject, exam, or keyword..."
                className="w-full pl-10 pr-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs sm:text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-[#5A4BDA] focus:bg-white transition"
              />
            </div>

            {/* Dropdowns Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs">
              
              {/* Exam Dropdown */}
              <div>
                <label className="text-[11px] font-bold text-zinc-600 block mb-1">Target Exam</label>
                <select
                  value={selectedExam}
                  onChange={(e) => {
                    const nextEx = e.target.value;
                    setSelectedExam(nextEx);
                    if (!getSubjectsForExam(nextEx).includes(selectedSubject)) {
                      setSelectedSubject('All Subjects');
                    }
                  }}
                  className="w-full py-2 px-3 bg-zinc-50 border border-zinc-200 rounded-xl font-semibold text-zinc-800 focus:outline-none focus:border-[#5A4BDA]"
                >
                  <option value="All Exams">All Levels &amp; Exams</option>
                  {ACADEMIC_EXAM_GROUPS.map((grp) => (
                    <optgroup key={grp.group} label={grp.group}>
                      {grp.exams.map((ex) => (
                        <option key={ex} value={ex}>{ex}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              {/* Subject Dropdown */}
              <div>
                <label className="text-[11px] font-bold text-zinc-600 block mb-1">Subject</label>
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="w-full py-2 px-3 bg-zinc-50 border border-zinc-200 rounded-xl font-semibold text-zinc-800 focus:outline-none focus:border-[#5A4BDA]"
                >
                  {getSubjectsForExam(selectedExam).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              {/* Sort By Dropdown */}
              <div>
                <label className="text-[11px] font-bold text-zinc-600 block mb-1">Sort by</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full py-2 px-3 bg-zinc-50 border border-zinc-200 rounded-xl font-semibold text-zinc-800 focus:outline-none focus:border-[#5A4BDA]"
                >
                  {sortOptions.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>

            </div>
          </div>

          {/* Notes Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {loading ? (
              <div className="col-span-full py-12 text-center text-zinc-400">
                <div className="w-8 h-8 border-2 border-[#5A4BDA] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                <span className="text-xs">Loading authentic notes...</span>
              </div>
            ) : notes.length === 0 ? (
              <div className="col-span-full py-12 text-center text-zinc-500 bg-white rounded-2xl border border-zinc-200 p-8">
                <FileText className="w-10 h-10 text-zinc-300 mx-auto mb-2" />
                <h3 className="font-bold text-sm text-zinc-900">No notes found matching your filters</h3>
                <p className="text-xs text-zinc-400 mt-1">Try resetting exam or subject filters</p>
                <button
                  onClick={() => { setSearch(''); setSelectedExam('All Exams'); setSelectedSubject('All Subjects'); }}
                  className="mt-3 text-xs text-[#5A4BDA] font-bold hover:underline"
                >
                  Reset all filters
                </button>
              </div>
            ) : (
              notes.map(note => (
                <div
                  key={note.id}
                  onClick={() => navigate('note-detail', { id: note.id })}
                  className="bg-white rounded-2xl border border-zinc-200 hover:border-zinc-400 hover:shadow-xl transition-all duration-200 overflow-hidden cursor-pointer flex flex-col justify-between group"
                >
                  {/* Thumbnail / Preview Image */}
                  <div className="relative h-44 bg-zinc-950 overflow-hidden">
                    <img
                      src={note.coverImage || 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80'}
                      onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80'; }}
                      alt={note.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <span className="absolute bottom-2.5 left-2.5 text-[10px] bg-black/90 border border-zinc-700 text-white font-bold px-2 py-0.5 rounded shadow-sm">
                      {note.exam}
                    </span>
                    <span className="absolute top-2.5 right-2.5 text-[10px] bg-black/70 backdrop-blur-md text-white font-medium px-2 py-0.5 rounded border border-white/10">
                      {note.format || 'PDF'}
                    </span>
                  </div>

                  {/* Body Content */}
                  <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-zinc-900 group-hover:text-[#5A4BDA] transition line-clamp-2 leading-snug">
                        {note.title}
                      </h4>

                      <div className="flex items-center gap-2 mt-2 text-xs text-zinc-500">
                        <img
                          src={note.authorAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(note.author || 'Faculty')}`}
                          onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(note.author || 'Faculty')}`; }}
                          alt={note.author}
                          className="w-5 h-5 rounded-full object-cover border border-zinc-200 shrink-0"
                        />
                        <span className="truncate font-medium">{note.author}</span>
                      </div>
                    </div>

                    {/* Rating & Price row */}
                    <div className="pt-2 border-t border-zinc-100 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1 text-zinc-800">
                        <Star className="w-3.5 h-3.5 fill-zinc-900 text-zinc-900" />
                        <span className="font-bold text-zinc-800">{note.rating}</span>
                        <span className="text-[10px] text-zinc-400 font-medium">({note.reviewsCount})</span>
                      </div>

                      <span className="font-black text-base text-zinc-900">
                        {note.price === 0 ? 'Free' : `₹${note.price}`}
                      </span>
                    </div>

                    {/* Add to Cart button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(note);
                      }}
                      className="w-full bg-zinc-900 hover:bg-[#5A4BDA] text-white font-bold text-xs py-2.5 rounded-xl transition shadow-xs flex items-center justify-center gap-1.5"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>Add to Cart</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

        </main>

      </div>
    </div>
  );
}
