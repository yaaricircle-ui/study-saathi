import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  BookOpen,
  Download,
  ChevronRight,
  ChevronLeft,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  Search,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Award,
  Clock,
  Sparkles,
  Target,
  RotateCcw,
  FileText,
  Volume2,
  VolumeX,
  BarChart3
} from 'lucide-react';

const CLASSES_LIST = [6, 7, 8, 9, 10, 11, 12];
const SUBJECTS_LIST = [
  'Polity', 'History', 'Geography', 'Economy',
  'Physics', 'Chemistry', 'Biology', 'Science',
  'Mathematics', 'Civics', 'English', 'Hindi'
];

const DIFFICULTY_CARDS = [
  {
    id: 'easy',
    title: 'Easy • Foundation',
    subtitle: 'Direct NCERT facts, definitions & basics',
    badge: 'Beginner Friendly',
    activeRing: 'border-[#0F766E] bg-teal-50/90 ring-2 ring-[#0F766E]/25',
    badgeClass: 'bg-[#0F766E] text-white'
  },
  {
    id: 'medium',
    title: 'Medium • Conceptual',
    subtitle: 'Cause-effect, comparisons & applications',
    badge: 'Standard Exam',
    activeRing: 'border-[#5A4BDA] bg-indigo-50/90 ring-2 ring-[#5A4BDA]/25',
    badgeClass: 'bg-[#5A4BDA] text-white'
  },
  {
    id: 'hard',
    title: 'Hard • Exam Pro',
    subtitle: 'UPSC / JEE / NEET multi-statement & numericals',
    badge: 'Rank Booster',
    activeRing: 'border-zinc-900 bg-zinc-100 ring-2 ring-zinc-900/20',
    badgeClass: 'bg-zinc-950 text-white'
  }
];

function getProgressKey(cls, subj, chapIdx, lvl) {
  return `${cls}-${subj}-ch${chapIdx}-${lvl}`;
}

export default function NcertViewerPage() {
  const { user, navigate, showToast } = useApp();

  const [selectedClass, setSelectedClass] = useState(11);
  const [selectedSubject, setSelectedSubject] = useState('Polity');
  const [subjectSearch, setSubjectSearch] = useState('');
  const [bookData, setBookData] = useState(null);
  const [bookLoading, setBookLoading] = useState(true);
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [viewMode, setViewMode] = useState('chapters'); // 'chapters' | 'test' | 'pdf'

  // Free Chapter Test states
  const [testLevel, setTestLevel] = useState('easy'); // 'easy' | 'medium' | 'hard'
  const [testQuestions, setTestQuestions] = useState([]);
  const [testAnswers, setTestAnswers] = useState({});
  const [testSubmitted, setTestSubmitted] = useState(false);
  const [testLoading, setTestLoading] = useState(false);
  const [testElapsedSec, setTestElapsedSec] = useState(0);
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);

  // Saved scores per chapter + level in localStorage
  const [testProgress, setTestProgress] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('studysathi_ncert_progress') || '{}');
    } catch {
      return {};
    }
  });

  useEffect(() => {
    fetchBook();
    return () => {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    };
  }, [selectedClass, selectedSubject]);

  const fetchBook = async () => {
    setBookLoading(true);
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setIsSpeaking(false);
    try {
      const res = await fetch(`/api/ncert?classNum=${selectedClass}&subject=${encodeURIComponent(selectedSubject)}`);
      const data = await res.json();
      if (data.books && data.books.length > 0) {
        setBookData(data.books[0]);
      } else {
        setBookData({
          bookTitle: `NCERT Class ${selectedClass} ${selectedSubject}`,
          class: selectedClass,
          subject: selectedSubject,
          totalPages: 210,
          officialUrl: 'https://ncert.nic.in/textbook.php',
          pdfUrl: '',
          chapters: []
        });
      }
      setActiveChapterIndex(0);
      setActivePageIndex(0);
    } catch (err) {
      console.error('NCERT fetch error:', err);
      showToast('Could not load NCERT textbook details', 'error');
    } finally {
      setBookLoading(false);
    }
  };

  const chapters = bookData?.chapters || [];
  const currentChapter = chapters[activeChapterIndex] || null;
  const bookPages = currentChapter?.bookPages && currentChapter.bookPages.length > 0
    ? currentChapter.bookPages
    : currentChapter
      ? [{
          pageNumber: 1,
          sectionTitle: currentChapter.title,
          paragraphs: [currentChapter.summary, ...(currentChapter.content || [])],
          boxTitle: 'Exam Focus',
          boxText: currentChapter.examFocus || 'Review key definitions and attempt the Chapter Test.'
        }]
      : [];
  const currentBookPage = bookPages[activePageIndex] || bookPages[0] || null;

  const toggleReadAloud = () => {
    if (!window.speechSynthesis || !currentBookPage) {
      showToast('Read Aloud is not supported in this browser', 'info');
      return;
    }
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const spokenText = `${currentBookPage.sectionTitle}. ${(currentBookPage.paragraphs || []).join('. ')}. ${currentBookPage.boxTitle}: ${currentBookPage.boxText}`;
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.rate = 0.98;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const fetchChapterTest = async (lvl = testLevel) => {
    setTestLoading(true);
    setTestSubmitted(false);
    setTestAnswers({});
    setTestElapsedSec(0);
    setActiveQuestionIdx(0);
    try {
      const chapName = currentChapter?.title || `Chapter ${activeChapterIndex + 1}`;
      const res = await fetch(
        `/api/ncert/chapter-test?classNum=${selectedClass}&subject=${encodeURIComponent(selectedSubject)}&chapter=${encodeURIComponent(chapName)}&level=${lvl}`
      );
      const data = await res.json();
      setTestQuestions(data.questions || []);
    } catch {
      showToast('Could not load chapter test', 'error');
    } finally {
      setTestLoading(false);
    }
  };

  useEffect(() => {
    if (viewMode === 'test' && currentChapter) {
      fetchChapterTest(testLevel);
    }
  }, [viewMode, testLevel, selectedClass, selectedSubject, activeChapterIndex]);

  useEffect(() => {
    if (viewMode !== 'test' || testLoading || testSubmitted || testQuestions.length === 0) return;
    const timer = setInterval(() => setTestElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [viewMode, testLoading, testSubmitted, testQuestions.length]);

  const handleSubmitTest = async () => {
    if (testQuestions.length === 0) return;
    const answeredCount = Object.keys(testAnswers).length;
    if (answeredCount < testQuestions.length) {
      const proceed = window.confirm(`You answered ${answeredCount} of ${testQuestions.length} questions. Submit test anyway?`);
      if (!proceed) return;
    }
    const score = testQuestions.filter((q) => testAnswers[q.id] === q.correctAnswerIndex).length;
    setTestSubmitted(true);

    const key = getProgressKey(selectedClass, selectedSubject, activeChapterIndex, testLevel);
    const updated = {
      ...testProgress,
      [key]: { score, total: testQuestions.length, date: new Date().toISOString().split('T')[0] }
    };
    setTestProgress(updated);
    try {
      localStorage.setItem('studysathi_ncert_progress', JSON.stringify(updated));
    } catch {}

    // Persist to SQLite backend for Profile Progress Report
    if (user?.email) {
      try {
        await fetch('/api/ncert/test-attempts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userEmail: user.email,
            userName: user.name,
            classNum: selectedClass,
            subject: selectedSubject,
            chapterIndex: activeChapterIndex,
            chapterTitle: currentChapter?.title || `Chapter ${activeChapterIndex + 1}`,
            level: testLevel,
            score,
            totalQuestions: testQuestions.length,
            timeSpentSec: testElapsedSec
          })
        });
      } catch (e) {
        console.error('Could not sync test attempt:', e);
      }
    }
    showToast(`Test submitted! Score: ${score}/${testQuestions.length}`);
  };

  const handleDownloadNotes = () => {
    if (!bookData) return;
    const text = [
      `${bookData.bookTitle} (NCERT Class ${selectedClass} - ${selectedSubject})`,
      `Official Portal: ${bookData.officialUrl || 'https://ncert.nic.in/textbook.php'}`,
      '\n========================================',
      ...(chapters.map((ch) => [
        `\n${ch.title} (Pages ${ch.pages})`,
        `Summary: ${ch.summary || ''}`,
        'Key Concepts:',
        ...(ch.content || []).map((pt) => `  • ${pt}`),
        ch.examFocus ? `Exam Focus: ${ch.examFocus}` : ''
      ].join('\n')))
    ].join('\n');

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(bookData.bookTitle || 'NCERT_Notes').replace(/[^a-zA-Z0-9]+/g, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded structured study notes for ${bookData.bookTitle}`);
  };

  const filteredSubjects = SUBJECTS_LIST.filter((s) =>
    s.toLowerCase().includes(subjectSearch.trim().toLowerCase())
  );

  const formatTime = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const scoreCount = testQuestions.filter((q) => testAnswers[q.id] === q.correctAnswerIndex).length;
  const accuracyPct = testQuestions.length > 0 ? Math.round((scoreCount / testQuestions.length) * 100) : 0;
  const isLocalUploadedPdf = Boolean(bookData?.pdfUrl && bookData.pdfUrl.startsWith('/uploads/'));

  return (
    <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 ${isFullscreen ? 'fixed inset-0 z-50 bg-slate-900 p-4 max-w-none overflow-auto' : ''}`}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

        {/* Left Sidebar: Class 6–12 & Subject Selector */}
        {!isFullscreen && (
          <aside className="lg:col-span-4 bg-white rounded-3xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
              <div className="w-9 h-9 rounded-xl bg-zinc-950 text-indigo-400 flex items-center justify-center">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-slate-900">NCERT Curriculum Hub</h2>
                <p className="text-[11px] text-slate-500">Classes 6 to 12 • Live Reader &amp; Tests</p>
              </div>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={subjectSearch}
                onChange={(e) => setSubjectSearch(e.target.value)}
                placeholder="Filter subjects (e.g. Polity, Physics)..."
                className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#5A4BDA]"
              />
            </div>

            <div className="space-y-1.5 text-xs">
              {CLASSES_LIST.map((cls) => {
                const isSelectedClass = selectedClass === cls;
                return (
                  <div key={cls} className="rounded-2xl border border-slate-100 overflow-hidden">
                    <button
                      onClick={() => setSelectedClass(cls)}
                      className={`w-full px-4 py-2.5 font-bold flex items-center justify-between transition ${
                        isSelectedClass
                          ? 'bg-zinc-950 text-white'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                      }`}
                    >
                      <span>Class {cls}</span>
                      <ChevronRight className={`w-4 h-4 transition-transform ${isSelectedClass ? 'rotate-90 text-white' : 'text-slate-400'}`} />
                    </button>

                    {isSelectedClass && (
                      <div className="p-2 bg-white grid grid-cols-2 gap-1">
                        {filteredSubjects.map((subj) => (
                          <button
                            key={subj}
                            onClick={() => setSelectedSubject(subj)}
                            className={`text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition ${
                              selectedSubject === subj
                                ? 'bg-indigo-50 text-[#4938C7] font-bold border border-indigo-200'
                                : 'text-slate-600 hover:bg-slate-50 border border-transparent'
                            }`}
                          >
                            <span className="truncate">{subj}</span>
                            {selectedSubject === subj && (
                              <span className="w-1.5 h-1.5 rounded-full bg-[#5A4BDA] shrink-0" />
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>
        )}

        {/* Right Workspace */}
        <main className={`${isFullscreen ? 'col-span-12' : 'lg:col-span-8'} space-y-4`}>

          {/* Book Header Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-20 rounded-xl bg-gradient-to-br from-zinc-900 to-black border border-zinc-700 text-white p-2.5 flex flex-col justify-between shadow-md shrink-0">
                <span className="text-[8px] font-bold uppercase tracking-wider text-indigo-400">NCERT</span>
                <span className="text-[11px] font-extrabold leading-tight line-clamp-2">{selectedSubject}</span>
                <span className="text-[9px] text-zinc-400">Class {selectedClass}</span>
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
                  {bookData?.bookTitle || `NCERT Class ${selectedClass} ${selectedSubject}`}
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Official NCERT Curriculum • Class {selectedClass} • {selectedSubject}
                </p>
                <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[11px] font-semibold">
                  <span className="text-[#0F766E] bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-md">
                    ✓ Live Interactive Reader
                  </span>
                  <span className="text-[#5A4BDA] bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-md">
                    Easy / Medium / Hard Chapter Tests
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={bookData?.officialUrl || 'https://ncert.nic.in/textbook.php'}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>ncert.nic.in ↗</span>
              </a>
              <button
                onClick={handleDownloadNotes}
                className="border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs px-4 py-2.5 rounded-xl transition flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Notes</span>
              </button>
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-2xl p-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => setViewMode('chapters')}
                className={`px-4 py-2 rounded-xl font-bold transition flex items-center gap-1.5 ${
                  viewMode === 'chapters' ? 'bg-[#5A4BDA] text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Live Book Reader</span>
              </button>
              <button
                onClick={() => setViewMode('test')}
                className={`px-4 py-2 rounded-xl font-bold transition flex items-center gap-1.5 ${
                  viewMode === 'test' ? 'bg-[#0F766E] text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Target className="w-3.5 h-3.5" />
                <span>Practice Test (Easy / Medium / Hard)</span>
              </button>
              {isLocalUploadedPdf && (
                <button
                  onClick={() => setViewMode('pdf')}
                  className={`px-4 py-2 rounded-xl font-bold transition flex items-center gap-1.5 ${
                    viewMode === 'pdf' ? 'bg-[#1B2124] text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Uploaded PDF</span>
                </button>
              )}
            </div>
            {user && (
              <button
                onClick={() => navigate('profile')}
                className="text-[11px] font-bold text-[#5A4BDA] hover:underline flex items-center gap-1 px-2"
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>View Test Report in Profile →</span>
              </button>
            )}
          </div>

          {/* Chapter Navigation Pills */}
          {chapters.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
              {chapters.map((chap, idx) => {
                const easyDone = testProgress[getProgressKey(selectedClass, selectedSubject, idx, 'easy')];
                const medDone = testProgress[getProgressKey(selectedClass, selectedSubject, idx, 'medium')];
                const hardDone = testProgress[getProgressKey(selectedClass, selectedSubject, idx, 'hard')];
                const anyDone = easyDone || medDone || hardDone;
                return (
                  <button
                    key={idx}
                    onClick={() => {
                      setActiveChapterIndex(idx);
                      setActivePageIndex(0);
                    }}
                    className={`px-3.5 py-2 rounded-xl whitespace-nowrap font-semibold transition flex items-center gap-1.5 ${
                      activeChapterIndex === idx
                        ? 'bg-zinc-950 text-white shadow-xs'
                        : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>Ch {chap.number}: {chap.title.split(':')[1]?.trim() || chap.title}</span>
                    {anyDone && (
                      <CheckCircle2 className={`w-3.5 h-3.5 ${activeChapterIndex === idx ? 'text-emerald-400' : 'text-[#0F766E]'}`} />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* TAB 1: LIVE INTERACTIVE NCERT BOOK READER */}
          {viewMode === 'chapters' && (
            <div className="bg-slate-900 rounded-3xl p-4 shadow-xl border border-slate-800 space-y-3">
              {/* Reader Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-white text-xs bg-slate-800/80 px-4 py-2.5 rounded-2xl border border-slate-700">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActivePageIndex((p) => Math.max(0, p - 1))}
                    disabled={activePageIndex <= 0}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-700/70 hover:bg-slate-700 disabled:opacity-40 transition flex items-center gap-1 font-semibold"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Prev Page</span>
                  </button>
                  <span className="font-mono text-xs font-bold px-2">
                    Page {activePageIndex + 1} / {Math.max(1, bookPages.length)}
                  </span>
                  <button
                    onClick={() => setActivePageIndex((p) => Math.min(bookPages.length - 1, p + 1))}
                    disabled={activePageIndex >= bookPages.length - 1}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-700/70 hover:bg-slate-700 disabled:opacity-40 transition flex items-center gap-1 font-semibold"
                  >
                    <span>Next Page</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={toggleReadAloud}
                    className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition ${
                      isSpeaking ? 'bg-rose-600 text-white' : 'bg-slate-700/70 hover:bg-slate-700 text-slate-100'
                    }`}
                    title="Read Page Aloud"
                  >
                    {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    <span>{isSpeaking ? 'Stop Audio' : 'Read Aloud'}</span>
                  </button>

                  <div className="flex items-center gap-1 bg-slate-700/60 p-1 rounded-xl">
                    <button onClick={() => setZoomLevel((z) => Math.max(85, z - 10))} className="p-1 hover:bg-white/10 rounded-lg" title="Zoom Out">
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-[11px] font-mono px-1">{zoomLevel}%</span>
                    <button onClick={() => setZoomLevel((z) => Math.min(125, z + 10))} className="p-1 hover:bg-white/10 rounded-lg" title="Zoom In">
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <button
                    onClick={() => setIsFullscreen(!isFullscreen)}
                    className="p-1.5 hover:bg-white/10 rounded-xl transition"
                    title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                  >
                    {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Live Textbook Page Canvas */}
              <div className="bg-slate-800 rounded-2xl min-h-[480px] p-4 sm:p-8 flex items-start justify-center overflow-auto">
                {bookLoading ? (
                  <div className="py-20 text-center text-xs text-slate-300">Opening NCERT Live Reader...</div>
                ) : !currentChapter || !currentBookPage ? (
                  <div className="py-16 text-center text-white space-y-2">
                    <BookOpen className="w-10 h-10 text-indigo-400 mx-auto" />
                    <p className="text-sm font-bold">Select a Class &amp; Subject to begin reading</p>
                  </div>
                ) : (
                  <div
                    className="bg-[#FFFDF9] text-slate-900 rounded-2xl shadow-2xl p-6 sm:p-10 w-full max-w-2xl transition-all duration-200 space-y-6 border border-amber-100"
                    style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}
                  >
                    <div className="border-b-2 border-zinc-900 pb-4">
                      <div className="flex justify-between items-center text-[11px] text-slate-500 uppercase tracking-wider font-bold">
                        <span>NCERT Class {selectedClass} • {selectedSubject}</span>
                        <span>Chapter {currentChapter.number} • Page {activePageIndex + 1} of {bookPages.length}</span>
                      </div>
                      <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-2">
                        {currentBookPage.sectionTitle}
                      </h2>
                    </div>

                    <div className="space-y-3.5 text-sm text-slate-800 leading-relaxed">
                      {(currentBookPage.paragraphs || []).map((para, i) => (
                        <p key={i} className="bg-white/90 p-3.5 rounded-xl border border-slate-200/80 shadow-2xs">
                          {para}
                        </p>
                      ))}
                    </div>

                    <div className="bg-indigo-50/80 border-l-4 border-[#5A4BDA] rounded-r-xl p-4 space-y-1 text-xs text-slate-800">
                      <div className="font-bold text-indigo-950 uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#5A4BDA]" />
                        <span>{currentBookPage.boxTitle || 'NCERT Highlight'}</span>
                      </div>
                      <p className="text-slate-700 leading-relaxed">{currentBookPage.boxText}</p>
                    </div>

                    {/* Page Dots & Quick Chapter/Test Switch */}
                    <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5">
                        {bookPages.map((_, pIdx) => (
                          <button
                            key={pIdx}
                            onClick={() => setActivePageIndex(pIdx)}
                            className={`h-2 rounded-full transition-all ${
                              activePageIndex === pIdx ? 'w-6 bg-[#5A4BDA]' : 'w-2 bg-slate-300 hover:bg-slate-400'
                            }`}
                            title={`Page ${pIdx + 1}`}
                          />
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {activePageIndex < bookPages.length - 1 ? (
                          <button
                            onClick={() => setActivePageIndex((p) => p + 1)}
                            className="px-4 py-2 rounded-xl text-xs font-bold bg-zinc-950 hover:bg-zinc-800 text-white transition"
                          >
                            Next Page →
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              setTestLevel('easy');
                              setViewMode('test');
                            }}
                            className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0F766E] hover:bg-teal-800 text-white transition"
                          >
                            Take Free Chapter Test →
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: EASY & VISUAL CHAPTER TEST */}
          {viewMode === 'test' && (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-6">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#0F766E]">
                    Free Chapter Practice Test • Auto-Saved to Profile
                  </span>
                  <h2 className="text-lg font-black text-[#1B2124]">
                    {currentChapter?.title || `Class ${selectedClass} ${selectedSubject}`}
                  </h2>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 text-xs font-mono font-bold text-slate-800 self-start">
                  <Clock className="w-3.5 h-3.5 text-[#5A4BDA]" />
                  <span>{formatTime(testElapsedSec)}</span>
                </div>
              </div>

              {/* Easy-to-Understand 3-Card Difficulty Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 block">
                  Choose Difficulty Level:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {DIFFICULTY_CARDS.map((card) => {
                    const isSelected = testLevel === card.id;
                    const saved = testProgress[getProgressKey(selectedClass, selectedSubject, activeChapterIndex, card.id)];
                    return (
                      <button
                        key={card.id}
                        onClick={() => setTestLevel(card.id)}
                        className={`text-left p-4 rounded-2xl border transition ${
                          isSelected ? card.activeRing : 'border-slate-200 bg-white hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${card.badgeClass}`}>
                            {card.badge}
                          </span>
                          {saved && (
                            <span className="text-[11px] font-extrabold text-[#0F766E]">
                              Best: {saved.score}/{saved.total}
                            </span>
                          )}
                        </div>
                        <div className="text-sm font-extrabold text-slate-900">{card.title}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{card.subtitle}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Question Navigator Pills & Progress */}
              {!testLoading && testQuestions.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200/80">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {testQuestions.map((q, idx) => {
                      const isAnswered = testAnswers[q.id] !== undefined;
                      const isRight = testSubmitted && testAnswers[q.id] === q.correctAnswerIndex;
                      const isWrong = testSubmitted && isAnswered && !isRight;
                      let pillCls = 'bg-white border-slate-300 text-slate-700';
                      if (testSubmitted) {
                        if (isRight) pillCls = 'bg-[#0F766E] border-[#0F766E] text-white';
                        else if (isWrong) pillCls = 'bg-rose-600 border-rose-600 text-white';
                      } else if (activeQuestionIdx === idx) {
                        pillCls = 'bg-zinc-950 border-zinc-950 text-white';
                      } else if (isAnswered) {
                        pillCls = 'bg-indigo-100 border-[#5A4BDA] text-[#4938C7]';
                      }
                      return (
                        <button
                          key={q.id}
                          onClick={() => {
                            setActiveQuestionIdx(idx);
                            document.getElementById(`ncert-q-${idx}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                          }}
                          className={`w-8 h-8 rounded-lg border text-xs font-bold transition ${pillCls}`}
                        >
                          Q{idx + 1}
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-xs font-bold text-slate-600">
                    {Object.keys(testAnswers).length} / {testQuestions.length} Answered
                  </span>
                </div>
              )}

              {/* Scorecard */}
              {testSubmitted && (
                <div className="p-5 rounded-2xl bg-gradient-to-r from-zinc-950 to-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
                      <Award className="w-6 h-6 text-amber-300" />
                    </div>
                    <div>
                      <div className="text-xs text-zinc-400 font-semibold uppercase tracking-wider">
                        {testLevel.toUpperCase()} Level Complete • {formatTime(testElapsedSec)}
                      </div>
                      <div className="text-xl font-black">
                        {scoreCount} / {testQuestions.length} Correct ({accuracyPct}% Accuracy)
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => fetchChapterTest(testLevel)}
                      className="px-4 py-2 bg-white/15 hover:bg-white/25 rounded-xl text-xs font-bold flex items-center gap-1.5 transition"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Retake</span>
                    </button>
                    {testLevel !== 'hard' && (
                      <button
                        onClick={() => setTestLevel(testLevel === 'easy' ? 'medium' : 'hard')}
                        className="px-4 py-2 bg-[#5A4BDA] hover:bg-[#4938C7] rounded-xl text-xs font-bold transition"
                      >
                        Try {testLevel === 'easy' ? 'Medium' : 'Hard'} →
                      </button>
                    )}
                    {user && (
                      <button
                        onClick={() => navigate('profile')}
                        className="px-4 py-2 bg-[#0F766E] hover:bg-teal-700 rounded-xl text-xs font-bold transition"
                      >
                        Progress Report →
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Questions */}
              {testLoading ? (
                <div className="py-12 text-center text-xs text-slate-500">
                  Loading {testLevel.toUpperCase()} level NCERT questions...
                </div>
              ) : (
                <div className="space-y-4">
                  {testQuestions.map((q, qIdx) => {
                    const chosen = testAnswers[q.id];
                    return (
                      <div
                        id={`ncert-q-${qIdx}`}
                        key={q.id}
                        className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3"
                      >
                        <div className="text-xs sm:text-sm font-bold text-[#1B2124]">
                          Q{qIdx + 1}. {q.question}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {q.options.map((opt, oIdx) => {
                            const isPicked = chosen === oIdx;
                            const isRight = q.correctAnswerIndex === oIdx;
                            let cls = 'bg-white border-slate-200 text-slate-700 hover:border-[#5A4BDA]';
                            if (testSubmitted) {
                              if (isRight) cls = 'bg-teal-50 border-[#0F766E] text-teal-900 font-bold';
                              else if (isPicked) cls = 'bg-rose-50 border-rose-400 text-rose-800';
                            } else if (isPicked) {
                              cls = 'bg-indigo-50 border-[#5A4BDA] text-[#4938C7] font-bold';
                            }
                            return (
                              <button
                                key={oIdx}
                                disabled={testSubmitted}
                                onClick={() => {
                                  setActiveQuestionIdx(qIdx);
                                  setTestAnswers((prev) => ({ ...prev, [q.id]: oIdx }));
                                }}
                                className={`text-left p-3 rounded-xl border text-xs transition flex items-center justify-between ${cls}`}
                              >
                                <span><strong className="mr-1.5">{String.fromCharCode(65 + oIdx)}.</strong> {opt}</span>
                                {testSubmitted && isRight && <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0" />}
                                {testSubmitted && isPicked && !isRight && <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
                              </button>
                            );
                          })}
                        </div>
                        {testSubmitted && (
                          <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-700">
                            <strong className="text-[#0F766E]">Explanation:</strong> {q.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {!testSubmitted && testQuestions.length > 0 && (
                    <div className="pt-2 flex justify-end">
                      <button
                        onClick={handleSubmitTest}
                        className="w-full sm:w-auto px-6 py-3 bg-[#0F766E] hover:bg-teal-800 text-white rounded-xl text-xs font-bold shadow-xs transition"
                      >
                        Submit {testLevel.toUpperCase()} Test &amp; Save Progress
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ADMIN UPLOADED PDF */}
          {viewMode === 'pdf' && isLocalUploadedPdf && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="bg-[#1B2124] text-white px-5 py-3 flex items-center justify-between text-xs">
                <span className="font-bold">{bookData?.bookTitle} (Official PDF)</span>
                <a href={bookData.pdfUrl} target="_blank" rel="noopener noreferrer" className="text-amber-300 hover:underline font-bold">
                  Open Fullscreen PDF ↗
                </a>
              </div>
              <iframe src={bookData.pdfUrl} title={bookData.bookTitle} className="w-full h-[620px] border-0 bg-slate-50" />
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
