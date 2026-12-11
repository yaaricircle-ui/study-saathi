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
  Bookmark, 
  Share2, 
  Search, 
  FileText, 
  Check, 
  Layers,
  ExternalLink
} from 'lucide-react';

export default function NcertViewerPage() {
  const { showToast } = useApp();

  const [classes, setClasses] = useState([6, 7, 8, 9, 10, 11, 12]);
  const [selectedClass, setSelectedClass] = useState(11);
  const [selectedSubject, setSelectedSubject] = useState('Polity');
  const [bookData, setBookData] = useState(null);
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('official'); // 'official' | 'chapters'

  const subjectsList = ['Polity', 'History', 'Geography', 'Economy', 'Physics', 'Chemistry', 'Biology', 'Science', 'Mathematics', 'Civics', 'English', 'Hindi'];

  useEffect(() => {
    fetchBook();
  }, [selectedClass, selectedSubject]);

  const fetchBook = async () => {
    try {
      const res = await fetch(`/api/ncert?classNum=${selectedClass}&subject=${selectedSubject}`);
      const data = await res.json();
      if (data.books && data.books.length > 0) {
        setBookData(data.books[0]);
        setActiveChapterIndex(0);
        setCurrentPage(1);
      } else {
        setBookData(null);
      }
    } catch (e) {
      console.error(e);
      setBookData(null);
    }
  };

  const currentChapter = bookData?.chapters?.[activeChapterIndex] || null;

  const handleDownload = () => {
    if (!bookData) {
      showToast('No NCERT book published for this class and subject yet', 'info');
      return;
    }
    const text = [
      `${bookData.bookTitle} (NCERT Class ${bookData.class} - ${bookData.subject})`,
      `Code: ${bookData.code || 'NCERT'} | Pages: ${bookData.totalPages}`,
      '\n--- CHAPTERS ---',
      ...(bookData.chapters || []).map(ch => `\nCh ${ch.number}: ${ch.title}\n${ch.summary || ''}\n${(ch.content || []).join('\n')}`)
    ].join('\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${bookData.bookTitle.replace(/[^a-zA-Z0-9]+/g, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded "${bookData.bookTitle}"`);
  };

  return (
    <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 ${isFullscreen ? 'fixed inset-0 z-50 bg-slate-900 p-4 max-w-none' : ''}`}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: NCERT Book Selector matching screenshot (4 cols) */}
        {!isFullscreen && (
          <aside className="lg:col-span-4 bg-white rounded-3xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
            
            <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
              <div className="w-8 h-8 rounded-xl bg-zinc-900 text-indigo-400 flex items-center justify-center font-bold">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">NCERT Books</h2>
                <p className="text-[11px] text-slate-400">Official Curriculum Class 6 to 12</p>
              </div>
            </div>

            {/* Class Accordion List */}
            <div className="space-y-1.5 text-xs">
              {classes.map((cls) => {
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

                    {/* Subjects Under Active Class matching screenshot */}
                    {isSelectedClass && (
                      <div className="p-2 bg-white space-y-1 divide-y divide-slate-50">
                        {subjectsList.map((subj) => (
                          <button
                            key={subj}
                            onClick={() => setSelectedSubject(subj)}
                            className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition ${
                              selectedSubject === subj
                                ? 'bg-indigo-50 text-[#4938C7] font-bold'
                                : 'text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            <span>{subj}</span>
                            {selectedSubject === subj && (
                              <span className="w-1.5 h-1.5 rounded-full bg-[#5A4BDA]" />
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

        {/* Right Column: PDF Viewer Area matching Screenshot 1 (8 or 12 cols) */}
        <main className={`${isFullscreen ? 'col-span-12' : 'lg:col-span-8'} space-y-4`}>
          
          {/* Book Header Card matching screenshot */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-18 rounded-xl bg-gradient-to-br from-zinc-900 to-black border border-zinc-700 text-white p-2 flex flex-col justify-between shadow-md shrink-0">
                <span className="text-[8px] font-bold uppercase tracking-wider text-indigo-400">NCERT</span>
                <span className="text-[10px] font-extrabold leading-tight">Our Pasts-I</span>
                <span className="text-[8px] text-zinc-400">Class {selectedClass}</span>
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
                  {bookData?.bookTitle || `NCERT Class ${selectedClass} - ${selectedSubject}`}
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  NCERT | Class {selectedClass} | {selectedSubject}
                </p>
                <div className="flex items-center gap-2 mt-1 text-[11px] text-[#5A4BDA] font-semibold">
                  <span>{bookData ? '✓ Published Textbook Edition' : 'Not yet uploaded by Admin'}</span>
                  {bookData && (
                    <>
                      <span>•</span>
                      <span>{bookData.totalPages} Pages</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Read Online and Official NCERT Portal buttons */}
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
              {bookData?.pdfUrl ? (
                <a
                  href={bookData.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#0F766E] hover:bg-teal-800 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Official PDF ↗</span>
                </a>
              ) : (
                <button
                  onClick={handleDownload}
                  className="border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs px-4 py-2.5 rounded-xl transition flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </button>
              )}
            </div>
          </div>

          {/* Reader Mode Switcher */}
          <div className="flex items-center justify-between gap-2 bg-white border border-slate-200 rounded-2xl p-2 text-xs">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setViewMode('official')}
                className={`px-3.5 py-1.5 rounded-xl font-bold transition ${viewMode === 'official' ? 'bg-[#5A4BDA] text-white' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                Live Official NCERT Portal (ncert.nic.in)
              </button>
              <button
                onClick={() => setViewMode('chapters')}
                className={`px-3.5 py-1.5 rounded-xl font-bold transition ${viewMode === 'chapters' ? 'bg-[#5A4BDA] text-white' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                Structured Study Summary
              </button>
            </div>
            <span className="hidden sm:inline text-[11px] text-slate-500 px-2">
              Source: <strong className="text-[#1B2124]">ncert.nic.in/textbook.php</strong>
            </span>
          </div>

          {viewMode === 'official' && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="bg-[#1B2124] text-white px-4 py-2.5 flex items-center justify-between text-xs">
                <span className="font-bold flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-amber-300" />
                  <span>Official NCERT Textbook Portal — {bookData?.bookTitle || 'ncert.nic.in/textbook.php'}</span>
                </span>
                <a
                  href={bookData?.officialUrl || 'https://ncert.nic.in/textbook.php'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-300 hover:underline font-bold flex items-center gap-1"
                >
                  <span>Full Window ↗</span>
                </a>
              </div>
              <iframe
                src={bookData?.officialUrl || 'https://ncert.nic.in/textbook.php'}
                title="Official NCERT Textbook Viewer"
                className="w-full h-[580px] border-0 bg-slate-50"
              />
            </div>
          )}

          {/* Chapters Navigation Tabs */}
          {viewMode === 'chapters' && bookData?.chapters && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
              {bookData.chapters.map((chap, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setActiveChapterIndex(idx);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-xl whitespace-nowrap font-semibold transition ${
                    activeChapterIndex === idx
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Ch {chap.number}: {chap.title.split(':')[1] || chap.title}
                </button>
              ))}
            </div>
          )}

          {/* Embedded Interactive PDF Reader matching screenshot */}
          {viewMode === 'chapters' && (
          <div className="bg-slate-900 rounded-3xl p-4 shadow-xl border border-slate-800 space-y-3">
            
            {/* Viewer Top Toolbar matching screenshot */}
            <div className="flex items-center justify-between text-white text-xs bg-slate-800/80 backdrop-blur-md px-4 py-2 rounded-2xl border border-slate-700">
              
              {/* Pagination controls */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage <= 1}
                  className="p-1 rounded-lg hover:bg-white/10 disabled:opacity-40 transition"
                  title="Previous Page"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                
                <span className="font-mono text-xs font-medium">
                  {currentPage} / {bookData?.chapters?.length ? '12' : '1'}
                </span>

                <button
                  onClick={() => setCurrentPage(prev => Math.min(12, prev + 1))}
                  disabled={currentPage >= 12}
                  className="p-1 rounded-lg hover:bg-white/10 disabled:opacity-40 transition"
                  title="Next Page"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Title & Zoom Tools */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 bg-slate-700/60 p-1 rounded-xl">
                  <button
                    onClick={() => setZoomLevel(prev => Math.max(80, prev - 10))}
                    className="p-1 hover:bg-white/10 rounded-lg"
                    title="Zoom Out"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-[11px] font-mono px-1">{zoomLevel}%</span>
                  <button
                    onClick={() => setZoomLevel(prev => Math.min(140, prev + 10))}
                    className="p-1 hover:bg-white/10 rounded-lg"
                    title="Zoom In"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  className="p-1.5 hover:bg-white/10 rounded-xl transition"
                  title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                >
                  {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
              </div>

            </div>

            {/* Document Canvas Display */}
            <div className="bg-slate-800 rounded-2xl min-h-[520px] p-6 sm:p-8 flex items-center justify-center overflow-auto">
              {!currentChapter ? (
                <div className="text-center text-white space-y-3 max-w-md p-6">
                  <BookOpen className="w-12 h-12 text-indigo-400 mx-auto" />
                  <h3 className="text-base font-bold">No Book Added for Class {selectedClass} {selectedSubject}</h3>
                  <p className="text-xs text-zinc-400">
                    Publish this textbook from Admin Console → NCERT Books to make its chapters readable and downloadable here.
                  </p>
                </div>
              ) : (
                <div 
                  className="bg-white text-slate-900 rounded-2xl shadow-2xl p-8 sm:p-12 w-full max-w-2xl transition-all duration-200 space-y-6"
                  style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}
                >
                  {/* Chapter Title & Header */}
                  <div className="border-b-2 border-zinc-900 pb-4">
                    <div className="flex justify-between items-center text-xs text-slate-400 uppercase tracking-widest font-bold">
                      <span>NCERT Class {selectedClass} • {selectedSubject}</span>
                      <span>Pages {currentChapter.pages}</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-2">
                      {currentChapter.title}
                    </h2>
                    <p className="text-xs text-zinc-700 bg-zinc-50 rounded-lg p-2.5 mt-2 border border-zinc-200 font-medium">
                      {currentChapter.summary}
                    </p>
                  </div>

                  {/* Chapter Paragraphs */}
                  <div className="space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {currentChapter.content && currentChapter.content.map((p, i) => (
                      <p key={i} className="text-justify indent-4">
                        {p}
                      </p>
                    ))}
                  </div>

                  {/* Official NCERT Box Activity */}
                  <div className="bg-indigo-50/70 border-l-4 border-[#5A4BDA] rounded-r-xl p-4 space-y-1.5 text-xs text-slate-800">
                    <span className="font-bold text-indigo-950 uppercase tracking-wider text-[10px]">
                      NCERT Chapter Reflection
                    </span>
                    <p className="italic text-slate-600">
                      Review core definitions, key dates, and conceptual summaries from {currentChapter.title}.
                    </p>
                  </div>

                  {/* Footer of page */}
                  <div className="pt-6 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                    <span>National Council of Educational Research and Training</span>
                    <span>Page {currentPage}</span>
                  </div>
                </div>
              )}

            </div>

          </div>
          )}

        </main>

      </div>
    </div>
  );
}
