import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Search, 
  ArrowRight, 
  BookOpen, 
  FileText, 
  Calendar, 
  HelpCircle, 
  Users, 
  Sparkles, 
  Star, 
  Eye, 
  Download, 
  CheckCircle, 
  Heart, 
  ChevronRight,
  ChevronLeft,
  TrendingUp,
  Award,
  Compass,
  Landmark,
  Scale,
  Briefcase,
  Train,
  GraduationCap,
  ShieldCheck,
  Video,
  Clock,
  MapPin,
  Check
} from 'lucide-react';

export default function HomePage() {
  const { navigate, addToCart, showToast, user } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [resourceTab, setResourceTab] = useState('mostViewed'); // 'mostViewed' | 'topRated' | 'latest'
  const [selectedExamTab, setSelectedExamTab] = useState('All');
  const [resources, setResources] = useState([]);
  const [mentors, setMentors] = useState([]);
  const [myClasses, setMyClasses] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [heroBanners, setHeroBanners] = useState([]);
  const [bannerSlideIdx, setBannerSlideIdx] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setMyClasses([]); return; }
    const q = user.id ? `studentId=${encodeURIComponent(user.id)}` : `email=${encodeURIComponent(user.email)}`;
    fetch(`/api/mentors/bookings?${q}`)
      .then(r => r.json())
      .then(d => setMyClasses((d.bookings || []).filter(b => b.status !== 'Completed' && b.status !== 'Cancelled')))
      .catch(() => {});
  }, [user]);
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem('studysaathi_wishlist');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    fetchResources(resourceTab, selectedExamTab);
    fetchTopMentors();
    fetchAnnouncements();
    fetch('/api/hero-banners')
      .then(r => r.json())
      .then(d => setHeroBanners(d.banners || []))
      .catch(() => {});
  }, [resourceTab, selectedExamTab]);

  const activeSlides = heroBanners.length > 0 ? heroBanners : [
    {
      id: 'default-1',
      badge: 'LIVE MENTORSHIP',
      title: '1-on-1 Live Classes with Verified Rankers',
      subtitle: 'Book Free (₹0) or specialized doubt-clearing sessions across UPSC, JEE, NEET, SSC & Banking.',
      cta_text: 'Explore Mentors',
      cta_page: 'mentors',
      image_url: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80',
      bg_style: 'from-[#1B2124] via-zinc-900 to-[#5A4BDA]'
    },
    {
      id: 'default-2',
      badge: 'SAATHI STORE',
      title: 'Shop New & Used Student Stationery',
      subtitle: 'Notebooks, calculators, study lamps & exam essentials — buy or list items marked NEW or USED.',
      cta_text: 'Visit Saathi Store',
      cta_page: 'store',
      image_url: 'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?auto=format&fit=crop&w=900&q=80',
      bg_style: 'from-[#0F3D3E] via-[#134E4A] to-zinc-950'
    },
    {
      id: 'default-3',
      badge: 'NCERT HUB',
      title: 'Interactive NCERT Reader & Free Chapter Tests',
      subtitle: 'Read Classes 6–12 chapters live and test yourself across Easy, Medium & Hard levels.',
      cta_text: 'Start Free Test',
      cta_page: 'ncert',
      image_url: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=900&q=80',
      bg_style: 'from-[#312E81] via-[#4938C7] to-zinc-950'
    }
  ];

  useEffect(() => {
    if (activeSlides.length <= 1) return;
    const interval = setInterval(() => {
      setBannerSlideIdx((prev) => (prev + 1) % activeSlides.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [activeSlides.length]);

  const fetchAnnouncements = async () => {
    try {
      const res = await fetch('/api/announcements');
      const data = await res.json();
      setAnnouncements(data.announcements || []);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchResources = async (tab, exam) => {
    try {
      setLoading(true);
      let url = `/api/notes?tab=${tab}`;
      if (exam && exam !== 'All') {
        url += `&exam=${encodeURIComponent(exam)}`;
      }
      const res = await fetch(url);
      const data = await res.json();
      setResources(data.notes || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchTopMentors = async () => {
    try {
      const res = await fetch('/api/mentors');
      const data = await res.json();
      setMentors((data.mentors || []).slice(0, 3));
    } catch (e) {
      console.error(e);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate('notes', { search: searchTerm.trim() });
    }
  };

  const toggleWishlist = (id, e) => {
    e.stopPropagation();
    setWishlist(prev => {
      const next = { ...prev, [id]: !prev[id] };
      try { localStorage.setItem('studysaathi_wishlist', JSON.stringify(next)); } catch (_) {}
      showToast(next[id] ? 'Saved to your library' : 'Removed from library', 'info');
      return next;
    });
  };

  const examCategories = [
    { 
      id: 'jee', 
      name: 'JEE Main & Adv', 
      badge: 'IIT BOMBAY & DELHI RANKERS',
      desc: 'Rotational Mechanics, Organic Mechanisms & Calculus compendiums',
      image: 'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?auto=format&fit=crop&w=400&q=80',
      icon: GraduationCap, 
      color: 'border-slate-200 hover:border-[#5A4BDA]',
      tagColor: 'bg-zinc-900/90 text-white border-zinc-700',
      action: () => navigate('notes', { exam: 'JEE Main & Adv' })
    },
    { 
      id: 'neet', 
      name: 'NEET UG Medical', 
      badge: 'AIIMS GOLD MEDALISTS',
      desc: 'Line-by-line NCERT diagrammatic atlases and physiological mindmaps',
      image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=400&q=80',
      icon: Award, 
      color: 'border-slate-200 hover:border-[#5A4BDA]',
      tagColor: 'bg-zinc-900/90 text-white border-zinc-700',
      action: () => navigate('notes', { exam: 'NEET UG' })
    },
    { 
      id: 'upsc', 
      name: 'UPSC CSE (IAS/IPS)', 
      badge: 'MAINS TOPPER HANDWRITTEN',
      desc: 'Articles 1-395 Polity flowcharts, Modern History & GS IV ethics case studies',
      image: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=400&q=80',
      icon: Scale, 
      color: 'border-slate-200 hover:border-[#5A4BDA]',
      tagColor: 'bg-zinc-900/90 text-white border-zinc-700',
      action: () => navigate('notes', { exam: 'UPSC CSE' })
    },
    { 
      id: 'ssc', 
      name: 'SSC CGL & CHSL', 
      badge: 'AIR 18 SPEED ARITHMETIC',
      desc: '1500+ Vedic speed maths shortcuts & non-verbal analytical reasoning banks',
      image: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=400&q=80',
      icon: Briefcase, 
      color: 'border-slate-200 hover:border-[#5A4BDA]',
      tagColor: 'bg-zinc-900/90 text-white border-zinc-700',
      action: () => navigate('notes', { exam: 'SSC CGL' })
    },
    { 
      id: 'banking', 
      name: 'Banking (IBPS & SBI)', 
      badge: 'EX-CHIEF MANAGER SBI',
      desc: 'Monetary policy mechanics, Basel III, IBC code & financial awareness',
      image: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=400&q=80',
      icon: Landmark, 
      color: 'border-slate-200 hover:border-[#5A4BDA]',
      tagColor: 'bg-zinc-900/90 text-white border-zinc-700',
      action: () => navigate('notes', { exam: 'Banking' })
    },
    { 
      id: 'defense', 
      name: 'Defense (NDA / CDS)', 
      badge: 'COL. K. S. RATHORE (RETD.)',
      desc: 'SSB Officer Like Qualities (OLQ), TAT/WAT psychology & 10-yr solved papers',
      image: 'https://images.unsplash.com/photo-1579208575657-c595a053b9b7?auto=format&fit=crop&w=400&q=80',
      icon: ShieldCheck, 
      color: 'border-slate-200 hover:border-[#5A4BDA]',
      tagColor: 'bg-zinc-900/90 text-white border-zinc-700',
      action: () => navigate('notes', { exam: 'Defense' })
    }
  ];

  return (
    <div className="space-y-12 pb-20 bg-[#F8FAFC] text-[#1B2124]">
      
      {/* Live Admin Platform Announcement Banner (PW Teal-Slate Banner Style) */}
      {announcements.length > 0 && (
        <div className="!mb-0 bg-gradient-to-r from-[#0F3D3E] via-[#134E4A] to-[#0B2E30] border-b border-teal-900/40 text-white px-4 py-2.5 text-xs font-semibold shadow-xs">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <span className="bg-white text-[#0F3D3E] text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-wider shrink-0">
                {announcements[0].badge || 'ANNOUNCEMENT'}
              </span>
              <span className="font-bold text-amber-300 shrink-0">{announcements[0].title}:</span>
              <span className="truncate opacity-95 text-teal-50 text-[11px]">{announcements[0].content}</span>
            </div>
            <button
              onClick={() => navigate('notes')}
              className="text-[11px] bg-white text-[#0F3D3E] hover:bg-amber-50 px-3 py-1 rounded-md font-extrabold shrink-0 self-end sm:self-auto transition"
            >
              Explore Now →
            </button>
          </div>
        </div>
      )}

      {/* MOVING HERO BANNER CAROUSEL (Admin-Controlled PW-Style Strip) */}
      <section className="!mt-0 bg-white border-b border-slate-200/80 py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-3">
          <div className="relative overflow-hidden rounded-2xl shadow-md border border-slate-200">
            <div
              className="flex transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${bannerSlideIdx * 100}%)` }}
            >
              {activeSlides.map((slide) => (
                <div
                  key={slide.id}
                  onClick={() => navigate(slide.cta_page || 'mentors')}
                  className={`w-full shrink-0 bg-gradient-to-r ${slide.bg_style || 'from-[#1B2124] via-zinc-900 to-[#5A4BDA]'} text-white cursor-pointer`}
                >
                  <div className="grid grid-cols-1 md:grid-cols-12 items-center min-h-[190px] sm:min-h-[220px]">
                    <div className="md:col-span-7 p-6 sm:p-8 lg:px-10 space-y-2.5">
                      <span className="inline-block bg-white/15 border border-white/25 text-amber-300 text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded">
                        {slide.badge || 'FEATURED'}
                      </span>
                      <h2 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight leading-tight">
                        {slide.title}
                      </h2>
                      {slide.subtitle && (
                        <p className="text-xs sm:text-sm text-white/85 max-w-xl leading-relaxed line-clamp-2">
                          {slide.subtitle}
                        </p>
                      )}
                      <div className="pt-1">
                        <span className="inline-flex items-center gap-1.5 bg-white text-zinc-950 hover:bg-amber-50 font-extrabold text-xs px-4 py-2 rounded-xl shadow-xs transition">
                          <span>{slide.cta_text || 'Explore Now'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                    <div className="hidden md:block md:col-span-5 h-full min-h-[220px] relative overflow-hidden">
                      <img
                        src={slide.image_url || 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80'}
                        alt={slide.title}
                        className="w-full h-full object-cover opacity-90"
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-transparent" />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {activeSlides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setBannerSlideIdx((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
                  }}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center transition"
                  aria-label="Previous Banner"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setBannerSlideIdx((prev) => (prev + 1) % activeSlides.length);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center transition"
                  aria-label="Next Banner"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>

          {activeSlides.length > 1 && (
            <div className="flex items-center justify-center gap-1.5">
              {activeSlides.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setBannerSlideIdx(idx)}
                  className={`h-1.5 rounded-full transition-all ${
                    bannerSlideIdx === idx ? 'w-6 bg-[#5A4BDA]' : 'w-1.5 bg-slate-300 hover:bg-slate-400'
                  }`}
                  aria-label={`Slide ${idx + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* HERO SECTION: Clean Lavender-White Atmospheric Surface with Indigo & Dark Ink Typography */}
      <section className="!mt-0 relative overflow-hidden bg-gradient-to-br from-[#F6F5FF] via-white to-[#EEF2FF] text-[#1B2124] pt-12 pb-16 lg:pb-20 border-b border-indigo-100/80">
        
        {/* Subtle decorative dot accents */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#5A4BDA]/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-teal-500/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            {/* Left Content (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200/80 text-[#5A4BDA] text-xs font-black tracking-wider uppercase">
                <span className="w-2 h-2 rounded-full bg-[#5A4BDA] animate-pulse"></span>
                <span>India's Multi-Exam Ecosystem & Real Mentorship</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1] text-[#1B2124]">
                Learn from Verified <br />
                <span className="text-[#5A4BDA]">
                  Rankers &amp; Top Faculty.
                </span>
              </h1>

              <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-2xl font-normal">
                Replace generic bots with dedicated human mentorship. Access authentic toppers' handwritten notes, solved PYQs, and book 1-on-1 live doubt-clearing sessions across <strong className="text-[#1B2124]">UPSC, JEE, NEET, SSC, Banking, and Defense</strong>.
              </p>

              {/* Offline Learning Hubs Roadmap Notice */}
              <div className="p-3.5 bg-white border border-slate-200 shadow-2xs rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 text-slate-600">
                  <MapPin className="w-4 h-4 text-[#0F766E] shrink-0" />
                  <span>
                    <strong className="text-[#1B2124]">Online Live Classes active today.</strong> Physical StudySaathi Learning Hubs opening in <strong className="text-[#1B2124]">November 2026</strong> across Delhi NCR, Kota, Prayagraj & Bengaluru.
                  </span>
                </div>
                <button
                  onClick={() => navigate('mentors')}
                  className="shrink-0 bg-[#1B2124] hover:bg-black text-white font-bold px-3 py-1.5 rounded-lg transition text-xs flex items-center gap-1 shadow-xs"
                >
                  <span>Explore Mentors</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Search Bar in Clean White + Indigo */}
              <form onSubmit={handleSearch} className="relative max-w-xl">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <Search className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search JEE Physics, NEET Biology, UPSC Polity, Banking, or Mentors..."
                  className="w-full pl-10 pr-28 py-3.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-[#1B2124] placeholder-slate-400 focus:outline-none focus:border-[#5A4BDA] focus:ring-2 focus:ring-indigo-100 transition shadow-xs"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1.5 bottom-1.5 px-5 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-lg text-xs font-bold transition flex items-center gap-1 shadow-xs"
                >
                  <span>Search</span>
                </button>
              </form>

              {/* Direct Action CTAs */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => navigate('mentors')}
                  className="inline-flex items-center gap-2 bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-extrabold px-6 py-3 rounded-xl shadow-md shadow-[#5A4BDA]/25 transition text-xs sm:text-sm group"
                >
                  <Award className="w-4 h-4" />
                  <span>Book 1-on-1 Mentor Class</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  onClick={() => navigate('notes')}
                  className="inline-flex items-center gap-2 bg-white hover:bg-indigo-50 text-[#5A4BDA] font-bold px-5 py-3 rounded-xl border border-indigo-200 transition text-xs sm:text-sm shadow-2xs"
                >
                  <span>Notes &amp; Study Library</span>
                </button>
                <button
                  onClick={() => navigate('become-mentor')}
                  className="inline-flex items-center gap-1.5 text-slate-600 hover:text-[#5A4BDA] font-bold px-3 py-2 text-xs transition"
                >
                  <span>Teach &amp; Earn (90% Pay)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>

            {/* Right EdTech Ecosystem Quick-Launch Grid (5 cols) */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div
                onClick={() => navigate('mentors')}
                className="bg-white border border-slate-200/90 p-5 rounded-2xl shadow-sm space-y-2.5 hover:border-[#5A4BDA] hover:shadow-md cursor-pointer transition group"
              >
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-[#5A4BDA] flex items-center justify-center">
                  <Video className="w-5 h-5" />
                </div>
                <div className="text-sm font-extrabold text-[#1B2124] group-hover:text-[#5A4BDA] transition">Live 1-on-1 Mentors</div>
                <p className="text-[11px] text-slate-500 leading-relaxed">Book verified rankers &amp; faculty for Free or paid live doubt sessions.</p>
              </div>

              <div
                onClick={() => navigate('ncert')}
                className="bg-white border border-slate-200/90 p-5 rounded-2xl shadow-sm space-y-2.5 hover:border-[#0F766E] hover:shadow-md cursor-pointer transition group"
              >
                <div className="w-10 h-10 rounded-xl bg-teal-50 text-[#0F766E] flex items-center justify-center">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div className="text-sm font-extrabold text-[#1B2124] group-hover:text-[#0F766E] transition">NCERT Hub &amp; Tests</div>
                <p className="text-[11px] text-slate-500 leading-relaxed">Interactive book reader with free Easy, Medium &amp; Hard chapter tests.</p>
              </div>

              <div
                onClick={() => navigate('pyqs')}
                className="bg-white border border-slate-200/90 p-5 rounded-2xl shadow-sm space-y-2.5 hover:border-amber-400 hover:shadow-md cursor-pointer transition group"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="text-sm font-extrabold text-[#1B2124] group-hover:text-amber-700 transition">PYQs &amp; Topper Notes</div>
                <p className="text-[11px] text-slate-500 leading-relaxed">Previous year question papers, exam blueprints &amp; revision decks.</p>
              </div>

              <div
                onClick={() => navigate('current-affairs')}
                className="bg-white border border-slate-200/90 p-5 rounded-2xl shadow-sm space-y-2.5 hover:border-slate-400 hover:shadow-md cursor-pointer transition group"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-100 text-[#1B2124] flex items-center justify-center">
                  <Calendar className="w-5 h-5" />
                </div>
                <div className="text-sm font-extrabold text-[#1B2124] group-hover:text-[#5A4BDA] transition">News &amp; Groups</div>
                <p className="text-[11px] text-slate-500 leading-relaxed">Multimedia exam briefs, study groups &amp; peer doubt discussions.</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* SCHEDULED ONLINE CLASSES SECTION (Live for Signed-In Students) */}
      {myClasses.filter(cls => cls.status !== 'Completed' && cls.status !== 'Cancelled').length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="bg-white rounded-3xl border border-indigo-200 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-black uppercase tracking-wider text-[#5A4BDA]">Scheduled Online Classes</div>
                <h2 className="text-lg font-black text-[#1B2124]">Your Upcoming 1-on-1 Live Mentorship</h2>
              </div>
              <button
                onClick={() => navigate('classes')}
                className="text-xs font-bold text-[#5A4BDA] hover:text-[#4938C7] flex items-center gap-1"
              >
                <span>Open Full Class Schedule</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myClasses.filter(cls => cls.status !== 'Completed' && cls.status !== 'Cancelled').slice(0, 2).map(cls => (
                <div key={cls.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#5A4BDA] text-white">{cls.exam}</span>
                      <span className="text-[11px] font-bold text-[#0F766E]">{cls.status}</span>
                    </div>
                    <div className="text-sm font-extrabold text-[#1B2124]">{cls.subject} with {cls.mentor_name}</div>
                    <div className="text-xs text-slate-500 font-medium">{cls.date} • {cls.time_slot}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => navigate('classes')}
                      className="px-3.5 py-2 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl text-xs font-bold flex items-center gap-1"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Join Class</span>
                    </button>
                    <a
                      href={cls.meeting_link || 'https://meet.google.com/new'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 bg-[#0F766E] hover:bg-teal-800 text-white rounded-xl text-xs font-bold"
                    >
                      Meet ↗
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ECOSYSTEM HIGHLIGHTS BENTO SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-[#0F2537] via-[#142D42] to-[#1B2124] rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-slate-800 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-300">Complete Preparation Ecosystem</span>
              <h2 className="text-xl sm:text-2xl font-black mt-1">Everything You Need — From Boards to PG &amp; Govt Exams</h2>
            </div>
            <button
              onClick={() => navigate('test-series')}
              className="px-4 py-2 rounded-xl bg-white text-[#0F2537] text-xs font-extrabold hover:bg-slate-100 transition self-start sm:self-auto"
            >
              Explore Test Series →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { title: '1-on-1 Live Mentors', desc: 'Verified rankers & teachers with live WebRTC classroom, whiteboard & instant booking.', page: 'mentors', badge: 'Live Audio/Video' },
              { title: 'Test Series & Mocks', desc: 'Timed exam papers with negative marking, instant scorecards & detailed solutions.', page: 'test-series', badge: 'All Exams' },
              { title: 'PW-Style PYQ Portal', desc: 'Exam folders & alternating PDF bank across Boards, UG, Govt & PG/Masters.', page: 'pyqs', badge: 'Free & Paid' },
              { title: 'NCERT Hub & Tests', desc: 'Complete Class 6–12 official NCERT chapter links with Easy, Medium & Hard tests.', page: 'ncert', badge: 'Class 6–12' }
            ].map((card) => (
              <button
                key={card.title}
                type="button"
                onClick={() => navigate(card.page)}
                className="p-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-left transition space-y-2 group"
              >
                <span className="inline-block px-2 py-0.5 rounded-md bg-amber-400/20 text-amber-300 text-[10px] font-extrabold uppercase">
                  {card.badge}
                </span>
                <div className="text-sm font-extrabold text-white group-hover:text-amber-300 transition">{card.title}</div>
                <p className="text-[11px] text-slate-300 leading-relaxed">{card.desc}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* MULTI-EXAM EXAMINATION CARDS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="text-xs font-black uppercase tracking-widest text-zinc-500 mb-1">National Portfolios</div>
            <h2 className="text-2xl font-black text-zinc-950 tracking-tight">Choose Your Examination Discipline</h2>
            <p className="text-xs text-zinc-500 mt-0.5">Explore syllabus-mapped handwritten topper notes, previous year question banks, and specialized 1-on-1 mentors.</p>
          </div>
          <button 
            onClick={() => navigate('notes')}
            className="text-xs font-bold text-[#5A4BDA] hover:text-[#4938C7] flex items-center gap-1 transition"
          >
            <span>View All Curriculums</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {examCategories.map((exam) => {
            const Icon = exam.icon;
            return (
              <div
                key={exam.id}
                onClick={exam.action}
                className="bg-white rounded-2xl border border-slate-200/90 hover:border-[#5A4BDA] hover:shadow-md transition cursor-pointer flex flex-col justify-between group overflow-hidden"
              >
                <div className="relative h-28 w-full overflow-hidden bg-slate-900">
                  <img
                    src={exam.image}
                    alt={exam.name}
                    className="w-full h-full object-cover opacity-85 group-hover:scale-105 group-hover:opacity-100 transition-all duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider border ${exam.tagColor}`}>
                      {exam.badge}
                    </span>
                    <Icon className="w-4 h-4 text-white drop-shadow-sm" />
                  </div>
                </div>

                <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-extrabold text-[#1B2124] group-hover:text-[#5A4BDA] transition">{exam.name}</h3>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed line-clamp-2">{exam.desc}</p>
                  </div>

                  <div className="pt-3 mt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-700 group-hover:text-[#5A4BDA]">
                    <span>Access Notes & Mentors</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* FEATURED 1-ON-1 VERIFIED MENTORS SHOWCASE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="text-xs font-black uppercase tracking-widest text-[#0F766E] mb-1">Human Intelligence • Zero AI</div>
            <h2 className="text-2xl font-black text-[#1B2124] tracking-tight">Verified 1-on-1 Mentors & Faculty</h2>
            <p className="text-xs text-slate-500 mt-0.5">Book dedicated 60-minute interactive live classes to clear your individual doubts directly.</p>
          </div>
          <button 
            onClick={() => navigate('mentors')}
            className="text-xs font-bold text-[#5A4BDA] hover:text-[#4938C7] flex items-center gap-1 transition"
          >
            <span>See All Verified Mentors</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {mentors.length === 0 ? (
          <div className="bg-white rounded-2xl border border-zinc-200 p-8 text-center space-y-3">
            <Award className="w-10 h-10 text-zinc-300 mx-auto" />
            <h3 className="text-sm font-bold text-zinc-900">No Mentors Onboarded Yet</h3>
            <p className="text-xs text-zinc-500 max-w-md mx-auto">
              Approved mentors from Careers Applications or direct Admin Faculty additions will automatically appear here for 1-on-1 live booking.
            </p>
            <button
              onClick={() => navigate('become-mentor')}
              className="px-4 py-2 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl text-xs font-bold transition shadow-xs"
            >
              Apply to Become a Mentor
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {mentors.map((m) => (
            <div
              key={m.id}
              className="bg-white rounded-2xl border border-zinc-200/90 hover:border-zinc-400 p-5 shadow-xs flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={m.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(m.name)}`}
                      onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(m.name)}`; }}
                      alt={m.name}
                      className="w-13 h-13 rounded-xl object-cover border border-zinc-200 ring-1 ring-zinc-300 shadow-xs shrink-0"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-bold text-[#1B2124] text-sm">{m.name}</h4>
                        <CheckCircle className="w-3.5 h-3.5 text-[#5A4BDA] fill-indigo-50" />
                      </div>
                      <div className="text-[11px] font-semibold text-slate-600 leading-tight mt-0.5">{m.title}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 bg-amber-50 text-amber-700 px-2 py-0.5 rounded text-xs font-bold shrink-0">
                    <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                    <span>{m.rating.toFixed(1)}</span>
                  </div>
                </div>

                <p className="text-xs text-zinc-600 line-clamp-2 leading-relaxed">
                  {m.bio}
                </p>

                <div className="flex flex-wrap gap-1 pt-1">
                  {m.exams_taught.split(',').map((ex, i) => (
                    <span key={i} className="px-2 py-0.5 rounded bg-zinc-100 text-zinc-700 text-[10px] font-bold">
                      {ex.trim()}
                    </span>
                  ))}
                  <span className="px-2 py-0.5 rounded bg-zinc-900 text-white text-[10px] font-semibold">
                    {m.experience_years}+ Yrs Experience
                  </span>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-zinc-100 flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-zinc-400 font-semibold uppercase">1-on-1 Class</div>
                  <div className="text-base font-black text-zinc-950">
                    {Number(m.hourly_rate) === 0 ? (
                      <span className="text-[#0F766E]">FREE <span className="text-[10px] font-semibold">(₹0 / hour)</span></span>
                    ) : (
                      <>₹{m.hourly_rate} <span className="text-[10px] text-zinc-500 font-normal">/ hour</span></>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => navigate('mentors')}
                  className="px-3.5 py-1.5 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-lg text-xs font-bold transition flex items-center gap-1 shadow-xs"
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>Book Class</span>
                </button>
              </div>
            </div>
          ))}
          </div>
        )}
      </section>

      {/* VERIFIED NOTES MARKETPLACE TABS & GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 pb-4">
          <div>
            <div className="text-xs font-black uppercase tracking-widest text-zinc-500 mb-1">Authentic Catalog</div>
            <h2 className="text-2xl font-black text-zinc-950 tracking-tight">Verified Multi-Exam Study Resources</h2>
          </div>

          {/* Exam Filter Tabs */}
          <div className="flex flex-wrap gap-1.5 bg-zinc-100 p-1 rounded-xl text-xs font-bold">
            {['All', 'JEE Main & Adv', 'NEET UG', 'UPSC CSE', 'SSC CGL', 'Banking', 'Defense'].map((ex) => (
              <button
                key={ex}
                onClick={() => setSelectedExamTab(ex)}
                className={`px-3 py-1.5 rounded-lg transition ${
                  selectedExamTab === ex
                    ? 'bg-black text-white shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-200/60'
                }`}
              >
                {ex}
              </button>
            ))}
          </div>
        </div>

        {/* Resources Grid */}
        {loading ? (
          <div className="py-16 text-center">
            <div className="inline-block w-8 h-8 border-4 border-[#5A4BDA] border-t-transparent rounded-full animate-spin mb-2"></div>
            <p className="text-xs text-slate-500 font-semibold">Loading authentic exam resources...</p>
          </div>
        ) : resources.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-zinc-200 text-zinc-500">
            <BookOpen className="w-10 h-10 text-zinc-300 mx-auto mb-2" />
            <div className="font-bold text-zinc-800 text-sm">No notes found for this category</div>
            <p className="text-xs text-zinc-400 mt-1">Try selecting 'All' to browse our full repository.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {resources.map((note) => (
              <div
                key={note.id}
                onClick={() => navigate('note-detail', { id: note.id })}
                className="bg-white rounded-2xl border border-zinc-200/90 hover:border-zinc-400 overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between cursor-pointer group"
              >
                <div>
                  {/* Note Cover Preview */}
                  <div className="relative h-44 bg-zinc-900 overflow-hidden">
                    <img
                      src={note.cover_image || note.coverImage || 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80'}
                      onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80'; }}
                      alt={note.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90"
                    />
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                      <span className="bg-black/80 backdrop-blur-md text-white text-[10px] font-extrabold uppercase px-2 py-0.5 rounded border border-white/10">
                        {note.exam}
                      </span>
                      <span className="bg-zinc-900/90 text-white text-[10px] font-bold px-1.5 py-0.5 rounded border border-zinc-700">
                        {note.format || 'PDF'}
                      </span>
                    </div>

                    <button
                      onClick={(e) => toggleWishlist(note.id, e)}
                      className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-black/60 hover:bg-black text-white transition"
                    >
                      <Heart className={`w-3.5 h-3.5 ${wishlist[note.id] ? 'fill-rose-500 text-rose-500' : ''}`} />
                    </button>
                  </div>

                  {/* Body Content */}
                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>{note.subject}</span>
                      <span className="flex items-center gap-1 text-slate-700 font-bold">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span>{note.rating?.toFixed(1) || '4.9'}</span>
                        <span className="text-slate-400 text-[10px]">({note.reviews_count || note.reviews || 42})</span>
                      </span>
                    </div>

                    <h4 className="font-extrabold text-[#1B2124] text-xs sm:text-sm line-clamp-2 leading-snug group-hover:text-[#5A4BDA] transition">
                      {note.title}
                    </h4>

                    <div className="text-[11px] text-zinc-500 flex items-center gap-1.5 pt-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-zinc-400"></span>
                      <span className="truncate">By {note.author_name || note.author || 'Senior Faculty'}</span>
                    </div>
                  </div>
                </div>

                {/* Footer Price & Add to Cart */}
                <div className="p-4 pt-3 border-t border-zinc-100 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-black text-zinc-950">
                      ₹{note.price}
                      {note.original_price && note.original_price > note.price && (
                        <span className="text-[11px] text-zinc-400 line-through font-normal ml-1.5">
                          ₹{note.original_price}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      addToCart(note);
                    }}
                    className="px-3 py-1.5 bg-[#1B2124] hover:bg-[#5A4BDA] text-white rounded-lg text-xs font-bold transition flex items-center gap-1 shadow-xs"
                  >
                    <span>Add to Cart</span>
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3-STEP WORKFLOW BAR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#5A4BDA] text-white flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-[#1B2124]">Choose Your Exam Track</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">Select JEE, NEET, UPSC, SSC, Banking, or Defense to filter relevant notes, NCERT chapters, PYQs, and study blueprints.</p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#0F766E] text-white flex items-center justify-center shrink-0">
              <Video className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-[#1B2124]">Learn with Verified Mentors</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">Book dedicated 1-on-1 live interactive sessions with admin-verified rankers and subject specialists.</p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#1B2124] text-white flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-[#1B2124]">Download &amp; Track Progress</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">Access purchased notes, NCERT test reports, session messages, and wallet earnings inside your account library.</p>
            </div>
          </div>
        </div>
      </section>

      {/* EDUCATOR CAREERS BANNER (PW Deep Teal-Slate Style) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-gradient-to-r from-[#0F3D3E] via-[#134E4A] to-[#0B2E30] text-white p-8 sm:p-10 border border-teal-900/40 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden shadow-lg">
          <div className="relative z-10 space-y-2 max-w-xl">
            <span className="px-2.5 py-0.5 rounded bg-amber-400/20 border border-amber-300/30 text-amber-300 text-[10px] font-black uppercase tracking-wider">
              We Are Hiring Top Educators
            </span>
            <h3 className="text-2xl sm:text-3xl font-black tracking-tight">Teach on StudySaathi &amp; Retain 90% Revenue</h3>
            <p className="text-xs text-teal-100/90 leading-relaxed">
              If you have cracked JEE Advanced, NEET, UPSC CSE, or SSC CGL with top rank, join our verified faculty pool. Take 1-on-1 virtual sessions on your own schedule.
            </p>
          </div>

          <div className="relative z-10 flex gap-3 shrink-0">
            <button
              onClick={() => navigate('become-mentor')}
              className="px-5 py-3 bg-white hover:bg-amber-50 text-[#0F3D3E] font-extrabold rounded-xl text-xs transition shadow-md flex items-center gap-2"
            >
              <span>Apply as Mentor</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}
