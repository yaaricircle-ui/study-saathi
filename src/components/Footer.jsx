import React from 'react';
import { useApp } from '../context/AppContext';
import { ShieldCheck, Award } from 'lucide-react';
import logoImg from '../assets/logo.png';

export default function Footer() {
  const { navigate } = useApp();

  return (
    <footer className="bg-[#14171A] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-800">
          
          {/* Brand Info (4 cols) */}
          <div className="md:col-span-4 space-y-4">
            <div
              onClick={() => navigate('home')}
              className="inline-flex items-center bg-white rounded-xl px-3 py-1.5 shadow-sm cursor-pointer"
            >
              <img
                src={logoImg}
                alt="StudySaathi"
                className="h-9 w-auto object-contain"
              />
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-bold text-white uppercase tracking-wider">About StudySaathi</div>
              <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
                StudySaathi is India&apos;s unified learning &amp; mentorship ecosystem built for students from Class 6–12 Boards to UG Entrances (JEE, NEET, CUET), Govt Exams (UPSC, SSC, Banking), and PG / Masters (GATE, IIT JAM, CAT, UGC NET). Learn directly from verified human mentors in 1-on-1 live classrooms, practice official NCERT &amp; PYQ papers, and access peer-reviewed notes.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-400">
              <ShieldCheck className="w-4 h-4 text-teal-400" />
              <span>100% Verified Faculty &amp; Secure Payments</span>
            </div>
          </div>

          {/* Supported Examinations (3 cols) */}
          <div className="md:col-span-3 space-y-3">
            <div className="text-xs font-bold text-white uppercase tracking-wider">
              Examinations Covered
            </div>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li><button onClick={() => navigate('notes', { exam: 'Boards & Foundation' })} className="hover:text-white transition">Class 6–12 Boards &amp; Foundation</button></li>
              <li><button onClick={() => navigate('notes', { exam: 'JEE Main & Adv' })} className="hover:text-white transition">IIT JEE Main &amp; Advanced / NEET UG</button></li>
              <li><button onClick={() => navigate('notes', { exam: 'UPSC CSE' })} className="hover:text-white transition">UPSC Civil Services &amp; State PCS</button></li>
              <li><button onClick={() => navigate('notes', { exam: 'SSC CGL' })} className="hover:text-white transition">SSC CGL, Banking &amp; Defense</button></li>
              <li><button onClick={() => navigate('notes', { exam: 'GATE' })} className="hover:text-white transition">PG &amp; Masters (GATE, IIT JAM, CAT, NET)</button></li>
            </ul>
          </div>

          {/* Quick Links (2 cols) */}
          <div className="md:col-span-2 space-y-3">
            <div className="text-xs font-bold text-white uppercase tracking-wider">
              Quick Links
            </div>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><button onClick={() => navigate('mentors')} className="hover:text-white transition flex items-center gap-1.5"><span>1-on-1 Mentors</span> <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span></button></li>
              <li><button onClick={() => navigate('classes')} className="hover:text-white transition">My Classes &amp; Schedule</button></li>
              <li><button onClick={() => navigate('become-mentor')} className="hover:text-white transition">Become a Mentor (90% Pay)</button></li>
              <li><button onClick={() => navigate('notes')} className="hover:text-white transition">Notes Marketplace</button></li>
              <li><button onClick={() => navigate('test-series')} className="hover:text-white transition">Test Series &amp; Mock Exams</button></li>
              <li><button onClick={() => navigate('store')} className="hover:text-white transition">Saathi Store (New &amp; Used)</button></li>
              <li><button onClick={() => navigate('ncert')} className="hover:text-white transition">NCERT Chapters &amp; Tests</button></li>
              <li><button onClick={() => navigate('pyqs')} className="hover:text-white transition">Previous Year Questions</button></li>
              <li><button onClick={() => navigate('current-affairs')} className="hover:text-white transition">Daily News</button></li>
              <li><button onClick={() => navigate('support')} className="hover:text-white text-indigo-300 transition font-semibold">Support &amp; Complaint Chat</button></li>
            </ul>
          </div>

          {/* Offline Learning Hubs Roadmap (3 cols) */}
          <div className="md:col-span-3 space-y-3">
            <div className="text-xs font-bold text-white uppercase tracking-wider">
              Offline Learning Hubs
            </div>
            <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs space-y-2">
              <div className="text-white font-bold flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-400" />
                <span>Launching November 2026</span>
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Physical doubt-clearing and classroom bootcamps opening across <strong>Delhi NCR, Kota, Prayagraj & Bengaluru</strong>.
              </p>
            </div>
          </div>

        </div>

        {/* Bottom Strip */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <span>© 2026 StudySaathi Technologies. Built for Serious Competitive Aspirants across India.</span>
          </div>
          <div className="flex items-center gap-1 text-slate-400 font-medium">
            <span>Trusted Exam Preparation Ecosystem</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
