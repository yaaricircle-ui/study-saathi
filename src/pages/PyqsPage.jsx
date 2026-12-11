import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  HelpCircle, 
  Search, 
  ChevronDown, 
  ChevronUp, 
  CheckCircle2, 
  XCircle, 
  Download, 
  BookOpen, 
  FileText, 
  ArrowRight,
  Filter
} from 'lucide-react';

export default function PyqsPage() {
  const { showToast } = useApp();

  const [exam, setExam] = useState('UPSC CSE');
  const [subject, setSubject] = useState('Polity');
  const [year, setYear] = useState('2024');
  const [stage, setStage] = useState('prelims'); // 'prelims' | 'mains'
  const [pyqs, setPyqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedQuestions, setExpandedQuestions] = useState({});
  const [selectedAnswers, setSelectedAnswers] = useState({});

  useEffect(() => {
    fetchPyqs();
  }, [stage]);

  const fetchPyqs = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (exam) params.append('exam', exam);
      if (subject) params.append('subject', subject);
      if (year) params.append('year', year);
      params.append('type', stage);

      const res = await fetch(`/api/pyqs?${params.toString()}`);
      const data = await res.json();
      setPyqs(data.pyqs || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterSearch = (e) => {
    e.preventDefault();
    fetchPyqs();
    showToast(`Loaded questions for ${exam} - ${subject} (${year})`);
  };

  const toggleExpand = (id) => {
    setExpandedQuestions(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleOptionSelect = (qId, optionIndex) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [qId]: optionIndex
    }));
  };

  const handleDownloadPyqs = () => {
    showToast(`Downloading Solved PYQ PDF for ${exam} ${subject} (${year})...`);
    setTimeout(() => {
      showToast('Download complete!', 'success');
    }, 1200);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Title */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
          Previous Year Questions
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Topic-wise solved PYQs with official UPSC & State PCS answer keys
        </p>
      </div>

      {/* Filter Bar matching Screenshot 1 */}
      <form onSubmit={handleFilterSearch} className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-2xs">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
          
          {/* Exam Dropdown */}
          <div>
            <label className="text-xs font-semibold text-slate-600 block mb-1">Exam</label>
            <select
              value={exam}
              onChange={(e) => setExam(e.target.value)}
              className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-700 focus:outline-none focus:border-[#5A4BDA]"
            >
              <option value="UPSC CSE">UPSC CSE</option>
              <option value="State PCS">State PCS</option>
              <option value="SSC CGL">SSC CGL</option>
            </select>
          </div>

          {/* Subject Dropdown */}
          <div>
            <label className="text-xs font-semibold text-slate-600 block mb-1">Subject</label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-700 focus:outline-none focus:border-[#5A4BDA]"
            >
              <option value="Polity">Polity</option>
              <option value="History">History</option>
              <option value="Economy">Economy</option>
              <option value="Geography">Geography</option>
              <option value="General Studies">General Studies</option>
            </select>
          </div>

          {/* Year Dropdown */}
          <div>
            <label className="text-xs font-semibold text-slate-600 block mb-1">Year</label>
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-700 focus:outline-none focus:border-[#5A4BDA]"
            >
              <option value="2024">2024</option>
              <option value="2023">2023</option>
              <option value="2022">2022</option>
              <option value="2021">2021</option>
            </select>
          </div>

          {/* Search Button */}
          <div>
            <button
              type="submit"
              className="w-full bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold py-2.5 px-4 rounded-xl text-xs sm:text-sm shadow-xs transition flex items-center justify-center gap-2"
            >
              <Search className="w-4 h-4" />
              <span>Search</span>
            </button>
          </div>

        </div>
      </form>

      {/* Stage Tabs: Prelims | Mains */}
      <div className="flex items-center justify-between">
        <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-bold">
          <button
            onClick={() => setStage('prelims')}
            className={`px-5 py-2 rounded-lg transition ${
              stage === 'prelims'
                ? 'bg-zinc-950 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Prelims (Objective MCQs)
          </button>
          <button
            onClick={() => setStage('mains')}
            className={`px-5 py-2 rounded-lg transition ${
              stage === 'mains'
                ? 'bg-zinc-950 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Mains (Subjective)
          </button>
        </div>

        <button
          onClick={handleDownloadPyqs}
          className="border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 shadow-2xs"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download PDF Paper</span>
        </button>
      </div>

      {/* Questions List */}
      <div className="space-y-4">
        {loading ? (
          <div className="py-12 text-center text-slate-400">
            <div className="w-8 h-8 border-2 border-[#5A4BDA] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <span className="text-xs">Fetching verified PYQs...</span>
          </div>
        ) : pyqs.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center text-slate-500">
            <p className="text-sm font-semibold">No questions found for the selected filter combination.</p>
            <p className="text-xs text-slate-400 mt-1">Try switching to Prelims or selecting All Years.</p>
          </div>
        ) : (
          pyqs.map((q, idx) => {
            const isExpanded = !!expandedQuestions[q.id];
            const selectedOpt = selectedAnswers[q.id];

            return (
              <div
                key={q.id}
                className="bg-white rounded-3xl border border-slate-200/90 hover:border-indigo-300 shadow-2xs overflow-hidden transition"
              >
                {/* Header Row */}
                <div className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold text-white bg-[#1B2124] px-2.5 py-0.5 rounded-md">
                        {q.exam} {q.stage} {q.year}
                      </span>
                      <span className="text-xs text-slate-400">•</span>
                      <span className="text-xs text-slate-600 font-semibold">{q.subject}</span>
                      {q.fileSize && (
                        <span className="text-[10px] font-bold bg-indigo-50 text-[#5A4BDA] px-2 py-0.5 rounded-full">
                          {q.fileSize}
                        </span>
                      )}
                    </div>

                    <h3 className="text-sm sm:text-base font-bold text-[#1B2124] whitespace-pre-line leading-relaxed">
                      {idx + 1}. {q.title || q.question}
                    </h3>
                    {q.explanation && (q.type === 'pdf' || q.fileUrl) && (
                      <p className="text-xs text-slate-500">{q.explanation}</p>
                    )}
                  </div>

                  {/* Action Buttons: Download PYQ PDF / Preview or Expand Legacy Question */}
                  <div className="flex items-center gap-2 shrink-0">
                    {(q.type === 'pdf' || q.fileUrl) ? (
                      <>
                        {q.fileUrl && (
                          <button
                            onClick={() => toggleExpand(q.id)}
                            className="text-xs font-bold text-[#4938C7] bg-indigo-50 hover:bg-indigo-100 px-3.5 py-2 rounded-xl transition flex items-center gap-1.5"
                          >
                            <span>{isExpanded ? 'Hide Preview' : 'Preview PDF'}</span>
                            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          </button>
                        )}
                        <a
                          href={`/api/pyqs/${q.id}/download`}
                          className="text-xs font-bold bg-[#5A4BDA] hover:bg-[#4938C7] text-white px-4 py-2 rounded-xl transition flex items-center gap-1.5 shadow-xs"
                        >
                          <span>Download PYQ PDF</span>
                        </a>
                      </>
                    ) : (
                      <button
                        onClick={() => toggleExpand(q.id)}
                        className="text-xs font-bold text-[#4938C7] hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100 px-3.5 py-2 rounded-xl transition flex items-center gap-1.5"
                      >
                        <span>{q.type === 'prelims' ? 'View Question' : 'View Answer'}</span>
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>
                    )}
                  </div>
                </div>

                {/* Expanded Interactive Section / Inline PDF Preview */}
                {isExpanded && (
                  <div className="px-5 pb-5 pt-2 border-t border-slate-100 bg-slate-50/50 space-y-4 animate-in fade-in">
                    {q.fileUrl && (
                      <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white">
                        <iframe
                          src={q.fileUrl}
                          title={q.title || 'PYQ Paper PDF'}
                          className="w-full h-[520px] border-0"
                        />
                      </div>
                    )}
                    
                    {/* Prelims Options */}
                    {q.type === 'prelims' && q.options && (
                      <div className="space-y-2">
                        <span className="text-xs font-bold text-slate-700 block">
                          Choose an option to test yourself:
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {q.options.map((opt, optIdx) => {
                            const isChosen = selectedOpt === optIdx;
                            const isCorrect = q.correctAnswerIndex === optIdx;
                            let btnStyle = 'bg-white border-slate-200 text-slate-800 hover:border-[#5A4BDA]';

                            if (selectedOpt !== undefined) {
                              if (isCorrect) {
                                btnStyle = 'bg-indigo-50 border-[#5A4BDA] text-indigo-950 font-semibold';
                              } else if (isChosen) {
                                btnStyle = 'bg-zinc-200 border-zinc-500 text-zinc-900';
                              }
                            }

                            return (
                              <button
                                key={optIdx}
                                onClick={() => handleOptionSelect(q.id, optIdx)}
                                className={`text-left p-3 rounded-2xl border text-xs transition flex items-center justify-between ${btnStyle}`}
                              >
                                <span><strong className="mr-2">{String.fromCharCode(65 + optIdx)}.</strong> {opt}</span>
                                {selectedOpt !== undefined && isCorrect && (
                                  <CheckCircle2 className="w-4 h-4 text-[#5A4BDA] shrink-0 ml-2" />
                                )}
                                {selectedOpt !== undefined && isChosen && !isCorrect && (
                                  <XCircle className="w-4 h-4 text-zinc-700 shrink-0 ml-2" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Prelims Explanation */}
                    {q.type === 'prelims' && (
                      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 space-y-1.5 text-xs">
                        <div className="flex items-center gap-1.5 text-[#4938C7] font-bold">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Correct Option: ({String.fromCharCode(65 + q.correctAnswerIndex)})</span>
                        </div>
                        <div className="text-slate-700 leading-relaxed whitespace-pre-line mt-2">
                          {q.explanation}
                        </div>
                      </div>
                    )}

                    {/* Mains Model Answer */}
                    {q.type === 'mains' && q.modelAnswer && (
                      <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3 text-xs leading-relaxed">
                        <h4 className="font-bold uppercase tracking-wider text-[11px] text-[#4938C7]">
                          Structured Model Answer Framework
                        </h4>
                        <div className="space-y-2">
                          {q.modelAnswer.structure.map((point, pIdx) => (
                            <div key={pIdx} className="flex items-start gap-2.5 text-slate-700">
                              <span className="font-bold text-[#5A4BDA]">•</span>
                              <p>{point}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
