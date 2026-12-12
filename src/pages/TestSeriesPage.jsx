import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import CompactFilterBar from '../components/CompactFilterBar';
import { matchesTrack } from '../constants/exams';
import {
  FileText,
  Clock,
  Award,
  CheckCircle2,
  XCircle,
  Lock,
  Play,
  ArrowLeft,
  Sparkles,
  RotateCcw
} from 'lucide-react';

const EXAM_FILTERS = [
  'All Exams',
  'UPSC CSE',
  'JEE Main & Adv',
  'NEET UG',
  'SSC CGL',
  'Banking',
  'Defense',
  'IIT JAM',
  'GATE',
  'Boards & Foundation'
];

export default function TestSeriesPage() {
  const { user, openCheckout, paymentModalOpen, navigate, showToast, targetTrack } = useApp();

  const [selectedExam, setSelectedExam] = useState('All Exams');
  const [searchQuery, setSearchQuery] = useState('');
  const [priceFilter, setPriceFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [seriesList, setSeriesList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Selected Series -> Papers View
  const [activeSeries, setActiveSeries] = useState(null);
  const [papers, setPapers] = useState([]);
  const [papersLoading, setPapersLoading] = useState(false);

  // Active Exam Runner View
  const [activePaper, setActivePaper] = useState(null);
  const [answers, setAnswers] = useState({});
  const [timeLeftSec, setTimeLeftSec] = useState(0);
  const [examResult, setExamResult] = useState(null);

  const fetchSeries = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedExam !== 'All Exams') params.set('exam', selectedExam);
      if (user?.email) params.set('email', user.email);
      const res = await fetch(`/api/test-series?${params.toString()}`);
      const data = await res.json();
      setSeriesList(data.series || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!paymentModalOpen) {
      fetchSeries();
    }
  }, [selectedExam, user?.email, paymentModalOpen]);

  const filteredSeries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = seriesList.filter((s) => {
      if (selectedExam === 'All Exams' && targetTrack && targetTrack !== 'all') {
        if (!matchesTrack(`${s.exam || ''} ${s.title || ''}`, targetTrack)) return false;
      }
      if (priceFilter === 'free' && Number(s.price) > 0) return false;
      if (priceFilter === 'paid' && Number(s.price) === 0) return false;
      if (!q) return true;
      return (
        String(s.title || '').toLowerCase().includes(q) ||
        String(s.exam || '').toLowerCase().includes(q) ||
        String(s.description || '').toLowerCase().includes(q)
      );
    });
    if (sortBy === 'price-asc') list = [...list].sort((a, b) => Number(a.price) - Number(b.price));
    else if (sortBy === 'price-desc') list = [...list].sort((a, b) => Number(b.price) - Number(a.price));
    else if (sortBy === 'papers') list = [...list].sort((a, b) => Number(b.papersCount || 0) - Number(a.papersCount || 0));
    return list;
  }, [seriesList, searchQuery, priceFilter, sortBy]);

  const handleOpenSeries = async (series) => {
    if (!series.isPurchased) {
      if (!user) {
        showToast('Please sign in to purchase this Test Series', 'error');
        navigate('login');
        return;
      }
      openCheckout({
        id: series.id,
        title: `Test Series: ${series.title}`,
        amount: series.price,
        type: 'test_series'
      });
      return;
    }

    setActiveSeries(series);
    setActivePaper(null);
    setExamResult(null);
    setPapersLoading(true);
    try {
      const res = await fetch(`/api/test-series/${series.id}/papers`);
      const data = await res.json();
      setPapers(data.papers || []);
    } catch {
      showToast('Could not load test papers', 'error');
    } finally {
      setPapersLoading(false);
    }
  };

  const handleStartPaper = (paper) => {
    setActivePaper(paper);
    setAnswers({});
    setExamResult(null);
    setTimeLeftSec((paper.duration_minutes || 30) * 60);
  };

  useEffect(() => {
    if (!activePaper || examResult || timeLeftSec <= 0) return;
    const t = setInterval(() => {
      setTimeLeftSec((prev) => {
        if (prev <= 1) {
          handleSubmitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [activePaper?.id, examResult]);

  const handleSubmitExam = async () => {
    if (!activePaper) return;
    const totalSec = (activePaper.duration_minutes || 30) * 60;
    const spent = Math.max(1, totalSec - timeLeftSec);
    try {
      const res = await fetch(`/api/test-papers/${activePaper.id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userEmail: user?.email || '',
          userName: user?.name || 'Student',
          answers,
          timeSpentSec: spent
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setExamResult(data);
        showToast(`Exam submitted! Score: ${data.score}/${data.totalMarks}`);
      }
    } catch {
      showToast('Could not submit exam', 'error');
    }
  };

  const formatTimer = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* EXAM RUNNER VIEW */}
        {activePaper ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <button
                  onClick={() => { setActivePaper(null); setExamResult(null); }}
                  className="text-xs font-bold text-[#5A4BDA] hover:underline flex items-center gap-1 mb-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to {activeSeries?.title}</span>
                </button>
                <h2 className="text-xl font-black text-slate-900">{activePaper.title}</h2>
                <p className="text-xs text-slate-500">
                  {activePaper.exam} • {activePaper.questions?.length || 0} Questions • +{activePaper.marks_per_question} / -{activePaper.negative_marks} Marks
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="px-4 py-2 rounded-xl bg-zinc-950 text-amber-300 font-mono text-sm font-black flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>{formatTimer(timeLeftSec)}</span>
                </div>
                {!examResult && (
                  <button
                    onClick={handleSubmitExam}
                    className="px-5 py-2.5 bg-[#0F766E] hover:bg-teal-800 text-white rounded-xl text-xs font-bold"
                  >
                    Submit Test
                  </button>
                )}
              </div>
            </div>

            {examResult && (
              <div className="p-5 rounded-2xl bg-gradient-to-r from-zinc-950 to-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <Award className="w-10 h-10 text-amber-300 shrink-0" />
                  <div>
                    <div className="text-xs text-zinc-400 font-bold uppercase">Test Scorecard</div>
                    <div className="text-xl font-black">
                      Score: {examResult.score} / {examResult.totalMarks} ({examResult.accuracy}% Accuracy)
                    </div>
                    <div className="text-xs text-zinc-300 mt-0.5">
                      Correct: {examResult.correct} • Wrong: {examResult.wrong} • Skipped: {examResult.skipped}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => handleStartPaper(activePaper)}
                  className="px-4 py-2 bg-white/15 hover:bg-white/25 rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retake Paper</span>
                </button>
              </div>
            )}

            <div className="space-y-4">
              {(activePaper.questions || []).map((q, qIdx) => {
                const chosen = answers[qIdx];
                return (
                  <div key={qIdx} className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
                    <div className="text-xs sm:text-sm font-bold text-slate-900">
                      Q{qIdx + 1}. {q.question}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {(q.options || []).map((opt, oIdx) => {
                        const isPicked = chosen === oIdx;
                        const isRight = Number(q.correctAnswerIndex) === oIdx;
                        let cls = 'bg-white border-slate-200 text-slate-700 hover:border-[#5A4BDA]';
                        if (examResult) {
                          if (isRight) cls = 'bg-teal-50 border-[#0F766E] text-teal-900 font-bold';
                          else if (isPicked) cls = 'bg-rose-50 border-rose-400 text-rose-800';
                        } else if (isPicked) {
                          cls = 'bg-indigo-50 border-[#5A4BDA] text-[#4938C7] font-bold';
                        }
                        return (
                          <button
                            key={oIdx}
                            disabled={Boolean(examResult)}
                            onClick={() => setAnswers(prev => ({ ...prev, [qIdx]: oIdx }))}
                            className={`text-left p-3 rounded-xl border text-xs transition flex items-center justify-between ${cls}`}
                          >
                            <span><strong className="mr-1.5">{String.fromCharCode(65 + oIdx)}.</strong> {opt}</span>
                            {examResult && isRight && <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0" />}
                            {examResult && isPicked && !isRight && <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                    {examResult && q.explanation && (
                      <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-700">
                        <strong className="text-[#0F766E]">Solution:</strong> {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : activeSeries ? (
          /* SERIES PAPERS LIST VIEW */
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <button
                  onClick={() => setActiveSeries(null)}
                  className="text-xs font-bold text-[#5A4BDA] hover:underline flex items-center gap-1 mb-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>All Test Series</span>
                </button>
                <h2 className="text-xl font-black text-slate-900">{activeSeries.title}</h2>
                <p className="text-xs text-slate-500">{activeSeries.exam} • {papers.length} Test Papers</p>
              </div>
            </div>

            {papersLoading ? (
              <div className="py-12 text-center text-xs text-slate-500">Loading test papers...</div>
            ) : papers.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                No test papers published in this series yet. Admin can create papers in Admin Portal → Test Series.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {papers.map((p) => (
                  <div key={p.id} className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-sm font-extrabold text-slate-900">{p.title}</div>
                      <div className="text-xs text-slate-500">
                        {p.questions?.length || 0} Qs • {p.duration_minutes} mins • {p.totalMarks} Marks
                      </div>
                    </div>
                    <button
                      onClick={() => handleStartPaper(p)}
                      className="px-4 py-2.5 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Start Test</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* TEST SERIES CATALOG VIEW */
          <>
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-2xs space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-[#5A4BDA] text-[11px] font-black uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>StudySaathi All-India Test Series</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-[#1B2124]">
                Exam-Targeted Test Series &amp; Mock Papers
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
                Practice full-length mock tests across UPSC, JEE, NEET, SSC, Banking, GATE, and Boards with real negative marking and instant solutions.
              </p>
            </div>

            {/* Compact Filter & Sort Toolbar */}
            <CompactFilterBar
              search={searchQuery}
              onSearchChange={setSearchQuery}
              searchPlaceholder="Search test series by title, exam (Boards, JEE, NEET, UPSC, GATE)..."
              exam={selectedExam}
              onExamChange={setSelectedExam}
              extraFilters={[
                {
                  label: 'Pricing',
                  value: priceFilter,
                  onChange: setPriceFilter,
                  options: [
                    { value: 'all', label: 'All Pricing' },
                    { value: 'free', label: 'Free Series' },
                    { value: 'paid', label: 'Paid Series' }
                  ]
                }
              ]}
              sort={sortBy}
              onSortChange={setSortBy}
              sortOptions={[
                { value: 'newest', label: 'Sort: Newest' },
                { value: 'price-asc', label: 'Price: Low to High' },
                { value: 'price-desc', label: 'Price: High to Low' },
                { value: 'papers', label: 'Most Papers' }
              ]}
              hasActiveFilters={selectedExam !== 'All Exams' || searchQuery.trim() !== '' || priceFilter !== 'all' || sortBy !== 'newest'}
              onReset={() => {
                setSelectedExam('All Exams');
                setSearchQuery('');
                setPriceFilter('all');
                setSortBy('newest');
              }}
            />

            {loading ? (
              <div className="py-16 text-center text-xs text-slate-500">Loading Test Series...</div>
            ) : filteredSeries.length === 0 ? (
              <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center space-y-2">
                <FileText className="w-10 h-10 text-slate-300 mx-auto" />
                <div className="text-sm font-extrabold text-slate-800">No Test Series found for "{selectedExam}"</div>
                <p className="text-xs text-slate-500">Try resetting filters or ask Admin to publish new Test Series.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredSeries.map((series) => (
                  <div
                    key={series.id}
                    className="bg-white rounded-2xl border border-slate-200 hover:border-[#5A4BDA] hover:shadow-md transition overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative h-40 bg-zinc-900 overflow-hidden">
                        <img
                          src={series.image_url || 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=600&q=80'}
                          alt={series.title}
                          className="w-full h-full object-cover opacity-85"
                        />
                        <div className="absolute top-3 left-3 flex items-center gap-1.5">
                          <span className="bg-[#5A4BDA] text-white text-[10px] font-black uppercase px-2.5 py-0.5 rounded">
                            {series.exam}
                          </span>
                          <span className="bg-zinc-950/90 text-amber-300 text-[10px] font-black uppercase px-2.5 py-0.5 rounded">
                            {series.badge}
                          </span>
                        </div>
                      </div>

                      <div className="p-5 space-y-2">
                        <h3 className="text-base font-extrabold text-slate-900">{series.title}</h3>
                        <p className="text-xs text-slate-500 line-clamp-2">{series.description}</p>
                        <div className="text-xs font-bold text-[#0F766E] pt-1">
                          {series.papersCount || 0} Mock Test Papers Included
                        </div>
                      </div>
                    </div>

                    <div className="p-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div>
                        <div className="text-lg font-black text-zinc-950">
                          {series.price === 0 ? 'FREE' : `₹${series.price}`}
                          {series.original_price && series.original_price > series.price && (
                            <span className="text-xs text-slate-400 line-through font-normal ml-1.5">
                              ₹{series.original_price}
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => handleOpenSeries(series)}
                        className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                          series.isPurchased
                            ? 'bg-[#0F766E] hover:bg-teal-800 text-white'
                            : 'bg-[#5A4BDA] hover:bg-[#4938C7] text-white'
                        }`}
                      >
                        {series.isPurchased ? (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            <span>Open Tests</span>
                          </>
                        ) : (
                          <>
                            <Lock className="w-3.5 h-3.5" />
                            <span>Buy Series</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
