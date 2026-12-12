import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ACADEMIC_EXAM_GROUPS } from '../constants/exams';
import { 
  User, 
  BookOpen, 
  ShoppingBag, 
  TrendingUp, 
  Wallet, 
  Settings, 
  Edit3, 
  Upload, 
  Download, 
  CheckCircle, 
  Plus, 
  ArrowUpRight, 
  FileText, 
  Clock, 
  Eye, 
  X,
  CreditCard,
  ShieldCheck,
  Award,
  Video,
  Bell,
  Lock,
  Compass,
  CheckCircle2,
  Calendar,
  ExternalLink,
  ChevronRight,
  Sparkles,
  HelpCircle,
  Shield
} from 'lucide-react';

export default function ProfilePage() {
  const { user, setUser, authToken, setAuthSession, navigate, showToast, openCheckout, paymentModalOpen } = useApp();

  const [activeTab, setActiveTab] = useState('profile'); // 'dashboard' | 'my-notes' | 'orders' | 'sales' | 'wallet' | 'profile' | 'settings'
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [withdrawUpi, setWithdrawUpi] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('500');

  // Profile Form States
  const [editName, setEditName] = useState(user?.name || '');
  const [editEmail, setEditEmail] = useState(user?.email || '');
  const [editBio, setEditBio] = useState(user?.bio || '');
  const [targetExam, setTargetExam] = useState('UPSC CSE');
  const [prepStage, setPrepStage] = useState('Mains Answer Writing');
  const [selectedAvatar, setSelectedAvatar] = useState(user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80');

  // Wallet, Orders, Bookings, Support Ticket State
  const [walletAmount, setWalletAmount] = useState('500');
  const [orders, setOrders] = useState([]);
  const [myNotes, setMyNotes] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const [testAttempts, setTestAttempts] = useState([]);
  const [testStats, setTestStats] = useState({ totalTests: 0, avgAccuracy: 0, bestScorePct: 0 });
  const [studentSubData, setStudentSubData] = useState({ plans: [], activeSubscription: null, classesRemaining: 0 });
  const [mentorSubData, setMentorSubData] = useState({ plans: [], activeSubscription: null, leadsRemaining: 0 });
  const [subHistory, setSubHistory] = useState({ studentHistory: [], mentorHistory: [] });
  const [studyPlan, setStudyPlan] = useState(() => {
    try {
      const saved = localStorage.getItem('studysathi_study_planner');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      targetExam: 'UPSC CSE',
      targetDate: '',
      dailyHours: 4,
      goals: [
        { id: 1, text: 'Complete 2 NCERT Chapters + Chapter Practice Test', done: false },
        { id: 2, text: 'Attempt 1 Full Timed Mock Test Paper', done: false },
        { id: 3, text: 'Revise Handwritten Notes & Formula Sheets', done: false }
      ]
    };
  });
  const [newGoalText, setNewGoalText] = useState('');
  const [ticketCategory, setTicketCategory] = useState('general');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);
  const [loadingData, setLoadingData] = useState(false);

  // Settings State
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);

  const AVATAR_OPTIONS = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
    'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=200&q=80',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80'
  ];

  useEffect(() => {
    if (user) {
      setEditName(user.name || '');
      setEditEmail(user.email || '');
      setEditBio(user.bio || '');
      if (user.avatar) setSelectedAvatar(user.avatar);
    }
    if (!paymentModalOpen) {
      fetchOrdersAndNotes();
    }
  }, [activeTab, user?.email, paymentModalOpen]);

  const fetchOrdersAndNotes = async () => {
    if (!user) return;
    setLoadingData(true);
    try {
      const [notesRes, ordersRes, bookingsRes, meRes, attemptsRes, sSubRes, mSubRes, histRes] = await Promise.all([
        fetch('/api/notes'),
        fetch(`/api/orders?email=${encodeURIComponent(user.email)}`),
        fetch(`/api/mentors/bookings?email=${encodeURIComponent(user.email)}`),
        fetch(`/api/auth/me?email=${encodeURIComponent(user.email)}`),
        fetch(`/api/ncert/test-attempts?email=${encodeURIComponent(user.email)}`),
        fetch(`/api/student/subscription?email=${encodeURIComponent(user.email)}`),
        fetch(`/api/mentors/subscription?email=${encodeURIComponent(user.email)}`),
        fetch(`/api/student/subscription/history?email=${encodeURIComponent(user.email)}`)
      ]);
      if (sSubRes.ok) setStudentSubData(await sSubRes.json());
      if (mSubRes.ok) setMentorSubData(await mSubRes.json());
      if (histRes.ok) setSubHistory(await histRes.json());
      const notesData = await notesRes.json();
      const ordersData = await ordersRes.json();
      const bookingsData = await bookingsRes.json();
      if (attemptsRes.ok) {
        const attemptsData = await attemptsRes.json();
        setTestAttempts(attemptsData.attempts || []);
        setTestStats(attemptsData.stats || { totalTests: 0, avgAccuracy: 0, bestScorePct: 0 });
      }
      if (meRes.ok) {
        const meData = await meRes.json();
        if (meData.user) {
          setUser(prev => ({ ...prev, walletBalance: meData.user.walletBalance, totalSold: meData.user.totalSold, totalPurchases: meData.user.totalPurchases }));
        }
      }
      setMyNotes(notesData.notes || []);
      setOrders(ordersData.orders || []);
      setMyBookings(bookingsData.bookings || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingData(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!user) return;
    if (newPassword.length < 6) {
      showToast('New password must be at least 6 characters', 'error');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      showToast('New passwords do not match', 'error');
      return;
    }
    setChangingPassword(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          currentPassword,
          newPassword
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(data.message);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmNewPassword('');
      } else {
        showToast(data.error || 'Could not update password', 'error');
      }
    } catch (err) {
      showToast('Failed to update password', 'error');
    } finally {
      setChangingPassword(false);
    }
  };

  const handleRaiseSupportTicket = async (e) => {
    e.preventDefault();
    if (!user || !ticketSubject.trim() || !ticketMessage.trim()) return;
    try {
      const res = await fetch('/api/admin/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userName: user.name,
          userEmail: user.email,
          category: ticketCategory,
          subject: ticketSubject.trim(),
          message: ticketMessage.trim()
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(`Support Ticket ${data.ticketId} raised! Admin will respond shortly.`);
        setTicketSubject('');
        setTicketMessage('');
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to submit support ticket', 'error');
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (setUser) {
      const updatedUser = {
        ...user,
        name: editName,
        bio: editBio,
        avatar: selectedAvatar,
        targetExam,
        prepStage
      };
      setUser(updatedUser);

      // Persist to SQLite database
      try {
        await fetch('/api/auth/profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: user?.id,
            name: editName,
            bio: editBio,
            avatar: selectedAvatar
          })
        });
      } catch (err) {
        console.error(err);
      }
    }
    showToast('Profile information updated successfully!');
    setIsEditModalOpen(false);
  };

  const handleAddWalletMoney = (e) => {
    e.preventDefault();
    const val = Number(walletAmount) || 0;
    if (val <= 0) return;

    setIsWalletModalOpen(false);
    openCheckout({
      type: 'wallet_topup',
      id: 'wallet',
      title: `StudySaathi Wallet Top-Up (₹${val})`,
      amount: val
    });
  };

  const handleWithdrawMoney = async (e) => {
    e.preventDefault();
    const val = Number(withdrawAmount) || 0;
    if (val <= 0) return;
    if (val > (user?.walletBalance || 0)) {
      showToast('Insufficient wallet balance for withdrawal', 'error');
      return;
    }

    try {
      const res = await fetch('/api/auth/wallet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id,
          amount: val,
          action: 'withdraw',
          bankUpi: withdrawUpi
        })
      });
      const data = await res.json();
      if (data.success) {
        setUser(prev => ({ ...prev, walletBalance: data.walletBalance }));
        showToast(`Payout request of ₹${val} dispatched to ${withdrawUpi || 'Bank'}!`);
      } else {
        showToast(data.error || 'Withdrawal failed', 'error');
      }
    } catch (err) {
      showToast('Could not process withdrawal. Please try again.', 'error');
    }
    setIsWithdrawModalOpen(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-zinc-900">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Sidebar Navigation (3 cols) */}
        <aside className="lg:col-span-3 bg-white rounded-3xl border border-zinc-200 p-4 shadow-2xs space-y-1">
          <div className="px-3 py-2 text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center justify-between">
            <span>Account Center</span>
            <span className="w-2 h-2 rounded-full bg-[#5A4BDA] animate-pulse"></span>
          </div>

          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition ${
              activeTab === 'dashboard' ? 'bg-[#5A4BDA] text-white shadow-xs' : 'text-zinc-600 hover:bg-zinc-50'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => setActiveTab('my-notes')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition ${
              activeTab === 'my-notes' ? 'bg-[#5A4BDA] text-white shadow-xs' : 'text-zinc-600 hover:bg-zinc-50'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>My Notes</span>
          </button>

          <button
            onClick={() => setActiveTab('classes')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition ${
              activeTab === 'classes' ? 'bg-[#5A4BDA] text-white shadow-xs' : 'text-zinc-600 hover:bg-zinc-50'
            }`}
          >
            <Video className="w-4 h-4" />
            <span>Online Classes</span>
          </button>

          <button
            onClick={() => setActiveTab('test-progress')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition ${
              activeTab === 'test-progress' ? 'bg-[#5A4BDA] text-white shadow-xs' : 'text-zinc-600 hover:bg-zinc-50'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Test Progress</span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition ${
              activeTab === 'orders' ? 'bg-[#5A4BDA] text-white shadow-xs' : 'text-zinc-600 hover:bg-zinc-50'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Orders</span>
          </button>

          <button
            onClick={() => setActiveTab('sales')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition ${
              activeTab === 'sales' ? 'bg-[#5A4BDA] text-white shadow-xs' : 'text-zinc-600 hover:bg-zinc-50'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Sales & Revenue</span>
          </button>

          <button
            onClick={() => setActiveTab('wallet')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition ${
              activeTab === 'wallet' ? 'bg-[#5A4BDA] text-white shadow-xs' : 'text-zinc-600 hover:bg-zinc-50'
            }`}
          >
            <Wallet className="w-4 h-4" />
            <span>Wallet</span>
          </button>

          <button
            onClick={() => setActiveTab('subscriptions')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition ${
              activeTab === 'subscriptions' ? 'bg-[#5A4BDA] text-white shadow-xs' : 'text-zinc-600 hover:bg-zinc-50'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Subscriptions &amp; Plan</span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition ${
              activeTab === 'profile' ? 'bg-[#5A4BDA] text-white shadow-xs' : 'text-zinc-600 hover:bg-zinc-50'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Profile</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition ${
              activeTab === 'settings' ? 'bg-[#5A4BDA] text-white shadow-xs' : 'text-zinc-600 hover:bg-zinc-50'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Settings</span>
          </button>
        </aside>

        {/* Main Content Area (9 cols) */}
        <main className="lg:col-span-9 space-y-6">
          
          {/* Top User Header Card */}
          <div className="bg-white rounded-3xl border border-zinc-200 p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <img
                src={user?.avatar || selectedAvatar}
                alt={user?.name || 'Aspirant'}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover ring-4 ring-zinc-100 border border-zinc-200"
              />
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-black text-zinc-900">{user?.name || 'Guest Learner'}</h1>
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                    user?.role === 'admin' ? 'bg-black text-white' : user?.role === 'mentor' ? 'bg-[#5A4BDA] text-white' : 'bg-zinc-100 text-zinc-800 border border-zinc-200'
                  }`}>
                    {user?.title || user?.role || 'Guest'}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 font-medium">{user?.email || 'Sign in to access your library and orders'}</p>
                <p className="text-xs text-zinc-600 mt-1 max-w-md font-medium">{user?.bio || editBio}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {user?.role === 'mentor' && (
                <button
                  onClick={() => navigate('mentor-dashboard')}
                  className="bg-black hover:bg-zinc-800 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 shrink-0"
                >
                  <Award className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Mentor Studio</span>
                </button>
              )}
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="bg-zinc-100 hover:bg-zinc-200 text-zinc-800 font-bold text-xs px-4 py-2.5 rounded-xl border border-zinc-200 transition flex items-center justify-center gap-1.5 shrink-0"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Profile</span>
              </button>
            </div>
          </div>

          {/* ========================================================= */}
          {/* TAB 1: DASHBOARD (OVERVIEW) */}
          {/* ========================================================= */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6 animate-in fade-in">
              {/* 3 Metrics Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-3xl border border-zinc-200 p-5 shadow-2xs">
                  <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Library Notes</span>
                  <div className="text-3xl font-black text-zinc-900 mt-2">
                    {user?.totalPurchases || 8}
                  </div>
                  <span className="text-[11px] text-[#5A4BDA] font-semibold mt-1 block">
                    ✓ All offline access unlocked
                  </span>
                </div>

                <div className="bg-white rounded-3xl border border-zinc-200 p-5 shadow-2xs">
                  <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">1-on-1 Classes</span>
                  <div className="text-3xl font-black text-zinc-900 mt-2">
                    4
                  </div>
                  <span className="text-[11px] text-zinc-500 font-medium mt-1 block">
                    Physics & Polity live sessions
                  </span>
                </div>

                <div className="bg-white rounded-3xl border border-zinc-200 p-5 shadow-2xs flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Wallet Balance</span>
                    <div className="text-3xl font-black text-zinc-950 mt-2">
                      ₹ {(user?.walletBalance || 1250).toLocaleString('en-IN')}
                    </div>
                  </div>
                  <button
                    onClick={() => setIsWalletModalOpen(true)}
                    className="mt-3 text-xs bg-zinc-100 hover:bg-zinc-200 text-zinc-900 border border-zinc-200 font-bold py-2 px-3 rounded-xl transition flex items-center justify-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#5A4BDA]" />
                    <span>Top Up Wallet</span>
                  </button>
                </div>
              </div>

              {/* Quick Launchpad */}
              <div className="bg-white rounded-3xl border border-zinc-200 p-6 shadow-2xs space-y-4">
                <h3 className="text-sm font-black text-zinc-900 uppercase tracking-wider">Prep Command Center</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <button
                    onClick={() => navigate('notes')}
                    className="p-4 rounded-2xl border border-zinc-200 hover:border-[#5A4BDA] hover:bg-zinc-50 text-left transition space-y-2 group"
                  >
                    <BookOpen className="w-5 h-5 text-zinc-900 group-hover:text-[#5A4BDA] group-hover:scale-110 transition" />
                    <div className="text-xs font-bold text-zinc-900">Notes Marketplace</div>
                    <div className="text-[10px] text-zinc-500">Topper handwritten PDFs</div>
                  </button>

                  <button
                    onClick={() => navigate('mentors')}
                    className="p-4 rounded-2xl border border-zinc-200 hover:border-[#5A4BDA] hover:bg-zinc-50 text-left transition space-y-2 group"
                  >
                    <Award className="w-5 h-5 text-zinc-900 group-hover:text-[#5A4BDA] group-hover:scale-110 transition" />
                    <div className="text-xs font-bold text-zinc-900">Book Faculty Mentor</div>
                    <div className="text-[10px] text-zinc-500">1-on-1 live doubt class</div>
                  </button>

                  <button
                    onClick={() => navigate('pyqs')}
                    className="p-4 rounded-2xl border border-zinc-200 hover:border-[#5A4BDA] hover:bg-zinc-50 text-left transition space-y-2 group"
                  >
                    <Compass className="w-5 h-5 text-zinc-900 group-hover:text-[#5A4BDA] group-hover:scale-110 transition" />
                    <div className="text-xs font-bold text-zinc-900">Solved PYQs Bank</div>
                    <div className="text-[10px] text-zinc-500">Prelims & Mains solved</div>
                  </button>

                  <button
                    onClick={() => navigate('ncert')}
                    className="p-4 rounded-2xl border border-zinc-200 hover:border-[#5A4BDA] hover:bg-zinc-50 text-left transition space-y-2 group"
                  >
                    <FileText className="w-5 h-5 text-zinc-900 group-hover:text-[#5A4BDA] group-hover:scale-110 transition" />
                    <div className="text-xs font-bold text-zinc-900">NCERT Digital Books</div>
                    <div className="text-[10px] text-zinc-500">Classes 6 to 12 curated</div>
                  </button>
                </div>
              </div>

              {/* Activity Timeline */}
              <div className="bg-white rounded-3xl border border-zinc-200 p-6 shadow-2xs space-y-4">
                <h3 className="text-sm font-black text-zinc-900">Recent Platform Activities</h3>
                <div className="space-y-3 text-xs">
                  <div className="flex items-start gap-3 p-3 rounded-2xl bg-zinc-50 border border-zinc-100">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#5A4BDA] mt-1.5 shrink-0" />
                    <div>
                      <p className="font-bold text-zinc-900">Enrolled in 1-on-1 Class with Dr. Vivek Sharma (Physics)</p>
                      <span className="text-[11px] text-zinc-400">Scheduled for Tomorrow • 06:00 PM</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 rounded-2xl bg-zinc-50 border border-zinc-100">
                    <div className="w-2.5 h-2.5 rounded-full bg-zinc-700 mt-1.5 shrink-0" />
                    <div>
                      <p className="font-bold text-zinc-900">Purchased Indian Polity Handwritten Flowcharts by Topper Riya Sharma</p>
                      <span className="text-[11px] text-zinc-400">Order #ORD-4587 • ₹49 Paid via Wallet</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 rounded-2xl bg-zinc-50 border border-zinc-100">
                    <div className="w-2.5 h-2.5 rounded-full bg-zinc-900 mt-1.5 shrink-0" />
                    <div>
                      <p className="font-bold text-zinc-900">Solved 25 Prelims PYQs on Modern Indian History (1857-1947)</p>
                      <span className="text-[11px] text-zinc-400">Score: 92% Accuracy</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 2: MY NOTES */}
          {/* ========================================================= */}
          {activeTab === 'my-notes' && (
            <div className="bg-white rounded-3xl border border-zinc-200 p-6 shadow-2xs space-y-6 animate-in fade-in">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
                <div>
                  <h2 className="text-xl font-bold text-zinc-900">My Study Notes & Resources</h2>
                  <p className="text-xs text-zinc-500 mt-0.5">High-yield handwritten notes, PYQ solution manuals, and formula sheets.</p>
                </div>
                <button
                  onClick={() => navigate('sell-notes')}
                  className="bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold text-xs px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 shadow-sm shadow-[#5A4BDA]/30"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Study Material</span>
                </button>
              </div>

              {myNotes.length === 0 ? (
                <div className="py-12 text-center text-xs text-zinc-400 border border-dashed border-zinc-200 rounded-2xl">
                  No uploaded or marketplace study notes available yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {myNotes.map((note) => (
                    <div key={note.id} className="p-4 rounded-2xl border border-zinc-200 hover:border-zinc-400 transition flex gap-4 bg-zinc-50/50">
                      <img
                        src={note.coverImage || note.cover_image || "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=200&q=80"}
                        onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=200&q=80"; }}
                        alt={note.title}
                        className="w-20 h-28 object-cover rounded-xl shrink-0 shadow-xs border border-zinc-200"
                      />
                      <div className="flex flex-col justify-between flex-1">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[9px] bg-zinc-900 text-white font-bold px-2 py-0.5 rounded">
                              {note.exam}
                            </span>
                            <span className="text-[9px] bg-zinc-200 text-zinc-800 font-bold px-2 py-0.5 rounded">
                              {note.subject}
                            </span>
                          </div>
                          <h4 className="font-bold text-zinc-900 text-xs line-clamp-2">{note.title}</h4>
                          <p className="text-[11px] text-zinc-500 mt-1">Author: {note.author || note.author_name || 'Verified Contributor'}</p>
                        </div>

                        <div className="flex items-center gap-2 pt-2">
                          <button
                            onClick={() => navigate('note-detail', { id: note.id })}
                            className="px-3 py-1.5 bg-[#5A4BDA] hover:bg-[#4938C7] text-white text-xs font-bold rounded-xl transition"
                          >
                            Read Online
                          </button>
                          <a
                            href={`/api/notes/${note.id}/download`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 border border-zinc-300 hover:bg-zinc-100 text-zinc-700 rounded-xl transition"
                            title="Download Resource"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 3: ORDERS */}
          {/* ========================================================= */}
          {activeTab === 'orders' && (
            <div className="bg-white rounded-3xl border border-zinc-200 p-6 shadow-2xs space-y-6 animate-in fade-in">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
                <div>
                  <h2 className="text-xl font-bold text-zinc-900">Order History &amp; Invoices</h2>
                  <p className="text-xs text-zinc-500 mt-0.5">Verified digital purchase records and upcoming 1-on-1 mentor classes.</p>
                </div>
                <span className="text-xs font-bold text-zinc-500">{orders.length} Orders • {myBookings.length} Classes</span>
              </div>

              {orders.length === 0 && myBookings.length === 0 ? (
                <div className="py-12 text-center text-xs text-zinc-400 border border-dashed border-zinc-200 rounded-2xl space-y-2">
                  <p>You haven't placed any orders or booked a 1-on-1 mentor session yet.</p>
                  <button onClick={() => navigate('notes')} className="text-[#5A4BDA] font-bold hover:underline">
                    Browse Notes Marketplace
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-zinc-100 text-xs">
                  {orders.map((ord) => (
                    <div key={ord.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-zinc-900">{ord.id}</span>
                          <span className="bg-indigo-50 text-[#4938C7] border border-indigo-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
                            {ord.status || 'Completed'}
                          </span>
                        </div>
                        <h4 className="font-bold text-zinc-800 text-sm">{ord.resourceTitle}</h4>
                        <p className="text-[11px] text-zinc-500">
                          {ord.paymentMethod || 'Online Payment'} • Purchased on {ord.date}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="font-black text-sm text-zinc-950 mr-2">₹{ord.amount}</span>
                        {ord.resourceId && !ord.resourceId.includes(',') && (
                          <a
                            href={`/api/notes/${ord.resourceId}/download`}
                            target="_blank"
                            rel="noreferrer"
                            className="px-3 py-1.5 bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold rounded-xl transition flex items-center gap-1"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download</span>
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                  {myBookings.map((b) => (
                    <div key={b.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-[#5A4BDA]">{b.id}</span>
                          <span className="bg-zinc-900 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                            1-on-1 Session ({b.status})
                          </span>
                        </div>
                        <h4 className="font-bold text-zinc-800 text-sm">Session with {b.mentor_name} ({b.subject})</h4>
                        <p className="text-[11px] text-zinc-500">
                          {b.date} • {b.time_slot} • Doubt: {b.topic_doubt}
                        </p>
                      </div>
                      <span className="font-black text-sm text-zinc-950">₹{b.amount}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 3B: ONLINE CLASSES (DEDICATED SCHEDULE & LIVE JOIN) */}
          {/* ========================================================= */}
          {activeTab === 'classes' && (
            <div className="bg-white rounded-3xl border border-zinc-200 p-6 shadow-2xs space-y-6 animate-in fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-zinc-100">
                <div>
                  <h2 className="text-xl font-bold text-zinc-900">My Scheduled Online Classes</h2>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    View your 1-on-1 mentorship schedule, join live Video &amp; Audio classrooms, or open Google Meet directly.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => navigate('classes')}
                    className="px-4 py-2 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>Open Full Classroom Hub</span>
                  </button>
                  <button
                    onClick={() => navigate('mentors')}
                    className="px-3.5 py-2 border border-zinc-200 hover:bg-zinc-50 text-zinc-800 rounded-xl text-xs font-bold transition"
                  >
                    + Book Class
                  </button>
                </div>
              </div>

              {myBookings.length === 0 ? (
                <div className="py-12 text-center space-y-3 bg-zinc-50 rounded-2xl border border-zinc-200">
                  <Video className="w-10 h-10 text-zinc-300 mx-auto" />
                  <h3 className="text-sm font-bold text-zinc-800">No Online Classes Scheduled Yet</h3>
                  <p className="text-xs text-zinc-500 max-w-md mx-auto">
                    Book a 1-on-1 live class with any verified JEE, NEET, UPSC, SSC, Banking, or Defense mentor to start learning.
                  </p>
                  <button
                    onClick={() => navigate('mentors')}
                    className="px-5 py-2.5 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl text-xs font-bold"
                  >
                    Find &amp; Schedule Mentor
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {myBookings.map(b => (
                    <div key={b.id} className="p-5 rounded-2xl border border-zinc-200 hover:border-indigo-300 bg-zinc-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="bg-zinc-900 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                            {b.exam} • {b.subject}
                          </span>
                          <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                            b.status === 'Live Now'
                              ? 'bg-rose-50 text-rose-600 border border-rose-200 animate-pulse'
                              : b.status === 'Completed'
                                ? 'bg-teal-50 text-[#0F766E] border border-teal-200'
                                : 'bg-indigo-50 text-[#4938C7] border border-indigo-200'
                          }`}>
                            {b.status}
                          </span>
                        </div>
                        <h4 className="font-bold text-zinc-900 text-sm">1-on-1 Class with {b.mentor_name}</h4>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-600 font-medium">
                          <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-[#5A4BDA]" /> {b.date}</span>
                          <span>•</span>
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-[#0F766E]" /> {b.time_slot}</span>
                        </div>
                        <p className="text-[11px] text-zinc-500">Topic: {b.topic_doubt}</p>
                      </div>

                      {b.status !== 'Cancelled' && b.status !== 'Completed' ? (
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            onClick={() => navigate('classes')}
                            className="px-4 py-2 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs"
                          >
                            <Video className="w-3.5 h-3.5" />
                            <span>Join Live Class</span>
                          </button>
                          <a
                            href={b.meeting_link && !b.meeting_link.endsWith('/new') ? b.meeting_link : `https://meet.jit.si/StudySaathi-${b.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3.5 py-2 bg-[#0F766E] hover:bg-teal-800 text-white rounded-xl text-xs font-bold flex items-center gap-1"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Live Room ↗</span>
                          </a>
                        </div>
                      ) : (
                        <button
                          onClick={() => navigate('classes')}
                          className="px-3.5 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 rounded-xl text-xs font-bold shrink-0"
                        >
                          {b.status === 'Completed' ? 'Completed • View Details' : 'Cancelled'}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 4: SALES & REVENUE */}
          {/* ========================================================= */}
          {activeTab === 'sales' && (() => {
            const totalUnits = myNotes.reduce((sum, n) => sum + (n.downloads || 0), 0);
            const grossSales = myNotes.reduce((sum, n) => sum + ((n.downloads || 0) * (n.price || 0)), 0);
            const platformCommission = Math.round(grossSales * 0.10);
            const netCreatorEarnings = grossSales - platformCommission;

            return (
            <div className="bg-white rounded-3xl border border-zinc-200 p-6 shadow-2xs space-y-6 animate-in fade-in">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
                <div>
                  <h2 className="text-xl font-bold text-zinc-900">Creator Sales &amp; Royalties Studio</h2>
                  <p className="text-xs text-zinc-500 mt-0.5">Live note downloads, earnings, and 10% platform commission from SQLite.</p>
                </div>
                <button
                  onClick={() => setIsWithdrawModalOpen(true)}
                  className="bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold text-xs px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 shadow-sm shadow-[#5A4BDA]/30"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Request Payout</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200">
                  <span className="text-[10px] uppercase font-bold text-zinc-400">Gross Sales</span>
                  <div className="text-2xl font-black text-zinc-900 mt-1">₹ {grossSales.toLocaleString('en-IN')}</div>
                  <span className="text-[10px] text-zinc-600 font-semibold mt-0.5 block">{totalUnits} Total Units Sold</span>
                </div>

                <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200">
                  <span className="text-[10px] uppercase font-bold text-zinc-400">Platform Commission (10%)</span>
                  <div className="text-2xl font-black text-zinc-900 mt-1">₹ {platformCommission.toLocaleString('en-IN')}</div>
                  <span className="text-[10px] text-zinc-500 font-semibold mt-0.5 block">Automated fee deduction</span>
                </div>

                <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200">
                  <span className="text-[10px] uppercase font-bold text-zinc-400">Net Creator Earnings</span>
                  <div className="text-2xl font-black text-[#5A4BDA] mt-1">₹ {netCreatorEarnings.toLocaleString('en-IN')}</div>
                  <span className="text-[10px] text-zinc-600 font-semibold mt-0.5 block">90% creator share</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-zinc-200 space-y-3">
                <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-wider">Your Published Notes Performance</h4>
                {myNotes.length === 0 ? (
                  <p className="text-xs text-zinc-500 py-4 text-center">No published notes yet. Upload notes to start earning 90% royalties.</p>
                ) : (
                  <div className="divide-y divide-zinc-100 text-xs">
                    {myNotes.map(n => (
                      <div key={n.id} className="py-2.5 flex items-center justify-between">
                        <div>
                          <span className="font-bold text-zinc-900">{n.title}</span>
                          <div className="text-[11px] text-zinc-500">{n.downloads || 0} Downloads • ₹{n.price || 0} each</div>
                        </div>
                        <span className="font-bold text-zinc-900">
                          ₹ {Math.round((n.downloads || 0) * (n.price || 0) * 0.9).toLocaleString('en-IN')} Earned
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            );
          })()}

          {/* ========================================================= */}
          {/* TAB 5: WALLET */}
          {/* ========================================================= */}
          {activeTab === 'wallet' && (
            <div className="bg-white rounded-3xl border border-zinc-200 p-6 shadow-2xs space-y-6 animate-in fade-in">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
                <div>
                  <h2 className="text-xl font-bold text-zinc-900">StudySaathi Secure Wallet</h2>
                  <p className="text-xs text-zinc-500 mt-0.5">Use real gateway deposits or creator earnings for instant note checkout &amp; mentor bookings.</p>
                </div>
              </div>

              <div className="bg-zinc-950 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative overflow-hidden">
                <div className="space-y-2 z-10">
                  <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Available Cash Balance</span>
                  <div className="text-4xl sm:text-5xl font-black text-white">
                    ₹ {(user?.walletBalance || 0).toLocaleString('en-IN')}
                  </div>
                  <p className="text-xs text-zinc-400">Zero extra convenience fees on platform purchases</p>
                </div>

                <div className="flex items-center gap-3 z-10">
                  <button
                    onClick={() => setIsWalletModalOpen(true)}
                    className="px-5 py-2.5 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-[#5A4BDA]/40"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Money via Gateway</span>
                  </button>
                  <button
                    onClick={() => setIsWithdrawModalOpen(true)}
                    className="px-5 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Withdraw</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-wider">Real Payment Transactions ({orders.length})</h4>
                {orders.length === 0 ? (
                  <p className="text-xs text-zinc-500 py-6 text-center bg-zinc-50 rounded-2xl border border-zinc-100">
                    No payment transactions yet. Deposits, note purchases, and 1-on-1 class payments appear here.
                  </p>
                ) : (
                  <div className="divide-y divide-zinc-100 text-xs">
                    {orders.map(o => {
                      const isCredit = String(o.resourceId || '') === 'wallet';
                      return (
                        <div key={o.id} className="py-3 flex items-center justify-between">
                          <div>
                            <div className="font-bold text-zinc-900">{o.resourceTitle}</div>
                            <div className="text-[11px] text-zinc-400">
                              {o.id} • {o.paymentMethod || 'Gateway'} • {o.status || 'Completed'} • {o.date}
                            </div>
                          </div>
                          <span className={`font-bold ${isCredit ? 'text-[#0F766E]' : 'text-zinc-900'}`}>
                            {isCredit ? `+ ₹ ${o.amount}` : `- ₹ ${o.amount}`}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB: NCERT TEST PROGRESS REPORT */}
          {/* ========================================================= */}
          {activeTab === 'test-progress' && (
            <div className="bg-white rounded-3xl border border-zinc-200 p-6 shadow-2xs space-y-6 animate-in fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-100">
                <div>
                  <h2 className="text-xl font-bold text-zinc-900">NCERT Test Progress Report</h2>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Track your chapter-wise Easy, Medium &amp; Hard test scores and accuracy over time.
                  </p>
                </div>
                <button
                  onClick={() => navigate('ncert')}
                  className="bg-[#5A4BDA] hover:bg-[#4938C7] text-white text-xs font-bold px-4 py-2.5 rounded-xl transition shrink-0"
                >
                  Practice NCERT Tests →
                </button>
              </div>

              {/* Summary KPIs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-zinc-950 text-white">
                  <div className="text-[11px] text-zinc-400 font-bold uppercase">Tests Completed</div>
                  <div className="text-2xl font-black mt-1">{testStats.totalTests}</div>
                </div>
                <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-950">
                  <div className="text-[11px] text-[#5A4BDA] font-bold uppercase">Average Accuracy</div>
                  <div className="text-2xl font-black mt-1">{testStats.avgAccuracy}%</div>
                </div>
                <div className="p-4 rounded-2xl bg-teal-50 border border-teal-200 text-teal-950">
                  <div className="text-[11px] text-[#0F766E] font-bold uppercase">Best Score</div>
                  <div className="text-2xl font-black mt-1">{testStats.bestScorePct}%</div>
                </div>
              </div>

              {/* Attempts List */}
              {testAttempts.length === 0 ? (
                <div className="text-center py-12 bg-zinc-50 rounded-2xl border border-dashed border-zinc-300 space-y-2">
                  <Award className="w-10 h-10 text-zinc-400 mx-auto" />
                  <div className="text-sm font-bold text-zinc-800">No NCERT chapter tests attempted yet</div>
                  <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                    Open NCERT Books, pick any Class &amp; Subject, and submit an Easy, Medium, or Hard test to build your progress report.
                  </p>
                  <button
                    onClick={() => navigate('ncert')}
                    className="mt-2 px-4 py-2 bg-zinc-950 text-white rounded-xl text-xs font-bold"
                  >
                    Start Your First Chapter Test
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto border border-zinc-200 rounded-2xl">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-600 font-bold">
                      <tr>
                        <th className="py-3 px-4">Class &amp; Subject</th>
                        <th className="py-3 px-4">Chapter</th>
                        <th className="py-3 px-4">Level</th>
                        <th className="py-3 px-4">Score</th>
                        <th className="py-3 px-4">Accuracy</th>
                        <th className="py-3 px-4">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {testAttempts.map((att) => (
                        <tr key={att.id} className="hover:bg-zinc-50/60">
                          <td className="py-3 px-4 font-bold text-zinc-900">
                            Class {att.class_num} • {att.subject}
                          </td>
                          <td className="py-3 px-4 text-zinc-700 max-w-xs truncate">{att.chapter_title}</td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                              att.level === 'hard'
                                ? 'bg-zinc-950 text-white'
                                : att.level === 'medium'
                                ? 'bg-indigo-100 text-[#4938C7]'
                                : 'bg-teal-100 text-[#0F766E]'
                            }`}>
                              {att.level}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-bold text-zinc-900">
                            {att.score} / {att.total_questions}
                          </td>
                          <td className="py-3 px-4 font-extrabold text-[#0F766E]">
                            {att.accuracy_pct}%
                          </td>
                          <td className="py-3 px-4 text-zinc-500">
                            {String(att.created_at || '').split('T')[0]}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 6: PROFILE (EDIT DETAILS) */}
          {/* ========================================================= */}
          {activeTab === 'profile' && (
            <div className="bg-white rounded-3xl border border-zinc-200 p-6 shadow-2xs space-y-6 animate-in fade-in">
              <div className="pb-3 border-b border-zinc-100">
                <h2 className="text-xl font-bold text-zinc-900">Personal & Academic Profile</h2>
                <p className="text-xs text-zinc-500 mt-0.5">Customize your aspirant credentials and preparation goals.</p>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-4 text-xs">
                <div>
                  <label className="font-bold text-zinc-700 block mb-2">Profile Picture (Upload Photo or Choose Avatar)</label>
                  <div className="flex items-center gap-4 flex-wrap">
                    <img
                      src={selectedAvatar}
                      alt="Current Avatar"
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-[#5A4BDA] shadow-sm"
                    />
                    <label className="cursor-pointer px-4 py-2 rounded-xl bg-zinc-900 hover:bg-black text-white font-bold text-xs transition inline-flex items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Custom Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file || !user?.id) return;
                          const fd = new FormData();
                          fd.append('id', user.id);
                          fd.append('avatar', file);
                          try {
                            const res = await fetch('/api/auth/avatar', { method: 'POST', body: fd });
                            const data = await res.json();
                            if (res.ok && data.avatar) {
                              setSelectedAvatar(data.avatar);
                              setUser(prev => ({ ...prev, avatar: data.avatar }));
                              showToast('Profile picture updated!');
                            } else {
                              showToast(data.error || 'Could not upload photo', 'error');
                            }
                          } catch {
                            showToast('Upload error', 'error');
                          }
                        }}
                      />
                    </label>
                    <div className="flex items-center gap-2 flex-wrap">
                      {AVATAR_OPTIONS.map((imgUrl, idx) => (
                        <img
                          key={idx}
                          src={imgUrl}
                          alt="Avatar Option"
                          onClick={() => setSelectedAvatar(imgUrl)}
                          className={`w-10 h-10 rounded-full object-cover cursor-pointer transition border-2 ${
                            selectedAvatar === imgUrl ? 'border-[#5A4BDA] scale-110 shadow-md ring-2 ring-indigo-100' : 'border-zinc-200 opacity-70 hover:opacity-100'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-bold text-zinc-700 block mb-1">Full Name</label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:border-[#5A4BDA] font-medium"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-zinc-700 block mb-1">Email Address</label>
                    <input
                      type="email"
                      value={editEmail}
                      disabled
                      className="w-full px-3.5 py-2.5 bg-zinc-100 border border-zinc-200 rounded-xl text-zinc-500 font-medium cursor-not-allowed"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-bold text-zinc-700 block mb-1">Target Examination</label>
                    <select
                      value={targetExam}
                      onChange={(e) => setTargetExam(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:border-[#5A4BDA] font-medium"
                    >
                      {ACADEMIC_EXAM_GROUPS.map(grp => (
                        <optgroup key={grp.group} label={grp.group}>
                          {grp.exams.map(ex => <option key={ex} value={ex}>{ex}</option>)}
                        </optgroup>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-zinc-700 block mb-1">Current Preparation Stage</label>
                    <select
                      value={prepStage}
                      onChange={(e) => setPrepStage(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:border-[#5A4BDA] font-medium"
                    >
                      <option>Foundation & NCERT Mastery</option>
                      <option>Prelims & Numerical Practice</option>
                      <option>Mains Answer Writing</option>
                      <option>Interview & Personality Test Prep</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="font-bold text-zinc-700 block mb-1">Bio / Study Philosophy</label>
                  <textarea
                    rows="3"
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:border-[#5A4BDA] font-medium"
                  ></textarea>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="py-2.5 px-6 rounded-xl bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold transition shadow-sm shadow-[#5A4BDA]/30"
                  >
                    Save Profile Changes
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 6B: SUBSCRIPTIONS & STUDY PLANNER */}
          {/* ========================================================= */}
          {activeTab === 'subscriptions' && (
            <div className="space-y-6 animate-in fade-in">
              {/* Active Student Class Pass */}
              <div className="bg-white rounded-3xl border border-zinc-200 p-6 shadow-2xs space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-100">
                  <div>
                    <h2 className="text-xl font-bold text-zinc-900">Student Subscription &amp; Class Pass</h2>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      Manage your active 1-on-1 mentorship pass, upgrade plans, or cancel anytime.
                    </p>
                  </div>
                  {studentSubData.activeSubscription ? (
                    <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-extrabold">
                      Active: {studentSubData.activeSubscription.plan_name}
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-bold">
                      No Active Class Pass
                    </span>
                  )}
                </div>

                {studentSubData.activeSubscription && (
                  <div className="p-4 rounded-2xl bg-zinc-950 text-white flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-xs text-zinc-400 font-semibold">Current Active Plan</div>
                      <div className="text-lg font-extrabold">{studentSubData.activeSubscription.plan_name}</div>
                      <div className="text-xs text-zinc-300">
                        Remaining Classes:{' '}
                        <span className="font-bold text-emerald-400">
                          {studentSubData.activeSubscription.classes_limit >= 9999 ? 'Unlimited' : studentSubData.classesRemaining}
                        </span>
                        {studentSubData.activeSubscription.expires_at && (
                          <span className="ml-3 text-zinc-400">
                            • Valid till {new Date(studentSubData.activeSubscription.expires_at).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!confirm('Cancel your active Student Class Pass?')) return;
                        const res = await fetch('/api/student/subscription/cancel', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ email: user.email })
                        });
                        if (res.ok) {
                          showToast('Subscription cancelled');
                          fetchOrdersAndNotes();
                        }
                      }}
                      className="px-4 py-2 rounded-xl bg-white/10 hover:bg-red-600 text-white text-xs font-bold transition"
                    >
                      Cancel Plan
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {(studentSubData.plans || []).map((plan) => {
                    const isCurrent = studentSubData.activeSubscription?.plan_id === plan.id;
                    return (
                      <div
                        key={plan.id}
                        className={`p-4 rounded-2xl border flex flex-col justify-between space-y-3 ${
                          isCurrent ? 'border-[#5A4BDA] bg-indigo-50/40' : 'border-zinc-200 bg-zinc-50/60'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-black text-white">{plan.badge || 'PASS'}</span>
                            <span className="text-base font-extrabold text-zinc-900">{plan.price > 0 ? `₹${plan.price}` : 'FREE'}</span>
                          </div>
                          <h3 className="text-sm font-bold text-zinc-900 mt-2">{plan.name}</h3>
                          <p className="text-[11px] text-zinc-500 mt-0.5">
                            {plan.classesLimit >= 9999 ? 'Unlimited classes' : `${plan.classesLimit} classes`} • {plan.durationDays} days
                          </p>
                          <ul className="mt-2 space-y-1 text-[11px] text-zinc-600">
                            {(plan.features || []).slice(0, 3).map((ft, idx) => (
                              <li key={idx} className="flex items-center gap-1.5">
                                <CheckCircle2 className="w-3 h-3 text-[#0F766E] shrink-0" />
                                <span>{ft}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <button
                          type="button"
                          disabled={isCurrent}
                          onClick={async () => {
                            if (plan.price === 0) {
                              const res = await fetch('/api/student/subscription/upgrade', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ email: user.email, studentName: user.name, planId: plan.id })
                              });
                              if (res.ok) {
                                showToast(`Activated ${plan.name}!`);
                                fetchOrdersAndNotes();
                              }
                            } else {
                              openCheckout({
                                type: 'student_subscription',
                                planId: plan.id,
                                title: `Student Pass: ${plan.name}`,
                                price: plan.price,
                                author: 'StudySaathi Subscriptions'
                              });
                            }
                          }}
                          className={`w-full py-2 rounded-xl text-xs font-bold transition ${
                            isCurrent
                              ? 'bg-emerald-100 text-emerald-800 cursor-default'
                              : 'bg-[#5A4BDA] hover:bg-[#4938C7] text-white'
                          }`}
                        >
                          {isCurrent ? 'Current Plan' : plan.price > 0 ? `Subscribe ₹${plan.price}` : 'Activate Free'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Mentor Lead Subscription Control (for Mentors) */}
              {(user?.role === 'mentor' || mentorSubData.activeSubscription?.plan_id !== 'free') && (
                <div className="bg-white rounded-3xl border border-zinc-200 p-6 shadow-2xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-zinc-100">
                    <div>
                      <h3 className="text-lg font-bold text-zinc-900">Mentor Lead Subscription</h3>
                      <p className="text-xs text-zinc-500">Manage your verified mentor lead quota &amp; renewal.</p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-indigo-50 text-[#5A4BDA] text-xs font-extrabold">
                      {mentorSubData.activeSubscription?.plan_name || 'Free Starter'} • {mentorSubData.leadsRemaining >= 9999 ? 'Unlimited' : mentorSubData.leadsRemaining} Leads Left
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {(mentorSubData.plans || []).map((mp) => (
                      <button
                        key={mp.id}
                        type="button"
                        onClick={() =>
                          openCheckout({
                            type: 'mentor_subscription',
                            planId: mp.id,
                            title: `Mentor Plan: ${mp.name}`,
                            price: mp.price,
                            author: 'StudySaathi Mentor Network'
                          })
                        }
                        className="px-4 py-2 rounded-xl border border-zinc-200 hover:border-[#5A4BDA] bg-zinc-50 hover:bg-indigo-50/40 text-xs font-bold text-zinc-900 transition"
                      >
                        {mp.name} ({mp.price > 0 ? `₹${mp.price}` : 'Free'})
                      </button>
                    ))}
                    {mentorSubData.activeSubscription?.status === 'active' && mentorSubData.activeSubscription?.price > 0 && (
                      <button
                        type="button"
                        onClick={async () => {
                          if (!confirm('Cancel your Mentor Lead Subscription?')) return;
                          const res = await fetch('/api/mentors/subscription/cancel', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ email: user.email })
                          });
                          if (res.ok) {
                            showToast('Mentor subscription cancelled');
                            fetchOrdersAndNotes();
                          }
                        }}
                        className="px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold transition"
                      >
                        Cancel Mentor Plan
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Multi-Exam Study Planner (Boards to PG / Masters) */}
              <div className="bg-white rounded-3xl border border-zinc-200 p-6 shadow-2xs space-y-4">
                <div className="pb-3 border-b border-zinc-100">
                  <h3 className="text-lg font-bold text-zinc-900">Personal Exam Study Planner</h3>
                  <p className="text-xs text-zinc-500">Plan your preparation from School Boards to UG, Govt, and PG/Masters exams.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="block font-bold text-zinc-700 mb-1">Target Exam / Degree</label>
                    <select
                      value={studyPlan.targetExam}
                      onChange={(e) => {
                        const next = { ...studyPlan, targetExam: e.target.value };
                        setStudyPlan(next);
                        localStorage.setItem('studysathi_study_planner', JSON.stringify(next));
                      }}
                      className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl font-bold outline-none"
                    >
                      {ACADEMIC_EXAM_GROUPS.map((grp) => (
                        <optgroup key={grp.group} label={grp.group}>
                          {grp.exams.map((ex) => (
                            <option key={ex} value={ex}>{ex}</option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-zinc-700 mb-1">Target Exam Date</label>
                    <input
                      type="date"
                      value={studyPlan.targetDate}
                      onChange={(e) => {
                        const next = { ...studyPlan, targetDate: e.target.value };
                        setStudyPlan(next);
                        localStorage.setItem('studysathi_study_planner', JSON.stringify(next));
                      }}
                      className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl font-bold outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-zinc-700 mb-1">Daily Study Hours</label>
                    <input
                      type="number"
                      min="1"
                      max="16"
                      value={studyPlan.dailyHours}
                      onChange={(e) => {
                        const next = { ...studyPlan, dailyHours: Number(e.target.value) || 1 };
                        setStudyPlan(next);
                        localStorage.setItem('studysathi_study_planner', JSON.stringify(next));
                      }}
                      className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl font-bold outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  {(studyPlan.goals || []).map((g) => (
                    <div key={g.id} className="flex items-center justify-between p-3 rounded-xl bg-zinc-50 border border-zinc-200 text-xs">
                      <label className="flex items-center gap-2.5 cursor-pointer flex-1">
                        <input
                          type="checkbox"
                          checked={g.done}
                          onChange={() => {
                            const next = {
                              ...studyPlan,
                              goals: studyPlan.goals.map((item) => item.id === g.id ? { ...item, done: !item.done } : item)
                            };
                            setStudyPlan(next);
                            localStorage.setItem('studysathi_study_planner', JSON.stringify(next));
                          }}
                        />
                        <span className={g.done ? 'line-through text-zinc-400 font-medium' : 'font-semibold text-zinc-800'}>{g.text}</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const next = { ...studyPlan, goals: studyPlan.goals.filter((item) => item.id !== g.id) };
                          setStudyPlan(next);
                          localStorage.setItem('studysathi_study_planner', JSON.stringify(next));
                        }}
                        className="text-zinc-400 hover:text-red-600 font-bold px-2"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      placeholder="Add a weekly study goal..."
                      value={newGoalText}
                      onChange={(e) => setNewGoalText(e.target.value)}
                      className="flex-1 px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newGoalText.trim()) return;
                        const next = {
                          ...studyPlan,
                          goals: [...(studyPlan.goals || []), { id: Date.now(), text: newGoalText.trim(), done: false }]
                        };
                        setStudyPlan(next);
                        setNewGoalText('');
                        localStorage.setItem('studysathi_study_planner', JSON.stringify(next));
                      }}
                      className="px-4 py-2 rounded-xl bg-black text-white text-xs font-bold hover:bg-zinc-800 transition"
                    >
                      Add Goal
                    </button>
                  </div>
                </div>
              </div>

              {/* Subscription Billing History */}
              {(subHistory.studentHistory?.length > 0 || subHistory.mentorHistory?.length > 0) && (
                <div className="bg-white rounded-3xl border border-zinc-200 p-6 shadow-2xs space-y-3">
                  <h3 className="text-base font-bold text-zinc-900">Subscription History</h3>
                  <div className="space-y-2 text-xs">
                    {[...(subHistory.studentHistory || []), ...(subHistory.mentorHistory || [])].map((item) => (
                      <div key={item.id} className="flex items-center justify-between p-3 rounded-xl bg-zinc-50 border border-zinc-200">
                        <div>
                          <span className="font-bold text-zinc-900">{item.plan_name}</span>
                          <span className="text-zinc-500 ml-2">• ₹{item.price || 0}</span>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                          item.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-zinc-200 text-zinc-600'
                        }`}>
                          {item.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 7: SETTINGS */}
          {/* ========================================================= */}
          {activeTab === 'settings' && (
            <div className="bg-white rounded-3xl border border-zinc-200 p-6 shadow-2xs space-y-6 animate-in fade-in">
              <div className="pb-3 border-b border-zinc-100">
                <h2 className="text-xl font-bold text-zinc-900">Account Preferences & Security</h2>
                <p className="text-xs text-zinc-500 mt-0.5">Manage notification alerts, credential security, and session settings.</p>
              </div>

              <div className="space-y-4 text-xs">
                <div className="flex items-center justify-between p-4 rounded-2xl bg-zinc-50 border border-zinc-200">
                  <div>
                    <div className="font-bold text-zinc-900">Push Notifications & Reminders</div>
                    <div className="text-[11px] text-zinc-500">Receive alerts for upcoming live mentor classes and answers.</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={notificationsEnabled}
                    onChange={(e) => setNotificationsEnabled(e.target.checked)}
                    className="w-4 h-4 text-[#5A4BDA] rounded border-zinc-300"
                  />
                </div>

                {/* Change Password & Credential Security */}
                {user && (
                  <form onSubmit={handleChangePassword} className="p-5 rounded-2xl bg-white border border-zinc-200 space-y-3 mt-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-bold text-zinc-900 text-sm flex items-center gap-1.5">
                          <Lock className="w-4 h-4 text-[#5A4BDA]" />
                          <span>Change Account Password</span>
                        </h3>
                        <p className="text-[11px] text-zinc-500">Protected by salted scrypt cryptographic hashing.</p>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-zinc-900 text-white text-[10px] font-mono font-bold">
                        {authToken ? 'SIGNED SESSION' : 'ACTIVE ACCOUNT'}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <input
                        type="password"
                        required
                        placeholder="Current Password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs focus:outline-none focus:border-[#5A4BDA]"
                      />
                      <input
                        type="password"
                        required
                        minLength={6}
                        placeholder="New Password (6+ chars)"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs focus:outline-none focus:border-[#5A4BDA]"
                      />
                      <input
                        type="password"
                        required
                        placeholder="Confirm New Password"
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        className="px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs focus:outline-none focus:border-[#5A4BDA]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={changingPassword}
                      className="px-4 py-2 bg-zinc-900 hover:bg-black text-white rounded-xl text-xs font-bold transition disabled:opacity-50"
                    >
                      {changingPassword ? 'Updating...' : 'Update Password'}
                    </button>
                  </form>
                )}

                {/* Help Desk & Support Ticket Form */}
                <form onSubmit={handleRaiseSupportTicket} className="p-5 rounded-2xl bg-white border border-zinc-200 space-y-3 mt-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-zinc-900 text-sm">Raise a Support Ticket</h3>
                      <p className="text-[11px] text-zinc-500">Send bug reports, billing questions, or content requests directly to Admin Support Desk.</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <select
                      value={ticketCategory}
                      onChange={(e) => setTicketCategory(e.target.value)}
                      className="px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-[#5A4BDA]"
                    >
                      <option value="general">General Inquiry</option>
                      <option value="payment">Payment / Order</option>
                      <option value="notes">Notes / Download Issue</option>
                      <option value="mentor">Mentor Session</option>
                    </select>
                    <input
                      type="text"
                      required
                      placeholder="Subject"
                      value={ticketSubject}
                      onChange={(e) => setTicketSubject(e.target.value)}
                      className="sm:col-span-2 px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs focus:outline-none focus:border-[#5A4BDA]"
                    />
                  </div>
                  <textarea
                    rows="2"
                    required
                    placeholder="Describe your issue or request..."
                    value={ticketMessage}
                    onChange={(e) => setTicketMessage(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs focus:outline-none focus:border-[#5A4BDA]"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="submit"
                      className="px-4 py-2 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl text-xs font-bold transition"
                    >
                      Submit Support Ticket
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('support')}
                      className="px-4 py-2 border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-[#5A4BDA] rounded-xl text-xs font-bold transition"
                    >
                      Open Live Support Chat →
                    </button>
                  </div>
                </form>

                <div className="flex items-center justify-between p-4 rounded-2xl bg-zinc-50 border border-zinc-200">
                  <div>
                    <div className="font-bold text-zinc-900">Email Digest &amp; News</div>
                    <div className="text-[11px] text-zinc-500">Daily editorial summaries from The Hindu, Indian Express, and PIB.</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={emailAlerts}
                    onChange={(e) => setEmailAlerts(e.target.checked)}
                    className="w-4 h-4 text-[#5A4BDA] rounded border-zinc-300"
                  />
                </div>

                <div className="p-4 rounded-2xl border border-zinc-200 space-y-2">
                  <div className="font-bold text-zinc-900">Account Security Status</div>
                  <div className="flex items-center gap-2 text-[#4938C7] bg-indigo-50 border border-indigo-200 px-3 py-1.5 rounded-xl text-xs font-semibold">
                    <ShieldCheck className="w-4 h-4 text-[#5A4BDA]" />
                    <span>Active Verified Account • Protected by StudySaathi Security Engine</span>
                  </div>
                </div>

              </div>
            </div>
          )}

        </main>

      </div>

      {/* Edit Profile Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-zinc-200 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-100">
              <h3 className="font-black text-zinc-900 text-base">Quick Profile Update</h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-zinc-400 hover:text-zinc-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-zinc-700 block mb-1">Full Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:border-[#5A4BDA] font-medium"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-700 block mb-1">Bio / Aspirant Target</label>
                <textarea
                  rows="3"
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:border-[#5A4BDA] font-medium"
                ></textarea>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-zinc-300 text-zinc-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold transition shadow-sm shadow-[#5A4BDA]/30"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Wallet Money Modal */}
      {isWalletModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-zinc-200 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-100">
              <h3 className="font-black text-zinc-900 text-base">Top Up Wallet</h3>
              <button onClick={() => setIsWalletModalOpen(false)} className="text-zinc-400 hover:text-zinc-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddWalletMoney} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-zinc-700 block mb-1">Amount to Add (Min ₹1)</label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={walletAmount}
                  onChange={(e) => setWalletAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-base font-black text-zinc-900 focus:outline-none focus:border-[#5A4BDA]"
                />
              </div>

              <div className="flex gap-2">
                {['1', '10', '100', '500'].map(amt => (
                  <button
                    type="button"
                    key={amt}
                    onClick={() => setWalletAmount(amt)}
                    className="flex-1 py-1.5 border border-zinc-300 rounded-xl hover:bg-zinc-50 font-bold text-zinc-800"
                  >
                    +₹{amt}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold text-xs shadow-md shadow-[#5A4BDA]/30 transition"
              >
                Proceed to Payment Gateway
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Withdraw Money Modal */}
      {isWithdrawModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-zinc-200 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-100">
              <div>
                <h3 className="font-black text-zinc-900 text-base">Withdraw Funds</h3>
                <p className="text-[11px] text-zinc-500">Available Balance: ₹{(user?.walletBalance || 0).toLocaleString('en-IN')}</p>
              </div>
              <button onClick={() => setIsWithdrawModalOpen(false)} className="text-zinc-400 hover:text-zinc-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleWithdrawMoney} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-zinc-700 block mb-1">UPI ID or Bank Account</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. yourname@okhdfcbank"
                  value={withdrawUpi}
                  onChange={(e) => setWithdrawUpi(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:border-[#5A4BDA] font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-700 block mb-1">Amount (₹ • Min ₹1)</label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-base font-black text-zinc-900 focus:outline-none focus:border-[#5A4BDA]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-zinc-950 hover:bg-black text-white font-bold text-xs shadow-md transition"
              >
                Confirm Payout Request
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
