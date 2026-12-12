import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import CompactFilterBar from '../components/CompactFilterBar';
import { ALL_EXAMS_FLAT, getSubjectsForExam, matchesTrack } from '../constants/exams';
import {
  Folder,
  Download,
  Lock,
  ArrowLeft,
  FileText,
  Sparkles,
  CheckCircle2
} from 'lucide-react';

const FOLDER_COLORS = [
  'text-blue-500 bg-blue-50 border-blue-100',
  'text-violet-500 bg-violet-50 border-violet-100',
  'text-emerald-500 bg-emerald-50 border-emerald-100',
  'text-amber-500 bg-amber-50 border-amber-100',
  'text-rose-500 bg-rose-50 border-rose-100',
  'text-cyan-500 bg-cyan-50 border-cyan-100',
  'text-indigo-500 bg-indigo-50 border-indigo-100',
  'text-orange-500 bg-orange-50 border-orange-100'
];

export default function PyqsPage() {
  const { user, openCheckout, paymentModalOpen, navigate, showToast, targetTrack } = useApp();

  const [allPyqs, setAllPyqs] = useState([]);
  const [adminCategories, setAdminCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFolderExam, setSelectedFolderExam] = useState(null); // null = show folder grid + recent, or string = exam folder

  // Compact Filter & Sort state
  const [searchQuery, setSearchQuery] = useState('');
  const [examFilter, setExamFilter] = useState('All Exams');
  const [subjectFilter, setSubjectFilter] = useState('All Subjects');
  const [priceFilter, setPriceFilter] = useState('all'); // 'all' | 'free' | 'paid'
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'year-desc' | 'price-asc'

  const fetchPyqs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (user?.email) params.set('email', user.email);
      const [pyqRes, catRes] = await Promise.all([
        fetch(`/api/pyqs?${params.toString()}`),
        fetch('/api/pyq-categories')
      ]);
      const data = await pyqRes.json();
      const catData = await catRes.json();
      setAllPyqs(data.pyqs || []);
      setAdminCategories(catData.categories || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!paymentModalOpen) {
      fetchPyqs();
    }
  }, [user?.email, paymentModalOpen]);

  // Folder counts from Admin-managed PYQ Categories (filtered by active Target Track)
  const folderList = useMemo(() => {
    const counts = {};
    const baseCats = adminCategories.length > 0 ? adminCategories.map(c => c.name) : ALL_EXAMS_FLAT;
    baseCats.forEach((ex) => {
      if (!targetTrack || targetTrack === 'all' || matchesTrack(ex, targetTrack)) {
        counts[ex] = 0;
      }
    });
    allPyqs.forEach((p) => {
      const ex = p.exam || 'General';
      if (counts[ex] !== undefined || targetTrack === 'all' || matchesTrack(ex, targetTrack)) {
        counts[ex] = (counts[ex] || 0) + 1;
      }
    });
    return Object.entries(counts).map(([name, count], idx) => ({
      name,
      count,
      colorClass: FOLDER_COLORS[idx % FOLDER_COLORS.length]
    }));
  }, [allPyqs, adminCategories, targetTrack]);

  const activeExam = selectedFolderExam || examFilter;

  const filteredPyqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = allPyqs.filter((p) => {
      if (activeExam === 'All Exams' && targetTrack && targetTrack !== 'all') {
        if (!matchesTrack(`${p.exam || ''} ${p.title || ''}`, targetTrack)) return false;
      }
      if (activeExam !== 'All Exams' && String(p.exam || '').toLowerCase() !== activeExam.toLowerCase()) {
        if (!String(p.exam || '').toLowerCase().includes(activeExam.toLowerCase())) return false;
      }
      if (subjectFilter !== 'All Subjects' && String(p.subject || '').toLowerCase() !== subjectFilter.toLowerCase()) {
        return false;
      }
      if (priceFilter === 'free' && Number(p.price || 0) > 0) return false;
      if (priceFilter === 'paid' && Number(p.price || 0) === 0) return false;
      if (!q) return true;
      return (
        String(p.title || '').toLowerCase().includes(q) ||
        String(p.exam || '').toLowerCase().includes(q) ||
        String(p.subject || '').toLowerCase().includes(q) ||
        String(p.year || '').includes(q)
      );
    });
    if (sortBy === 'year-desc') list = [...list].sort((a, b) => Number(b.year || 0) - Number(a.year || 0));
    else if (sortBy === 'price-asc') list = [...list].sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    return list;
  }, [allPyqs, activeExam, subjectFilter, priceFilter, searchQuery, sortBy]);

  const handlePaperAction = (paper) => {
    if (paper.isPurchased || paper.isFree) {
      window.open(`/api/pyqs/${paper.id}/download`, '_blank');
      showToast(`Downloading ${paper.title}...`);
      return;
    }
    if (!user) {
      showToast('Please sign in to unlock this PYQ paper', 'error');
      navigate('login');
      return;
    }
    if (paper.requiresSubscription) {
      showToast('This PYQ requires an active Student Subscription Pass! Redirecting to Subscriptions...', 'info');
      navigate('profile');
      return;
    }
    openCheckout({
      id: paper.id,
      title: `PYQ Paper: ${paper.title}`,
      amount: Number(paper.price),
      type: 'pyq'
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8 text-slate-900">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Banner */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-[#5A4BDA] text-[11px] font-extrabold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>PW-Style PYQ Portal • School Boards to PG &amp; Competitive</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#1B2124]">
              Previous Year Question Papers (Free &amp; Paid PDFs)
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
              Browse exam folders from Class 10/12 Boards to JEE, NEET, UPSC, GATE, IIT JAM &amp; University PG exams. Download PDFs cleanly for offline practice.
            </p>
          </div>
          {selectedFolderExam && (
            <button
              onClick={() => {
                setSelectedFolderExam(null);
                setExamFilter('All Exams');
              }}
              className="px-4 py-2.5 rounded-xl bg-zinc-950 text-white text-xs font-bold hover:bg-black transition flex items-center gap-1.5 self-start"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All Exam Folders</span>
            </button>
          )}
        </div>

        {/* Compact Filter & Sort Toolbar */}
        <CompactFilterBar
          search={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search PYQ papers by title, year (e.g. 2024), exam, or subject..."
          exam={activeExam}
          onExamChange={(val) => {
            setSelectedFolderExam(val === 'All Exams' ? null : val);
            setExamFilter(val);
            if (!getSubjectsForExam(val).includes(subjectFilter)) {
              setSubjectFilter('All Subjects');
            }
          }}
          extraFilters={[
            {
              label: 'Subject',
              value: subjectFilter,
              onChange: setSubjectFilter,
              options: getSubjectsForExam(activeExam).map((s) => ({ value: s, label: s }))
            },
            {
              label: 'Pricing',
              value: priceFilter,
              onChange: setPriceFilter,
              options: [
                { value: 'all', label: 'All (Free & Paid)' },
                { value: 'free', label: 'Free PDFs Only' },
                { value: 'paid', label: 'Paid Bundles Only' }
              ]
            }
          ]}
          sort={sortBy}
          onSortChange={setSortBy}
          sortOptions={[
            { value: 'newest', label: 'Sort: Latest Uploaded' },
            { value: 'year-desc', label: 'Year: Newest First' },
            { value: 'price-asc', label: 'Price: Low to High' }
          ]}
          hasActiveFilters={activeExam !== 'All Exams' || subjectFilter !== 'All Subjects' || priceFilter !== 'all' || searchQuery.trim() !== ''}
          onReset={() => {
            setSelectedFolderExam(null);
            setExamFilter('All Exams');
            setSubjectFilter('All Subjects');
            setPriceFilter('all');
            setSearchQuery('');
            setSortBy('newest');
          }}
        />

        {/* Step 1: Folder Grid (Shown when no specific folder is open and search is empty) */}
        {!selectedFolderExam && examFilter === 'All Exams' && !searchQuery.trim() && (
          <div className="space-y-3">
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-500">
              Browse by Exam &amp; Degree Folder ({folderList.length})
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
              {folderList.map((folder) => (
                <button
                  key={folder.name}
                  type="button"
                  onClick={() => {
                    setSelectedFolderExam(folder.name);
                    setExamFilter(folder.name);
                  }}
                  className="bg-white rounded-2xl border border-slate-200/90 hover:border-[#5A4BDA] hover:shadow-md p-5 text-center transition flex flex-col items-center justify-center gap-2 group"
                >
                  <div className={`w-11 h-11 rounded-2xl border flex items-center justify-center ${folder.colorClass} group-hover:scale-105 transition`}>
                    <Folder className="w-6 h-6 fill-current" />
                  </div>
                  <div className="text-xs sm:text-sm font-extrabold text-slate-900 line-clamp-1">{folder.name}</div>
                  <div className="text-[11px] font-semibold text-slate-500">{folder.count} Papers</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: PW-Style Alternating Cream & Deep Navy Question Paper Rows */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-black text-slate-900">
              {selectedFolderExam ? `${selectedFolderExam} Question Papers` : 'All Available Question Paper PDFs'} ({filteredPyqs.length})
            </h2>
            <span className="text-xs text-slate-500 font-medium">Instant PDF Download</span>
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs text-slate-500">Loading PYQ Question Papers...</div>
          ) : filteredPyqs.length === 0 ? (
            <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center space-y-2">
              <FileText className="w-10 h-10 text-slate-300 mx-auto" />
              <div className="text-sm font-extrabold text-slate-800">No Question Papers uploaded in this filter yet</div>
              <p className="text-xs text-slate-500">Admin can upload Free or Paid PYQ PDFs for any exam from Admin Portal → PYQs.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredPyqs.map((paper, idx) => {
                const isDarkRow = idx % 2 === 1;
                const isUnlocked = paper.isPurchased || paper.isFree;
                return (
                  <div
                    key={paper.id}
                    className={`rounded-2xl px-5 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border transition shadow-2xs ${
                      isDarkRow
                        ? 'bg-[#0F2537] text-white border-[#1B3A54]'
                        : 'bg-[#FAF7F0] text-[#1B2124] border-[#EFE8D8]'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`text-sm sm:text-base font-extrabold ${isDarkRow ? 'text-white' : 'text-[#1B2124]'}`}>
                          {paper.title}
                        </span>
                        <span
                          className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                            paper.isFree
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : isUnlocked
                                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-400/30'
                                : paper.requiresSubscription
                                  ? 'bg-violet-500/20 text-violet-400 border border-violet-500/30'
                                  : 'bg-amber-500/20 text-amber-500 border border-amber-500/30'
                          }`}
                        >
                          {paper.isFree ? 'FREE' : isUnlocked ? 'UNLOCKED' : paper.requiresSubscription ? 'SUBSCRIPTION LOCKED' : `₹${paper.price}`}
                        </span>
                      </div>
                      <p className={`text-xs ${isDarkRow ? 'text-slate-300' : 'text-slate-600'}`}>
                        {paper.exam} • {paper.subject} • {paper.year} ({paper.stage || 'Paper'}) • {paper.fileSize || 'PDF'} — Study offline anytime
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handlePaperAction(paper)}
                      className={`px-5 py-2.5 rounded-xl text-xs font-extrabold transition flex items-center justify-center gap-1.5 shrink-0 ${
                        isDarkRow
                          ? 'bg-white hover:bg-slate-100 text-[#0F2537]'
                          : 'bg-[#1B2124] hover:bg-black text-white'
                      }`}
                    >
                      {isUnlocked ? (
                        <>
                          <Download className="w-3.5 h-3.5" />
                          <span>Download PDF</span>
                        </>
                      ) : paper.requiresSubscription ? (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          <span>Unlock with Pass</span>
                        </>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          <span>Unlock ₹{paper.price}</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
