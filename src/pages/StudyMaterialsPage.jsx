import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  FileText,
  Download,
  Search,
  ChevronRight,
  FolderOpen,
  BookOpen,
  Layers,
  Filter
} from 'lucide-react';

const EXAMS = ['All Exams', 'UPSC CSE', 'State PCS', 'JEE Main & Adv', 'NEET UG', 'SSC', 'Banking', 'Defense'];
const CATEGORIES = [
  'All Categories',
  'Syllabus & Blueprint',
  'Mindmaps & Flowcharts',
  'Quick Revision Notes',
  'Maps & Atlases',
  'Value Addition Materials'
];

export default function StudyMaterialsPage() {
  const { navigate, showToast } = useApp();

  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedExam, setSelectedExam] = useState('All Exams');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchMaterials = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectedExam !== 'All Exams') params.append('exam', selectedExam);
      if (selectedCategory !== 'All Categories') params.append('category', selectedCategory);
      if (searchQuery.trim()) params.append('search', searchQuery.trim());

      const res = await fetch(`/api/study-materials?${params.toString()}`);
      const data = await res.json();
      setMaterials(data.materials || []);
    } catch (err) {
      console.error(err);
      showToast('Failed to load study materials', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, [selectedExam, selectedCategory]);

  const handleDownload = (mat) => {
    setMaterials(prev => prev.map(m => m.id === mat.id ? { ...m, downloads: (m.downloads || 0) + 1 } : m));
    showToast(`Downloading "${mat.title}"...`);
    window.open(`/api/study-materials/${mat.id}/download`, '_blank');
  };

  return (
    <div className="min-h-screen bg-zinc-50 py-8 px-4 sm:px-6 lg:px-8 text-zinc-900">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Breadcrumb */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <button onClick={() => navigate('home')} className="hover:text-[#5A4BDA] font-bold">Home</button>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-bold text-zinc-900">Free Study Materials Library</span>
          </div>
          <button
            onClick={() => navigate('notes')}
            className="px-3.5 py-1.5 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-100 text-xs font-bold text-zinc-800 transition"
          >
            Browse Notes Marketplace →
          </button>
        </div>

        {/* Hero Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-[#0F3D3E] via-[#134E4A] to-[#0B2E30] text-white p-7 sm:p-10 border border-teal-900/40 relative overflow-hidden shadow-lg">
          <div className="relative z-10 max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-bold text-amber-300">
              <Layers className="w-3.5 h-3.5" />
              <span>Admin Curated Resource Repository</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
              Official Study Materials, Blueprints & Cheat Sheets
            </h1>
            <p className="text-xs sm:text-sm text-teal-50/90 leading-relaxed max-w-2xl">
              Download verified syllabus blueprints, formula compilations, chronology maps, and revision handouts directly uploaded by our academic board.
            </p>
          </div>
        </div>

        {/* Search & Filter Panel */}
        <div className="bg-white rounded-2xl border border-zinc-200 p-5 shadow-2xs space-y-4">
          <form
            onSubmit={(e) => { e.preventDefault(); fetchMaterials(); }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search study materials by topic, exam, or file title..."
                className="w-full pl-10 pr-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs font-medium focus:bg-white focus:border-[#5A4BDA] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl text-xs font-bold transition shrink-0"
            >
              Filter Materials
            </button>
          </form>

          <div className="flex flex-wrap gap-1.5 items-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3" /> Exam:
            </span>
            {EXAMS.map(ex => (
              <button
                key={ex}
                onClick={() => setSelectedExam(ex)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                  selectedExam === ex
                    ? 'bg-black text-white'
                    : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                }`}
              >
                {ex}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5 items-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mr-1">
              Category:
            </span>
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                  selectedCategory === cat
                    ? 'bg-[#5A4BDA] text-white'
                    : 'bg-zinc-50 border border-zinc-200 text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Materials Grid */}
        {loading ? (
          <div className="py-16 text-center">
            <div className="w-8 h-8 border-2 border-[#5A4BDA] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs text-zinc-500 font-semibold">Loading study materials...</p>
          </div>
        ) : materials.length === 0 ? (
          <div className="bg-white rounded-3xl border border-zinc-200 p-12 text-center space-y-3">
            <FolderOpen className="w-12 h-12 text-zinc-300 mx-auto" />
            <h3 className="text-base font-bold text-zinc-900">No Study Materials Published Yet</h3>
            <p className="text-xs text-zinc-500 max-w-md mx-auto">
              Official blueprints, syllabus PDFs, and cheat sheets uploaded from the Admin Console will appear here for instant download.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => navigate('notes')}
                className="px-4 py-2 bg-zinc-900 hover:bg-black text-white text-xs font-bold rounded-xl transition"
              >
                Explore Notes Marketplace
              </button>
              <button
                onClick={() => { setSelectedExam('All Exams'); setSelectedCategory('All Categories'); setSearchQuery(''); }}
                className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-bold rounded-xl transition"
              >
                Reset Filters
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {materials.map(mat => (
              <div
                key={mat.id}
                className="bg-white rounded-2xl border border-zinc-200 hover:border-[#5A4BDA] p-5 shadow-2xs flex flex-col justify-between space-y-4 transition"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded bg-zinc-900 text-white text-[10px] font-extrabold uppercase tracking-wider">
                      {mat.exam}
                    </span>
                    <span className="text-[11px] font-mono text-zinc-500 font-semibold">
                      {mat.file_size || 'Document'}
                    </span>
                  </div>

                  <h3 className="text-sm font-black text-zinc-950 leading-snug">
                    {mat.title}
                  </h3>

                  <div className="text-[11px] font-bold text-[#5A4BDA]">
                    {mat.category}
                  </div>

                  {mat.description && (
                    <p className="text-xs text-zinc-600 line-clamp-2 leading-relaxed">
                      {mat.description}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-zinc-100 flex items-center justify-between">
                  <div className="text-[11px] text-zinc-500 font-medium">
                    <strong className="text-zinc-900">{mat.downloads || 0}</strong> downloads
                  </div>

                  <button
                    onClick={() => handleDownload(mat)}
                    className="px-3.5 py-2 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
