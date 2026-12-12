import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Award, 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle2, 
  DollarSign, 
  Clock, 
  ShieldCheck, 
  MapPin, 
  Sparkles,
  FileText,
  User,
  Mail,
  Phone,
  GraduationCap,
  Briefcase,
  HelpCircle
} from 'lucide-react';

const EXAM_OPTIONS = [
  'UPSC CSE',
  'JEE Main & Adv',
  'NEET UG',
  'SSC CGL',
  'Banking (IBPS/SBI)',
  'Defense (NDA/CDS)'
];

export default function BecomeMentorPage() {
  const { navigate, goBack, showToast, triggerConfetti, openCheckout, user } = useApp();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [qualifications, setQualifications] = useState('');
  const [selectedExams, setSelectedExams] = useState(['JEE Main & Adv']);
  const [subjects, setSubjects] = useState('');
  const [experienceYears, setExperienceYears] = useState('3');
  const [hourlyRate, setHourlyRate] = useState('599');
  const [teachingBio, setTeachingBio] = useState('');
  const [proofLink, setProofLink] = useState('');
  const [loading, setLoading] = useState(false);
  const [submittedApp, setSubmittedApp] = useState(null);
  const [mentorPlans, setMentorPlans] = useState([]);
  const [selectedPlanId, setSelectedPlanId] = useState('pro');

  useEffect(() => {
    fetch('/api/mentors/subscription')
      .then(r => r.json())
      .then(d => {
        const list = d.plans || [];
        setMentorPlans(list);
        if (list.length > 0 && !list.some(p => p.id === selectedPlanId)) {
          setSelectedPlanId(list[0].id);
        }
      })
      .catch(() => {});
  }, []);

  const toggleExam = (exam) => {
    if (selectedExams.includes(exam)) {
      if (selectedExams.length > 1) {
        setSelectedExams(selectedExams.filter(e => e !== exam));
      }
    } else {
      setSelectedExams([...selectedExams, exam]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fullName || !email || selectedExams.length === 0 || !subjects) {
      showToast('Please fill all mandatory fields', 'error');
      return;
    }

    const chosenPlan = mentorPlans.find(p => p.id === selectedPlanId);
    const appPayload = {
      name: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      city: city.trim(),
      qualifications: qualifications.trim(),
      targetExams: selectedExams.join(', '),
      subjects: subjects.trim(),
      experienceYears: Number(experienceYears) || 2,
      hourlyRate: hourlyRate === '' ? 0 : Math.max(0, Number(hourlyRate)),
      teachingBio: teachingBio.trim(),
      proofLink: proofLink.trim(),
      subscriptionPlanId: selectedPlanId
    };

    if (chosenPlan && chosenPlan.price > 0) {
      if (!user) {
        showToast('Please sign in first to purchase your Mentor Subscription & apply', 'error');
        navigate('login');
        return;
      }
      openCheckout({
        id: chosenPlan.id,
        planId: chosenPlan.id,
        title: `Mentor Verification Subscription: ${chosenPlan.name}`,
        amount: chosenPlan.price,
        type: 'mentor_application_sub',
        applicationData: appPayload
      });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/mentors/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(appPayload)
      });

      const data = await res.json();
      if (data.success) {
        setSubmittedApp(data);
        triggerConfetti();
        showToast('Application submitted successfully for Admin review!');
      } else {
        showToast(data.error || 'Submission failed', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error submitting mentor application', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-100 py-8 px-4 sm:px-6 lg:px-8 text-zinc-900">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Breadcrumb & Navigation */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-zinc-500 font-medium">
            <button onClick={() => navigate('home')} className="hover:text-black transition">Home</button>
            <span>/</span>
            <button onClick={() => navigate('mentors')} className="hover:text-black transition">Mentors</button>
            <span>/</span>
            <span className="text-zinc-900 font-bold">Careers • Become a Mentor</span>
          </div>

          <button
            onClick={() => goBack()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-700 text-xs font-semibold shadow-xs transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
        </div>

        {/* Hero Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0F3D3E] via-[#134E4A] to-[#0B2E30] text-white p-8 sm:p-12 shadow-xl border border-teal-900/40">
          
          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-bold border border-white/15 uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>StudySaathi Verified Educator Careers</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
              Mentor the Next Generation of <br />
              <span className="text-amber-300">
                Toppers &amp; National Rankers
              </span>
            </h1>

            <p className="text-sm sm:text-base text-teal-50/90 leading-relaxed max-w-2xl">
              Are you an IITian, Doctor, Civil Services qualifier, or veteran educator? Join StudySaathi as a verified 1-on-1 mentor. Guide serious aspirants, earn up to 90% revenue share, and build your digital teaching career.
            </p>

            {/* Offline Roadmap Feature Pill */}
            <div className="mt-4 inline-flex items-center gap-2.5 bg-black/25 border border-white/15 px-4 py-2 rounded-xl text-xs text-teal-50">
              <MapPin className="w-4 h-4 text-amber-300 shrink-0" />
              <span>
                <strong className="text-white">Teach Online Now.</strong> Offline Learning Hub opportunities launching in <strong className="text-amber-300">November 2026</strong> across major education clusters (Kota, Delhi, Prayagraj).
              </span>
            </div>
          </div>
        </div>

        {/* Perks Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-xs space-y-2 hover:border-black transition">
            <div className="w-10 h-10 rounded-xl bg-black text-white flex items-center justify-center font-black text-sm">
              90%
            </div>
            <h4 className="font-bold text-zinc-900 text-sm">Industry-Leading Payout</h4>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Keep 90% of your hourly session fees. Weekly automatic direct bank transfers with 0 hidden fees.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-xs space-y-2 hover:border-black transition">
            <div className="w-10 h-10 rounded-xl bg-zinc-900 text-white flex items-center justify-center">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <h4 className="font-bold text-zinc-900 text-sm">100% Flexible Hours</h4>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Take classes whenever it suits you. Set your daily limits and open slots directly on your terms.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-xs space-y-2 hover:border-black transition">
            <div className="w-10 h-10 rounded-xl bg-zinc-900 text-white flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <h4 className="font-bold text-zinc-900 text-sm">Verified Ranker Badge</h4>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Stand out with verified rank credentials, top platform discovery, and genuine student reviews.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-xs space-y-2 hover:border-black transition">
            <div className="w-10 h-10 rounded-xl bg-zinc-900 text-white flex items-center justify-center">
              <MapPin className="w-5 h-5 text-white" />
            </div>
            <h4 className="font-bold text-zinc-900 text-sm">Offline Center Priority</h4>
            <p className="text-xs text-zinc-600 leading-relaxed">
              First priority invite to take physical bootcamps in Kota, Delhi, and Prayagraj starting Nov 2026.
            </p>
          </div>
        </div>

        {/* Application Form & Process */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Form (8 cols) */}
          <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-zinc-200">
            {submittedApp ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-black text-white border border-zinc-800 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-black text-zinc-900">Application Submitted for Admin Verification</h3>
                <p className="text-xs sm:text-sm text-zinc-600 max-w-md mx-auto leading-relaxed">
                  Thank you for applying to become a StudySaathi Mentor! Your application ID is <strong className="font-mono text-zinc-950">{submittedApp.applicationId}</strong>.
                </p>
                <div className="bg-zinc-50 p-5 rounded-2xl border border-zinc-200 max-w-md mx-auto text-xs text-zinc-700 text-left space-y-2">
                  <div className="font-bold text-zinc-900 text-sm">Next Verification Steps:</div>
                  <p>1. Our master administrator audits your rank credentials and proof link in the Admin Console.</p>
                  <p>2. Upon 1-click verification, your account is upgraded to <strong>Verified Mentor</strong> status.</p>
                  <p>3. You can log in directly with your email to access the <strong>Mentor Studio</strong> and conduct live sessions.</p>
                </div>
                <div className="pt-4 flex justify-center gap-3">
                  <button
                    onClick={() => navigate('mentors')}
                    className="px-5 py-2.5 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl text-xs font-bold transition shadow-sm shadow-[#5A4BDA]/30"
                  >
                    Browse Mentor Directory
                  </button>
                  <button
                    onClick={() => setSubmittedApp(null)}
                    className="px-5 py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 rounded-xl text-xs font-bold transition"
                  >
                    Submit Another Application
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="mb-6 border-b border-zinc-100 pb-4">
                  <h3 className="text-xl font-black text-zinc-900">Mentor Verification Application</h3>
                  <p className="text-xs text-zinc-500 mt-1">
                    Please provide accurate academic credentials. Our master administrative board audits applications within 24 hours.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  
                  {/* Name and Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Dr. Aakash Sharma"
                        className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm text-zinc-900 focus:bg-white focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-200 font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="aakash@example.com"
                        className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm text-zinc-900 focus:bg-white focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-200 font-medium"
                      />
                    </div>
                  </div>

                  {/* Phone & City */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                        Phone / WhatsApp
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm text-zinc-900 focus:bg-white focus:border-zinc-900 focus:outline-none font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                        Current City / State
                      </label>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="e.g. Delhi NCR / Kota / Bengaluru"
                        className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm text-zinc-900 focus:bg-white focus:border-zinc-900 focus:outline-none font-medium"
                      />
                    </div>
                  </div>

                  {/* Target Examinations */}
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                      Target Examinations You Wish to Mentor (Select All Applicable) *
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {EXAM_OPTIONS.map((exam) => {
                        const isSelected = selectedExams.includes(exam);
                        return (
                          <button
                            key={exam}
                            type="button"
                            onClick={() => toggleExam(exam)}
                            className={`p-2.5 rounded-xl text-xs font-bold border text-left flex items-center justify-between transition ${
                              isSelected
                                ? 'bg-black border-black text-white shadow-2xs'
                                : 'bg-zinc-50 border-zinc-200 text-zinc-600 hover:bg-zinc-100'
                            }`}
                          >
                            <span>{exam}</span>
                            {isSelected && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Subjects and Qualifications */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                        Subjects You Specialize In *
                      </label>
                      <input
                        type="text"
                        required
                        value={subjects}
                        onChange={(e) => setSubjects(e.target.value)}
                        placeholder="e.g. Organic Chemistry, Mechanics, Indian Polity"
                        className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm text-zinc-900 focus:bg-white focus:border-zinc-900 focus:outline-none font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                        Top Qualification / Rank *
                      </label>
                      <input
                        type="text"
                        required
                        value={qualifications}
                        onChange={(e) => setQualifications(e.target.value)}
                        placeholder="e.g. AIR 182 JEE Adv, B.Tech IIT Delhi"
                        className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm text-zinc-900 focus:bg-white focus:border-zinc-900 focus:outline-none font-medium"
                      />
                    </div>
                  </div>

                  {/* Experience and Hourly Rate */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                        Teaching Experience (Years)
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="35"
                        value={experienceYears}
                        onChange={(e) => setExperienceYears(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm text-zinc-900 focus:bg-white focus:border-zinc-900 focus:outline-none font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                        Proposed Hourly Rate (₹ / hr — 0 for Free)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        placeholder="0 for Free, or any amount"
                        value={hourlyRate}
                        onChange={(e) => setHourlyRate(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm text-zinc-900 focus:bg-white focus:border-zinc-900 focus:outline-none font-medium"
                      />
                    </div>
                  </div>

                  {/* Teaching Bio */}
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                      Teaching Approach & Mentor Bio
                    </label>
                    <textarea
                      rows="3"
                      value={teachingBio}
                      onChange={(e) => setTeachingBio(e.target.value)}
                      placeholder="Briefly describe your mentorship methodology, how you solve students' doubts, and previous results."
                      className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm text-zinc-900 focus:bg-white focus:border-zinc-900 focus:outline-none font-medium"
                    ></textarea>
                  </div>

                  {/* Verification Proof Link */}
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                      Verification Proof (LinkedIn / Drive / Rank Certificate Link)
                    </label>
                    <input
                      type="url"
                      value={proofLink}
                      onChange={(e) => setProofLink(e.target.value)}
                      placeholder="https://linkedin.com/in/... or Google Drive rank card link"
                      className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm text-zinc-900 focus:bg-white focus:border-zinc-900 focus:outline-none font-medium"
                    />
                    <span className="text-[11px] text-zinc-500 mt-1 block">
                      Helps our master administrative board verify your credentials swiftly.
                    </span>
                  </div>

                  {/* Mandatory Mentor Subscription Plan Selection */}
                  {mentorPlans.length > 0 && (
                    <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-200 space-y-3">
                      <div>
                        <label className="block text-xs font-black text-zinc-900 uppercase tracking-wider">
                          Select Mentor Subscription Plan (Required for Verification) *
                        </label>
                        <p className="text-[11px] text-zinc-600 mt-0.5">
                          Choose a lead &amp; visibility plan. Paid plans activate immediately upon checkout for Admin verification.
                        </p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {mentorPlans.map(pl => {
                          const active = selectedPlanId === pl.id;
                          return (
                            <button
                              type="button"
                              key={pl.id}
                              onClick={() => setSelectedPlanId(pl.id)}
                              className={`text-left p-3 rounded-xl border transition ${
                                active ? 'bg-white border-[#5A4BDA] ring-2 ring-[#5A4BDA]/25 shadow-xs' : 'bg-white/70 border-zinc-200 hover:border-zinc-400'
                              }`}
                            >
                              <div className="text-[10px] font-black uppercase text-[#5A4BDA]">{pl.badge}</div>
                              <div className="text-xs font-extrabold text-zinc-950 mt-0.5">{pl.name}</div>
                              <div className="text-sm font-black text-zinc-950 mt-1">
                                {pl.price === 0 ? 'FREE (₹0)' : `₹${pl.price}/mo`}
                              </div>
                              <div className="text-[10px] text-zinc-500 mt-0.5">
                                {pl.leadsLimit >= 9999 ? 'Unlimited Leads' : `${pl.leadsLimit} Student Leads`}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 px-4 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl font-black text-sm shadow-md shadow-[#5A4BDA]/30 hover:shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                        Submitting Application...
                      </span>
                    ) : (
                      <>
                        <span>
                          {(() => {
                            const p = mentorPlans.find(x => x.id === selectedPlanId);
                            return p && p.price > 0
                              ? `Buy ${p.name} (₹${p.price}) & Apply as Verified Mentor`
                              : 'Submit Application for Admin Review';
                          })()}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                </form>
              </div>
            )}
          </div>

          {/* Verification Sidebar Info (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-zinc-200 space-y-4">
              <h4 className="font-black text-zinc-900 text-sm flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-zinc-900" />
                <span>Verification Standards</span>
              </h4>
              <p className="text-xs text-zinc-600 leading-relaxed">
                To guarantee academic rigor for aspirants, every mentor undergoes strict 3-tier review:
              </p>
              <div className="space-y-3 text-xs text-zinc-700">
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-zinc-900 text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">1</span>
                  <span><strong>Scorecard / Rank Audit:</strong> Validation of IIT-JEE, NEET, UPSC, or UGC-NET rank cards.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-zinc-900 text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">2</span>
                  <span><strong>Pedagogical Check:</strong> Assessment of problem-solving approach and conceptual clarity.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-zinc-900 text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">3</span>
                  <span><strong>Admin Approval:</strong> Platform Master Admin authorizes verified badge & direct Studio login.</span>
                </div>
              </div>
            </div>

            <div className="bg-black bg-arch-grid text-white rounded-3xl p-6 border border-zinc-800 space-y-3 shadow-lg">
              <div className="flex items-center gap-2 text-white font-bold text-sm">
                <HelpCircle className="w-4 h-4 text-zinc-300" />
                <span>Questions regarding onboarding?</span>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Reach out to our educator relations desk at <strong className="text-white">educators@studysaathi.com</strong> or our dedicated helpline.
              </p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
