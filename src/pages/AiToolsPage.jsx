import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Award, 
  ArrowRight, 
  CheckCircle2, 
  Calendar, 
  Clock, 
  Users, 
  Sparkles, 
  ShieldCheck, 
  MapPin, 
  GraduationCap, 
  BookOpen,
  HelpCircle,
  Video
} from 'lucide-react';

export default function AiToolsPage() {
  const { navigate } = useApp();
  const [selectedExam, setSelectedExam] = useState('All');
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMentors = async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/mentors');
        const data = await res.json();
        setMentors(data.mentors || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadMentors();
  }, []);

  const filteredMentors = selectedExam === 'All' 
    ? mentors 
    : mentors.filter(m => String(m.exams_taught || '').toLowerCase().includes(selectedExam.toLowerCase()));

  return (
    <div className="min-h-screen bg-zinc-100 py-8 px-4 sm:px-6 lg:px-8 text-zinc-900">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Banner Explaining Shift From AI to Real Mentors */}
        <div className="rounded-3xl bg-black bg-arch-grid text-white p-8 sm:p-12 shadow-2xl border border-zinc-800 relative overflow-hidden">

          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 text-zinc-200 text-xs font-bold border border-zinc-700 uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5 text-white" />
              <span>Pedagogical Upgrade • Real Human Mentorship</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
              Real Mentors & Rankers <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-zinc-200 to-zinc-500">
                Replace Hallucinating AI
              </span>
            </h1>

            <p className="text-sm sm:text-base text-zinc-300 leading-relaxed max-w-2xl font-medium">
              Competitive exams like JEE, NEET, and UPSC require authentic pedagogical insight, tailored doubt clarification, and proven exam temperament. StudySaathi connects you directly to verified All India Rankers and master faculty for 1-on-1 live interactive sessions.
            </p>

            <div className="pt-2 flex flex-wrap gap-3">
              <button
                onClick={() => navigate('mentors')}
                className="bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-xl transition shadow-lg shadow-[#5A4BDA]/30 flex items-center gap-2"
              >
                <span>Browse All Verified Mentors</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => navigate('become-mentor')}
                className="bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 font-bold text-xs sm:text-sm px-6 py-3 rounded-xl transition flex items-center gap-2"
              >
                <span>Join Faculty (Careers)</span>
              </button>
            </div>
          </div>
        </div>

        {/* 3 Pillars Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-xs space-y-2.5">
            <div className="w-10 h-10 rounded-2xl bg-zinc-900 text-white flex items-center justify-center font-bold">
              <Video className="w-5 h-5 text-white" />
            </div>
            <h3 className="font-bold text-zinc-900 text-sm">1-on-1 Interactive Digital Whiteboard</h3>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Step into a dedicated live room with your mentor. Share screen, sketch vector diagrams, solve numericals step-by-step in real time.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-xs space-y-2.5">
            <div className="w-10 h-10 rounded-2xl bg-zinc-900 text-white flex items-center justify-center font-bold">
              <CheckCircle2 className="w-5 h-5 text-white" />
            </div>
            <h3 className="font-bold text-zinc-900 text-sm">Verified Scorecard & Rank Credentials</h3>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Every mentor undergoes strict 3-tier academic verification by our master admin team before being approved to take live sessions.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-xs space-y-2.5">
            <div className="w-10 h-10 rounded-2xl bg-zinc-900 text-white flex items-center justify-center font-bold">
              <MapPin className="w-5 h-5 text-white" />
            </div>
            <h3 className="font-bold text-zinc-900 text-sm">Hybrid Offline Hubs (Nov 2026)</h3>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Start online today and transition seamlessly into physical learning centers launching in Kota, Delhi NCR, and Prayagraj in November 2026.
            </p>
          </div>
        </div>

        {/* Mentor Showcase Grid */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-zinc-200 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-100 pb-4">
            <div>
              <h2 className="text-xl font-black text-zinc-900">Featured Faculty Mentors</h2>
              <p className="text-xs text-zinc-500 mt-0.5">Top-rated rankers available for live 1-on-1 sessions</p>
            </div>

            <div className="flex gap-2">
              {['All', 'JEE', 'NEET', 'UPSC'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedExam(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                    selectedExam === cat 
                      ? 'bg-zinc-950 text-white shadow-xs' 
                      : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs text-zinc-500">Loading verified mentors...</div>
          ) : filteredMentors.length === 0 ? (
            <div className="py-12 text-center space-y-3 bg-zinc-50 rounded-2xl border border-zinc-200 p-6">
              <p className="text-sm font-bold text-zinc-800">No Verified Mentors Onboarded Yet</p>
              <p className="text-xs text-zinc-500 max-w-md mx-auto">
                Apply to become a Mentor in the Careers tab or onboard faculty from the Admin Console to feature educators here.
              </p>
              <button
                onClick={() => navigate('become-mentor')}
                className="px-4 py-2 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl text-xs font-bold transition"
              >
                Apply as Mentor
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {filteredMentors.map(m => (
                <div 
                  key={m.id}
                  className="rounded-2xl border border-zinc-200 hover:border-zinc-400 p-5 bg-zinc-50/50 space-y-4 flex flex-col justify-between transition group"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <img 
                        src={m.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(m.name)}`}
                        onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(m.name)}`; }}
                        alt={m.name} 
                        className="w-14 h-14 rounded-2xl object-cover border-2 border-zinc-200" 
                      />
                      <div>
                        <h4 className="font-bold text-zinc-900 text-sm group-hover:text-black transition">{m.name}</h4>
                        <span className="text-[10px] bg-zinc-200 text-zinc-800 font-bold px-2 py-0.5 rounded-md">
                          {m.exams_taught}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-zinc-600 leading-relaxed font-medium">
                      {m.title}
                    </p>

                    <div className="text-[11px] text-zinc-500 bg-white p-2.5 rounded-xl border border-zinc-200 font-medium">
                      <strong className="text-zinc-800">Subjects:</strong> {m.subjects_taught}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-zinc-200 flex items-center justify-between">
                    <div className="text-xs">
                      <span className="text-zinc-500">Rate: </span>
                      <strong className="text-zinc-950 font-black text-sm">₹{m.hourly_rate}/hr</strong>
                    </div>

                    <button
                      onClick={() => navigate('mentors')}
                      className="bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold text-xs px-3.5 py-2 rounded-xl transition shadow-xs flex items-center gap-1"
                    >
                      <span>Book Session</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
