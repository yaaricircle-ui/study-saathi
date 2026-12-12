import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import CompactFilterBar from '../components/CompactFilterBar';
import { getSubjectsForExam, matchesTrack } from '../constants/exams';
import { 
  Users, 
  Search, 
  Star, 
  CheckCircle, 
  Award, 
  Calendar, 
  Clock, 
  Video, 
  MapPin, 
  ArrowLeft, 
  ArrowRight,
  BookOpen, 
  Sparkles,
  ShieldCheck,
  MessageSquare,
  DollarSign,
  ChevronRight,
  X,
  ExternalLink,
  GraduationCap
} from 'lucide-react';

export default function MentorsPage() {
  const { navigate, goBack, user, showToast, openCheckout, targetTrack } = useApp();
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedExam, setSelectedExam] = useState('All Exams');
  const [selectedSubject, setSelectedSubject] = useState('All Subjects');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('rating');
  const [bookingPaymentMode, setBookingPaymentMode] = useState('direct');

  // Booking Modal State
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [reviewMentor, setReviewMentor] = useState(null);
  const [mentorReviews, setMentorReviews] = useState([]);
  const [newRating, setNewRating] = useState(5);
  const [newReviewText, setNewReviewText] = useState('');
  const [studentSubInfo, setStudentSubInfo] = useState({ plans: [], activeSubscription: null, classesRemaining: 0 });

  useEffect(() => {
    const q = user?.email ? `?email=${encodeURIComponent(user.email)}` : '';
    fetch(`/api/student/subscription${q}`)
      .then(r => r.json())
      .then(d => {
        setStudentSubInfo(d);
        if (Number(d.classesRemaining || 0) > 0) setBookingPaymentMode('credit');
      })
      .catch(() => {});
  }, [user?.email]);

  const handleOpenReviews = async (mentor) => {
    setReviewMentor(mentor);
    setMentorReviews([]);
    try {
      const res = await fetch(`/api/mentors/${mentor.id}/reviews`);
      const data = await res.json();
      setMentorReviews(data.reviews || []);
    } catch {}
  };

  const handleSubmitMentorReview = async (e) => {
    e.preventDefault();
    if (!user) {
      showToast('Please sign in to submit a mentor review', 'error');
      navigate('login');
      return;
    }
    if (!newReviewText.trim() || !reviewMentor) return;
    try {
      const res = await fetch(`/api/mentors/${reviewMentor.id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          userName: user.name,
          rating: newRating,
          comment: newReviewText
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMentorReviews(data.reviews || []);
        setMentors(prev => prev.map(m => m.id === reviewMentor.id ? { ...m, rating: data.rating, reviews_count: data.reviewsCount } : m));
        setNewReviewText('');
        showToast('Thank you! Your review has been published.');
      }
    } catch {
      showToast('Could not submit review', 'error');
    }
  };
  const [bookingDate, setBookingDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [bookingTime, setBookingTime] = useState('06:00 PM - 07:00 PM');
  const [bookingSubject, setBookingSubject] = useState('');
  const [topicDoubt, setTopicDoubt] = useState('');
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(null);

  useEffect(() => {
    fetchMentors();
  }, [selectedExam, selectedSubject]);

  const fetchMentors = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedExam !== 'All Exams') params.append('exam', selectedExam);
      if (selectedSubject !== 'All Subjects') params.append('subject', selectedSubject);
      if (searchQuery.trim()) params.append('search', searchQuery.trim());

      const res = await fetch(`/api/mentors?${params.toString()}`);
      const data = await res.json();
      setMentors(data.mentors || []);
    } catch (err) {
      console.error(err);
      showToast('Could not load mentors', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchMentors();
  };

  const handleOpenBooking = (mentor) => {
    if (!user) {
      showToast('Please sign in to book a 1-on-1 mentor session', 'info');
      navigate('login');
      return;
    }
    setSelectedMentor(mentor);
    setBookingSubject(mentor.subjects_taught.split(',')[0].trim());
    setBookingSuccess(null);
    setTopicDoubt('');
    setBookingModalOpen(true);
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!bookingDate || !bookingTime) {
      showToast('Please select date and time slot', 'error');
      return;
    }

    const examName = selectedExam !== 'All Exams' ? selectedExam : selectedMentor.exams_taught.split(',')[0].trim();
    const rate = Math.max(0, Number(selectedMentor.hourly_rate ?? 0));

    const useCredit = rate > 0 && bookingPaymentMode === 'credit' && studentSubInfo.classesRemaining > 0;

    // Direct booking for Free (₹0) mentors OR when using a Subscription Class Credit
    if (rate === 0 || useCredit) {
      try {
        const res = await fetch('/api/mentors/book', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mentorId: selectedMentor.id,
            studentId: user?.id,
            studentName: user?.name,
            studentEmail: user?.email,
            exam: examName,
            subject: bookingSubject,
            date: bookingDate,
            timeSlot: bookingTime,
            topicDoubt: topicDoubt.trim() || 'Conceptual revision and exam strategy roadmap',
            amount: useCredit ? 0 : 0,
            useSubscriptionCredit: useCredit,
            paymentMethod: useCredit ? 'SUBSCRIPTION_CREDIT' : 'FREE (₹0)'
          })
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setBookingModalOpen(false);
          if (useCredit) {
            setStudentSubInfo(prev => ({ ...prev, classesRemaining: Math.max(0, prev.classesRemaining - 1) }));
          }
          showToast(useCredit ? 'Booked using 1 Subscription Class Credit!' : 'Free 1-on-1 session booked! Open Profile → Online Classes to join.', 'success');
        } else {
          showToast(data.error || 'Could not book session', 'error');
        }
      } catch {
        showToast('Network error booking session', 'error');
      }
      return;
    }

    setBookingModalOpen(false);
    openCheckout({
      type: 'mentor_booking',
      id: selectedMentor.id,
      title: `1-on-1 Class with ${selectedMentor.name} (${bookingSubject})`,
      amount: rate,
      bookingData: {
        mentorId: selectedMentor.id,
        studentId: user.id,
        exam: examName,
        subject: bookingSubject,
        date: bookingDate,
        timeSlot: bookingTime,
        topicDoubt: topicDoubt.trim() || 'Conceptual revision and exam strategy roadmap',
        amount: rate
      }
    });
  };

  return (
    <div className="min-h-screen bg-zinc-50 py-8 px-4 sm:px-6 lg:px-8 text-zinc-900">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Breadcrumb & Navigation */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <button onClick={() => navigate('home')} className="hover:text-black font-bold">Home</button>
            <span>/</span>
            <span className="text-zinc-950 font-bold">1-on-1 Mentorship Network</span>
          </div>

          <button
            onClick={() => goBack()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-700 text-xs font-semibold shadow-xs transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
        </div>

        {/* Hero Section: Deep Academic Teal-Slate Backdrop with White & Amber Highlights */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0F3D3E] via-[#134E4A] to-[#0B2E30] text-white p-8 sm:p-12 border border-teal-900/40 shadow-xl">
          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-extrabold border border-white/15 uppercase tracking-wider">
              <Award className="w-3.5 h-3.5 text-amber-300" />
              <span>Real Human Faculty • Zero AI Bots • 1-on-1 Live Sessions</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
              Connect Directly with <br />
              <span className="text-amber-300">
                AIR Rankers &amp; Senior Faculty
              </span>
            </h1>

            <p className="text-sm sm:text-base text-teal-50/90 leading-relaxed max-w-2xl font-normal">
              Generic summaries cannot diagnose why your physics numericals get stuck or how to structure your GS-II Mains answers. Book dedicated 60-minute live 1-on-1 doubt sessions with verified IITians, Doctors, and Civil Servants.
            </p>

            {/* Offline Centers Roadmap Alert */}
            <div className="mt-4 p-3.5 rounded-xl bg-black/25 border border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-teal-50">
                <MapPin className="w-4 h-4 text-amber-300 shrink-0" />
                <span>
                  <strong>Online Live Classes active today.</strong> Physical StudySaathi Learning Hubs launching in <strong>November 2026</strong> across Delhi NCR, Kota, Prayagraj & Bengaluru!
                </span>
              </div>
              <button 
                onClick={() => navigate('become-mentor')}
                className="shrink-0 bg-white hover:bg-amber-50 text-[#0F3D3E] px-3.5 py-1.5 rounded-lg font-extrabold transition text-xs flex items-center gap-1 shadow-sm"
              >
                <span>Become a Mentor</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Filter Bar & Search */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-zinc-200/90 space-y-5">
          
          {/* Compact Filter & Sort Toolbar */}
          <CompactFilterBar
            search={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Search mentors by name, rank (e.g. AIR 142), exam (Boards, JEE, NEET, UPSC, GATE), or subject..."
            exam={selectedExam}
            onExamChange={(nextEx) => {
              setSelectedExam(nextEx);
              if (!getSubjectsForExam(nextEx).includes(selectedSubject)) {
                setSelectedSubject('All Subjects');
              }
            }}
            extraFilters={[
              {
                label: 'Subject',
                value: selectedSubject,
                onChange: setSelectedSubject,
                options: getSubjectsForExam(selectedExam).map((s) => ({ value: s, label: s }))
              }
            ]}
            sort={sortBy}
            onSortChange={setSortBy}
            sortOptions={[
              { value: 'rating', label: 'Sort: Top Rated' },
              { value: 'fee-asc', label: 'Fee: Low to High' },
              { value: 'fee-desc', label: 'Fee: High to Low' },
              { value: 'experience', label: 'Most Experienced' }
            ]}
            hasActiveFilters={selectedExam !== 'All Exams' || selectedSubject !== 'All Subjects' || searchQuery.trim() !== '' || sortBy !== 'rating'}
            onReset={() => {
              setSelectedExam('All Exams');
              setSelectedSubject('All Subjects');
              setSearchQuery('');
              setSortBy('rating');
            }}
          />

        </div>

        {/* Mentors Grid */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-black text-zinc-950">
              Verified Educators & AIR Rankers ({mentors.length})
            </h2>
            <span className="text-xs text-zinc-500 font-medium">
              100% verified academic credentials & background audited
            </span>
          </div>

          {loading ? (
            <div className="py-20 text-center">
              <div className="inline-block w-8 h-8 border-4 border-zinc-900 border-t-transparent rounded-full animate-spin mb-3"></div>
              <p className="text-xs text-zinc-500 font-bold">Loading verified educators...</p>
            </div>
          ) : mentors.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-zinc-200">
              <Users className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-zinc-900">No mentors found matching your filters</h3>
              <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
                Try selecting "All Exams" or "All Subjects" to see educators across other disciplines.
              </p>
              <button
                onClick={() => { setSelectedExam('All Exams'); setSelectedSubject('All Subjects'); setSearchQuery(''); }}
                className="mt-4 px-4 py-2 bg-zinc-950 text-white rounded-xl text-xs font-bold hover:bg-black transition"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...mentors]
                .filter((m) => selectedExam !== 'All Exams' || !targetTrack || targetTrack === 'all' || matchesTrack(m.exams_taught, targetTrack))
                .sort((a, b) => {
                  if (sortBy === 'fee-asc') return Number(a.hourly_rate || 0) - Number(b.hourly_rate || 0);
                  if (sortBy === 'fee-desc') return Number(b.hourly_rate || 0) - Number(a.hourly_rate || 0);
                  if (sortBy === 'experience') return parseInt(b.experience || '0', 10) - parseInt(a.experience || '0', 10);
                  return Number(b.rating || 0) - Number(a.rating || 0);
                })
                .map((mentor) => (
                <div
                  key={mentor.id}
                  className="bg-white rounded-2xl p-6 shadow-xs border border-zinc-200/90 hover:border-zinc-400 transition flex flex-col justify-between"
                >
                  <div>
                    {/* Top Row: Avatar & Rating */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={mentor.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(mentor.name)}`}
                          onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(mentor.name)}`; }}
                          alt={mentor.name}
                          className="w-14 h-14 rounded-2xl object-cover border border-zinc-200 shadow-xs shrink-0"
                        />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h3 className="font-extrabold text-zinc-950 text-base">{mentor.name}</h3>
                            {mentor.is_verified === 1 && (
                              <CheckCircle className="w-4 h-4 text-zinc-900 fill-zinc-100 shrink-0" title="Verified Ranker / Mentor" />
                            )}
                          </div>
                          <div className="text-xs font-bold text-zinc-600 mt-0.5 leading-snug">{mentor.title}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 bg-zinc-100 text-zinc-900 px-2 py-1 rounded-lg text-xs font-bold shrink-0">
                        <Star className="w-3.5 h-3.5 fill-zinc-900 text-zinc-900" />
                        <span>{mentor.rating.toFixed(1)}</span>
                        <span className="text-[10px] text-zinc-500 font-normal">({mentor.reviews_count})</span>
                      </div>
                    </div>

                    {/* Bio */}
                    <p className="text-xs text-zinc-600 mt-4 line-clamp-3 leading-relaxed">
                      {mentor.bio}
                    </p>

                    {/* Stats strip */}
                    <div className="grid grid-cols-2 gap-2 mt-4 py-2.5 px-3 rounded-xl bg-zinc-50 border border-zinc-100 text-xs">
                      <div>
                        <span className="text-zinc-400 block text-[10px] uppercase font-bold">Experience</span>
                        <span className="font-extrabold text-zinc-900">{mentor.experience_years}+ Years</span>
                      </div>
                      <div>
                        <span className="text-zinc-400 block text-[10px] uppercase font-bold">1-on-1 Classes</span>
                        <span className="font-extrabold text-zinc-900">{mentor.sessions_taken} Sessions</span>
                      </div>
                    </div>

                    {/* Exams & Subjects */}
                    <div className="mt-4 space-y-1.5">
                      <div className="flex flex-wrap gap-1">
                        {mentor.exams_taught.split(',').map((ex, i) => (
                          <span key={i} className="px-2 py-0.5 rounded-md bg-zinc-950 text-white text-[10px] font-bold">
                            {ex.trim()}
                          </span>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {mentor.subjects_taught.split(',').map((sub, i) => (
                          <span key={i} className="px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-700 text-[10px] font-medium">
                            {sub.trim()}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Footer: Price & Book Button */}
                  <div className="pt-5 mt-5 border-t border-zinc-100 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] text-zinc-400 uppercase font-bold">Session Fee</div>
                      {Number(mentor.hourly_rate) === 0 ? (
                        <div className="inline-flex items-center gap-1 text-sm font-black text-[#0F766E] bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-lg mt-0.5">
                          FREE (₹0 / hr)
                        </div>
                      ) : (
                        <div className="text-lg font-black text-zinc-950">
                          ₹{mentor.hourly_rate}
                          <span className="text-xs font-normal text-zinc-500"> / hour</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenReviews(mentor)}
                        className="px-3 py-2 rounded-xl border border-zinc-200 hover:border-zinc-900 text-zinc-700 text-xs font-bold transition"
                      >
                        Reviews ({mentor.reviews_count || 0})
                      </button>
                      <button
                        onClick={() => handleOpenBooking(mentor)}
                        className="px-4 py-2 rounded-xl bg-[#5A4BDA] hover:bg-[#4938C7] text-white text-xs font-bold shadow-xs hover:shadow transition flex items-center gap-1.5"
                      >
                        <Video className="w-3.5 h-3.5" />
                        <span>Book Class</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Student Class Pass Subscription Plans */}
        {(studentSubInfo.plans || []).length > 0 && (
          <div className="bg-white rounded-3xl border border-zinc-200 p-6 sm:p-8 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-zinc-100">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[#5A4BDA]">
                  Student Class Pass &amp; Monthly Subscriptions
                </span>
                <h3 className="text-xl font-black text-zinc-950">
                  Save More on 1-on-1 Mentor Classes
                </h3>
                {studentSubInfo.activeSubscription && (
                  <p className="text-xs text-[#0F766E] font-bold mt-1">
                    Active Pass: {studentSubInfo.activeSubscription.plan_name} • {studentSubInfo.classesRemaining >= 9999 ? 'Unlimited' : studentSubInfo.classesRemaining} classes left
                  </p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {studentSubInfo.plans.map((plan) => {
                const isActive = studentSubInfo.activeSubscription?.plan_id === plan.id;
                return (
                  <div
                    key={plan.id}
                    className={`p-5 rounded-2xl border flex flex-col justify-between gap-4 ${
                      isActive ? 'border-[#5A4BDA] bg-indigo-50/60 ring-1 ring-[#5A4BDA]' : 'border-zinc-200 bg-zinc-50/50'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-zinc-900 text-white">
                          {plan.badge}
                        </span>
                        {isActive && <span className="text-[10px] font-black text-[#0F766E]">ACTIVE</span>}
                      </div>
                      <div className="text-base font-black text-zinc-950">{plan.name}</div>
                      <div className="text-2xl font-black text-zinc-950">
                        {plan.price === 0 ? 'FREE' : `₹${plan.price}`}
                        {plan.price > 0 && <span className="text-xs font-normal text-zinc-500"> / {plan.durationDays} days</span>}
                      </div>
                      <ul className="space-y-1.5 text-xs text-zinc-600 pt-1">
                        {(plan.features || []).map((f, idx) => (
                          <li key={idx} className="flex items-center gap-1.5">
                            <CheckCircle className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      disabled={isActive}
                      onClick={() => {
                        if (!user) {
                          showToast('Please sign in to activate a Student Class Pass', 'error');
                          navigate('login');
                          return;
                        }
                        if (plan.price === 0) {
                          fetch('/api/student/subscription/upgrade', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ email: user.email, studentName: user.name, planId: plan.id })
                          }).then(r => r.json()).then(d => {
                            if (d.success) {
                              showToast(d.message);
                              fetch(`/api/student/subscription?email=${encodeURIComponent(user.email)}`)
                                .then(r => r.json()).then(setStudentSubInfo);
                            }
                          });
                        } else {
                          openCheckout({
                            id: plan.id,
                            planId: plan.id,
                            title: `Student Class Pass: ${plan.name}`,
                            amount: plan.price,
                            type: 'student_subscription'
                          });
                        }
                      }}
                      className={`w-full py-2.5 rounded-xl text-xs font-bold transition ${
                        isActive
                          ? 'bg-zinc-200 text-zinc-500 cursor-default'
                          : 'bg-[#5A4BDA] hover:bg-[#4938C7] text-white'
                      }`}
                    >
                      {isActive ? 'Current Pass' : plan.price === 0 ? 'Activate Free Tier' : `Subscribe • ₹${plan.price}`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Career CTA Section */}
        <div className="rounded-2xl bg-[#1B2124] text-white p-8 sm:p-10 border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <span className="px-2.5 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-200 text-[10px] font-black uppercase tracking-wider">
              Educator Onboarding
            </span>
            <h3 className="text-2xl font-black">Are you an AIR Ranker or Qualified Faculty?</h3>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              Earn 90% revenue share, set your own flexible hours, and mentor thousands of aspirants across India with verified badge prestige.
            </p>
          </div>
          <button
            onClick={() => navigate('become-mentor')}
            className="shrink-0 px-6 py-3 bg-white text-black hover:bg-zinc-100 font-extrabold rounded-xl text-xs sm:text-sm transition shadow-md flex items-center gap-2"
          >
            <span>Apply to Become a Mentor</span>
            <ArrowRight className="w-4 h-4 text-black" />
          </button>
        </div>

      </div>

      {/* Booking Modal in Black, White & Blue */}
      {bookingModalOpen && selectedMentor && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-zinc-300 overflow-hidden animate-in fade-in zoom-in-95">
            
            {/* Modal Header */}
            <div className="bg-black text-white p-6 relative border-b border-zinc-800">
              <button
                onClick={() => setBookingModalOpen(false)}
                className="absolute top-5 right-5 text-zinc-400 hover:text-white p-1 rounded-full bg-zinc-900 hover:bg-zinc-800 transition"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-3">
                <img
                  src={selectedMentor.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedMentor.name}`}
                  alt={selectedMentor.name}
                  className="w-12 h-12 rounded-xl object-cover border border-zinc-700"
                />
                <div>
                  <div className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">1-on-1 Live Mentorship Session</div>
                  <h3 className="text-lg font-black text-white">{selectedMentor.name}</h3>
                  <div className="text-xs text-zinc-400">{selectedMentor.title}</div>
                </div>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6">
              {bookingSuccess ? (
                <div className="text-center py-4 space-y-4">
                  <div className="w-14 h-14 rounded-full bg-black text-white border border-zinc-800 flex items-center justify-center mx-auto">
                    <CheckCircle className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="text-lg font-black text-zinc-950">Session Confirmed!</h4>
                    <p className="text-xs text-zinc-600 mt-1 max-w-sm mx-auto">
                      Your 1-on-1 mentorship session with <strong>{selectedMentor.name}</strong> has been scheduled successfully.
                    </p>
                  </div>

                  <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-200 text-xs text-left space-y-2">
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Date & Slot:</span>
                      <span className="font-extrabold text-zinc-900">{bookingDate} • {bookingTime}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Subject:</span>
                      <span className="font-extrabold text-zinc-900">{bookingSubject}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Virtual Classroom:</span>
                      <span className="font-mono text-zinc-950 font-bold truncate max-w-[200px]">
                        {bookingSuccess.meetingLink}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => {
                        window.open(bookingSuccess.meetingLink, '_blank');
                      }}
                      className="flex-1 py-2.5 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <Video className="w-4 h-4" />
                      <span>Test Room Video</span>
                    </button>
                    <button
                      onClick={() => setBookingModalOpen(false)}
                      className="flex-1 py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 rounded-xl text-xs font-bold transition"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleConfirmBooking} className="space-y-4">
                  
                  {/* Select Subject */}
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                      Target Subject
                    </label>
                    <select
                      value={bookingSubject}
                      onChange={(e) => setBookingSubject(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:bg-white focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-200 font-medium"
                    >
                      {selectedMentor.subjects_taught.split(',').map((s, idx) => (
                        <option key={idx} value={s.trim()}>{s.trim()}</option>
                      ))}
                    </select>
                  </div>

                  {/* Date & Time Slot */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                        Preferred Date
                      </label>
                      <input
                        type="date"
                        required
                        value={bookingDate}
                        onChange={(e) => setBookingDate(e.target.value)}
                        className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:bg-white focus:border-zinc-900 focus:outline-none font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                        Time Slot (60 Mins)
                      </label>
                      <select
                        value={bookingTime}
                        onChange={(e) => setBookingTime(e.target.value)}
                        className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:bg-white focus:border-zinc-900 focus:outline-none font-medium"
                      >
                        <option value="10:00 AM - 11:00 AM">10:00 AM - 11:00 AM</option>
                        <option value="02:00 PM - 03:00 PM">02:00 PM - 03:00 PM</option>
                        <option value="04:00 PM - 05:00 PM">04:00 PM - 05:00 PM</option>
                        <option value="06:00 PM - 07:00 PM">06:00 PM - 07:00 PM</option>
                        <option value="08:00 PM - 09:00 PM">08:00 PM - 09:00 PM</option>
                      </select>
                    </div>
                  </div>

                  {/* Specific Doubt Description */}
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                      Specific Doubt or Topic to Cover
                    </label>
                    <textarea
                      rows="3"
                      value={topicDoubt}
                      onChange={(e) => setTopicDoubt(e.target.value)}
                      placeholder="e.g. Need assistance with Rotational Dynamics angular momentum conservation or Mains answer structure."
                      className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:bg-white focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-200 font-medium"
                    ></textarea>
                  </div>

                  {/* Subscription Credit vs Direct Teacher Payment */}
                  {Number(selectedMentor.hourly_rate) > 0 && studentSubInfo.classesRemaining > 0 && (
                    <div className="p-3.5 rounded-xl border border-indigo-200 bg-indigo-50/50 space-y-2 text-xs">
                      <div className="font-extrabold text-zinc-900">Choose Payment Option</div>
                      <label className="flex items-center justify-between gap-2 p-2 rounded-lg bg-white border border-indigo-200 cursor-pointer">
                        <span className="flex items-center gap-2 font-bold text-zinc-800">
                          <input
                            type="radio"
                            name="bookingPayMode"
                            checked={bookingPaymentMode === 'credit'}
                            onChange={() => setBookingPaymentMode('credit')}
                          />
                          <span>Use 1 Subscription Class Credit</span>
                        </span>
                        <span className="text-[11px] font-extrabold text-[#0F766E]">{studentSubInfo.classesRemaining} left • ₹0</span>
                      </label>
                      <label className="flex items-center justify-between gap-2 p-2 rounded-lg bg-white border border-zinc-200 cursor-pointer">
                        <span className="flex items-center gap-2 font-bold text-zinc-800">
                          <input
                            type="radio"
                            name="bookingPayMode"
                            checked={bookingPaymentMode === 'direct'}
                            onChange={() => setBookingPaymentMode('direct')}
                          />
                          <span>Pay Mentor Directly</span>
                        </span>
                        <span className="text-[11px] font-extrabold text-zinc-900">₹{selectedMentor.hourly_rate}</span>
                      </label>
                    </div>
                  )}

                  {/* Pricing Summary */}
                  <div className="bg-zinc-50 p-3.5 rounded-xl border border-zinc-200 flex items-center justify-between text-xs">
                    <div>
                      <span className="text-zinc-500 block">Session Duration</span>
                      <span className="font-bold text-zinc-900">60 Minutes 1-on-1 Live</span>
                    </div>
                    <div className="text-right">
                      <span className="text-zinc-500 block">Total Fee</span>
                      <span className="text-base font-black text-zinc-950">
                        {Number(selectedMentor.hourly_rate) === 0
                          ? 'FREE (₹0)'
                          : bookingPaymentMode === 'credit' && studentSubInfo.classesRemaining > 0
                            ? '1 Class Credit (₹0)'
                            : `₹${selectedMentor.hourly_rate}`}
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setBookingModalOpen(false)}
                      className="flex-1 py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-xl text-xs font-bold transition"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={bookingSubmitting}
                      className="flex-1 py-2.5 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl text-xs font-bold transition shadow-md shadow-[#5A4BDA]/25 disabled:opacity-50"
                    >
                      {bookingSubmitting ? 'Confirming Class...' : 'Confirm & Book Class'}
                    </button>
                  </div>
                </form>
              )}
            </div>

          </div>
        </div>
      )}

      {/* Mentor Reviews Modal */}
      {reviewMentor && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[85vh] overflow-y-auto p-6 shadow-2xl border border-zinc-200 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <div>
                <h3 className="text-base font-black text-zinc-950">Student Reviews — {reviewMentor.name}</h3>
                <p className="text-xs text-zinc-500">Average Rating: {Number(reviewMentor.rating || 5).toFixed(1)} ★</p>
              </div>
              <button onClick={() => setReviewMentor(null)} className="p-1.5 rounded-full hover:bg-zinc-100 text-zinc-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitMentorReview} className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-zinc-800">Rate this Mentor</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setNewRating(star)}
                      className={`p-1 ${star <= newRating ? 'text-amber-500' : 'text-zinc-300'}`}
                    >
                      <Star className={`w-4 h-4 ${star <= newRating ? 'fill-amber-500' : ''}`} />
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                rows="2"
                required
                placeholder="Share your 1-on-1 class experience..."
                value={newReviewText}
                onChange={(e) => setNewReviewText(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-zinc-200 rounded-xl focus:outline-none focus:border-[#5A4BDA]"
              />
              <button type="submit" className="w-full py-2.5 bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold rounded-xl">
                Submit Review
              </button>
            </form>

            <div className="space-y-3">
              {mentorReviews.length === 0 ? (
                <p className="text-xs text-center text-zinc-400 py-4">No reviews yet. Be the first student to review!</p>
              ) : (
                mentorReviews.map(r => (
                  <div key={r.id} className="p-3.5 rounded-2xl border border-zinc-200 space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-zinc-900">{r.user_name}</span>
                      <span className="text-amber-600 font-bold">{r.rating} ★</span>
                    </div>
                    <p className="text-zinc-600">{r.comment}</p>
                    <div className="text-[10px] text-zinc-400">{r.created_at}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
