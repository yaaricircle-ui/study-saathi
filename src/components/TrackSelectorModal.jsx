import React from 'react';
import { useApp } from '../context/AppContext';
import { TARGET_TRACKS } from '../constants/exams';
import { GraduationCap, CheckCircle2, X, Sparkles } from 'lucide-react';

export default function TrackSelectorModal() {
  const { trackModalOpen, setTrackModalOpen, targetTrack, setTargetTrack, showToast, user } = useApp();

  if (!trackModalOpen) return null;

  const handleSelect = async (track) => {
    await setTargetTrack(track.id);
    setTrackModalOpen(false);
    showToast(`Workspace tailored for ${track.label}!`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-[#5A4BDA] text-[11px] font-extrabold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Personalize Your StudySaathi</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
              {user?.name ? `Welcome, ${user.name.split(' ')[0]}! ` : ''}Choose Your Class / Exam Track
            </h2>
            <p className="text-xs text-slate-500">
              We will show only relevant Notes, Mentors, Test Series, and PYQs for your selected track. You can switch anytime from the top bar.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setTrackModalOpen(false)}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {TARGET_TRACKS.map((tr) => {
            const active = targetTrack === tr.id;
            return (
              <button
                key={tr.id}
                type="button"
                onClick={() => handleSelect(tr)}
                className={`p-4 rounded-2xl border-2 text-left transition flex flex-col justify-between gap-2 ${
                  active
                    ? 'border-[#5A4BDA] bg-indigo-50/50 shadow-sm'
                    : 'border-slate-200 hover:border-[#5A4BDA] bg-slate-50/60 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="w-8 h-8 rounded-xl bg-zinc-950 text-white flex items-center justify-center">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  {active && <CheckCircle2 className="w-4 h-4 text-[#5A4BDA]" />}
                </div>
                <div>
                  <div className="text-sm font-extrabold text-slate-900">{tr.label}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">{tr.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
