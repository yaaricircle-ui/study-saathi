import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { TARGET_TRACKS } from '../constants/exams';
import logoImg from '../assets/logo.png';
import { 
  BookOpen, 
  Search, 
  Bell, 
  ShoppingCart, 
  ChevronDown, 
  User, 
  LogOut, 
  LayoutDashboard, 
  Upload, 
  FileText, 
  Layers, 
  Sparkles, 
  Users, 
  HelpCircle, 
  CheckCircle2, 
  X, 
  Award, 
  Video, 
  ArrowRight,
  Menu,
  ShoppingBag,
  GraduationCap
} from 'lucide-react';
import { firebaseSignOut } from '../services/firebase';

export default function Navbar() {
  const {
    currentPage,
    navigate,
    user,
    setUser,
    setAuthSession,
    cart,
    setCartOpen,
    notifications,
    setNotifications,
    markAllNotificationsRead,
    showToast,
    targetTrack,
    setTrackModalOpen
  } = useApp();

  const [searchVal, setSearchVal] = useState('');
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setProfileDropdownOpen(false);
        setNotifDropdownOpen(false);
        setMoreDropdownOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setProfileDropdownOpen(false);
        setNotifDropdownOpen(false);
        setMoreDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchVal.trim()) {
      navigate('notes', { search: searchVal.trim() });
    }
  };

  const unreadNotifs = notifications.filter(n => !n.read).length;

  const markAllNotifsRead = () => {
    markAllNotificationsRead();
  };

  const handleLogout = async () => {
    try {
      await firebaseSignOut();
    } catch (e) {
      console.warn('Firebase signout warning:', e);
    }
    setAuthSession(null);
    setProfileDropdownOpen(false);
    showToast('Logged out successfully', 'info');
    navigate('home');
  };

  return (
    <header ref={navRef} className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-zinc-200 transition-all">
      
      {/* Top Banner Notice: Crisp Deep Charcoal with Indigo Accent */}
      <div className="bg-[#1B2124] border-b border-slate-800 text-slate-300 text-xs py-1.5 px-4 font-medium flex items-center justify-between">
        <div className="flex items-center gap-2 max-w-7xl mx-auto w-full justify-between">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="bg-[#5A4BDA] text-white px-2 py-0.5 rounded text-[10px] font-black tracking-wider uppercase">
              MULTI-EXAM PREP & MENTORSHIP
            </span>
            <span className="text-slate-200 text-xs hidden sm:inline">
              UPSC CSE • JEE (Main & Adv) • NEET UG • SSC CGL • Banking (IBPS/SBI) • Defense (NDA/CDS)
            </span>
            <span className="text-slate-500 hidden md:inline">|</span>
            <span className="text-amber-300 font-semibold text-xs hidden md:inline">
              1-on-1 Real Faculty Doubt Clearing
            </span>
          </div>

          {/* Role Status */}
          <div className="flex items-center gap-2 shrink-0">
            {user && user.role === 'mentor' && (
              <button 
                onClick={() => navigate(currentPage === 'mentor-dashboard' ? 'home' : 'mentor-dashboard')} 
                className="bg-[#5A4BDA] hover:bg-[#4938C7] text-white px-2.5 py-0.5 rounded text-xs font-semibold flex items-center gap-1 transition"
              >
                <Award className="w-3.5 h-3.5 text-white" />
                <span>{currentPage === 'mentor-dashboard' ? 'Exit Mentor Studio' : 'Mentor Studio'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 gap-4">
          
          {/* Brand Logo */}
          <div 
            onClick={() => navigate('home')}
            className="flex items-center cursor-pointer group shrink-0"
          >
            <img
              src={logoImg}
              alt="StudySaathi"
              className="h-10 sm:h-11 w-auto object-contain transition-transform duration-200 group-hover:scale-[1.02]"
            />
          </div>

          {/* Navigation Links */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 text-xs font-bold shrink-0 whitespace-nowrap">
            <button
              onClick={() => navigate('home')}
              className={`px-2.5 py-2 rounded-lg transition whitespace-nowrap ${
                currentPage === 'home'
                  ? 'text-[#5A4BDA] font-extrabold bg-indigo-50'
                  : 'text-slate-700 hover:text-[#5A4BDA] hover:bg-slate-50'
              }`}
            >
              Home
            </button>
            <button
              onClick={() => navigate('notes')}
              className={`px-2.5 py-2 rounded-lg transition whitespace-nowrap ${
                currentPage === 'notes' || currentPage === 'note-detail'
                  ? 'text-[#5A4BDA] font-extrabold bg-indigo-50'
                  : 'text-slate-700 hover:text-[#5A4BDA] hover:bg-slate-50'
              }`}
            >
              Notes
            </button>
            <button
              onClick={() => navigate('mentors')}
              className={`px-2.5 py-2 rounded-lg transition flex items-center gap-1.5 whitespace-nowrap ${
                currentPage === 'mentors'
                  ? 'text-[#5A4BDA] font-extrabold bg-indigo-50'
                  : 'text-slate-700 hover:text-[#5A4BDA] hover:bg-slate-50'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#5A4BDA] animate-pulse shrink-0"></span>
              <span>1-on-1 Mentors</span>
            </button>
            <button
              onClick={() => navigate('ncert')}
              className={`px-2.5 py-2 rounded-lg transition whitespace-nowrap ${
                currentPage === 'ncert'
                  ? 'text-[#5A4BDA] font-extrabold bg-indigo-50'
                  : 'text-slate-700 hover:text-[#5A4BDA] hover:bg-slate-50'
              }`}
            >
              NCERT
            </button>
            <button
              onClick={() => navigate('current-affairs')}
              className={`px-2.5 py-2 rounded-lg transition whitespace-nowrap ${
                currentPage === 'current-affairs'
                  ? 'text-[#5A4BDA] font-extrabold bg-indigo-50'
                  : 'text-slate-700 hover:text-[#5A4BDA] hover:bg-slate-50'
              }`}
            >
              News
            </button>
            <button
              onClick={() => navigate('pyqs')}
              className={`px-2.5 py-2 rounded-lg transition whitespace-nowrap ${
                currentPage === 'pyqs'
                  ? 'text-[#5A4BDA] font-extrabold bg-indigo-50'
                  : 'text-slate-700 hover:text-[#5A4BDA] hover:bg-slate-50'
              }`}
            >
              PYQs
            </button>
            <button
              onClick={() => navigate('test-series')}
              className={`px-2.5 py-2 rounded-lg transition whitespace-nowrap ${
                currentPage === 'test-series'
                  ? 'text-[#5A4BDA] font-extrabold bg-indigo-50'
                  : 'text-slate-700 hover:text-[#5A4BDA] hover:bg-slate-50'
              }`}
            >
              Test Series
            </button>
            <button
              onClick={() => navigate('store')}
              className={`px-2.5 py-2 rounded-lg transition whitespace-nowrap flex items-center gap-1.5 ${
                currentPage === 'store'
                  ? 'text-[#5A4BDA] font-extrabold bg-indigo-50'
                  : 'text-slate-700 hover:text-[#5A4BDA] hover:bg-slate-50'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#5A4BDA]" />
              <span>Saathi Store</span>
            </button>

            {/* More Dropdown */}
            <div className="relative">
              <button
                onClick={() => setMoreDropdownOpen(!moreDropdownOpen)}
                className="flex items-center gap-1 px-2.5 py-2 rounded-lg text-zinc-700 hover:text-black hover:bg-zinc-100 transition"
              >
                <span>More</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {moreDropdownOpen && (
                <div 
                  className="absolute left-0 mt-2 w-56 rounded-xl bg-white shadow-2xl border border-zinc-200 py-2 z-50 animate-in fade-in slide-in-from-top-2"
                >
                  <button
                    onClick={() => { navigate('mentors'); setMoreDropdownOpen(false); }}
                    className="w-full px-4 py-2 text-left text-xs font-semibold text-zinc-800 hover:bg-zinc-100 hover:text-black flex items-center gap-2.5 transition"
                  >
                    <Award className="w-4 h-4 text-zinc-800" />
                    <div>
                      <div className="font-bold">Find a Mentor</div>
                      <div className="text-[10px] text-zinc-500 font-normal">Online &amp; Offline Hubs</div>
                    </div>
                  </button>
                  <button
                    onClick={() => { navigate('become-mentor'); setMoreDropdownOpen(false); }}
                    className="w-full px-4 py-2 text-left text-xs font-semibold text-zinc-800 hover:bg-zinc-100 hover:text-black flex items-center gap-2.5 transition"
                  >
                    <Users className="w-4 h-4 text-zinc-700" />
                    <div>
                      <div className="font-bold">Careers &amp; Teaching</div>
                      <div className="text-[10px] text-zinc-500 font-normal">Earn 90% revenue share</div>
                    </div>
                  </button>
                  <button
                    onClick={() => { navigate('community'); setMoreDropdownOpen(false); }}
                    className="w-full px-4 py-2 text-left text-xs font-semibold text-zinc-800 hover:bg-zinc-100 hover:text-black flex items-center gap-2.5 transition"
                  >
                    <Users className="w-4 h-4 text-zinc-700" />
                    <div>
                      <div className="font-bold">Study Community</div>
                      <div className="text-[10px] text-zinc-500 font-normal">Doubts, Study Groups &amp; Live Chat</div>
                    </div>
                  </button>
                  <button
                    onClick={() => { navigate('sell-notes'); setMoreDropdownOpen(false); }}
                    className="w-full px-4 py-2 text-left text-xs font-semibold text-zinc-800 hover:bg-zinc-100 hover:text-black flex items-center gap-2.5 transition"
                  >
                    <Upload className="w-4 h-4 text-zinc-700" />
                    <div>
                      <div className="font-bold">Upload Notes</div>
                      <div className="text-[10px] text-zinc-500 font-normal">Publish your study decks</div>
                    </div>
                  </button>
                  <button
                    onClick={() => { navigate('support'); setMoreDropdownOpen(false); }}
                    className="w-full px-4 py-2 text-left text-xs font-semibold text-[#1B2124] hover:bg-indigo-50 hover:text-[#5A4BDA] flex items-center gap-2.5 transition"
                  >
                    <HelpCircle className="w-4 h-4 text-[#5A4BDA]" />
                    <div>
                      <div className="font-bold">Support &amp; Complaint Chat</div>
                      <div className="text-[10px] text-slate-500 font-normal">2-way chat with Admin Desk</div>
                    </div>
                  </button>
                  {user && user.role === 'mentor' && (
                    <>
                      <div className="h-px bg-slate-100 my-1"></div>
                      <button
                        onClick={() => { navigate('mentor-dashboard'); setMoreDropdownOpen(false); }}
                        className="w-full px-4 py-2 text-left text-xs font-bold text-[#1B2124] hover:bg-indigo-50 hover:text-[#5A4BDA] flex items-center gap-2.5 transition"
                      >
                        <Award className="w-4 h-4 text-[#5A4BDA]" />
                        <div>
                          <div>Mentor Studio</div>
                          <div className="text-[10px] text-slate-500 font-normal">Live Sessions &amp; Doubts</div>
                        </div>
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </nav>

          {/* Search Box in Header */}
          <form 
            onSubmit={handleSearchSubmit} 
            className="hidden md:flex items-center relative flex-1 min-w-[200px] max-w-[270px] xl:max-w-xs"
          >
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              placeholder="Search exams..."
              className="w-full pl-9 pr-16 py-2 bg-slate-100 hover:bg-slate-50 focus:bg-white text-xs rounded-xl border border-slate-200 focus:border-[#5A4BDA] focus:outline-none focus:ring-2 focus:ring-indigo-100 transition text-slate-900"
            />
            <button
              type="submit"
              className="absolute right-1 top-1 bottom-1 px-2.5 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-lg text-[11px] font-semibold flex items-center gap-1 transition"
            >
              Search
            </button>
          </form>

          {/* Right Header Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Notifications Button */}
            <div className="relative">
              <button
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                className="p-2 text-slate-600 hover:text-[#5A4BDA] hover:bg-indigo-50 rounded-xl relative transition"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifs > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#5A4BDA] rounded-full ring-2 ring-white"></span>
                )}
              </button>

              {/* Notifications Popup */}
              {notifDropdownOpen && (
                <div 
                  className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white shadow-2xl border border-zinc-200 py-3 z-50 animate-in fade-in"
                >
                  <div className="px-4 pb-2 border-b border-zinc-100 flex items-center justify-between">
                    <div className="font-bold text-zinc-900 text-xs flex items-center gap-2">
                      <span>Notifications</span>
                      {unreadNotifs > 0 && (
                        <span className="text-[10px] bg-zinc-900 text-white font-bold px-2 py-0.5 rounded-full">
                          {unreadNotifs} new
                        </span>
                      )}
                    </div>
                    {unreadNotifs > 0 && (
                      <button 
                        onClick={markAllNotifsRead} 
                        className="text-xs text-zinc-900 hover:underline font-semibold"
                      >
                        Mark all as read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-zinc-50">
                    {!user ? (
                      <div className="px-4 py-8 text-center space-y-2.5">
                        <p className="text-xs text-zinc-500">Sign in to view your personal notifications &amp; order alerts.</p>
                        <button
                          onClick={() => { setNotifDropdownOpen(false); navigate('login'); }}
                          className="px-4 py-1.5 bg-[#5A4BDA] text-white rounded-xl text-xs font-bold"
                        >
                          Sign In
                        </button>
                      </div>
                    ) : notifications.length === 0 ? (
                      <div className="px-4 py-8 text-center text-xs text-zinc-400">
                        No notifications right now. Activity alerts will appear here.
                      </div>
                    ) : (
                      notifications.map(n => (
                        <div 
                          key={n.id} 
                          onClick={() => {
                            if (n.linkPage) navigate(n.linkPage);
                            setNotifDropdownOpen(false);
                          }}
                          className={`p-3 text-xs transition flex gap-3 cursor-pointer ${!n.read ? 'bg-zinc-100/70' : 'hover:bg-zinc-50'}`}
                        >
                          <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${!n.read ? 'bg-black' : 'bg-zinc-400'}`} />
                          <div className="flex-1">
                            <p className="text-zinc-800 leading-snug">{n.text}</p>
                            <span className="text-[10px] text-zinc-400 mt-1 block font-mono">{n.time}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Track Switcher Pill */}
            <button
              onClick={() => setTrackModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-[#5A4BDA] text-[11px] font-extrabold transition"
              title="Switch Target Class / Exam Track"
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>{TARGET_TRACKS.find(t => t.id === targetTrack)?.shortLabel || 'All Exams'}</span>
            </button>

            {/* Cart Button */}
            <button
              onClick={() => {
                if (!user) {
                  showToast('Please sign in to view your cart & place orders', 'error');
                  navigate('login');
                  return;
                }
                setCartOpen(true);
              }}
              className="p-2 text-slate-600 hover:text-[#5A4BDA] hover:bg-indigo-50 rounded-xl relative transition"
              title="Cart"
            >
              <ShoppingCart className="w-4 h-4" />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#5A4BDA] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center ring-2 ring-white">
                  {cart.length}
                </span>
              )}
            </button>

            {/* User Profile or Login/Signup */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-xl border border-zinc-200 hover:border-zinc-400 hover:bg-zinc-50 transition"
                >
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-7 h-7 rounded-lg object-cover ring-1 ring-zinc-300"
                  />
                  <div className="hidden sm:block text-left">
                    <div className="text-xs font-bold text-zinc-900 leading-tight">
                      {user.name.split(' ')[0]} {user.name.split(' ')[1] || ''}
                    </div>
                    <div className="text-[10px] text-zinc-500 font-semibold leading-none">
                      {user.title || user.role}
                    </div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
                </button>

                {/* Profile Dropdown */}
                {profileDropdownOpen && (
                  <div 
                    className="absolute right-0 mt-2 w-64 rounded-2xl bg-white shadow-2xl border border-zinc-200 py-2 z-50 animate-in fade-in"
                  >
                    <div className="px-4 py-3 border-b border-zinc-100 bg-zinc-50/50">
                      <p className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Signed in as</p>
                      <p className="text-sm font-bold text-zinc-900 truncate">{user.name}</p>
                      <p className="text-xs text-zinc-500 truncate">{user.email}</p>
                      <div className="mt-2 flex items-center justify-between text-xs pt-2 border-t border-zinc-200/60">
                        <span className="text-zinc-500">Wallet:</span>
                        <span className="font-extrabold text-zinc-900">₹{(user.walletBalance || 0).toLocaleString('en-IN')}</span>
                      </div>
                    </div>

                    <div className="py-1">
                      <button
                        onClick={() => { navigate('profile'); setProfileDropdownOpen(false); }}
                        className="w-full px-4 py-2 text-left text-xs font-semibold text-zinc-700 hover:bg-zinc-100 hover:text-black flex items-center gap-2.5"
                      >
                        <User className="w-4 h-4 text-zinc-500" />
                        My Profile & Library
                      </button>
                      <button
                        onClick={() => { navigate('sell-notes'); setProfileDropdownOpen(false); }}
                        className="w-full px-4 py-2 text-left text-xs font-semibold text-zinc-700 hover:bg-zinc-100 hover:text-black flex items-center gap-2.5"
                      >
                        <Upload className="w-4 h-4 text-zinc-500" />
                        Upload Notes
                      </button>
                      {user && user.role === 'mentor' && (
                        <button
                          onClick={() => { navigate('mentor-dashboard'); setProfileDropdownOpen(false); }}
                          className="w-full px-4 py-2 text-left text-xs font-bold text-[#1B2124] hover:bg-indigo-50 hover:text-[#5A4BDA] flex items-center gap-2.5"
                        >
                          <Award className="w-4 h-4 text-[#5A4BDA]" />
                          Mentor Studio &amp; Live Classes
                        </button>
                      )}
                    </div>

                    <div className="border-t border-zinc-100 pt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full px-4 py-2 text-left text-xs font-bold text-zinc-700 hover:text-black hover:bg-zinc-100 flex items-center gap-2.5"
                      >
                        <LogOut className="w-4 h-4" />
                        Log out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => navigate('login')}
                  className="px-3.5 py-1.5 text-xs font-bold text-[#1B2124] hover:text-[#5A4BDA] hover:bg-indigo-50/70 rounded-xl border border-slate-200 transition"
                >
                  Login
                </button>
                <button
                  onClick={() => navigate('signup')}
                  className="px-4 py-1.5 text-xs font-bold text-white bg-[#1B2124] hover:bg-black rounded-xl shadow-xs transition"
                >
                  Sign Up
                </button>
              </div>
            )}

            {/* Mobile & Tablet Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 transition"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Responsive Mobile & Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-3 space-y-1.5 shadow-lg max-h-[80vh] overflow-y-auto">
          <button
            onClick={() => { setTrackModalOpen(true); setMobileMenuOpen(false); }}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-[#5A4BDA] text-xs font-extrabold mb-2"
          >
            <span className="flex items-center gap-2">
              <GraduationCap className="w-4 h-4" />
              <span>Active Track: {TARGET_TRACKS.find(t => t.id === targetTrack)?.shortLabel || 'All Exams'}</span>
            </span>
            <span className="underline">Switch</span>
          </button>
          {[
            { id: 'notes', label: 'Notes Marketplace' },
            { id: 'mentors', label: '1-on-1 Mentors' },
            { id: 'ncert', label: 'NCERT Hub & Tests' },
            { id: 'current-affairs', label: 'News' },
            { id: 'pyqs', label: 'PYQs' },
            { id: 'test-series', label: 'Test Series' },
            { id: 'store', label: 'Saathi Store (New & Used Stationery)' },
            { id: 'community', label: 'Study Community & Groups' },
            { id: 'become-mentor', label: 'Careers & Teaching' },
            { id: 'support', label: 'Support & Complaint Chat' }
          ].map(item => (
            <button
              key={item.id}
              onClick={() => { navigate(item.id); setMobileMenuOpen(false); }}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold transition ${
                currentPage === item.id ? 'bg-[#5A4BDA] text-white' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
