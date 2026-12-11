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
  FileText
} from 'lucide-react';

const CLASSES_LIST = [6, 7, 8, 9, 10, 11, 12];
const SUBJECTS_LIST = [
  'Polity', 'History', 'Geography', 'Economy',
  'Physics', 'Chemistry', 'Biology', 'Science',
  'Mathematics', 'Civics', 'English', 'Hindi'
];

function getProgressKey(cls, subj, chapIdx, lvl) {
  return `${cls}-${subj}-ch${chapIdx}-${lvl}`;
}

export default function NcertViewerPage() {
  const { showToast } = useApp();

  const [selectedClass, setSelectedClass] = useState(11);
  const [selectedSubject, setSelectedSubject] = useState('Polity');
  const [subjectSearch, setSubjectSearch] = useState('');
  const [bookData, setBookData] = useState(null);
  const [bookLoading, setBookLoading] = useState(true);
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [viewMode, setViewMode] = useState('chapters'); // 'chapters' | 'test' | 'pdf'

  // Free Chapter Test states
  const [testLevel, setTestLevel] = useState('easy'); // 'easy' | 'medium' | 'hard'
  const [testQuestions, setTestQuestions] = useState([]);
  const [testAnswers, setTestAnswers] = useState({});
  const [testSubmitted, setTestSubmitted] = useState(false);
  const [testLoading, setTestLoading] = useState(false);
  const [testElapsedSec, setTestElapsedSec] = useState(0);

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
  }, [selectedClass, selectedSubject]);

  const fetchBook = async () => {
    setBookLoading(true);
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
    } catch (err) {
      console.error('NCERT fetch error:', err);
      showToast('Could not load NCERT textbook details', 'error');
    } finally {
      setBookLoading(false);
    }
  };

  const chapters = bookData?.chapters || [];
  const currentChapter = chapters[activeChapterIndex] || null;

  const fetchChapterTest = async (lvl = testLevel) => {
    setTestLoading(true);
    setTestSubmitted(false);
    setTestAnswers({});
    setTestElapsedSec(0);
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

  // Live timer while attempting test
  useEffect(() => {
    if (viewMode !== 'test' || testLoading || testSubmitted || testQuestions.length === 0) return;
    const timer = setInterval(() => setTestElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [viewMode, testLoading, testSubmitted, testQuestions.length]);

  const handleSubmitTest = () => {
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
                <p className="text-[11px] text-slate-500">Classes 6 to 12 • Notes, Tests &amp; Official Portal</p>
              </div>
            </div>

            {/* Subject Filter */}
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

            {/* Class Accordion */}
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
                    ✓ {chapters.length} Structured Chapters
                  </span>
                  <span className="text-[#5A4BDA] bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-md">
                    Free Easy / Medium / Hard Tests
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
                <span>Open Official NCERT ↗</span>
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
                className={`px-3.5 py-2 rounded-xl font-bold transition flex items-center gap-1.5 ${
                  viewMode === 'chapters' ? 'bg-[#5A4BDA] text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Chapter Study Notes</span>
              </button>
              <button
                onClick={() => setViewMode('test')}
                className={`px-3.5 py-2 rounded-xl font-bold transition flex items-center gap-1.5 ${
                  viewMode === 'test' ? 'bg-[#0F766E] text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Target className="w-3.5 h-3.5" />
                <span>Free Chapter Test (Easy / Medium / Hard)</span>
              </button>
              <button
                onClick={() => setViewMode('pdf')}
                className={`px-3.5 py-2 rounded-xl font-bold transition flex items-center gap-1.5 ${
                  viewMode === 'pdf' ? 'bg-[#1B2124] text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Official Textbook &amp; PDF</span>
              </button>
            </div>
            <span className="hidden sm:inline text-[11px] text-slate-500 px-2">
              Source: <strong className="text-[#1B2124]">ncert.nic.in</strong>
            </span>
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
                    onClick={() => setActiveChapterIndex(idx)}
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

          {/* TAB 1: STRUCTURED CHAPTER STUDY NOTES */}
          {viewMode === 'chapters' && (
            <div className="bg-slate-900 rounded-3xl p-4 shadow-xl border border-slate-800 space-y-3">
              {/* Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-white text-xs bg-slate-800/80 px-4 py-2 rounded-2xl border border-slate-700">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveChapterIndex((i) => Math.max(0, i - 1))}
                    disabled={activeChapterIndex <= 0}
                    className="px-2.5 py-1 rounded-lg hover:bg-white/10 disabled:opacity-40 transition flex items-center gap-1"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Prev Ch</span>
                  </button>
                  <span className="font-mono text-xs font-semibold px-2">
                    Chapter {activeChapterIndex + 1} / {Math.max(1, chapters.length)}
                  </span>
                  <button
                    onClick={() => setActiveChapterIndex((i) => Math.min(chapters.length - 1, i + 1))}
                    disabled={activeChapterIndex >= chapters.length - 1}
                    className="px-2.5 py-1 rounded-lg hover:bg-white/10 disabled:opacity-40 transition flex items-center gap-1"
                  >
                    <span>Next Ch</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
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

              {/* Chapter Canvas */}
              <div className="bg-slate-800 rounded-2xl min-h-[480px] p-4 sm:p-8 flex items-start justify-center overflow-auto">
                {bookLoading ? (
                  <div className="py-20 text-center text-xs text-slate-300">Loading NCERT Chapter Notes...</div>
                ) : !currentChapter ? (
                  <div className="py-16 text-center text-white space-y-2">
                    <BookOpen className="w-10 h-10 text-indigo-400 mx-auto" />
                    <p className="text-sm font-bold">Select a Class &amp; Subject to begin reading</p>
                  </div>
                ) : (
                  <div
                    className="bg-white text-slate-900 rounded-2xl shadow-2xl p-6 sm:p-10 w-full max-w-2xl transition-all duration-200 space-y-6"
                    style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}
                  >
                    <div className="border-b-2 border-zinc-900 pb-4">
                      <div className="flex justify-between items-center text-[11px] text-slate-500 uppercase tracking-wider font-bold">
                        <span>NCERT Class {selectedClass} • {selectedSubject}</span>
                        <span>Pages {currentChapter.pages}</span>
                      </div>
                      <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-2">
                        {currentChapter.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-zinc-700 bg-zinc-50 rounded-xl p-3 mt-3 border border-zinc-200 font-medium leading-relaxed">
                        {currentChapter.summary}
                      </p>
                    </div>

                    {/* Key Concepts */}
                    <div className="space-y-3">
                      <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
                        Key NCERT Concepts &amp; Takeaways
                      </h3>
                      <ul className="space-y-2.5">
                        {(currentChapter.content || []).map((point, i) => (
                          <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50/70 p-3 rounded-xl border border-slate-100">
                            <span className="w-5 h-5 rounded-full bg-[#5A4BDA] text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                              {i + 1}
                            </span>
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Exam Focus Callout */}
                    {currentChapter.examFocus && (
                      <div className="bg-indigo-50/80 border-l-4 border-[#5A4BDA] rounded-r-xl p-4 space-y-1 text-xs text-slate-800">
                        <div className="font-bold text-indigo-950 uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-[#5A4BDA]" />
                          <span>Exam Focus (UPSC / JEE / NEET / Boards)</span>
                        </div>
                        <p className="text-slate-700 leading-relaxed">{currentChapter.examFocus}</p>
                      </div>
                    )}

                    {/* Quick Test Launch Footer */}
                    <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="text-[11px] text-slate-500">
                        Ready to test your mastery of Chapter {currentChapter.number}?
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {['easy', 'medium', 'hard'].map((lvl) => (
                          <button
                            key={lvl}
                            onClick={() => {
                              setTestLevel(lvl);
                              setViewMode('test');
                            }}
                            className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-[#0F766E] hover:bg-teal-800 text-white capitalize transition"
                          >
                            {lvl} Test →
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: FREE CHAPTER TEST (EASY / MEDIUM / HARD) */}
          {viewMode === 'test' && (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-5">
              {/* Test Header */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#0F766E]">
                    100% Free NCERT Chapter Assessment
                  </span>
                  <h2 className="text-lg font-black text-[#1B2124]">
                    {currentChapter?.title || `Class ${selectedClass} ${selectedSubject}`}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-mono font-bold text-slate-700">
                    <Clock className="w-3.5 h-3.5 text-[#5A4BDA]" />
                    <span>{formatTime(testElapsedSec)}</span>
                  </div>

                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs">
                    {[
                      { id: 'easy', label: 'Easy', activeClass: 'bg-[#0F766E] text-white' },
                      { id: 'medium', label: 'Medium', activeClass: 'bg-[#5A4BDA] text-white' },
                      { id: 'hard', label: 'Hard', activeClass: 'bg-zinc-950 text-white' }
                    ].map((lvl) => {
                      const saved = testProgress[getProgressKey(selectedClass, selectedSubject, activeChapterIndex, lvl.id)];
                      return (
                        <button
                          key={lvl.id}
                          onClick={() => setTestLevel(lvl.id)}
                          className={`px-3.5 py-1.5 rounded-lg font-bold transition flex items-center gap-1 ${
                            testLevel === lvl.id ? lvl.activeClass : 'text-slate-600 hover:bg-white'
                          }`}
                        >
                          <span>{lvl.label}</span>
                          {saved && <span className="text-[10px] opacity-90">({saved.score}/{saved.total})</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              {!testLoading && testQuestions.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] font-semibold text-slate-500">
                    <span>Difficulty: <strong className="uppercase text-slate-800">{testLevel}</strong></span>
                    <span>{Object.keys(testAnswers).length} / {testQuestions.length} Answered</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#5A4BDA] transition-all duration-300"
                      style={{ width: `${(Object.keys(testAnswers).length / testQuestions.length) * 100}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Scorecard Banner on Submit */}
              {testSubmitted && (
                <div className="p-5 rounded-2xl bg-gradient-to-r from-zinc-950 to-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center">
                      <Award className="w-6 h-6 text-amber-300" />
                    </div>
                    <div>
                      <div className="text-xs text-zinc-400 font-semibold uppercase tracking-wider">
                        {testLevel.toUpperCase()} Level Result • Time: {formatTime(testElapsedSec)}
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
                        Try {testLevel === 'easy' ? 'Medium' : 'Hard'} Level →
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Questions List */}
              {testLoading ? (
                <div className="py-12 text-center text-xs text-slate-500">
                  Loading {testLevel.toUpperCase()} level NCERT questions...
                </div>
              ) : (
                <div className="space-y-4">
                  {testQuestions.map((q, qIdx) => {
                    const chosen = testAnswers[q.id];
                    return (
                      <div key={q.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
                        <div className="text-xs sm:text-sm font-bold text-[#1B2124]">
                          Q{qIdx + 1}. {q.question}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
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
                                onClick={() => setTestAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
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
                        Submit {testLevel.toUpperCase()} Test &amp; View Solutions
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: OFFICIAL TEXTBOOK & PDF */}
          {viewMode === 'pdf' && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="bg-[#1B2124] text-white px-5 py-3 flex items-center justify-between text-xs">
                <span className="font-bold flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-amber-300" />
                  <span>{bookData?.bookTitle || `NCERT Class ${selectedClass} ${selectedSubject}`}</span>
                </span>
                <a
                  href={bookData?.officialUrl || 'https://ncert.nic.in/textbook.php'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-300 hover:underline font-bold flex items-center gap-1"
                >
                  <span>ncert.nic.in ↗</span>
                </a>
              </div>

              {isLocalUploadedPdf ? (
                <iframe
                  src={bookData.pdfUrl}
                  title={bookData.bookTitle}
                  className="w-full h-[620px] border-0 bg-slate-50"
                />
              ) : (
                <div className="p-8 sm:p-10 text-center space-y-5 bg-slate-50">
                  <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 text-[#5A4BDA] flex items-center justify-center mx-auto">
                    <BookOpen className="w-7 h-7" />
                  </div>
                  <div className="space-y-2 max-w-lg mx-auto">
                    <h3 className="text-base font-black text-[#1B2124]">
                      Official NCERT Textbook Portal — Class {selectedClass} {selectedSubject}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Official NCERT servers restrict third-party iframe embedding. Launch the official <strong>ncert.nic.in</strong> textbook directly in a new tab, or use our built-in <strong>Chapter Study Notes</strong> and <strong>Free Chapter Tests</strong> right here.
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-3">
                    <a
                      href={bookData?.officialUrl || 'https://ncert.nic.in/textbook.php'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-5 py-2.5 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-xs"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open Official NCERT Portal ↗</span>
                    </a>
                    {bookData?.pdfUrl && (
                      <a
                        href={bookData.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-5 py-2.5 bg-[#0F766E] hover:bg-teal-800 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Open Official Chapter PDF ↗</span>
                      </a>
                    )}
                    <button
                      onClick={() => setViewMode('chapters')}
                      className="px-5 py-2.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 rounded-xl text-xs font-bold"
                    >
                      Read Structured Chapter Notes
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
