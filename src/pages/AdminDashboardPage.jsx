import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import logoImg from '../assets/logo.png';
import { 
  BookOpen, 
  Search, 
  Bell, 
  Users, 
  FileText, 
  ShoppingCart, 
  DollarSign, 
  TrendingUp, 
  LayoutDashboard, 
  ChevronRight, 
  ChevronDown, 
  Shield, 
  CheckCircle2, 
  Clock, 
  ExternalLink, 
  Plus, 
  HelpCircle, 
  Calendar, 
  Settings, 
  Headphones, 
  BarChart3, 
  Layers, 
  Sparkles,
  ArrowRight,
  X,
  Menu,
  Lock,
  Trash2,
  Check,
  AlertTriangle,
  Download,
  Upload,
  KeyRound,
  ShieldAlert,
  UserCheck,
  FolderOpen,
  Megaphone,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Activity,
  RefreshCw,
  Printer,
  ArrowUpRight,
  CreditCard,
  Filter,
  Database,
  Cpu,
  Server,
  Award
} from 'lucide-react';
import { saveFirebaseConfig, getDefaultFirebaseConfig } from '../services/firebase';
import { getStudentPortalUrl } from '../config/portals';
import { ACADEMIC_EXAM_GROUPS, SUBJECT_FILTERS } from '../constants/exams';

export default function AdminDashboardPage({ standalone = false }) {
  const { user, setUser, setAuthSession, navigate, showToast } = useApp();
  const studentPortalUrl = getStudentPortalUrl();

  const [activeMenu, setActiveMenu] = useState('Dashboard');
  const [adminSidebarOpen, setAdminSidebarOpen] = useState(false);
  const [adminData, setAdminData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Live Digital Clock
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Management datasets
  const [usersList, setUsersList] = useState([]);
  const [notesList, setNotesList] = useState([]);
  const [ordersList, setOrdersList] = useState([]);
  const [ncertList, setNcertList] = useState([]);
  const [currentAffairsList, setCurrentAffairsList] = useState([]);
  const [pyqsList, setPyqsList] = useState([]);
  const [ticketsList, setTicketsList] = useState([]);
  const [studyMaterialsList, setStudyMaterialsList] = useState([]);
  const [payoutsList, setPayoutsList] = useState([]);
  const [announcementsList, setAnnouncementsList] = useState([]);
  const [mentorApplications, setMentorApplications] = useState([]);
  const [mentorsList, setMentorsList] = useState([]);
  const [adminBookingsList, setAdminBookingsList] = useState([]);
  const [mentorSubTab, setMentorSubTab] = useState('active'); // 'active' | 'applications' | 'sessions'
  const [mentorAppFilter, setMentorAppFilter] = useState('all');
  const [systemSettings, setSystemSettings] = useState({});
  const [diagnosticsData, setDiagnosticsData] = useState(null);
  const [communityPostsList, setCommunityPostsList] = useState([]);
  const [studyGroupsList, setStudyGroupsList] = useState([]);
  const [newsletterSubscribers, setNewsletterSubscribers] = useState([]);
  const [ncertAttemptsList, setNcertAttemptsList] = useState([]);
  const [heroBannersList, setHeroBannersList] = useState([]);
  const [storeItemsList, setStoreItemsList] = useState([]);
  const [adminReviews, setAdminReviews] = useState({ noteReviews: [], mentorReviews: [] });
  const [adminSubscriptions, setAdminSubscriptions] = useState([]);
  const [adminPlans, setAdminPlans] = useState([]);
  const [adminStudentSubs, setAdminStudentSubs] = useState([]);
  const [adminCoupons, setAdminCoupons] = useState([]);
  const [newCoupon, setNewCoupon] = useState({ code: '', discountType: 'percent', discountValue: 20, minAmount: 99, maxUses: 500 });
  const [newHeroAd, setNewHeroAd] = useState({ title: '', subtitle: '', badge: 'SPONSORED AD', ctaText: 'Explore Now', ctaLink: 'test-series', imageUrl: '' });
  const [testSeriesList, setTestSeriesList] = useState([]);
  const [selectedSeriesForPapers, setSelectedSeriesForPapers] = useState('');
  const [seriesPapersList, setSeriesPapersList] = useState([]);
  const [newSeries, setNewSeries] = useState({
    title: '',
    examCategory: 'UPSC CSE',
    description: '',
    price: 199,
    totalTests: 5
  });
  const [newPaper, setNewPaper] = useState({
    title: '',
    durationMinutes: 30,
    marksPerQuestion: 2,
    negativeMarks: 0.66
  });
  const [paperQuestions, setPaperQuestions] = useState([
    { question: '', options: ['', '', '', ''], correctAnswerIndex: 0, explanation: '' }
  ]);
  const [planAudience, setPlanAudience] = useState('mentor');
  const [planName, setPlanName] = useState('');
  const [planPrice, setPlanPrice] = useState('');
  const [planLimit, setPlanLimit] = useState('10');
  const [planBadge, setPlanBadge] = useState('Featured');
  const [planFeatures, setPlanFeatures] = useState('');
  const [bnrTitle, setBnrTitle] = useState('');
  const [bnrSubtitle, setBnrSubtitle] = useState('');
  const [bnrBadge, setBnrBadge] = useState('FEATURED');
  const [bnrCtaText, setBnrCtaText] = useState('Explore Now');
  const [bnrCtaPage, setBnrCtaPage] = useState('mentors');
  const [bnrImageUrl, setBnrImageUrl] = useState('');
  const [stTitle, setStTitle] = useState('');
  const [stCategory, setStCategory] = useState('Paper Stationery');
  const [stCondition, setStCondition] = useState('NEW');
  const [stPrice, setStPrice] = useState('');
  const [stImageUrl, setStImageUrl] = useState('');

  // Direct Add Mentor form states
  const [mName, setMName] = useState('');
  const [mEmail, setMEmail] = useState('');
  const [mPassword, setMPassword] = useState('');
  const [mTitle, setMTitle] = useState('Senior Faculty & Exam Specialist');
  const [mExams, setMExams] = useState('UPSC CSE, JEE Main & Adv, NEET UG');
  const [mSubjects, setMSubjects] = useState('General Studies & Science');
  const [mExp, setMExp] = useState('6');
  const [mRate, setMRate] = useState('499');
  const [mBio, setMBio] = useState('');
  const [mAvatar, setMAvatar] = useState('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80');

  // Filter and sub-view states
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [noteStatusFilter, setNoteStatusFilter] = useState('all');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [selectedClass, setSelectedClass] = useState('10');
  const [chartTimeframe, setChartTimeframe] = useState('30d');

  // Modals & Popups
  const [activeModal, setActiveModal] = useState(null);
  const [selectedOrderForInvoice, setSelectedOrderForInvoice] = useState(null);
  const [selectedNoteForPreview, setSelectedNoteForPreview] = useState(null);

  // Global Search State
  const [globalSearch, setGlobalSearch] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);

  // Form states for modals
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('pass123');
  const [newUserRole, setNewUserRole] = useState('student');

  const [ncertTitle, setNcertTitle] = useState('');
  const [ncertClass, setNcertClass] = useState('10');
  const [ncertSubject, setNcertSubject] = useState('Polity');
  const [ncertPages, setNcertPages] = useState('120');
  const [ncertOfficialUrl, setNcertOfficialUrl] = useState('https://ncert.nic.in/textbook.php');
  const [ncertPdfFile, setNcertPdfFile] = useState(null);

  const [caTitle, setCaTitle] = useState('');
  const [caCategory, setCaCategory] = useState('Economy');
  const [caExcerpt, setCaExcerpt] = useState('');
  const [caContent, setCaContent] = useState('');

  const [pyqExam, setPyqExam] = useState('UPSC CSE');
  const [pyqSubject, setPyqSubject] = useState('Polity');
  const [pyqYear, setPyqYear] = useState('2024');
  const [pyqStage, setPyqStage] = useState('Prelims');
  const [pyqTitle, setPyqTitle] = useState('');
  const [pyqFile, setPyqFile] = useState(null);
  const [pyqExp, setPyqExp] = useState('');
  const [pyqPrice, setPyqPrice] = useState('0');
  const [pyqAccessType, setPyqAccessType] = useState('free');
  const [pyqCategories, setPyqCategories] = useState([]);
  const [newPyqCatName, setNewPyqCatName] = useState('');
  const [newPyqCatTrack, setNewPyqCatTrack] = useState('Govt & Civil Services');

  const [smTitle, setSmTitle] = useState('');
  const [smExam, setSmExam] = useState('UPSC CSE');
  const [smCategory, setSmCategory] = useState('Syllabus & Blueprint');
  const [smDescription, setSmDescription] = useState('');
  const [smFile, setSmFile] = useState(null);
  const [smFileUrl, setSmFileUrl] = useState('');

  const [ticketReplyMap, setTicketReplyMap] = useState({});

  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annBadge, setAnnBadge] = useState('ANNOUNCEMENT');

  // STRICT SINGLE ADMIN GATING: Must match reserved admin email and role
  const RESERVED_ADMIN_EMAIL = 'admin@studysaathi.com';
  const isAdmin = user && user.email?.toLowerCase() === RESERVED_ADMIN_EMAIL.toLowerCase() && user.role === 'admin';

  // Admin Login Gate & Credential Security State
  const [adminGateEmail, setAdminGateEmail] = useState('');
  const [adminGatePassword, setAdminGatePassword] = useState('');
  const [showGatePassword, setShowGatePassword] = useState(false);
  const [gateError, setGateError] = useState('');
  const [gateLoading, setGateLoading] = useState(false);

  const [adminCurrentPw, setAdminCurrentPw] = useState('');
  const [adminNewPw, setAdminNewPw] = useState('');
  const [adminConfirmPw, setAdminConfirmPw] = useState('');

  useEffect(() => {
    if (isAdmin) {
      loadAllAdminData();
    }
  }, [isAdmin, activeMenu]);

  // Global debounced search
  useEffect(() => {
    if (!globalSearch.trim()) {
      setSearchResults(null);
      setIsSearching(false);
      return;
    }
    const delayDebounce = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(`/api/admin/search?q=${encodeURIComponent(globalSearch.trim())}`);
        const data = await res.json();
        setSearchResults(data.results || null);
        setShowSearchResults(true);
      } catch (err) {
        console.error(err);
      } finally {
        setIsSearching(false);
      }
    }, 250);

    return () => clearTimeout(delayDebounce);
  }, [globalSearch]);

  const loadAllAdminData = async () => {
    try {
      setLoading(true);
      // 1. Dashboard summary
      const dashRes = await fetch('/api/admin/dashboard');
      const dash = await dashRes.json();
      setAdminData(dash);

      // Load specific section datasets on demand
      if (activeMenu === 'Users') {
        const uRes = await fetch('/api/admin/users');
        const uData = await uRes.json();
        setUsersList(uData.users || []);
      } else if (activeMenu === 'Mentor Applications' || activeMenu === 'Mentors & Faculty') {
        const [mRes, mlRes, bkRes] = await Promise.all([
          fetch('/api/mentors/applications'),
          fetch('/api/mentors'),
          fetch('/api/mentors/bookings')
        ]);
        const [mData, mlData, bkData] = await Promise.all([mRes.json(), mlRes.json(), bkRes.json()]);
        setMentorApplications(mData.applications || []);
        setMentorsList(mlData.mentors || []);
        setAdminBookingsList(bkData.bookings || []);
      } else if (activeMenu === 'Notes & Resources') {
        const nRes = await fetch('/api/admin/notes');
        const nData = await nRes.json();
        setNotesList(nData.notes || []);
      } else if (activeMenu === 'Orders & Sales' || activeMenu === 'Reports & Analytics') {
        const oRes = await fetch('/api/orders');
        const oData = await oRes.json();
        setOrdersList(oData.orders || []);
      } else if (activeMenu === 'NCERT Books') {
        const ncRes = await fetch('/api/ncert');
        const ncData = await ncRes.json();
        setNcertList(ncData.books || []);
      } else if (activeMenu === 'News') {
        const [caRes, subRes] = await Promise.all([
          fetch('/api/current-affairs'),
          fetch('/api/newsletter/subscribers')
        ]);
        const caData = await caRes.json();
        setCurrentAffairsList(caData.articles || []);
        if (subRes.ok) {
          const subData = await subRes.json();
          setNewsletterSubscribers(subData.subscribers || []);
        }
      } else if (activeMenu === 'Community & Rules') {
        const [cRes, gRes, sRes, naRes, subRes, revRes, mSubRes] = await Promise.all([
          fetch('/api/community'),
          fetch('/api/community/groups'),
          fetch('/api/admin/settings'),
          fetch('/api/admin/ncert-attempts'),
          fetch('/api/newsletter/subscribers'),
          fetch('/api/admin/reviews'),
          fetch('/api/admin/subscriptions')
        ]);
        const cData = await cRes.json();
        const gData = await gRes.json();
        const sData = await sRes.json();
        const naData = await naRes.json();
        const subData = await subRes.json();
        const revData = await revRes.json();
        const mSubData = await mSubRes.json();
        setCommunityPostsList(cData.discussions || []);
        setStudyGroupsList(gData.groups || []);
        setSystemSettings(sData.settings || {});
        setNcertAttemptsList(naData.attempts || []);
        setNewsletterSubscribers(subData.subscribers || []);
        setAdminReviews({ noteReviews: revData.noteReviews || [], mentorReviews: revData.mentorReviews || [] });
        setAdminSubscriptions(mSubData.subscriptions || []);
      } else if (activeMenu === 'Subscriptions') {
        const [plRes, allSubRes, revRes] = await Promise.all([
          fetch('/api/admin/subscription-plans'),
          fetch('/api/admin/all-subscriptions'),
          fetch('/api/admin/reviews')
        ]);
        const plData = await plRes.json();
        const allSubData = await allSubRes.json();
        const revData = await revRes.json();
        setAdminPlans(plData.plans || []);
        setAdminSubscriptions(allSubData.mentorSubscriptions || []);
        setAdminStudentSubs(allSubData.studentSubscriptions || []);
        setAdminReviews({ noteReviews: revData.noteReviews || [], mentorReviews: revData.mentorReviews || [] });
      } else if (activeMenu === 'PYQs') {
        const [pRes, cRes] = await Promise.all([
          fetch('/api/pyqs'),
          fetch('/api/pyq-categories?all=1')
        ]);
        const pData = await pRes.json();
        const cData = await cRes.json();
        setPyqsList(pData.pyqs || []);
        setPyqCategories(cData.categories || []);
      } else if (activeMenu === 'Test Series') {
        const tsRes = await fetch('/api/test-series');
        const tsData = await tsRes.json();
        const series = tsData.series || [];
        setTestSeriesList(series);
        if (series.length > 0 && !selectedSeriesForPapers) {
          setSelectedSeriesForPapers(series[0].id);
          const ppRes = await fetch(`/api/test-series/${series[0].id}/papers`);
          const ppData = await ppRes.json();
          setSeriesPapersList(ppData.papers || []);
        } else if (selectedSeriesForPapers) {
          const ppRes = await fetch(`/api/test-series/${selectedSeriesForPapers}/papers`);
          const ppData = await ppRes.json();
          setSeriesPapersList(ppData.papers || []);
        }
      } else if (activeMenu === 'Study Materials') {
        const smRes = await fetch('/api/admin/study-materials');
        const smData = await smRes.json();
        setStudyMaterialsList(smData.materials || []);
      } else if (activeMenu === 'Payments') {
        const payRes = await fetch('/api/admin/payouts');
        const payData = await payRes.json();
        setPayoutsList(payData.payouts || []);
        const sRes = await fetch('/api/admin/settings');
        const sData = await sRes.json();
        setSystemSettings(sData.settings || {});
      } else if (activeMenu === 'Content Management') {
        const [annRes, cpnRes, heroRes, grpRes, commRes, setRes] = await Promise.all([
          fetch('/api/admin/announcements'),
          fetch('/api/admin/coupons'),
          fetch('/api/hero-banners'),
          fetch('/api/community/groups'),
          fetch('/api/community'),
          fetch('/api/admin/settings')
        ]);
        const [annData, cpnData, heroData, grpData, commData, setData] = await Promise.all([
          annRes.json(), cpnRes.json(), heroRes.json(), grpRes.json(), commRes.json(), setRes.json()
        ]);
        setAnnouncementsList(annData.announcements || []);
        setAdminCoupons(cpnData.coupons || []);
        setHeroBannersList(heroData.banners || []);
        setStudyGroupsList(grpData.groups || []);
        setCommunityPostsList(commData.posts || []);
        setSystemSettings(setData.settings || {});
      } else if (activeMenu === 'Support & Complaints') {
        const tRes = await fetch('/api/admin/tickets');
        const tData = await tRes.json();
        setTicketsList(tData.tickets || []);
      } else if (activeMenu === 'Settings') {
        const sRes = await fetch('/api/admin/settings');
        const sData = await sRes.json();
        setSystemSettings(sData.settings || {});
        fetchDiagnostics();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchDiagnostics = async () => {
    try {
      const diagRes = await fetch('/api/admin/diagnostics');
      const diagData = await diagRes.json();
      setDiagnosticsData(diagData);
      return diagData;
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  const handleRunDiagnosticsPing = async () => {
    showToast('Pinging SQLite database engine...');
    const data = await fetchDiagnostics();
    if (data) {
      showToast(`SQLite response latency: ${data.queryLatencyMs}ms (Database healthy)`);
    }
  };

  // Admin Gate Login (Strict credential verification + role enforcement)
  const handleAdminGateLogin = async (e) => {
    if (e) e.preventDefault();
    if (!adminGateEmail.trim() || !adminGatePassword) {
      setGateError('Please enter both administrator email and password.');
      return;
    }
    setGateLoading(true);
    setGateError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: adminGateEmail.trim(),
          password: adminGatePassword
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (data.user.role !== 'admin') {
          setGateError('Access denied: This account does not have Super Admin privileges.');
          return;
        }
        setAuthSession(data.user, data.token || '');
        setAdminGatePassword('');
        showToast('Super Admin access authenticated!');
      } else {
        setGateError(data.error || 'Invalid administrator credentials');
      }
    } catch (err) {
      setGateError('Unable to connect to authorization server');
    } finally {
      setGateLoading(false);
    }
  };

  const handleResetUserPassword = async (userId, email) => {
    const newPw = window.prompt(`Enter new temporary password for ${email} (min 6 chars):`);
    if (!newPw) return;
    if (newPw.length < 6) {
      showToast('Password must be at least 6 characters', 'error');
      return;
    }
    try {
      const res = await fetch(`/api/admin/users/${userId}/password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword: newPw })
      });
      const data = await res.json();
      if (res.ok) showToast(data.message);
      else showToast(data.error || 'Password reset failed', 'error');
    } catch (e) {
      showToast('Error resetting user password', 'error');
    }
  };

  const handleChangeAdminPassword = async (e) => {
    e.preventDefault();
    if (adminNewPw.length < 6) {
      showToast('New password must be at least 6 characters', 'error');
      return;
    }
    if (adminNewPw !== adminConfirmPw) {
      showToast('New passwords do not match', 'error');
      return;
    }
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          currentPassword: adminCurrentPw,
          newPassword: adminNewPw
        })
      });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message);
        setAdminCurrentPw('');
        setAdminNewPw('');
        setAdminConfirmPw('');
      } else {
        showToast(data.error || 'Password change failed', 'error');
      }
    } catch (e) {
      showToast('Error updating admin password', 'error');
    }
  };

  // User Actions (Strictly between student and seller)
  const handleUserRoleChange = async (userId, newRole) => {
    if (newRole === 'admin') {
      showToast('Security Restriction: Admin role is strictly reserved for the master administrator.', 'error');
      return;
    }
    try {
      const res = await fetch(`/api/admin/users/${userId}/role`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole })
      });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message || `User role updated to ${newRole}`);
        loadAllAdminData();
      } else {
        showToast(data.error || 'Operation forbidden', 'error');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUserStatusChange = async (userId, newStatus) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (res.ok) {
        showToast(`User status set to ${newStatus}`);
        loadAllAdminData();
      } else {
        showToast(data.error || 'Failed to change status', 'error');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!confirm('Are you sure you want to permanently delete this user from SQLite?')) return;
    try {
      const res = await fetch(`/api/admin/users/${userId}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok) {
        showToast('User deleted from database');
        loadAllAdminData();
      } else {
        showToast(data.error || 'Unable to delete user', 'error');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (newUserRole === 'admin') {
      showToast('Security Policy: You cannot create additional admin accounts.', 'error');
      return;
    }
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newUserName,
          email: newUserEmail,
          password: newUserPassword,
          role: newUserRole
        })
      });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message || 'User created successfully');
        setActiveModal(null);
        setNewUserName('');
        setNewUserEmail('');
        loadAllAdminData();
      } else {
        showToast(data.error || 'User creation failed', 'error');
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Notes Actions
  const handleNoteStatusChange = async (noteId, newStatus) => {
    try {
      await fetch(`/api/admin/notes/${noteId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      showToast(`Note marked as ${newStatus}`);
      loadAllAdminData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteNote = async (noteId) => {
    if (!confirm('Delete this note resource permanently?')) return;
    try {
      await fetch(`/api/admin/notes/${noteId}`, { method: 'DELETE' });
      showToast('Note deleted');
      loadAllAdminData();
    } catch (e) {
      console.error(e);
    }
  };

  // Orders Actions
  const handleOrderStatusChange = async (orderId, newStatus) => {
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        showToast(`Order ${orderId} marked as ${newStatus}`);
        loadAllAdminData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleExportOrdersCsv = () => {
    showToast('Exporting orders to CSV...');
    window.location.href = '/api/admin/export/orders';
  };

  // Study Materials Actions (Real multipart file upload + URL fallback)
  const handleCreateStudyMaterial = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('title', smTitle);
      formData.append('exam', smExam);
      formData.append('category', smCategory);
      formData.append('description', smDescription);
      if (smFileUrl.trim()) formData.append('fileUrl', smFileUrl.trim());
      if (smFile) formData.append('file', smFile);

      const res = await fetch('/api/admin/study-materials', {
        method: 'POST',
        body: formData
      });
      if (res.ok) {
        showToast('Study material uploaded & published');
        setActiveModal(null);
        setSmTitle('');
        setSmDescription('');
        setSmFile(null);
        setSmFileUrl('');
        loadAllAdminData();
      } else {
        const d = await res.json();
        showToast(d.error || 'Upload failed', 'error');
      }
    } catch (e) {
      console.error(e);
      showToast('Failed to upload study material', 'error');
    }
  };

  const handleDeleteStudyMaterial = async (id) => {
    if (!confirm('Remove this study material?')) return;
    try {
      await fetch(`/api/admin/study-materials/${id}`, { method: 'DELETE' });
      showToast('Study material removed');
      loadAllAdminData();
    } catch (e) {
      console.error(e);
    }
  };

  // Seller Payouts Actions
  const handlePayoutStatus = async (payoutId, newStatus) => {
    try {
      const res = await fetch(`/api/admin/payouts/${payoutId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        showToast(`Payout marked as ${newStatus}`);
        loadAllAdminData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Announcements Actions
  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: annTitle,
          content: annContent,
          badge: annBadge
        })
      });
      if (res.ok) {
        showToast('Announcement published');
        setActiveModal(null);
        setAnnTitle('');
        setAnnContent('');
        loadAllAdminData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleAnnouncement = async (id, currentActive) => {
    try {
      await fetch(`/api/admin/announcements/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: currentActive ? 0 : 1 })
      });
      showToast('Announcement status updated');
      loadAllAdminData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    if (!confirm('Delete this announcement?')) return;
    try {
      await fetch(`/api/admin/announcements/${id}`, { method: 'DELETE' });
      showToast('Announcement deleted');
      loadAllAdminData();
    } catch (e) {
      console.error(e);
    }
  };

  // Mentor Application Review
  const handleMentorAppStatus = async (appId, newStatus) => {
    try {
      const res = await fetch(`/api/mentors/applications/${appId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || `Application marked as ${newStatus}`);
        loadAllAdminData();
      } else {
        showToast(data.error || 'Failed to update application', 'error');
      }
    } catch (e) {
      console.error(e);
      showToast('Error updating mentor status', 'error');
    }
  };

  // Direct Add Mentor to Platform
  const handleDirectAddMentor = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/mentors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: mName,
          email: mEmail,
          password: mPassword,
          title: mTitle,
          examsTaught: mExams,
          subjectsTaught: mSubjects,
          experienceYears: mExp,
          hourlyRate: mRate,
          bio: mBio,
          avatar: mAvatar
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || 'Mentor added to platform successfully!');
        setActiveModal(null);
        setMName('');
        setMEmail('');
        setMPassword('');
        setMBio('');
        loadAllAdminData();
      } else {
        showToast(data.error || 'Failed to add mentor', 'error');
      }
    } catch (err) {
      showToast('Error adding mentor', 'error');
    }
  };

  // Delete Mentor from Platform
  const handleDeleteMentor = async (mentorId) => {
    try {
      const res = await fetch(`/api/admin/mentors/${mentorId}`, { method: 'DELETE' });
      const data = await res.json();
      showToast(data.message || 'Mentor removed from platform');
      loadAllAdminData();
    } catch (err) {
      showToast('Error removing mentor', 'error');
    }
  };

  // Toggle Mentor Verification Badge
  const handleToggleMentorVerify = async (mentorId, currentStatus) => {
    try {
      await fetch(`/api/admin/mentors/${mentorId}/verify`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_verified: !currentStatus })
      });
      showToast('Mentor verification badge updated');
      loadAllAdminData();
    } catch (err) {
      showToast('Error updating status', 'error');
    }
  };

  // Support Tickets
  const handleTicketStatus = async (ticketId, newStatus) => {
    try {
      const reply = (ticketReplyMap[ticketId] || '').trim();
      await fetch(`/api/admin/tickets/${ticketId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, adminReply: reply || undefined })
      });
      showToast(`Ticket status updated to ${newStatus}`);
      setTicketReplyMap(prev => ({ ...prev, [ticketId]: '' }));
      loadAllAdminData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteNcert = async (id) => {
    if (!confirm('Remove this NCERT book from curriculum?')) return;
    await fetch(`/api/ncert/${id}`, { method: 'DELETE' });
    showToast('NCERT book removed');
    loadAllAdminData();
  };

  const handleDeleteCa = async (id) => {
    if (!confirm('Delete this News article?')) return;
    await fetch(`/api/current-affairs/${id}`, { method: 'DELETE' });
    showToast('Article deleted');
    loadAllAdminData();
  };

  const handleDeletePyq = async (id) => {
    if (!confirm('Delete this PYQ from repository?')) return;
    await fetch(`/api/pyqs/${id}`, { method: 'DELETE' });
    showToast('Question deleted');
    loadAllAdminData();
  };

  const handleCleanResetDb = async () => {
    if (!confirm('Clear ALL non-admin users, demo records, notes, orders, and materials? Your Super Admin account & settings will remain intact.')) return;
    const res = await fetch('/api/admin/reset-clean', { method: 'POST' });
    if (res.ok) {
      showToast('All non-admin records cleared successfully!');
      loadAllAdminData();
    }
  };

  // NCERT Add (Official Link or PDF Upload)
  const handleAddNcert = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('classNum', ncertClass);
      formData.append('subject', ncertSubject);
      formData.append('bookTitle', ncertTitle);
      formData.append('code', `NCERT-${ncertClass}-${ncertSubject.substring(0, 3).toUpperCase()}`);
      formData.append('totalPages', ncertPages);
      formData.append('officialUrl', ncertOfficialUrl || 'https://ncert.nic.in/textbook.php');
      if (ncertPdfFile) formData.append('file', ncertPdfFile);

      await fetch('/api/ncert', {
        method: 'POST',
        body: formData
      });
      showToast('NCERT book linked & published to curriculum');
      setActiveModal(null);
      setNcertTitle('');
      setNcertPdfFile(null);
      loadAllAdminData();
    } catch (e) {
      console.error(e);
      showToast('Failed to add NCERT resource', 'error');
    }
  };

  // Import Official NCERT Catalog from ncert.nic.in
  const handleImportOfficialNcert = async () => {
    try {
      const res = await fetch('/api/ncert/import-official', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      const data = await res.json();
      showToast(data.message || 'Imported official NCERT books');
      loadAllAdminData();
    } catch (err) {
      showToast('Failed to import official NCERT catalog', 'error');
    }
  };

  // Current Affairs Add
  const handleAddCurrentAffairs = async (e) => {
    e.preventDefault();
    try {
      await fetch('/api/current-affairs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: caTitle,
          category: caCategory,
          excerpt: caExcerpt,
          content: caContent,
          author: 'StudySaathi Admin',
          authorRole: 'Admin',
          period: 'Daily',
          prelimsPointers: ['Key point 1 for Prelims', 'Key point 2 for Prelims'],
          mainsQuestion: `Analyze the critical impacts of ${caTitle} on Indian administrative governance.`
        })
      });
      showToast('News article published');
      setActiveModal(null);
      setCaTitle('');
      setCaExcerpt('');
      setCaContent('');
      loadAllAdminData();
    } catch (e) {
      console.error(e);
    }
  };

  // PYQ PDF Upload
  const handleAddPyq = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('exam', pyqExam);
      formData.append('subject', pyqSubject);
      formData.append('year', pyqYear);
      formData.append('stage', pyqStage);
      formData.append('type', 'pdf');
      formData.append('title', pyqTitle || `${pyqExam} ${pyqYear} ${pyqSubject} Question Paper`);
      formData.append('explanation', pyqExp);
      formData.append('accessType', pyqAccessType);
      formData.append('price', pyqAccessType === 'paid' ? (pyqPrice || '0') : '0');
      if (pyqFile) formData.append('file', pyqFile);

      await fetch('/api/pyqs', {
        method: 'POST',
        body: formData
      });
      showToast('PYQ Question Paper PDF uploaded to bank!');
      setActiveModal(null);
      setPyqTitle('');
      setPyqFile(null);
      setPyqExp('');
      setPyqPrice('0');
      setPyqAccessType('free');
      loadAllAdminData();
    } catch (e) {
      console.error(e);
      showToast('Failed to upload PYQ PDF', 'error');
    }
  };

  // Send Admin Chat Reply on Support Ticket
  const handleSendTicketChatReply = async (ticketId) => {
    const msg = ticketReplyMap[ticketId];
    if (!msg || !msg.trim()) {
      showToast('Please enter a message before sending', 'error');
      return;
    }
    try {
      const res = await fetch(`/api/tickets/${ticketId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderName: user?.name || 'StudySaathi Support Desk',
          senderRole: 'admin',
          message: msg.trim()
        })
      });
      if (res.ok) {
        setTicketReplyMap(prev => ({ ...prev, [ticketId]: '' }));
        showToast('Chat reply sent to student!');
        loadAllAdminData();
      }
    } catch (err) {
      showToast('Failed to send reply', 'error');
    }
  };

  // Save Settings & Firebase Configuration
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(systemSettings)
      });

      // Update Firebase live client if firebase keys are populated
      if (systemSettings.firebase_api_key || systemSettings.firebase_project_id) {
        saveFirebaseConfig({
          apiKey: systemSettings.firebase_api_key,
          authDomain: systemSettings.firebase_auth_domain,
          projectId: systemSettings.firebase_project_id,
          storageBucket: systemSettings.firebase_storage_bucket,
          messagingSenderId: systemSettings.firebase_messaging_sender_id,
          appId: systemSettings.firebase_app_id,
          measurementId: systemSettings.firebase_measurement_id
        });
      }

      showToast('System configuration & Firebase credentials saved successfully');
    } catch (e) {
      console.error(e);
      showToast('Error saving settings', 'error');
    }
  };

  // ==========================================
  // RENDER: SECURITY GATE (FOR NON-ADMIN USERS)
  // ==========================================
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-zinc-950 border border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
          
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-700 text-[#5A4BDA] flex items-center justify-center mx-auto mb-3 shadow-lg">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900 text-zinc-200 text-xs font-bold uppercase tracking-wider border border-zinc-700">
              <Lock className="w-3.5 h-3.5 text-[#5A4BDA]" />
              <span>StudySaathi Administration Gate</span>
            </div>
            <h2 className="text-2xl font-black text-white">Administrator Authorization</h2>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Enter master credentials to access platform controls, examine database tables, audit mentor applications, and manage revenue.
            </p>
          </div>

          {gateError && (
            <div className="bg-zinc-900 border border-zinc-700 text-white text-xs p-3.5 rounded-xl flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-indigo-400" />
              <span>{gateError}</span>
            </div>
          )}

          <form onSubmit={handleAdminGateLogin} className="space-y-4 text-xs">
            <div>
              <label className="text-zinc-300 font-bold block mb-1.5 uppercase tracking-wider">
                Administrator Email
              </label>
              <input
                type="email"
                required
                value={adminGateEmail}
                onChange={(e) => setAdminGateEmail(e.target.value)}
                placeholder="admin@studysaathi.com"
                className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white font-medium focus:outline-none focus:border-[#5A4BDA] transition"
              />
            </div>

            <div>
              <label className="text-zinc-300 font-bold block mb-1.5 uppercase tracking-wider">
                Master Password
              </label>
              <div className="relative">
                <input
                  type={showGatePassword ? 'text' : 'password'}
                  required
                  value={adminGatePassword}
                  onChange={(e) => setAdminGatePassword(e.target.value)}
                  placeholder="Enter administrator password"
                  className="w-full pl-3.5 pr-10 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white font-medium focus:outline-none focus:border-[#5A4BDA] transition"
                />
                <button
                  type="button"
                  onClick={() => setShowGatePassword(!showGatePassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-white"
                >
                  {showGatePassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {user && (
              <div className="p-2.5 bg-zinc-900/60 rounded-xl border border-zinc-800 text-[11px] text-zinc-300 flex items-center justify-between">
                <div>
                  <span className="text-zinc-500">Signed in as: </span>
                  <span className="text-white font-bold">{user.name}</span> ({user.role})
                </div>
                <button 
                  type="button"
                  onClick={() => { setAuthSession(null); showToast('Signed out of current session'); }}
                  className="text-indigo-400 hover:text-indigo-300 font-bold ml-2 underline"
                >
                  Clear Session
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={gateLoading}
              className="w-full bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-black py-3 rounded-xl text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-[#5A4BDA]/30 disabled:opacity-50 mt-2 cursor-pointer"
            >
              {gateLoading ? (
                <span className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  Authenticating Master Access...
                </span>
              ) : (
                <>
                  <KeyRound className="w-4 h-4" />
                  <span>Authenticate & Unlock Admin Console</span>
                </>
              )}
            </button>
          </form>

          <div className="pt-2 border-t border-zinc-800 text-center">
            <a
              href={studentPortalUrl}
              className="text-xs text-zinc-400 hover:text-white font-medium transition inline-block"
            >
              ← Open Student Website
            </a>
          </div>

        </div>
      </div>
    );
  }

  // ==========================================
  // SIDEBAR NAVIGATION LINKS MATCHING SCREENSHOT 3
  // ==========================================
  const sidebarLinks = [
    { title: 'Dashboard', icon: LayoutDashboard },
    { title: 'Users', icon: Users },
    { title: 'Mentors & Faculty', icon: Award },
    { title: 'Notes & Resources', icon: FileText },
    { title: 'NCERT Books', icon: BookOpen },
    { title: 'News', icon: Calendar },
    { title: 'Subscriptions', icon: Award },
    { title: 'PYQs', icon: HelpCircle },
    { title: 'Test Series', icon: FileText },
    { title: 'Orders & Sales', icon: ShoppingCart },
    { title: 'Payments', icon: DollarSign },
    { title: 'Content Management', icon: Megaphone },
    { title: 'Reports & Analytics', icon: BarChart3 },
    { title: 'Support & Complaints', icon: Headphones },
    { title: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      
      {/* Top Header matching Screenshot 3 */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setAdminSidebarOpen(!adminSidebarOpen)}
            className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 transition"
            aria-label="Toggle Admin Menu"
          >
            {adminSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        {/* Brand */}
        <a 
          href={studentPortalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2.5 cursor-pointer group shrink-0"
          title="Open Student Portal Website"
        >
          <img
            src={logoImg}
            alt="StudySaathi"
            className="h-9 w-auto object-contain"
          />
          <span className="hidden sm:inline text-[10px] font-bold text-slate-500 tracking-wider uppercase border-l border-slate-200 pl-2.5">
            Admin Portal
          </span>
        </a>
        </div>

        {/* Global Multi-Table Search Bar with Live Results Dropdown */}
        <div className="flex-1 max-w-xl mx-4 hidden md:block relative">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              onFocus={() => setShowSearchResults(true)}
              placeholder="Search users, notes, orders, or sqlite database..."
              className="w-full pl-10 pr-8 py-2 bg-slate-100 hover:bg-slate-50 focus:bg-white text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-[#5A4BDA] transition"
            />
            {globalSearch && (
              <button 
                onClick={() => { setGlobalSearch(''); setSearchResults(null); }}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Search Dropdown Popup */}
          {showSearchResults && searchResults && (
            <div 
              className="absolute left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-slate-200 p-3 z-50 max-h-96 overflow-y-auto animate-in fade-in text-xs"
              onMouseLeave={() => setShowSearchResults(false)}
            >
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-1">
                Database Search Results for "{globalSearch}"
              </div>

              {/* Users */}
              {searchResults.users?.length > 0 && (
                <div className="mb-3">
                  <div className="font-bold text-[#5A4BDA] mb-1 px-1 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" /> Users ({searchResults.users.length})
                  </div>
                  {searchResults.users.map(u => (
                    <div 
                      key={u.id}
                      onClick={() => { setActiveMenu('Users'); setShowSearchResults(false); }}
                      className="p-2 hover:bg-slate-100 rounded-lg cursor-pointer flex items-center justify-between"
                    >
                      <div>
                        <span className="font-bold text-slate-900">{u.name}</span>
                        <span className="text-slate-400 ml-1.5 text-[11px]">{u.email}</span>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 font-semibold uppercase">{u.role}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Notes */}
              {searchResults.notes?.length > 0 && (
                <div className="mb-3">
                  <div className="font-bold text-zinc-900 mb-1 px-1 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-[#5A4BDA]" /> Notes ({searchResults.notes.length})
                  </div>
                  {searchResults.notes.map(n => (
                    <div 
                      key={n.id}
                      onClick={() => { setActiveMenu('Notes & Resources'); setShowSearchResults(false); }}
                      className="p-2 hover:bg-slate-100 rounded-lg cursor-pointer flex items-center justify-between"
                    >
                      <div>
                        <span className="font-bold text-slate-900">{n.title}</span>
                        <span className="text-slate-400 ml-1.5 text-[11px]">{n.exam} • {n.subject}</span>
                      </div>
                      <span className="text-zinc-900 font-bold">₹{n.price}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Orders */}
              {searchResults.orders?.length > 0 && (
                <div className="mb-3">
                  <div className="font-bold text-zinc-900 mb-1 px-1 flex items-center gap-1.5">
                    <ShoppingCart className="w-3.5 h-3.5 text-[#5A4BDA]" /> Orders ({searchResults.orders.length})
                  </div>
                  {searchResults.orders.map(o => (
                    <div 
                      key={o.id}
                      onClick={() => { setActiveMenu('Orders & Sales'); setShowSearchResults(false); }}
                      className="p-2 hover:bg-slate-100 rounded-lg cursor-pointer flex items-center justify-between"
                    >
                      <div>
                        <span className="font-mono font-bold text-[#4938C7]">{o.id}</span>
                        <span className="text-slate-600 ml-1.5">{o.user_name}</span>
                        <span className="text-slate-400 ml-1 text-[11px]">({o.resource_title})</span>
                      </div>
                      <span className="font-bold text-slate-900">₹{o.amount}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Tickets */}
              {searchResults.tickets?.length > 0 && (
                <div>
                  <div className="font-bold text-zinc-900 mb-1 px-1 flex items-center gap-1.5">
                    <Headphones className="w-3.5 h-3.5 text-[#5A4BDA]" /> Support Tickets ({searchResults.tickets.length})
                  </div>
                  {searchResults.tickets.map(t => (
                    <div 
                      key={t.id}
                      onClick={() => { setActiveMenu('Support & Complaints'); setShowSearchResults(false); }}
                      className="p-2 hover:bg-slate-100 rounded-lg cursor-pointer flex items-center justify-between"
                    >
                      <span className="font-semibold text-slate-900">{t.subject}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-zinc-200 text-zinc-800 font-bold">{t.status}</span>
                    </div>
                  ))}
                </div>
              )}

              {!searchResults.users?.length && !searchResults.notes?.length && !searchResults.orders?.length && !searchResults.tickets?.length && (
                <div className="text-center py-4 text-slate-400">
                  No records matching "{globalSearch}"
                </div>
              )}

            </div>
          )}
        </div>

        {/* Right Header items */}
        <div className="flex items-center gap-2.5">
          <a 
            href={studentPortalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition"
            title="Open Student Portal Website in New Tab"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#5A4BDA]" />
            <span className="hidden sm:inline">Student Website ↗</span>
          </a>
          <button
            onClick={() => {
              setAuthSession(null);
              showToast('Signed out of Admin Portal', 'info');
            }}
            className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-black text-white text-xs font-semibold transition"
            title="Lock & Sign Out"
          >
            Sign Out
          </button>

          <button 
            onClick={() => showToast('All administrative alerts acknowledged')}
            className="p-2 text-slate-500 hover:text-black hover:bg-slate-100 rounded-full relative transition"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#5A4BDA] rounded-full"></span>
          </button>

          {/* Admin Avatar */}
          <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
            <img
              src={user?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"}
              alt="Admin"
              className="w-8 h-8 rounded-full object-cover ring-2 ring-zinc-300"
            />
            <div className="text-left hidden sm:block">
              <div className="text-xs font-bold text-slate-900 leading-tight">{user?.name}</div>
              <div className="text-[10px] text-[#5A4BDA] font-semibold leading-none">{user?.title || 'Super Admin'}</div>
            </div>
          </div>

          {/* Live Real-Time Digital Clock */}
          <div className="hidden lg:block text-right text-[11px] text-slate-600 font-medium pl-3 border-l border-slate-200 font-mono">
            <div className="font-semibold text-slate-900">
              {currentTime.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })}
            </div>
            <div className="text-[#5A4BDA] text-[10px] font-bold">
              {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}
            </div>
          </div>
        </div>

      </header>

      {/* Main Admin Body: Sidebar + Dynamic Section Content */}
      <div className="flex-1 flex overflow-hidden relative">
        {adminSidebarOpen && (
          <div
            onClick={() => setAdminSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          />
        )}
        
        {/* Left Dark Navigation Sidebar (Responsive Drawer on Mobile/Tablet) */}
        <aside className={`w-64 bg-black border-r border-zinc-800 text-slate-300 flex-col justify-between shrink-0 p-4 select-none overflow-y-auto ${
          adminSidebarOpen ? 'fixed inset-y-0 left-0 z-50 flex shadow-2xl' : 'hidden'
        } lg:static lg:flex`}>
          
          <div className="space-y-1">
            <div className="flex items-center justify-between px-3 py-2">
              <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
                Platform Controls
              </div>
              <button
                type="button"
                onClick={() => setAdminSidebarOpen(false)}
                className="lg:hidden text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {sidebarLinks.map(link => {
              const Icon = link.icon;
              const isActive = activeMenu === link.title;
              return (
                <button
                  key={link.title}
                  onClick={() => { setActiveMenu(link.title); setAdminSidebarOpen(false); }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                    isActive
                      ? 'bg-[#5A4BDA] text-white font-bold shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-zinc-900'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{link.title}</span>
                  </div>
                  {link.title !== 'Dashboard' && (
                    <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Bottom Callout Banner */}
          <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl text-xs space-y-2 mt-4">
            <div className="flex items-center gap-2 text-white font-bold text-xs">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span>Build a better learning ecosystem</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Together we can help more competitive exam aspirants achieve their dreams.
            </p>
            <button
              onClick={() => navigate('home')}
              className="text-indigo-400 hover:text-indigo-300 text-xs font-semibold flex items-center gap-1 pt-1"
            >
              <span>View Website</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

        </aside>

        {/* Right Main Content Scroll Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">

          {/* SECTION 1: DASHBOARD OVERVIEW */}
          {activeMenu === 'Dashboard' && (
            <div className="space-y-6 animate-in fade-in">
              
              {/* Welcome Banner */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                    <span>Welcome back, {user?.name?.split(' ')[0] || 'Administrator'}!</span>
                  </h1>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Here's what's happening on your platform today.
                  </p>
                </div>
                
                <div className="flex items-center gap-2">
                  <button 
                    onClick={handleRunDiagnosticsPing}
                    className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition shadow-2xs"
                  >
                    <Activity className="w-3.5 h-3.5 text-[#5A4BDA]" />
                    <span>Ping SQLite Health</span>
                  </button>
                  <button 
                    onClick={() => setActiveMenu('Orders & Sales')}
                    className="px-3 py-1.5 bg-[#5A4BDA] hover:bg-[#4938C7] text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 transition shadow-2xs"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    <span>View All Orders</span>
                  </button>
                </div>
              </div>

              {/* 4 Big KPI Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* Total Users */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs hover:shadow-xs transition">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">Total Users</span>
                    <div className="w-9 h-9 rounded-xl bg-zinc-100 text-zinc-900 flex items-center justify-center">
                      <Users className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-extrabold text-slate-900 mt-2">
                    {adminData?.stats?.totalUsers?.toLocaleString('en-IN') ?? 0}
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5A4BDA] mt-1">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>{adminData?.stats?.totalMentors ?? 0} verified mentors</span>
                  </div>
                </div>

                {/* Total Notes Listed */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs hover:shadow-xs transition">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">Total Notes Listed</span>
                    <div className="w-9 h-9 rounded-xl bg-zinc-100 text-zinc-900 flex items-center justify-center">
                      <FileText className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-extrabold text-slate-900 mt-2">
                    {adminData?.stats?.totalNotesListed?.toLocaleString('en-IN') ?? 0}
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5A4BDA] mt-1">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>{adminData?.stats?.totalDownloads ?? 0} total downloads</span>
                  </div>
                </div>

                {/* Total Orders */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs hover:shadow-xs transition">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">Total Orders</span>
                    <div className="w-9 h-9 rounded-xl bg-zinc-100 text-zinc-900 flex items-center justify-center">
                      <ShoppingCart className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-extrabold text-slate-900 mt-2">
                    {adminData?.stats?.totalOrders?.toLocaleString('en-IN') ?? 0}
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-600 mt-1">
                    <TrendingUp className="w-3.5 h-3.5 text-[#5A4BDA]" />
                    <span>Real-time</span>
                    <span className="text-slate-400 font-normal">verified orders</span>
                  </div>
                </div>

                {/* Revenue (This Month) */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs hover:shadow-xs transition">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">Revenue (This Month)</span>
                    <div className="w-9 h-9 rounded-xl bg-indigo-50 text-[#5A4BDA] flex items-center justify-center">
                      <span className="text-base font-bold">₹</span>
                    </div>
                  </div>
                  <div className="text-2xl font-extrabold text-slate-900 mt-2">
                    ₹ {(adminData?.stats?.revenueThisMonth ?? 0).toLocaleString('en-IN')}
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5A4BDA] mt-1">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>{adminData?.stats?.totalOrders ?? 0} verified transactions</span>
                  </div>
                </div>

              </div>

              {/* Middle Row: Real-Time Line Chart, Category Donut Chart, Recent Activities */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Sales & Activity Overview Chart (5 cols) */}
                {(() => {
                  const rawSeries = chartTimeframe === '7d' ? (adminData?.chartSeries7d || []) : (adminData?.chartSeries30d || []);
                  const series = rawSeries.length > 0 ? rawSeries : [
                    { label: 'Today', orders: 0, users: 0, revenue: 0 }
                  ];
                  const step = series.length > 1 ? 460 / (series.length - 1) : 0;
                  const maxRev = Math.max(1, ...series.map(s => s.revenue || 0));
                  const maxUsr = Math.max(1, ...series.map(s => s.users || 0));
                  const maxOrd = Math.max(1, ...series.map(s => s.orders || 0));

                  const buildPoints = (key, maxVal) =>
                    series.map((pt, i) => {
                      const x = Math.round(20 + i * step);
                      const y = Math.round(190 - ((pt[key] || 0) / maxVal) * 145);
                      return `${x},${y}`;
                    }).join(' ');

                  const lastPt = series[series.length - 1] || { orders: 0, users: 0, revenue: 0 };
                  const lastX = Math.round(20 + (series.length - 1) * step);
                  const axisLabels = series.length <= 8
                    ? series.map(s => s.label)
                    : [0, 0.25, 0.5, 0.75, 1].map(r => series[Math.min(series.length - 1, Math.round(r * (series.length - 1)))].label);

                  return (
                <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 p-5 shadow-2xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-bold text-slate-900 text-sm">Sales &amp; Activity Overview (Live SQLite)</h3>
                      <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg text-[10px] font-bold">
                        <button 
                          onClick={() => setChartTimeframe('7d')}
                          className={`px-2 py-0.5 rounded-md transition ${chartTimeframe === '7d' ? 'bg-white text-[#5A4BDA] shadow-xs' : 'text-slate-500'}`}
                        >
                          7D
                        </button>
                        <button 
                          onClick={() => setChartTimeframe('30d')}
                          className={`px-2 py-0.5 rounded-md transition ${chartTimeframe === '30d' ? 'bg-white text-[#5A4BDA] shadow-xs' : 'text-slate-500'}`}
                        >
                          30D
                        </button>
                      </div>
                    </div>
                    
                    {/* Legend with real totals */}
                    <div className="flex flex-wrap items-center gap-4 text-[10px] text-slate-500 font-medium mb-4">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#5A4BDA]"></span>
                        <span>Orders ({series.reduce((s, p) => s + (p.orders || 0), 0)})</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-zinc-900"></span>
                        <span>New Users ({series.reduce((s, p) => s + (p.users || 0), 0)})</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#0F766E]"></span>
                        <span>Revenue (₹{series.reduce((s, p) => s + (p.revenue || 0), 0).toLocaleString('en-IN')})</span>
                      </div>
                    </div>

                    {/* Real Data Multi-Line Chart */}
                    <div className="h-52 w-full relative">
                      <svg className="w-full h-full" viewBox="0 0 500 220" preserveAspectRatio="none">
                        <line x1="0" y1="45" x2="500" y2="45" stroke="#f1f5f9" strokeWidth="1" />
                        <line x1="0" y1="95" x2="500" y2="95" stroke="#f1f5f9" strokeWidth="1" />
                        <line x1="0" y1="145" x2="500" y2="145" stroke="#f1f5f9" strokeWidth="1" />
                        <line x1="0" y1="190" x2="500" y2="190" stroke="#f1f5f9" strokeWidth="1" />

                        <polyline
                          points={buildPoints('revenue', maxRev)}
                          fill="none"
                          stroke="#0F766E"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <polyline
                          points={buildPoints('users', maxUsr)}
                          fill="none"
                          stroke="#18181b"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <polyline
                          points={buildPoints('orders', maxOrd)}
                          fill="none"
                          stroke="#5A4BDA"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />

                        <circle cx={lastX} cy={Math.round(190 - ((lastPt.revenue || 0) / maxRev) * 145)} r="4" fill="#0F766E" />
                        <circle cx={lastX} cy={Math.round(190 - ((lastPt.users || 0) / maxUsr) * 145)} r="4" fill="#18181b" />
                        <circle cx={lastX} cy={Math.round(190 - ((lastPt.orders || 0) / maxOrd) * 145)} r="4" fill="#5A4BDA" />
                      </svg>
                    </div>
                  </div>

                  {/* Real X-axis Date Labels */}
                  <div className="flex justify-between text-[10px] text-slate-400 font-medium px-2 pt-2 border-t border-slate-100">
                    {axisLabels.map((lbl, idx) => (
                      <span key={idx}>{lbl}</span>
                    ))}
                  </div>
                </div>
                  );
                })()}

                {/* Notes by Category Donut Chart (3 cols) — Live from SQLite */}
                {(() => {
                  const palette = ['#5A4BDA', '#0F766E', '#18181b', '#52525b', '#94a3b8', '#cbd5e1'];
                  const rawCats = adminData?.stats?.categoryBreakdown || [];
                  const cats = rawCats.length > 0 ? rawCats : [];
                  const C = 238.76;
                  let offset = 0;

                  return (
                <div className="lg:col-span-3 bg-white rounded-3xl border border-slate-200/80 p-5 shadow-2xs flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm mb-3">Notes by Category</h3>
                    
                    <div className="relative w-40 h-40 mx-auto my-2 flex items-center justify-center">
                      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90 transform">
                        {cats.length === 0 ? (
                          <circle cx="50" cy="50" r="38" fill="none" stroke="#e2e8f0" strokeWidth="15" />
                        ) : (
                          cats.map((c, idx) => {
                            const dash = (c.percentage / 100) * C;
                            const curOffset = -offset;
                            offset += dash;
                            return (
                              <circle
                                key={c.name}
                                cx="50"
                                cy="50"
                                r="38"
                                fill="none"
                                stroke={palette[idx % palette.length]}
                                strokeWidth="15"
                                strokeDasharray={`${dash} ${C}`}
                                strokeDashoffset={curOffset}
                              />
                            );
                          })
                        )}
                      </svg>
                      
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <span className="text-xl font-extrabold text-slate-900 leading-none">{adminData?.stats?.totalNotesListed ?? 0}</span>
                        <span className="text-[10px] text-slate-400 font-medium mt-1">Total Notes</span>
                      </div>
                    </div>
                  </div>

                  {/* Live Donut Legend */}
                  <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 text-[10px] text-slate-600 font-medium pt-3 border-t border-slate-100">
                    {cats.length === 0 ? (
                      <div className="col-span-2 text-center text-slate-400">No notes published yet</div>
                    ) : (
                      cats.slice(0, 6).map((c, idx) => (
                        <div key={c.name} className="flex items-center gap-1.5 truncate">
                          <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: palette[idx % palette.length] }}></span>
                          <span className="truncate">{c.name} {c.percentage}%</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
                  );
                })()}

                {/* Recent Activities (4 cols) */}
                <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200/80 p-5 shadow-2xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-bold text-slate-900 text-sm">Recent Activities</h3>
                      <button 
                        onClick={() => setActiveMenu('Orders & Sales')}
                        className="text-[11px] font-bold text-[#5A4BDA] hover:text-[#4938C7] flex items-center gap-1"
                      >
                        <span>View All</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="space-y-3.5">
                      {(adminData?.recentActivities && adminData.recentActivities.length > 0) ? (
                        adminData.recentActivities.slice(0, 6).map((act, i) => (
                          <div key={i} className="flex items-start gap-3 text-xs">
                            <div className={`w-7 h-7 rounded-lg shrink-0 flex items-center justify-center ${
                              act.type === 'upload' ? 'bg-indigo-50 text-[#5A4BDA]' :
                              act.type === 'user' ? 'bg-zinc-200 text-zinc-900' :
                              act.type === 'order' ? 'bg-zinc-900 text-white' :
                              act.type === 'resource' ? 'bg-slate-200 text-slate-800' : 'bg-zinc-100 text-zinc-700'
                            }`}>
                              {act.type === 'upload' ? <Plus className="w-3.5 h-3.5" /> :
                               act.type === 'user' ? <Users className="w-3.5 h-3.5" /> :
                               act.type === 'order' ? <ShoppingCart className="w-3.5 h-3.5" /> :
                               act.type === 'mentor' ? <UserCheck className="w-3.5 h-3.5" /> :
                               act.type === 'resource' ? <BookOpen className="w-3.5 h-3.5" /> : <Headphones className="w-3.5 h-3.5" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-slate-800 leading-tight truncate">{act.title}</span>
                                <span className="text-[10px] text-slate-400 shrink-0">{act.time}</span>
                              </div>
                              <p className="text-[11px] text-slate-500 truncate mt-0.5">{act.desc}</p>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="py-8 text-center text-xs text-slate-400">
                          No recent platform activity yet. Real actions from users and admins will appear here live.
                        </div>
                      )}
                    </div>
                  </div>
                </div>

              </div>

              {/* Bottom Row: Recent Orders, Top Selling Notes, Quick Actions & Platform Health */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Recent Orders Table (5 cols) */}
                <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 p-5 shadow-2xs">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-bold text-slate-900 text-sm">Recent Orders</h3>
                    <button 
                      onClick={() => setActiveMenu('Orders & Sales')}
                      className="text-[11px] font-bold text-[#5A4BDA] hover:text-[#4938C7] flex items-center gap-1"
                    >
                      <span>View All Orders</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-100 text-slate-400 font-semibold text-[10px]">
                          <th className="pb-2">#</th>
                          <th className="pb-2">User</th>
                          <th className="pb-2">Note / Resource</th>
                          <th className="pb-2">Amount</th>
                          <th className="pb-2">Status</th>
                          <th className="pb-2">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50 text-slate-700">
                        {(adminData?.recentOrders && adminData.recentOrders.length > 0) ? (
                          adminData.recentOrders.map((ord, idx) => (
                            <tr key={idx} className="hover:bg-slate-50 transition">
                              <td className="py-2.5 font-mono font-bold text-[#5A4BDA] text-[11px]">{ord.id}</td>
                              <td className="py-2.5 font-semibold text-slate-900 truncate max-w-[90px]">{ord.userName}</td>
                              <td className="py-2.5 text-slate-500 truncate max-w-[120px]">{ord.resourceTitle}</td>
                              <td className="py-2.5 font-bold text-slate-900">₹{ord.amount}</td>
                              <td className="py-2.5">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  ord.status === 'Completed' ? 'bg-zinc-900 text-white' : 'bg-zinc-200 text-zinc-800'
                                }`}>
                                  {ord.status}
                                </span>
                              </td>
                              <td className="py-2.5 text-[10px] text-slate-400 whitespace-nowrap">{ord.date}</td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="6" className="py-8 text-center text-xs text-slate-400">
                              No customer orders recorded yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Top Selling Notes (3 cols) */}
                <div className="lg:col-span-3 bg-white rounded-3xl border border-slate-200/80 p-5 shadow-2xs">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-bold text-slate-900 text-sm">Top Selling Notes</h3>
                    <button 
                      onClick={() => setActiveMenu('Notes & Resources')}
                      className="text-[11px] font-bold text-[#5A4BDA] hover:text-[#4938C7] flex items-center gap-1"
                    >
                      <span>View All</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="space-y-3">
                    {(adminData?.topSellingNotes && adminData.topSellingNotes.length > 0) ? (
                      adminData.topSellingNotes.map((note, idx) => (
                        <div key={idx} className="flex items-center gap-2.5 text-xs">
                          <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-500 font-bold text-[10px] flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <div className="w-9 h-11 bg-slate-100 rounded-md overflow-hidden shrink-0 border border-slate-200">
                            <img 
                              src={note.image || "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=150&q=80"}
                              onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=150&q=80"; }}
                              alt={note.title} 
                              className="w-full h-full object-cover" 
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-slate-800 text-[11px] truncate leading-tight">{note.title}</h4>
                            <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-0.5">
                              <span>{note.tag || 'General'}</span>
                              <span>•</span>
                              <span className="text-zinc-800 font-bold">★ {note.rating || 5.0}</span>
                              <span>({note.reviews || 0})</span>
                            </div>
                          </div>
                          <span className="font-extrabold text-slate-900 text-xs shrink-0">
                            {note.price === 0 ? 'Free' : `₹${note.price}`}
                          </span>
                        </div>
                      ))
                    ) : (
                      <div className="py-8 text-center text-xs text-slate-400 space-y-2">
                        <p>No notes listed yet.</p>
                        <button
                          onClick={() => setActiveModal('addNote')}
                          className="text-[#5A4BDA] font-bold hover:underline"
                        >
                          + Add First Note
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Column: Quick Actions + Platform Health (4 cols) */}
                <div className="lg:col-span-4 space-y-4">
                  
                  {/* Quick Actions Card in Black, White, Grey & Blue */}
                  <div className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-2xs space-y-3">
                    <h3 className="font-bold text-slate-900 text-sm">Quick Actions</h3>
                    
                    <div className="grid grid-cols-2 gap-2">
                      <button 
                        onClick={() => setActiveModal('addNote')}
                        className="p-2.5 rounded-xl bg-[#5A4BDA] hover:bg-[#4938C7] text-white text-xs font-semibold flex items-center gap-2 transition shadow-xs"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Add New Note</span>
                      </button>

                      <button 
                        onClick={() => setActiveModal('addNcert')}
                        className="p-2.5 rounded-xl bg-zinc-900 hover:bg-black text-white text-xs font-semibold flex items-center gap-2 transition shadow-xs"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Add NCERT Link</span>
                      </button>

                      <button 
                        onClick={() => setActiveMenu('Users')}
                        className="p-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-900 border border-slate-200 text-xs font-semibold flex items-center gap-2 transition shadow-2xs"
                      >
                        <Users className="w-3.5 h-3.5 text-zinc-700" />
                        <span>Manage Users</span>
                      </button>

                      <button 
                        onClick={() => setActiveMenu('Orders & Sales')}
                        className="p-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-900 border border-slate-200 text-xs font-semibold flex items-center gap-2 transition shadow-2xs"
                      >
                        <ShoppingCart className="w-3.5 h-3.5 text-zinc-700" />
                        <span>View Orders</span>
                      </button>

                      <button 
                        onClick={() => setActiveMenu('Payments')}
                        className="p-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-900 border border-slate-200 text-xs font-semibold flex items-center gap-2 transition shadow-2xs"
                      >
                        <CreditCard className="w-3.5 h-3.5 text-zinc-700" />
                        <span>Payment Settings</span>
                      </button>

                      <button 
                        onClick={() => setActiveMenu('Reports & Analytics')}
                        className="p-2.5 rounded-xl bg-zinc-900 hover:bg-black text-white text-xs font-semibold flex items-center gap-2 transition shadow-xs"
                      >
                        <BarChart3 className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Generate Report</span>
                      </button>
                    </div>
                  </div>

                  {/* Platform Health Status Box */}
                  <div className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-2xs space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-slate-900 text-sm">Platform Health</h3>
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-[#4938C7] bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-200">
                        <span className="w-2 h-2 rounded-full bg-[#5A4BDA] animate-pulse"></span>
                        <span>All Systems Operational</span>
                      </span>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-600 flex items-center gap-2">
                          <Server className="w-3.5 h-3.5 text-slate-400" />
                          <span>Website Frontend</span>
                        </span>
                        <span className="text-[#5A4BDA] font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Online
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-slate-600 flex items-center gap-2">
                          <Database className="w-3.5 h-3.5 text-zinc-800" />
                          <span>SQLite Database</span>
                        </span>
                        <span className="text-[#5A4BDA] font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Online (WAL)
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-slate-600 flex items-center gap-2">
                          <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                          <span>Payment Gateway</span>
                        </span>
                        <span className="text-[#5A4BDA] font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Online
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-slate-600 flex items-center gap-2">
                          <FolderOpen className="w-3.5 h-3.5 text-slate-400" />
                          <span>File Storage</span>
                        </span>
                        <span className="text-[#5A4BDA] font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Online
                        </span>
                      </div>
                    </div>
                  </div>

                </div>

              </div>

              {/* Bottom Row 5 Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 pt-2">
                
                <div 
                  onClick={() => setActiveMenu('NCERT Books')}
                  className="bg-white hover:bg-slate-50 hover:border-[#5A4BDA] cursor-pointer rounded-2xl border border-slate-200 p-3.5 transition group flex items-center justify-between"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-zinc-100 text-zinc-900 flex items-center justify-center">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 text-xs leading-tight">Manage NCERT</div>
                      <div className="text-[10px] text-slate-400">Class 6–12</div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#5A4BDA] transition" />
                </div>

                <div 
                  onClick={() => setActiveMenu('News')}
                  className="bg-white hover:bg-slate-50 hover:border-[#5A4BDA] cursor-pointer rounded-2xl border border-slate-200 p-3.5 transition group flex items-center justify-between"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-zinc-100 text-zinc-900 flex items-center justify-center">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 text-xs leading-tight">Manage News</div>
                      <div className="text-[10px] text-slate-400">Daily / Weekly</div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#5A4BDA] transition" />
                </div>

                <div 
                  onClick={() => setActiveMenu('PYQs')}
                  className="bg-white hover:bg-slate-50 hover:border-[#5A4BDA] cursor-pointer rounded-2xl border border-slate-200 p-3.5 transition group flex items-center justify-between"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-zinc-100 text-zinc-900 flex items-center justify-center">
                      <HelpCircle className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 text-xs leading-tight">Manage PYQs</div>
                      <div className="text-[10px] text-slate-400">Topic-wise</div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#5A4BDA] transition" />
                </div>

                <div 
                  onClick={() => setActiveMenu('Study Materials')}
                  className="bg-white hover:bg-slate-50 hover:border-[#5A4BDA] cursor-pointer rounded-2xl border border-slate-200 p-3.5 transition group flex items-center justify-between"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-zinc-100 text-zinc-900 flex items-center justify-center">
                      <FolderOpen className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 text-xs leading-tight">Study Materials</div>
                      <div className="text-[10px] text-slate-400">Maps & Charts</div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#5A4BDA] transition" />
                </div>

                <div 
                  onClick={() => navigate('mentors')}
                  className="bg-white hover:bg-slate-50 hover:border-[#5A4BDA] cursor-pointer rounded-2xl border border-slate-200 p-3.5 transition group flex items-center justify-between"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-indigo-50 text-[#5A4BDA] flex items-center justify-center">
                      <Award className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 text-xs leading-tight">1-on-1 Mentors</div>
                      <div className="text-[10px] text-slate-400">Live Classes & Doubt Desk</div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#5A4BDA] transition" />
                </div>

              </div>

            </div>
          )}

          {/* SECTION 2: USERS MANAGEMENT (STUDENT ACCOUNTS CONSOLE) */}
          {activeMenu === 'Users' && (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-6 animate-in fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">User Management Console</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Control registered student accounts and review aspirational activity in SQLite</p>
                </div>
                
                <div className="flex items-center gap-2">
                  <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-semibold">
                    <button 
                      onClick={() => setUserRoleFilter('all')}
                      className={`px-3 py-1 rounded-lg transition ${userRoleFilter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
                    >
                      All Users ({usersList.length})
                    </button>
                    <button 
                      onClick={() => setUserRoleFilter('student')}
                      className={`px-3 py-1 rounded-lg transition ${userRoleFilter === 'student' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
                    >
                      Students ({usersList.filter(u => u.role === 'student').length})
                    </button>
                  </div>

                  <button
                    onClick={() => setActiveModal('addUser')}
                    className="bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold text-xs px-4 py-2 rounded-xl transition flex items-center gap-1.5 shadow-xs"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Student</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 font-semibold text-[11px]">
                      <th className="pb-3">User</th>
                      <th className="pb-3">Role</th>
                      <th className="pb-3">Wallet</th>
                      <th className="pb-3">Notes Shared</th>
                      <th className="pb-3">Purchases</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {usersList
                      .filter(u => userRoleFilter === 'all' || u.role === userRoleFilter)
                      .map(u => (
                      <tr key={u.id} className="hover:bg-slate-50 transition">
                        <td className="py-3">
                          <div className="flex items-center gap-2.5">
                            <img src={u.avatar} alt={u.name} className="w-8 h-8 rounded-full object-cover" />
                            <div>
                              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                                <span>{u.name}</span>
                                {u.id === 'usr-admin' && (
                                  <span className="px-1.5 py-0.2 bg-zinc-900 text-white rounded text-[9px] font-bold">MASTER ID</span>
                                )}
                              </div>
                              <div className="text-[11px] text-slate-400">{u.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3">
                          <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase ${
                            u.role === 'admin'
                              ? 'bg-zinc-900 text-white'
                              : 'bg-zinc-100 text-zinc-800 border border-zinc-200'
                          }`}>
                            {u.role === 'admin' ? 'Super Admin' : 'Student'}
                          </span>
                        </td>
                        <td className="py-3 font-semibold text-zinc-900">₹{u.wallet_balance}</td>
                        <td className="py-3 font-bold">{u.total_sold}</td>
                        <td className="py-3 font-bold">{u.total_purchases}</td>
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            u.status === 'active' ? 'bg-indigo-50 text-[#4938C7] border border-indigo-200' : 'bg-zinc-200 text-zinc-700'
                          }`}>
                            {u.status}
                          </span>
                        </td>
                        <td className="py-3 text-right space-x-1.5 whitespace-nowrap">
                          {u.id !== 'usr-admin' && (
                            <>
                              <button
                                onClick={() => handleResetUserPassword(u.id, u.email)}
                                className="px-2.5 py-1 border border-slate-200 hover:bg-indigo-50 hover:text-[#4938C7] text-slate-600 rounded-lg text-[11px] font-semibold"
                              >
                                Reset PW
                              </button>
                              <button
                                onClick={() => handleUserStatusChange(u.id, u.status === 'active' ? 'suspended' : 'active')}
                                className="px-2.5 py-1 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg text-[11px] font-semibold"
                              >
                                {u.status === 'active' ? 'Suspend' : 'Activate'}
                              </button>
                              <button
                                onClick={() => handleDeleteUser(u.id)}
                                className="p-1 text-slate-400 hover:text-zinc-900 rounded-lg"
                                title="Delete User"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                          {u.id === 'usr-admin' && (
                            <span className="text-[11px] text-slate-400 font-semibold italic">Master Administrator</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SECTION 8C: MOVING HERO BANNERS & SAATHI STORE */}
          {activeMenu === 'Hero & Store' && (
            <div className="space-y-6 animate-in fade-in">
              {/* Hero Banners Control */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Homepage Moving Hero Banners</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Add, pause, or remove moving carousel slides shown at the top of the Student Website.
                  </p>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!bnrTitle.trim()) return;
                    const res = await fetch('/api/hero-banners', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        title: bnrTitle,
                        subtitle: bnrSubtitle,
                        badge: bnrBadge,
                        ctaText: bnrCtaText,
                        ctaPage: bnrCtaPage,
                        imageUrl: bnrImageUrl
                      })
                    });
                    const data = await res.json();
                    if (res.ok && data.banner) {
                      setHeroBannersList(prev => [data.banner, ...prev]);
                      setBnrTitle('');
                      setBnrSubtitle('');
                      setBnrImageUrl('');
                      showToast('Hero banner published to Student Homepage!');
                    }
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <input
                    type="text"
                    required
                    placeholder="Banner Headline *"
                    value={bnrTitle}
                    onChange={(e) => setBnrTitle(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Subtitle / Offer details"
                    value={bnrSubtitle}
                    onChange={(e) => setBnrSubtitle(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Badge (e.g. NEET 2026)"
                    value={bnrBadge}
                    onChange={(e) => setBnrBadge(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Button Text (e.g. Explore Now)"
                    value={bnrCtaText}
                    onChange={(e) => setBnrCtaText(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <select
                    value={bnrCtaPage}
                    onChange={(e) => setBnrCtaPage(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold"
                  >
                    <option value="mentors">Link to: 1-on-1 Mentors</option>
                    <option value="store">Link to: Saathi Store</option>
                    <option value="ncert">Link to: NCERT Hub</option>
                    <option value="notes">Link to: Notes Marketplace</option>
                    <option value="pyqs">Link to: PYQs</option>
                    <option value="current-affairs">Link to: News</option>
                  </select>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      placeholder="Image URL (optional)"
                      value={bnrImageUrl}
                      onChange={(e) => setBnrImageUrl(e.target.value)}
                      className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl"
                    />
                    <button type="submit" className="px-4 py-2 bg-[#5A4BDA] text-white font-bold rounded-xl shrink-0">
                      + Add Slide
                    </button>
                  </div>
                </form>

                {heroBannersList.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-400">
                    Using built-in default slides until you add custom Hero Banners above.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs">
                    {heroBannersList.map(b => (
                      <div key={b.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold bg-zinc-900 text-white px-2 py-0.5 rounded">{b.badge}</span>
                            <span className="font-bold text-slate-900">{b.title}</span>
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">{b.subtitle} • CTA: {b.cta_text} → {b.cta_page}</div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={async () => {
                              const next = b.is_active ? 0 : 1;
                              await fetch(`/api/hero-banners/${b.id}`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ is_active: next })
                              });
                              setHeroBannersList(prev => prev.map(x => x.id === b.id ? { ...x, is_active: next } : x));
                            }}
                            className={`px-3 py-1 rounded-lg font-bold ${b.is_active ? 'bg-teal-50 text-[#0F766E]' : 'bg-slate-100 text-slate-500'}`}
                          >
                            {b.is_active ? 'Active' : 'Paused'}
                          </button>
                          <button
                            onClick={async () => {
                              await fetch(`/api/hero-banners/${b.id}`, { method: 'DELETE' });
                              setHeroBannersList(prev => prev.filter(x => x.id !== b.id));
                              showToast('Banner removed');
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Saathi Store Management */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Saathi Store Inventory (NEW &amp; USED Stationery)</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Add official stationery items or moderate student-listed NEW and USED items.
                  </p>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!stTitle.trim() || stPrice === '') return;
                    const res = await fetch('/api/store/items', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        title: stTitle,
                        category: stCategory,
                        condition: stCondition,
                        price: stPrice,
                        imageUrl: stImageUrl,
                        sellerName: 'StudySaathi Official Store',
                        sellerRole: 'Admin'
                      })
                    });
                    const data = await res.json();
                    if (res.ok && data.item) {
                      setStoreItemsList(prev => [data.item, ...prev]);
                      setStTitle('');
                      setStPrice('');
                      setStImageUrl('');
                      showToast(data.message);
                    }
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <input
                    type="text"
                    required
                    placeholder="Stationery Name *"
                    value={stTitle}
                    onChange={(e) => setStTitle(e.target.value)}
                    className="lg:col-span-2 px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <select
                    value={stCategory}
                    onChange={(e) => setStCategory(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold"
                  >
                    <option value="Paper Stationery">Paper Stationery</option>
                    <option value="Writing Essentials">Writing Essentials</option>
                    <option value="Gadgets & Accessories">Gadgets &amp; Accessories</option>
                    <option value="Answer Sheets">Answer Sheets</option>
                    <option value="Best Deal Combos">Best Deal Combos</option>
                  </select>
                  <select
                    value={stCondition}
                    onChange={(e) => setStCondition(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold"
                  >
                    <option value="NEW">NEW ITEM</option>
                    <option value="USED">USED ITEM</option>
                  </select>
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="Price (₹) *"
                    value={stPrice}
                    onChange={(e) => setStPrice(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <button type="submit" className="px-4 py-2 bg-[#5A4BDA] text-white font-bold rounded-xl">
                    + Add Item
                  </button>
                </form>

                {storeItemsList.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">No stationery items in Saathi Store yet.</div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs max-h-96 overflow-y-auto">
                    {storeItemsList.map(it => (
                      <div key={it.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded ${it.condition === 'USED' ? 'bg-[#0F766E] text-white' : 'bg-[#5A4BDA] text-white'}`}>
                            {it.condition}
                          </span>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate">{it.title}</div>
                            <div className="text-[11px] text-slate-500">{it.category} • ₹{it.price} • By {it.seller_name}</div>
                          </div>
                        </div>
                        <button
                          onClick={async () => {
                            await fetch(`/api/store/items/${it.id}`, { method: 'DELETE' });
                            setStoreItemsList(prev => prev.filter(x => x.id !== it.id));
                            showToast('Store item deleted');
                          }}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SECTION: MENTORS & FACULTY MANAGEMENT */}
          {(activeMenu === 'Mentors & Faculty' || activeMenu === 'Mentor Applications') && (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-6 animate-in fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold text-slate-900">Mentors & Faculty Directorate</h2>
                    <span className="bg-zinc-900 text-white font-bold px-2.5 py-0.5 rounded-full text-xs">
                      {mentorsList.length} Active Mentors
                    </span>
                    {mentorApplications.filter(a => a.status === 'pending').length > 0 && (
                      <span className="bg-indigo-50 text-[#4938C7] border border-indigo-200 font-bold px-2.5 py-0.5 rounded-full text-xs animate-pulse">
                        {mentorApplications.filter(a => a.status === 'pending').length} Pending
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Full administrator governance: Add new mentors directly, verify faculty credentials, or review career applications.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-semibold">
                    <button 
                      onClick={() => setMentorSubTab('active')}
                      className={`px-3 py-1.5 rounded-lg transition ${mentorSubTab === 'active' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
                    >
                      Active Mentors ({mentorsList.length})
                    </button>
                    <button 
                      onClick={() => setMentorSubTab('applications')}
                      className={`px-3 py-1.5 rounded-lg transition ${mentorSubTab === 'applications' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
                    >
                      Applications Queue ({mentorApplications.length})
                    </button>
                    <button 
                      onClick={() => setMentorSubTab('sessions')}
                      className={`px-3 py-1.5 rounded-lg transition ${mentorSubTab === 'sessions' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
                    >
                      Live Sessions ({adminBookingsList.length})
                    </button>
                  </div>

                  <button
                    onClick={() => setActiveModal('addMentor')}
                    className="bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold text-xs px-4 py-2 rounded-xl transition shadow-xs flex items-center gap-1.5 shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Add New Mentor</span>
                  </button>
                </div>
              </div>

              {/* SUB-VIEW 1: ACTIVE PLATFORM MENTORS */}
              {mentorSubTab === 'active' && (
                <div className="space-y-4">
                  {mentorsList.length === 0 ? (
                    <div className="text-center py-12 text-slate-400">
                      <Award className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                      <p className="font-semibold text-slate-700">No mentors listed yet</p>
                      <button
                        onClick={() => setActiveModal('addMentor')}
                        className="mt-3 px-4 py-2 bg-[#5A4BDA] text-white rounded-xl text-xs font-bold"
                      >
                        Add First Mentor
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {mentorsList.map((m) => (
                        <div
                          key={m.id}
                          className="p-5 rounded-2xl border border-slate-200/90 hover:border-indigo-400 transition bg-slate-50/40 flex flex-col justify-between space-y-4"
                        >
                          <div className="flex items-start gap-4">
                            <img
                              src={m.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"}
                              alt={m.name}
                              className="w-14 h-14 rounded-2xl object-cover ring-2 ring-slate-200 shrink-0"
                            />
                            <div className="space-y-1 flex-1">
                              <div className="flex items-center justify-between">
                                <h3 className="font-bold text-slate-900 text-sm">{m.name}</h3>
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  m.is_verified ? 'bg-indigo-50 text-[#4938C7] border border-indigo-200' : 'bg-slate-200 text-slate-700'
                                }`}>
                                  {m.is_verified ? '✓ Verified Faculty' : 'Unverified'}
                                </span>
                              </div>
                              <p className="text-xs text-[#5A4BDA] font-semibold">{m.title || 'Senior Faculty Mentor'}</p>
                              <p className="text-[11px] text-slate-500 font-mono">{m.email}</p>
                            </div>
                          </div>

                          <div className="space-y-1.5 text-xs text-slate-600 bg-white p-3 rounded-xl border border-slate-200/80">
                            <div><strong>Exams: </strong>{m.exams_taught}</div>
                            <div><strong>Subjects: </strong>{m.subjects_taught}</div>
                            <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100">
                              <span><strong>Rate: </strong>{Number(m.hourly_rate) === 0 ? 'FREE (₹0/hr)' : `₹${m.hourly_rate}/hr`}</span>
                              <span><strong>Rating: </strong>{m.rating || 5.0} ★ ({m.reviews_count || 12} reviews)</span>
                              <span><strong>Sessions: </strong>{m.sessions_taken || 40}+</span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-1">
                            <button
                              onClick={() => handleToggleMentorVerify(m.id, m.is_verified)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition border ${
                                m.is_verified 
                                  ? 'border-zinc-300 bg-zinc-100 text-zinc-800 hover:bg-zinc-200' 
                                  : 'border-[#5A4BDA] bg-[#5A4BDA] text-white hover:bg-[#4938C7]'
                              }`}
                            >
                              {m.is_verified ? 'Revoke Verification' : 'Grant Verification'}
                            </button>

                            <button
                              onClick={() => handleDeleteMentor(m.id)}
                              className="px-3 py-1.5 rounded-xl text-xs font-semibold text-zinc-700 hover:bg-zinc-100 transition border border-zinc-200 flex items-center gap-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* SUB-VIEW 2: PENDING APPLICANTS QUEUE */}
              {mentorSubTab === 'applications' && (
                <div className="space-y-4">
                  {mentorApplications.length === 0 ? (
                    <div className="text-center py-12 text-slate-400">
                      <Award className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                      <p className="font-semibold text-slate-700">No applicant applications in queue</p>
                    </div>
                  ) : (
                    mentorApplications.map((app) => (
                      <div 
                        key={app.id} 
                        className="p-5 rounded-2xl border border-slate-200/90 hover:border-indigo-400 transition bg-slate-50/50 flex flex-col md:flex-row items-start md:items-center justify-between gap-5"
                      >
                        <div className="space-y-2 max-w-2xl">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-slate-500">{app.id}</span>
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              app.status === 'approved' 
                                ? 'bg-indigo-50 text-[#4938C7] border border-indigo-200' 
                                : app.status === 'rejected'
                                ? 'bg-zinc-200 text-zinc-700'
                                : 'bg-zinc-900 text-white animate-pulse'
                            }`}>
                              {app.status}
                            </span>
                            <span className="text-xs text-slate-400">Applied: {app.applied_at}</span>
                          </div>

                          <div>
                            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                              <span>{app.name}</span>
                              <span className="text-xs font-normal text-slate-500">({app.city})</span>
                            </h3>
                            <div className="text-xs text-slate-600 mt-0.5">
                              <span>Email: <strong>{app.email}</strong></span>
                              {app.phone && <span className="ml-3">Phone: <strong>{app.phone}</strong></span>}
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {app.target_exams.split(',').map((ex, i) => (
                              <span key={i} className="px-2 py-0.5 rounded-md bg-zinc-900 text-white font-semibold text-[11px]">
                                {ex.trim()}
                              </span>
                            ))}
                            <span className="px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-800 text-[11px]">
                              Subjects: {app.subjects}
                            </span>
                          </div>

                          <div className="bg-white p-3 rounded-xl border border-slate-200/80 text-xs text-slate-700 space-y-1">
                            <div><strong>Qualifications/Rank: </strong>{app.qualifications}</div>
                            <div><strong>Experience: </strong>{app.experience_years} Years • <strong>Proposed Rate: </strong>₹{app.hourly_rate}/hr</div>
                            {app.teaching_bio && (
                              <div className="pt-1 text-slate-600 italic">"{app.teaching_bio}"</div>
                            )}
                          </div>

                          {app.proof_link && (
                            <div className="pt-1">
                              <a
                                href={app.proof_link}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs text-[#5A4BDA] hover:text-indigo-900 font-semibold underline"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                                <span>Inspect Verification Proof Document / Link</span>
                              </a>
                            </div>
                          )}
                        </div>

                        {/* Action buttons */}
                        <div className="flex flex-col sm:flex-row md:flex-col gap-2 w-full md:w-auto shrink-0">
                          {app.status === 'pending' ? (
                            <>
                              <button
                                onClick={() => handleMentorAppStatus(app.id, 'approved')}
                                className="px-4 py-2.5 rounded-xl bg-[#5A4BDA] hover:bg-[#4938C7] text-white text-xs font-bold transition shadow-xs flex items-center justify-center gap-1.5"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Approve & Onboard</span>
                              </button>
                              <button
                                onClick={() => handleMentorAppStatus(app.id, 'rejected')}
                                className="px-4 py-2.5 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-800 text-xs font-semibold transition"
                              >
                                Reject
                              </button>
                            </>
                          ) : app.status === 'approved' ? (
                            <div className="px-3 py-1.5 bg-indigo-50 text-[#4938C7] rounded-xl text-xs font-bold flex items-center gap-1.5 border border-indigo-200">
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Verified & Active</span>
                            </div>
                          ) : (
                            <div className="px-3 py-1.5 bg-slate-100 text-slate-500 rounded-xl text-xs font-medium">
                              Application Declined
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* SUB-TAB 3: LIVE 1-ON-1 SESSIONS MONITOR */}
              {mentorSubTab === 'sessions' && (
                <div className="space-y-3">
                  {adminBookingsList.length === 0 ? (
                    <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                      No 1-on-1 mentor sessions booked yet.
                    </div>
                  ) : (
                    adminBookingsList.map((b) => (
                      <div key={b.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-extrabold text-slate-900 text-sm">{b.mentor_name} → {b.student_name}</span>
                            <span className="px-2 py-0.5 rounded bg-black text-white text-[10px] font-bold">{b.exam} • {b.subject}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              b.status === 'Live Now' ? 'bg-rose-100 text-rose-700' : b.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo-100 text-[#5A4BDA]'
                            }`}>
                              {b.status}
                            </span>
                          </div>
                          <div className="text-slate-500">
                            {b.date} • {b.time_slot} • Fee: <strong>{Number(b.amount || 0) === 0 ? 'Credit / Free' : `₹${b.amount}`}</strong>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={b.status}
                            onChange={async (e) => {
                              const nextStatus = e.target.value;
                              await fetch(`/api/mentors/bookings/${b.id}/status`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ status: nextStatus })
                              });
                              showToast(`Session status updated to ${nextStatus}`);
                              loadAllAdminData();
                            }}
                            className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white font-bold text-xs outline-none"
                          >
                            <option value="Confirmed">Confirmed</option>
                            <option value="Live Now">Live Now</option>
                            <option value="Completed">Completed</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                          {b.status !== 'Completed' && b.status !== 'Cancelled' && (
                            <a
                              href={b.meeting_link && !b.meeting_link.endsWith('/new') ? b.meeting_link : `https://meet.jit.si/StudySaathi-${b.id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 rounded-xl bg-[#5A4BDA] text-white font-bold hover:bg-[#4938C7] transition"
                            >
                              Monitor Room ↗
                            </a>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {/* SECTION 3: NOTES & RESOURCES MODERATION */}
          {activeMenu === 'Notes & Resources' && (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-6 animate-in fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Notes & Resources Moderator</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Approve seller uploads, preview full notes, and maintain catalog quality</p>
                </div>
                
                <div className="flex items-center gap-2">
                  <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-semibold">
                    <button 
                      onClick={() => setNoteStatusFilter('all')}
                      className={`px-3 py-1 rounded-lg transition ${noteStatusFilter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
                    >
                      All ({notesList.length})
                    </button>
                    <button 
                      onClick={() => setNoteStatusFilter('approved')}
                      className={`px-3 py-1 rounded-lg transition ${noteStatusFilter === 'approved' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
                    >
                      Approved
                    </button>
                    <button 
                      onClick={() => setNoteStatusFilter('pending')}
                      className={`px-3 py-1 rounded-lg transition ${noteStatusFilter === 'pending' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
                    >
                      Pending Review
                    </button>
                  </div>

                  <button
                    onClick={() => setActiveModal('addNote')}
                    className="bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold text-xs px-4 py-2 rounded-xl transition flex items-center gap-1.5 shadow-xs"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Upload Note</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 font-semibold text-[11px]">
                      <th className="pb-3">Title & Exam</th>
                      <th className="pb-3">Author</th>
                      <th className="pb-3">Price</th>
                      <th className="pb-3">Downloads</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3 text-right">Moderation Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {notesList
                      .filter(n => noteStatusFilter === 'all' || n.status === noteStatusFilter)
                      .map(note => (
                      <tr key={note.id} className="hover:bg-slate-50 transition">
                        <td className="py-3">
                          <div className="flex items-center gap-3">
                            <img src={note.cover_image} alt="" className="w-10 h-12 object-cover rounded-md border" />
                            <div>
                              <div className="font-bold text-slate-900">{note.title}</div>
                              <div className="text-[11px] text-slate-400">{note.exam} • {note.subject} • {note.pages} pages</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 font-medium text-slate-800">{note.author_name}</td>
                        <td className="py-3 font-bold text-slate-900">{note.price === 0 ? 'Free' : `₹${note.price}`}</td>
                        <td className="py-3 font-semibold text-[#5A4BDA]">{note.downloads}</td>
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            note.status === 'approved' ? 'bg-indigo-50 text-[#4938C7] border border-indigo-200' : 'bg-zinc-200 text-zinc-800'
                          }`}>
                            {note.status}
                          </span>
                        </td>
                        <td className="py-3 text-right space-x-1.5 whitespace-nowrap">
                          <button
                            onClick={() => setSelectedNoteForPreview(note)}
                            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-semibold"
                          >
                            Preview
                          </button>
                          {note.status !== 'approved' && (
                            <button
                              onClick={() => handleNoteStatusChange(note.id, 'approved')}
                              className="px-2.5 py-1 bg-[#5A4BDA] text-white hover:bg-[#4938C7] rounded-lg text-[11px] font-semibold"
                            >
                              Approve
                            </button>
                          )}
                          {note.status !== 'rejected' && (
                            <button
                              onClick={() => handleNoteStatusChange(note.id, 'rejected')}
                              className="px-2.5 py-1 bg-zinc-200 text-zinc-800 hover:bg-zinc-300 rounded-lg text-[11px] font-semibold"
                            >
                              Reject
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteNote(note.id)}
                            className="p-1 text-slate-400 hover:text-black rounded-lg"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SECTION 8C: MOVING HERO BANNERS & SAATHI STORE */}
          {activeMenu === 'Hero & Store' && (
            <div className="space-y-6 animate-in fade-in">
              {/* Hero Banners Control */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Homepage Moving Hero Banners</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Add, pause, or remove moving carousel slides shown at the top of the Student Website.
                  </p>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!bnrTitle.trim()) return;
                    const res = await fetch('/api/hero-banners', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        title: bnrTitle,
                        subtitle: bnrSubtitle,
                        badge: bnrBadge,
                        ctaText: bnrCtaText,
                        ctaPage: bnrCtaPage,
                        imageUrl: bnrImageUrl
                      })
                    });
                    const data = await res.json();
                    if (res.ok && data.banner) {
                      setHeroBannersList(prev => [data.banner, ...prev]);
                      setBnrTitle('');
                      setBnrSubtitle('');
                      setBnrImageUrl('');
                      showToast('Hero banner published to Student Homepage!');
                    }
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <input
                    type="text"
                    required
                    placeholder="Banner Headline *"
                    value={bnrTitle}
                    onChange={(e) => setBnrTitle(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Subtitle / Offer details"
                    value={bnrSubtitle}
                    onChange={(e) => setBnrSubtitle(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Badge (e.g. NEET 2026)"
                    value={bnrBadge}
                    onChange={(e) => setBnrBadge(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Button Text (e.g. Explore Now)"
                    value={bnrCtaText}
                    onChange={(e) => setBnrCtaText(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <select
                    value={bnrCtaPage}
                    onChange={(e) => setBnrCtaPage(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold"
                  >
                    <option value="mentors">Link to: 1-on-1 Mentors</option>
                    <option value="store">Link to: Saathi Store</option>
                    <option value="ncert">Link to: NCERT Hub</option>
                    <option value="notes">Link to: Notes Marketplace</option>
                    <option value="pyqs">Link to: PYQs</option>
                    <option value="current-affairs">Link to: News</option>
                  </select>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      placeholder="Image URL (optional)"
                      value={bnrImageUrl}
                      onChange={(e) => setBnrImageUrl(e.target.value)}
                      className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl"
                    />
                    <button type="submit" className="px-4 py-2 bg-[#5A4BDA] text-white font-bold rounded-xl shrink-0">
                      + Add Slide
                    </button>
                  </div>
                </form>

                {heroBannersList.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-400">
                    Using built-in default slides until you add custom Hero Banners above.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs">
                    {heroBannersList.map(b => (
                      <div key={b.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold bg-zinc-900 text-white px-2 py-0.5 rounded">{b.badge}</span>
                            <span className="font-bold text-slate-900">{b.title}</span>
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">{b.subtitle} • CTA: {b.cta_text} → {b.cta_page}</div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={async () => {
                              const next = b.is_active ? 0 : 1;
                              await fetch(`/api/hero-banners/${b.id}`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ is_active: next })
                              });
                              setHeroBannersList(prev => prev.map(x => x.id === b.id ? { ...x, is_active: next } : x));
                            }}
                            className={`px-3 py-1 rounded-lg font-bold ${b.is_active ? 'bg-teal-50 text-[#0F766E]' : 'bg-slate-100 text-slate-500'}`}
                          >
                            {b.is_active ? 'Active' : 'Paused'}
                          </button>
                          <button
                            onClick={async () => {
                              await fetch(`/api/hero-banners/${b.id}`, { method: 'DELETE' });
                              setHeroBannersList(prev => prev.filter(x => x.id !== b.id));
                              showToast('Banner removed');
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Saathi Store Management */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Saathi Store Inventory (NEW &amp; USED Stationery)</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Add official stationery items or moderate student-listed NEW and USED items.
                  </p>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!stTitle.trim() || stPrice === '') return;
                    const res = await fetch('/api/store/items', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        title: stTitle,
                        category: stCategory,
                        condition: stCondition,
                        price: stPrice,
                        imageUrl: stImageUrl,
                        sellerName: 'StudySaathi Official Store',
                        sellerRole: 'Admin'
                      })
                    });
                    const data = await res.json();
                    if (res.ok && data.item) {
                      setStoreItemsList(prev => [data.item, ...prev]);
                      setStTitle('');
                      setStPrice('');
                      setStImageUrl('');
                      showToast(data.message);
                    }
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <input
                    type="text"
                    required
                    placeholder="Stationery Name *"
                    value={stTitle}
                    onChange={(e) => setStTitle(e.target.value)}
                    className="lg:col-span-2 px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <select
                    value={stCategory}
                    onChange={(e) => setStCategory(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold"
                  >
                    <option value="Paper Stationery">Paper Stationery</option>
                    <option value="Writing Essentials">Writing Essentials</option>
                    <option value="Gadgets & Accessories">Gadgets &amp; Accessories</option>
                    <option value="Answer Sheets">Answer Sheets</option>
                    <option value="Best Deal Combos">Best Deal Combos</option>
                  </select>
                  <select
                    value={stCondition}
                    onChange={(e) => setStCondition(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold"
                  >
                    <option value="NEW">NEW ITEM</option>
                    <option value="USED">USED ITEM</option>
                  </select>
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="Price (₹) *"
                    value={stPrice}
                    onChange={(e) => setStPrice(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <button type="submit" className="px-4 py-2 bg-[#5A4BDA] text-white font-bold rounded-xl">
                    + Add Item
                  </button>
                </form>

                {storeItemsList.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">No stationery items in Saathi Store yet.</div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs max-h-96 overflow-y-auto">
                    {storeItemsList.map(it => (
                      <div key={it.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded ${it.condition === 'USED' ? 'bg-[#0F766E] text-white' : 'bg-[#5A4BDA] text-white'}`}>
                            {it.condition}
                          </span>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate">{it.title}</div>
                            <div className="text-[11px] text-slate-500">{it.category} • ₹{it.price} • By {it.seller_name}</div>
                          </div>
                        </div>
                        <button
                          onClick={async () => {
                            await fetch(`/api/store/items/${it.id}`, { method: 'DELETE' });
                            setStoreItemsList(prev => prev.filter(x => x.id !== it.id));
                            showToast('Store item deleted');
                          }}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SECTION 4: ORDERS & SALES (WITH CSV EXPORT & INVOICE VIEWER) */}
          {activeMenu === 'Orders & Sales' && (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-6 animate-in fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Orders & Sales Transactions Ledger</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Real-time payment audit log backed by SQLite orders table</p>
                </div>
                
                <div className="flex items-center gap-2">
                  <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-semibold">
                    <button 
                      onClick={() => setOrderStatusFilter('all')}
                      className={`px-3 py-1 rounded-lg transition ${orderStatusFilter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
                    >
                      All ({ordersList.length})
                    </button>
                    <button 
                      onClick={() => setOrderStatusFilter('Completed')}
                      className={`px-3 py-1 rounded-lg transition ${orderStatusFilter === 'Completed' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
                    >
                      Completed
                    </button>
                    <button 
                      onClick={() => setOrderStatusFilter('Processing')}
                      className={`px-3 py-1 rounded-lg transition ${orderStatusFilter === 'Processing' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
                    >
                      Processing
                    </button>
                  </div>

                  <button
                    onClick={handleExportOrdersCsv}
                    className="bg-zinc-900 hover:bg-black text-white font-bold text-xs px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 shadow-xs"
                  >
                    <Download className="w-4 h-4 text-indigo-400" />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 font-semibold text-[11px]">
                      <th className="pb-3">Order ID</th>
                      <th className="pb-3">Customer</th>
                      <th className="pb-3">Resource Title</th>
                      <th className="pb-3">Amount</th>
                      <th className="pb-3">Payment Method</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3">Date</th>
                      <th className="pb-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {ordersList
                      .filter(o => orderStatusFilter === 'all' || o.status === orderStatusFilter)
                      .map(o => (
                      <tr key={o.id} className="hover:bg-slate-50 transition">
                        <td className="py-3 font-mono font-bold text-[#5A4BDA]">{o.id}</td>
                        <td className="py-3 font-medium text-slate-900">
                          <div>{o.userName}</div>
                          <div className="text-[10px] text-slate-400">{o.userEmail}</div>
                        </td>
                        <td className="py-3 font-medium text-slate-700">{o.resourceTitle}</td>
                        <td className="py-3 font-extrabold text-slate-900">₹{o.amount}</td>
                        <td className="py-3 text-[11px] text-slate-500">{o.paymentMethod || 'UPI'}</td>
                        <td className="py-3">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            o.status === 'Completed' ? 'bg-zinc-900 text-white' : 'bg-zinc-200 text-zinc-800'
                          }`}>
                            {o.status}
                          </span>
                        </td>
                        <td className="py-3 text-slate-400 whitespace-nowrap">{o.date}</td>
                        <td className="py-3 text-right space-x-1.5 whitespace-nowrap">
                          <button
                            onClick={() => setSelectedOrderForInvoice(o)}
                            className="px-2.5 py-1 bg-slate-100 text-slate-800 hover:bg-slate-200 rounded-lg text-[11px] font-semibold"
                          >
                            Receipt
                          </button>
                          {o.status === 'Processing' && (
                            <button
                              onClick={() => handleOrderStatusChange(o.id, 'Completed')}
                              className="px-2.5 py-1 bg-[#5A4BDA] text-white hover:bg-[#4938C7] rounded-lg text-[11px] font-semibold"
                            >
                              Mark Completed
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SECTION 8C: MOVING HERO BANNERS & SAATHI STORE */}
          {activeMenu === 'Hero & Store' && (
            <div className="space-y-6 animate-in fade-in">
              {/* Hero Banners Control */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Homepage Moving Hero Banners</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Add, pause, or remove moving carousel slides shown at the top of the Student Website.
                  </p>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!bnrTitle.trim()) return;
                    const res = await fetch('/api/hero-banners', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        title: bnrTitle,
                        subtitle: bnrSubtitle,
                        badge: bnrBadge,
                        ctaText: bnrCtaText,
                        ctaPage: bnrCtaPage,
                        imageUrl: bnrImageUrl
                      })
                    });
                    const data = await res.json();
                    if (res.ok && data.banner) {
                      setHeroBannersList(prev => [data.banner, ...prev]);
                      setBnrTitle('');
                      setBnrSubtitle('');
                      setBnrImageUrl('');
                      showToast('Hero banner published to Student Homepage!');
                    }
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <input
                    type="text"
                    required
                    placeholder="Banner Headline *"
                    value={bnrTitle}
                    onChange={(e) => setBnrTitle(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Subtitle / Offer details"
                    value={bnrSubtitle}
                    onChange={(e) => setBnrSubtitle(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Badge (e.g. NEET 2026)"
                    value={bnrBadge}
                    onChange={(e) => setBnrBadge(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Button Text (e.g. Explore Now)"
                    value={bnrCtaText}
                    onChange={(e) => setBnrCtaText(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <select
                    value={bnrCtaPage}
                    onChange={(e) => setBnrCtaPage(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold"
                  >
                    <option value="mentors">Link to: 1-on-1 Mentors</option>
                    <option value="store">Link to: Saathi Store</option>
                    <option value="ncert">Link to: NCERT Hub</option>
                    <option value="notes">Link to: Notes Marketplace</option>
                    <option value="pyqs">Link to: PYQs</option>
                    <option value="current-affairs">Link to: News</option>
                  </select>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      placeholder="Image URL (optional)"
                      value={bnrImageUrl}
                      onChange={(e) => setBnrImageUrl(e.target.value)}
                      className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl"
                    />
                    <button type="submit" className="px-4 py-2 bg-[#5A4BDA] text-white font-bold rounded-xl shrink-0">
                      + Add Slide
                    </button>
                  </div>
                </form>

                {heroBannersList.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-400">
                    Using built-in default slides until you add custom Hero Banners above.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs">
                    {heroBannersList.map(b => (
                      <div key={b.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold bg-zinc-900 text-white px-2 py-0.5 rounded">{b.badge}</span>
                            <span className="font-bold text-slate-900">{b.title}</span>
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">{b.subtitle} • CTA: {b.cta_text} → {b.cta_page}</div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={async () => {
                              const next = b.is_active ? 0 : 1;
                              await fetch(`/api/hero-banners/${b.id}`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ is_active: next })
                              });
                              setHeroBannersList(prev => prev.map(x => x.id === b.id ? { ...x, is_active: next } : x));
                            }}
                            className={`px-3 py-1 rounded-lg font-bold ${b.is_active ? 'bg-teal-50 text-[#0F766E]' : 'bg-slate-100 text-slate-500'}`}
                          >
                            {b.is_active ? 'Active' : 'Paused'}
                          </button>
                          <button
                            onClick={async () => {
                              await fetch(`/api/hero-banners/${b.id}`, { method: 'DELETE' });
                              setHeroBannersList(prev => prev.filter(x => x.id !== b.id));
                              showToast('Banner removed');
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Saathi Store Management */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Saathi Store Inventory (NEW &amp; USED Stationery)</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Add official stationery items or moderate student-listed NEW and USED items.
                  </p>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!stTitle.trim() || stPrice === '') return;
                    const res = await fetch('/api/store/items', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        title: stTitle,
                        category: stCategory,
                        condition: stCondition,
                        price: stPrice,
                        imageUrl: stImageUrl,
                        sellerName: 'StudySaathi Official Store',
                        sellerRole: 'Admin'
                      })
                    });
                    const data = await res.json();
                    if (res.ok && data.item) {
                      setStoreItemsList(prev => [data.item, ...prev]);
                      setStTitle('');
                      setStPrice('');
                      setStImageUrl('');
                      showToast(data.message);
                    }
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <input
                    type="text"
                    required
                    placeholder="Stationery Name *"
                    value={stTitle}
                    onChange={(e) => setStTitle(e.target.value)}
                    className="lg:col-span-2 px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <select
                    value={stCategory}
                    onChange={(e) => setStCategory(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold"
                  >
                    <option value="Paper Stationery">Paper Stationery</option>
                    <option value="Writing Essentials">Writing Essentials</option>
                    <option value="Gadgets & Accessories">Gadgets &amp; Accessories</option>
                    <option value="Answer Sheets">Answer Sheets</option>
                    <option value="Best Deal Combos">Best Deal Combos</option>
                  </select>
                  <select
                    value={stCondition}
                    onChange={(e) => setStCondition(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold"
                  >
                    <option value="NEW">NEW ITEM</option>
                    <option value="USED">USED ITEM</option>
                  </select>
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="Price (₹) *"
                    value={stPrice}
                    onChange={(e) => setStPrice(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <button type="submit" className="px-4 py-2 bg-[#5A4BDA] text-white font-bold rounded-xl">
                    + Add Item
                  </button>
                </form>

                {storeItemsList.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">No stationery items in Saathi Store yet.</div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs max-h-96 overflow-y-auto">
                    {storeItemsList.map(it => (
                      <div key={it.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded ${it.condition === 'USED' ? 'bg-[#0F766E] text-white' : 'bg-[#5A4BDA] text-white'}`}>
                            {it.condition}
                          </span>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate">{it.title}</div>
                            <div className="text-[11px] text-slate-500">{it.category} • ₹{it.price} • By {it.seller_name}</div>
                          </div>
                        </div>
                        <button
                          onClick={async () => {
                            await fetch(`/api/store/items/${it.id}`, { method: 'DELETE' });
                            setStoreItemsList(prev => prev.filter(x => x.id !== it.id));
                            showToast('Store item deleted');
                          }}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SECTION 5: PAYMENTS & SELLER PAYOUTS */}
          {activeMenu === 'Payments' && (
            <div className="space-y-6 animate-in fade-in">
              
              {/* Financial Metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs">
                  <span className="text-xs font-semibold text-slate-500">Gross Platform Volume</span>
                  <div className="text-2xl font-extrabold text-slate-900 mt-2">
                    ₹ {(adminData?.stats?.revenueThisMonth ?? 0).toLocaleString('en-IN')}
                  </div>
                  <span className="text-[11px] text-[#5A4BDA] font-semibold">100% Total Sales Value</span>
                </div>

                <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs">
                  <span className="text-xs font-semibold text-slate-500">Platform Commission (10%)</span>
                  <div className="text-2xl font-extrabold text-zinc-900 mt-2">
                    ₹ {Math.round((adminData?.stats?.revenueThisMonth ?? 0) * 0.1).toLocaleString('en-IN')}
                  </div>
                  <span className="text-[11px] text-slate-400">Net platform fee retained</span>
                </div>

                <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs">
                  <span className="text-xs font-semibold text-slate-500">Student Royalties (90%)</span>
                  <div className="text-2xl font-extrabold text-[#5A4BDA] mt-2">
                    ₹ {Math.round((adminData?.stats?.revenueThisMonth ?? 0) * 0.9).toLocaleString('en-IN')}
                  </div>
                  <span className="text-[11px] text-slate-400">Total payable to student contributors</span>
                </div>
              </div>

              {/* Payouts Approval Table */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">Student Note Royalties & Payout Requests</h2>
                    <p className="text-xs text-slate-500 mt-0.5">Approve direct UPI disbursements to student contributors</p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-400 font-semibold text-[11px]">
                        <th className="pb-3">Payout ID</th>
                        <th className="pb-3">Student Name</th>
                        <th className="pb-3">UPI ID</th>
                        <th className="pb-3">Amount</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3">Requested Date</th>
                        <th className="pb-3 text-right">Disbursement Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {payoutsList.map(p => (
                        <tr key={p.id} className="hover:bg-slate-50 transition">
                          <td className="py-3 font-mono font-bold text-[#5A4BDA]">{p.id}</td>
                          <td className="py-3">
                            <div className="font-bold text-slate-900">{p.seller_name}</div>
                            <div className="text-[10px] text-slate-400">{p.seller_email}</div>
                          </td>
                          <td className="py-3 font-mono text-slate-700">{p.bank_upi}</td>
                          <td className="py-3 font-extrabold text-zinc-900">₹{p.amount}</td>
                          <td className="py-3">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              p.status === 'Completed' ? 'bg-indigo-50 text-[#4938C7] border border-indigo-200' : 'bg-zinc-200 text-zinc-800'
                            }`}>
                              {p.status}
                            </span>
                          </td>
                          <td className="py-3 text-slate-400">{p.created_at}</td>
                          <td className="py-3 text-right">
                            {p.status === 'Pending' ? (
                              <button
                                onClick={() => handlePayoutStatus(p.id, 'Completed')}
                                className="px-3 py-1 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-lg text-[11px] font-bold shadow-2xs"
                              >
                                Approve Payout
                              </button>
                            ) : (
                              <span className="text-[#5A4BDA] font-bold text-[11px] flex items-center justify-end gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Settled
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* SECTION 6: STUDY MATERIALS REPOSITORY */}
          {activeMenu === 'Study Materials' && (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-6 animate-in fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Study Materials Repository</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Upload real syllabus breakdowns, mindmaps, flowcharts and PDF handouts visible in the Student Portal</p>
                </div>
                
                <button
                  onClick={() => setActiveModal('addStudyMaterial')}
                  className="bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold text-xs px-4 py-2 rounded-xl transition flex items-center gap-1.5 shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Upload Material</span>
                </button>
              </div>

              {studyMaterialsList.length === 0 ? (
                <div className="py-14 text-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 space-y-3">
                  <FileText className="w-10 h-10 text-slate-300 mx-auto" />
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">No Study Materials Uploaded Yet</h3>
                    <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                      Upload a real PDF, document, image, or study guide above. Every uploaded file becomes immediately downloadable for students.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveModal('addStudyMaterial')}
                    className="px-4 py-2 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl text-xs font-bold transition"
                  >
                    + Upload First Study Material
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {studyMaterialsList.map(mat => (
                    <div key={mat.id} className="p-4 rounded-2xl border border-slate-200 hover:border-indigo-400 transition space-y-3 bg-slate-50/50 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold bg-zinc-900 text-white px-2 py-0.5 rounded uppercase">
                            {mat.exam}
                          </span>
                          <span className="text-[11px] text-slate-500 font-mono">{mat.file_size}</span>
                        </div>

                        <h4 className="font-bold text-slate-900 text-sm leading-snug">{mat.title}</h4>
                        <p className="text-xs text-[#5A4BDA] font-semibold">{mat.category}</p>
                        {mat.description && (
                          <p className="text-[11px] text-slate-500 line-clamp-2">{mat.description}</p>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 text-xs">
                        <span className="text-slate-500 font-medium">{mat.downloads || 0} downloads</span>
                        <div className="flex items-center gap-1.5">
                          <a
                            href={`/api/study-materials/${mat.id}/download`}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2.5 py-1 bg-zinc-900 hover:bg-black text-white rounded-lg text-[11px] font-bold flex items-center gap-1 transition"
                            title="Download file"
                          >
                            <Download className="w-3 h-3" />
                            <span>File</span>
                          </a>
                          <button
                            onClick={() => handleDeleteStudyMaterial(mat.id)}
                            className="text-slate-400 hover:text-black p-1 rounded"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </div>
          )}

          {/* SECTION 8C-2: TEST SERIES & FULL TEST PAPER MAKER */}
          {activeMenu === 'Test Series' && (
            <div className="space-y-6 animate-in fade-in">
              {/* Create Test Series */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Create Test Series (All Competitive &amp; Board Exams)</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Publish paid or free test series packages for UPSC, JEE, NEET, SSC, Banking, Defense, GATE, and Boards.
                  </p>
                </div>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newSeries.title.trim()) return;
                    try {
                      const res = await fetch('/api/test-series', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          title: newSeries.title,
                          exam: newSeries.examCategory,
                          description: newSeries.description,
                          price: newSeries.price
                        })
                      });
                      const data = await res.json();
                      if (!res.ok) throw new Error(data.error || 'Failed to create test series');
                      showToast('Test Series published!');
                      setNewSeries({ title: '', examCategory: 'UPSC CSE', description: '', price: 199, totalTests: 5 });
                      loadAllAdminData();
                    } catch (err) {
                      showToast(err.message, 'error');
                    }
                  }}
                  className="grid grid-cols-1 md:grid-cols-3 gap-3"
                >
                  <input
                    type="text"
                    required
                    placeholder="Test Series Title (e.g. UPSC Prelims 2026 GS Full Mock)"
                    value={newSeries.title}
                    onChange={(e) => setNewSeries({ ...newSeries, title: e.target.value })}
                    className="md:col-span-2 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:border-black"
                  />
                  <select
                    value={newSeries.examCategory}
                    onChange={(e) => setNewSeries({ ...newSeries, examCategory: e.target.value })}
                    className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold outline-none focus:border-black"
                  >
                    {['UPSC CSE', 'JEE Main & Adv', 'NEET UG', 'SSC CGL', 'Banking', 'Defense', 'IIT JAM', 'GATE', 'Boards & Foundation', 'State PCS'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="0"
                    placeholder="Price (₹, 0 = Free)"
                    value={newSeries.price}
                    onChange={(e) => setNewSeries({ ...newSeries, price: Number(e.target.value) })}
                    className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:border-black"
                  />
                  <input
                    type="number"
                    min="1"
                    placeholder="Target Total Tests"
                    value={newSeries.totalTests}
                    onChange={(e) => setNewSeries({ ...newSeries, totalTests: Number(e.target.value) })}
                    className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:border-black"
                  />
                  <input
                    type="text"
                    placeholder="Short description / syllabus coverage"
                    value={newSeries.description}
                    onChange={(e) => setNewSeries({ ...newSeries, description: e.target.value })}
                    className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:border-black"
                  />
                  <div className="md:col-span-3 flex justify-end">
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-[#5A4BDA] hover:bg-[#493bc7] text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Publish Test Series</span>
                    </button>
                  </div>
                </form>

                {/* Existing Series List */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
                  {testSeriesList.map((ts) => (
                    <div
                      key={ts.id}
                      className={`p-4 rounded-2xl border transition cursor-pointer ${
                        selectedSeriesForPapers === ts.id ? 'border-[#5A4BDA] bg-indigo-50/40' : 'border-slate-200 bg-slate-50/60 hover:border-slate-300'
                      }`}
                      onClick={async () => {
                        setSelectedSeriesForPapers(ts.id);
                        const ppRes = await fetch(`/api/test-series/${ts.id}/papers`);
                        const ppData = await ppRes.json();
                        setSeriesPapersList(ppData.papers || []);
                      }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-black text-white">{ts.exam || ts.examCategory}</span>
                          <h3 className="text-sm font-bold text-slate-900 mt-2">{ts.title}</h3>
                          <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{ts.description || 'Comprehensive exam mock test series'}</p>
                        </div>
                        <button
                          type="button"
                          onClick={async (e) => {
                            e.stopPropagation();
                            const res = await fetch(`/api/test-series/${ts.id}`, { method: 'DELETE' });
                            if (res.ok) {
                              showToast('Test Series deleted');
                              if (selectedSeriesForPapers === ts.id) setSelectedSeriesForPapers('');
                              loadAllAdminData();
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg"
                          title="Delete Test Series"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between text-xs font-bold text-slate-700 mt-3 pt-2 border-t border-slate-200/70">
                        <span>{ts.price > 0 ? `₹${ts.price}` : 'FREE'}</span>
                        <span>{ts.papersCount || 0} Papers</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Full Test Paper Maker */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">Test Paper Maker</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Build timed MCQ papers with custom marking, negative marks, and detailed explanations.
                    </p>
                  </div>
                  <select
                    value={selectedSeriesForPapers}
                    onChange={async (e) => {
                      const sid = e.target.value;
                      setSelectedSeriesForPapers(sid);
                      if (sid) {
                        const ppRes = await fetch(`/api/test-series/${sid}/papers`);
                        const ppData = await ppRes.json();
                        setSeriesPapersList(ppData.papers || []);
                      } else {
                        setSeriesPapersList([]);
                      }
                    }}
                    className="px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
                  >
                    <option value="">Select Test Series...</option>
                    {testSeriesList.map((ts) => (
                      <option key={ts.id} value={ts.id}>{ts.title} ({ts.exam || ts.examCategory})</option>
                    ))}
                  </select>
                </div>

                {selectedSeriesForPapers ? (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const validQs = paperQuestions.filter((item) => item.question.trim() && item.options.every((o) => o.trim()));
                      if (!newPaper.title.trim() || validQs.length === 0) {
                        showToast('Enter paper title and at least one complete MCQ with 4 options.', 'error');
                        return;
                      }
                      try {
                        const res = await fetch(`/api/test-series/${selectedSeriesForPapers}/papers`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ ...newPaper, questions: validQs })
                        });
                        const data = await res.json();
                        if (!res.ok) throw new Error(data.error || 'Failed to publish paper');
                        showToast('Test Paper published!');
                        setNewPaper({ title: '', durationMinutes: 30, marksPerQuestion: 2, negativeMarks: 0.66 });
                        setPaperQuestions([{ question: '', options: ['', '', '', ''], correctAnswerIndex: 0, explanation: '' }]);
                        loadAllAdminData();
                      } catch (err) {
                        showToast(err.message, 'error');
                      }
                    }}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <input
                        type="text"
                        required
                        placeholder="Paper Title (e.g. Mock Test 01 - Full Syllabus)"
                        value={newPaper.title}
                        onChange={(e) => setNewPaper({ ...newPaper, title: e.target.value })}
                        className="md:col-span-2 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:border-black"
                      />
                      <input
                        type="number"
                        min="5"
                        placeholder="Duration (mins)"
                        value={newPaper.durationMinutes}
                        onChange={(e) => setNewPaper({ ...newPaper, durationMinutes: Number(e.target.value) })}
                        className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:border-black"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          step="0.5"
                          min="1"
                          title="Marks per Question"
                          placeholder="+Marks"
                          value={newPaper.marksPerQuestion}
                          onChange={(e) => setNewPaper({ ...newPaper, marksPerQuestion: Number(e.target.value) })}
                          className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
                        />
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          title="Negative Marks"
                          placeholder="-Neg"
                          value={newPaper.negativeMarks}
                          onChange={(e) => setNewPaper({ ...newPaper, negativeMarks: Number(e.target.value) })}
                          className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      {paperQuestions.map((pq, qIdx) => (
                        <div key={qIdx} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold text-slate-900">Question {qIdx + 1}</span>
                            {paperQuestions.length > 1 && (
                              <button
                                type="button"
                                onClick={() => setPaperQuestions(paperQuestions.filter((_, i) => i !== qIdx))}
                                className="text-xs font-bold text-red-600 hover:underline"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                          <input
                            type="text"
                            placeholder="Enter question statement..."
                            value={pq.question}
                            onChange={(e) => {
                              const next = [...paperQuestions];
                              next[qIdx].question = e.target.value;
                              setPaperQuestions(next);
                            }}
                            className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:border-black"
                          />
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {pq.options.map((opt, oIdx) => (
                              <div key={oIdx} className="flex items-center gap-2">
                                <input
                                  type="radio"
                                  name={`correct-${qIdx}`}
                                  checked={pq.correctAnswerIndex === oIdx}
                                  onChange={() => {
                                    const next = [...paperQuestions];
                                    next[qIdx].correctAnswerIndex = oIdx;
                                    setPaperQuestions(next);
                                  }}
                                />
                                <input
                                  type="text"
                                  placeholder={`Option ${String.fromCharCode(65 + oIdx)}`}
                                  value={opt}
                                  onChange={(e) => {
                                    const next = [...paperQuestions];
                                    next[qIdx].options[oIdx] = e.target.value;
                                    setPaperQuestions(next);
                                  }}
                                  className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:border-black"
                                />
                              </div>
                            ))}
                          </div>
                          <input
                            type="text"
                            placeholder="Detailed solution / explanation (shown after submit)..."
                            value={pq.explanation}
                            onChange={(e) => {
                              const next = [...paperQuestions];
                              next[qIdx].explanation = e.target.value;
                              setPaperQuestions(next);
                            }}
                            className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:border-black"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setPaperQuestions([...paperQuestions, { question: '', options: ['', '', '', ''], correctAnswerIndex: 0, explanation: '' }])}
                        className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-bold rounded-xl transition flex items-center gap-1.5"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Question</span>
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2.5 bg-black hover:bg-zinc-800 text-white text-xs font-bold rounded-xl transition"
                      >
                        Publish Test Paper ({paperQuestions.length} Qs)
                      </button>
                    </div>
                  </form>
                ) : (
                  <p className="text-xs text-slate-500">Create or select a Test Series above to add MCQ Test Papers.</p>
                )}

                {/* Existing Papers in Selected Series */}
                {seriesPapersList.length > 0 && (
                  <div className="pt-4 border-t border-slate-200 space-y-2">
                    <h3 className="text-sm font-bold text-slate-900">Published Papers ({seriesPapersList.length})</h3>
                    {seriesPapersList.map((p) => (
                      <div key={p.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                        <div>
                          <span className="font-bold text-slate-900">{p.title}</span>
                          <span className="text-slate-500 ml-2">
                            {p.duration_minutes || p.durationMinutes}m • +{p.marks_per_question || p.marksPerQuestion} / -{p.negative_marks ?? p.negativeMarks ?? 0} • {(p.questions || []).length} Qs
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await fetch(`/api/test-papers/${p.id}`, { method: 'DELETE' });
                            if (res.ok) {
                              showToast('Paper deleted');
                              loadAllAdminData();
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg"
                          title="Delete Paper"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SECTION 8D: MENTOR & STUDENT SUBSCRIPTIONS + REVIEWS MODERATION */}
          {activeMenu === 'Subscriptions' && (
            <div className="space-y-6 animate-in fade-in">
              {/* Create Plan */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Mentor &amp; Student Subscription Plans</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Create, pause, or update UrbanPro-style Mentor Lead Plans and Student Class Pass Subscriptions.
                  </p>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!planName.trim()) return;
                    const res = await fetch('/api/admin/subscription-plans', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        audience: planAudience,
                        name: planName,
                        price: planPrice || 0,
                        benefitLimit: planLimit || 5,
                        badge: planBadge,
                        features: planFeatures
                      })
                    });
                    const data = await res.json();
                    if (res.ok && data.plan) {
                      setAdminPlans(prev => [...prev, data.plan]);
                      setPlanName('');
                      setPlanPrice('');
                      setPlanFeatures('');
                      showToast(`Created ${data.plan.audience} plan "${data.plan.name}"`);
                    }
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <select
                    value={planAudience}
                    onChange={(e) => setPlanAudience(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold"
                  >
                    <option value="mentor">Mentor Plan</option>
                    <option value="student">Student Class Pass</option>
                  </select>
                  <input
                    type="text"
                    required
                    placeholder="Plan Name *"
                    value={planName}
                    onChange={(e) => setPlanName(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Price ₹ (0=Free)"
                    value={planPrice}
                    onChange={(e) => setPlanPrice(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="number"
                    min="1"
                    placeholder={planAudience === 'mentor' ? 'Leads Limit' : 'Classes Limit'}
                    value={planLimit}
                    onChange={(e) => setPlanLimit(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Features (1 per line)"
                    value={planFeatures}
                    onChange={(e) => setPlanFeatures(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <button type="submit" className="px-4 py-2 bg-[#5A4BDA] text-white font-bold rounded-xl">
                    + Create Plan
                  </button>
                </form>

                {/* Existing Plans List */}
                <div className="divide-y divide-slate-100 text-xs">
                  {adminPlans.map(pl => (
                    <div key={pl.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${pl.audience === 'mentor' ? 'bg-zinc-900 text-white' : 'bg-[#5A4BDA] text-white'}`}>
                            {pl.audience}
                          </span>
                          <span className="font-bold text-slate-900">{pl.name}</span>
                          <span className="font-black text-[#0F766E]">{pl.price === 0 ? 'FREE' : `₹${pl.price}/mo`}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          Limit: {pl.leadsLimit >= 9999 ? 'Unlimited' : pl.leadsLimit} {pl.audience === 'mentor' ? 'Leads' : 'Classes'} • {(pl.features || []).join(' • ')}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={async () => {
                            const next = !pl.isActive;
                            await fetch(`/api/admin/subscription-plans/${pl.id}`, {
                              method: 'PUT',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ isActive: next })
                            });
                            setAdminPlans(prev => prev.map(x => x.id === pl.id ? { ...x, isActive: next } : x));
                          }}
                          className={`px-3 py-1 rounded-lg font-bold ${pl.isActive ? 'bg-teal-50 text-[#0F766E]' : 'bg-slate-100 text-slate-500'}`}
                        >
                          {pl.isActive ? 'Active' : 'Paused'}
                        </button>
                        <button
                          onClick={async () => {
                            await fetch(`/api/admin/subscription-plans/${pl.id}`, { method: 'DELETE' });
                            setAdminPlans(prev => prev.filter(x => x.id !== pl.id));
                            showToast('Plan deleted');
                          }}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Active Subscribers (Mentors & Students) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900">Mentor Subscriptions ({adminSubscriptions.length})</h3>
                  {adminSubscriptions.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No mentor subscriptions yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                      {adminSubscriptions.map(sub => (
                        <div key={sub.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-slate-900">{sub.mentor_email}</div>
                            <div className="text-[11px] text-slate-500">{sub.plan_name} • ₹{sub.price} • {sub.status}</div>
                          </div>
                          <button
                            onClick={async () => {
                              const nextStatus = sub.status === 'active' ? 'cancelled' : 'active';
                              await fetch(`/api/admin/subscriptions/mentor/${sub.id}/status`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ status: nextStatus })
                              });
                              setAdminSubscriptions(prev => prev.map(x => x.id === sub.id ? { ...x, status: nextStatus } : x));
                            }}
                            className={`px-2.5 py-1 rounded-lg font-bold text-[10px] ${sub.status === 'active' ? 'bg-teal-50 text-[#0F766E]' : 'bg-rose-50 text-rose-600'}`}
                          >
                            {sub.status === 'active' ? 'Active (Cancel)' : 'Cancelled (Activate)'}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900">Student Class Passes ({adminStudentSubs.length})</h3>
                  {adminStudentSubs.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No student class passes yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                      {adminStudentSubs.map(sub => (
                        <div key={sub.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-slate-900">{sub.student_name || sub.student_email}</div>
                            <div className="text-[11px] text-slate-500">{sub.plan_name} • ₹{sub.price} • {sub.status}</div>
                          </div>
                          <button
                            onClick={async () => {
                              const nextStatus = sub.status === 'active' ? 'cancelled' : 'active';
                              await fetch(`/api/admin/subscriptions/student/${sub.id}/status`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ status: nextStatus })
                              });
                              setAdminStudentSubs(prev => prev.map(x => x.id === sub.id ? { ...x, status: nextStatus } : x));
                            }}
                            className={`px-2.5 py-1 rounded-lg font-bold text-[10px] ${sub.status === 'active' ? 'bg-teal-50 text-[#0F766E]' : 'bg-rose-50 text-rose-600'}`}
                          >
                            {sub.status === 'active' ? 'Active (Cancel)' : 'Cancelled (Activate)'}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Reviews Moderation */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                <h3 className="text-base font-bold text-slate-900">
                  Student Reviews Moderation ({(adminReviews.noteReviews?.length || 0) + (adminReviews.mentorReviews?.length || 0)})
                </h3>
                {[...(adminReviews.mentorReviews || []), ...(adminReviews.noteReviews || [])].length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-400">No student reviews submitted yet.</div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                    {[...(adminReviews.mentorReviews || []), ...(adminReviews.noteReviews || [])].map(rev => (
                      <div key={rev.id} className="py-2.5 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 truncate">
                            [{rev.reviewType.toUpperCase()}] {rev.target_title || 'Item'} — {rev.rating} ★
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">{rev.user_name}: "{rev.comment}"</div>
                        </div>
                        <button
                          onClick={async () => {
                            await fetch(`/api/admin/reviews/${rev.reviewType}/${rev.id}`, { method: 'DELETE' });
                            setAdminReviews(prev => ({
                              noteReviews: rev.reviewType === 'note' ? prev.noteReviews.filter(x => x.id !== rev.id) : prev.noteReviews,
                              mentorReviews: rev.reviewType === 'mentor' ? prev.mentorReviews.filter(x => x.id !== rev.id) : prev.mentorReviews
                            }));
                            showToast('Review deleted & rating updated');
                          }}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SECTION 8B: COMMUNITY, STUDY GROUPS, NCERT PROGRESS & PLATFORM RULES */}
          {activeMenu === 'Community & Rules' && (
            <div className="space-y-6 animate-in fade-in">
              {/* Platform Rules Control */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Admin Feature Controls &amp; Platform Rules</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Control what students and visitors can post across Doubts, Study Groups, and News.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  {[
                    { key: 'allow_student_doubts', label: 'Allow Posting Doubts', desc: 'Students can post public doubts in Study Community' },
                    { key: 'allow_student_study_groups', label: 'Allow Study Groups & Chat', desc: 'Students can create & chat in study groups' },
                    { key: 'allow_student_news_post', label: 'Allow Public News Posts', desc: 'Students & mentors can publish to News' }
                  ].map(rule => {
                    const enabled = systemSettings[rule.key] !== 'false';
                    return (
                      <div key={rule.key} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between gap-3">
                        <div>
                          <div className="font-bold text-slate-900">{rule.label}</div>
                          <p className="text-[11px] text-slate-500 mt-1">{rule.desc}</p>
                        </div>
                        <button
                          onClick={async () => {
                            const nextVal = enabled ? 'false' : 'true';
                            await fetch('/api/admin/settings', {
                              method: 'PUT',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ [rule.key]: nextVal })
                            });
                            setSystemSettings(prev => ({ ...prev, [rule.key]: nextVal }));
                            showToast(`${rule.label} ${nextVal === 'true' ? 'enabled' : 'disabled'}`);
                          }}
                          className={`px-3.5 py-2 rounded-xl font-bold transition ${
                            enabled ? 'bg-[#0F766E] text-white' : 'bg-rose-600 text-white'
                          }`}
                        >
                          {enabled ? 'Enabled (Click to Pause)' : 'Paused (Click to Enable)'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Study Groups & Public Doubts Moderation */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900">Student Study Groups ({studyGroupsList.length})</h3>
                  </div>
                  {studyGroupsList.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No study groups created yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-80 overflow-y-auto">
                      {studyGroupsList.map(g => (
                        <div key={g.id} className="py-3 flex items-center justify-between gap-3">
                          <div>
                            <div className="font-bold text-slate-900">{g.name}</div>
                            <div className="text-[11px] text-slate-500">{g.subject} • {g.members_count || 1} members • {g.messagesCount || 0} msgs</div>
                          </div>
                          <button
                            onClick={async () => {
                              await fetch(`/api/community/groups/${g.id}`, { method: 'DELETE' });
                              setStudyGroupsList(prev => prev.filter(x => x.id !== g.id));
                              showToast('Study group deleted');
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                            title="Delete Group"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900">Public Doubts Feed ({communityPostsList.length})</h3>
                  </div>
                  {communityPostsList.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No doubts posted yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-80 overflow-y-auto">
                      {communityPostsList.map(p => (
                        <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate">{p.title}</div>
                            <div className="text-[11px] text-slate-500">{p.subject} • By {p.author} • {p.repliesCount || 0} replies</div>
                          </div>
                          <button
                            onClick={async () => {
                              await fetch(`/api/community/${p.id}`, { method: 'DELETE' });
                              setCommunityPostsList(prev => prev.filter(x => x.id !== p.id));
                              showToast('Doubt post removed');
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg shrink-0"
                            title="Delete Doubt"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Recent NCERT Test Attempts & Newsletter Subscribers */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900">Recent Student NCERT Test Attempts ({ncertAttemptsList.length})</h3>
                  {ncertAttemptsList.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No NCERT chapter tests submitted yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                      {ncertAttemptsList.slice(0, 20).map(att => (
                        <div key={att.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-slate-900">{att.user_name || att.user_email} • Class {att.class_num} {att.subject}</div>
                            <div className="text-[11px] text-slate-500">{att.chapter_title} ({att.level.toUpperCase()})</div>
                          </div>
                          <span className="font-extrabold text-[#0F766E]">{att.score}/{att.total_questions} ({att.accuracy_pct}%)</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900">Newsletter Subscribers ({newsletterSubscribers.length})</h3>
                  {newsletterSubscribers.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No subscribers yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                      {newsletterSubscribers.map(sub => (
                        <div key={sub.id} className="py-2.5 flex items-center justify-between">
                          <span className="font-bold text-slate-800">{sub.email}</span>
                          <span className="text-[11px] text-slate-400">{String(sub.created_at || '').split(' ')[0]}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Reviews Moderation & Mentor Subscriptions */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900">
                    Reviews Moderation ({(adminReviews.noteReviews?.length || 0) + (adminReviews.mentorReviews?.length || 0)})
                  </h3>
                  {[...(adminReviews.mentorReviews || []), ...(adminReviews.noteReviews || [])].length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No student reviews submitted yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                      {[...(adminReviews.mentorReviews || []), ...(adminReviews.noteReviews || [])].map(rev => (
                        <div key={rev.id} className="py-2.5 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate">
                              [{rev.reviewType.toUpperCase()}] {rev.target_title || 'Item'} — {rev.rating} ★
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">{rev.user_name}: "{rev.comment}"</div>
                          </div>
                          <button
                            onClick={async () => {
                              await fetch(`/api/admin/reviews/${rev.reviewType}/${rev.id}`, { method: 'DELETE' });
                              setAdminReviews(prev => ({
                                noteReviews: rev.reviewType === 'note' ? prev.noteReviews.filter(x => x.id !== rev.id) : prev.noteReviews,
                                mentorReviews: rev.reviewType === 'mentor' ? prev.mentorReviews.filter(x => x.id !== rev.id) : prev.mentorReviews
                              }));
                              showToast('Review deleted & rating updated');
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg shrink-0"
                            title="Delete Review"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900">Mentor Lead Subscriptions ({adminSubscriptions.length})</h3>
                  {adminSubscriptions.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No paid/upgraded mentor subscriptions yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                      {adminSubscriptions.map(sub => (
                        <div key={sub.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-slate-900">{sub.mentor_email}</div>
                            <div className="text-[11px] text-slate-500">{sub.plan_name} • ₹{sub.price} • {sub.status}</div>
                          </div>
                          <span className="text-[11px] font-bold text-[#0F766E]">
                            {sub.leads_limit >= 9999 ? 'Unlimited' : `${sub.leads_limit} Leads`}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 8C: MOVING HERO BANNERS & SAATHI STORE */}
          {activeMenu === 'Hero & Store' && (
            <div className="space-y-6 animate-in fade-in">
              {/* Hero Banners Control */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Homepage Moving Hero Banners</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Add, pause, or remove moving carousel slides shown at the top of the Student Website.
                  </p>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!bnrTitle.trim()) return;
                    const res = await fetch('/api/hero-banners', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        title: bnrTitle,
                        subtitle: bnrSubtitle,
                        badge: bnrBadge,
                        ctaText: bnrCtaText,
                        ctaPage: bnrCtaPage,
                        imageUrl: bnrImageUrl
                      })
                    });
                    const data = await res.json();
                    if (res.ok && data.banner) {
                      setHeroBannersList(prev => [data.banner, ...prev]);
                      setBnrTitle('');
                      setBnrSubtitle('');
                      setBnrImageUrl('');
                      showToast('Hero banner published to Student Homepage!');
                    }
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <input
                    type="text"
                    required
                    placeholder="Banner Headline *"
                    value={bnrTitle}
                    onChange={(e) => setBnrTitle(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Subtitle / Offer details"
                    value={bnrSubtitle}
                    onChange={(e) => setBnrSubtitle(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Badge (e.g. NEET 2026)"
                    value={bnrBadge}
                    onChange={(e) => setBnrBadge(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Button Text (e.g. Explore Now)"
                    value={bnrCtaText}
                    onChange={(e) => setBnrCtaText(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <select
                    value={bnrCtaPage}
                    onChange={(e) => setBnrCtaPage(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold"
                  >
                    <option value="mentors">Link to: 1-on-1 Mentors</option>
                    <option value="store">Link to: Saathi Store</option>
                    <option value="ncert">Link to: NCERT Hub</option>
                    <option value="notes">Link to: Notes Marketplace</option>
                    <option value="pyqs">Link to: PYQs</option>
                    <option value="current-affairs">Link to: News</option>
                  </select>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      placeholder="Image URL (optional)"
                      value={bnrImageUrl}
                      onChange={(e) => setBnrImageUrl(e.target.value)}
                      className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl"
                    />
                    <button type="submit" className="px-4 py-2 bg-[#5A4BDA] text-white font-bold rounded-xl shrink-0">
                      + Add Slide
                    </button>
                  </div>
                </form>

                {heroBannersList.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-400">
                    Using built-in default slides until you add custom Hero Banners above.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs">
                    {heroBannersList.map(b => (
                      <div key={b.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold bg-zinc-900 text-white px-2 py-0.5 rounded">{b.badge}</span>
                            <span className="font-bold text-slate-900">{b.title}</span>
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">{b.subtitle} • CTA: {b.cta_text} → {b.cta_page}</div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={async () => {
                              const next = b.is_active ? 0 : 1;
                              await fetch(`/api/hero-banners/${b.id}`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ is_active: next })
                              });
                              setHeroBannersList(prev => prev.map(x => x.id === b.id ? { ...x, is_active: next } : x));
                            }}
                            className={`px-3 py-1 rounded-lg font-bold ${b.is_active ? 'bg-teal-50 text-[#0F766E]' : 'bg-slate-100 text-slate-500'}`}
                          >
                            {b.is_active ? 'Active' : 'Paused'}
                          </button>
                          <button
                            onClick={async () => {
                              await fetch(`/api/hero-banners/${b.id}`, { method: 'DELETE' });
                              setHeroBannersList(prev => prev.filter(x => x.id !== b.id));
                              showToast('Banner removed');
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Saathi Store Management */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Saathi Store Inventory (NEW &amp; USED Stationery)</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Add official stationery items or moderate student-listed NEW and USED items.
                  </p>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!stTitle.trim() || stPrice === '') return;
                    const res = await fetch('/api/store/items', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        title: stTitle,
                        category: stCategory,
                        condition: stCondition,
                        price: stPrice,
                        imageUrl: stImageUrl,
                        sellerName: 'StudySaathi Official Store',
                        sellerRole: 'Admin'
                      })
                    });
                    const data = await res.json();
                    if (res.ok && data.item) {
                      setStoreItemsList(prev => [data.item, ...prev]);
                      setStTitle('');
                      setStPrice('');
                      setStImageUrl('');
                      showToast(data.message);
                    }
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <input
                    type="text"
                    required
                    placeholder="Stationery Name *"
                    value={stTitle}
                    onChange={(e) => setStTitle(e.target.value)}
                    className="lg:col-span-2 px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <select
                    value={stCategory}
                    onChange={(e) => setStCategory(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold"
                  >
                    <option value="Paper Stationery">Paper Stationery</option>
                    <option value="Writing Essentials">Writing Essentials</option>
                    <option value="Gadgets & Accessories">Gadgets &amp; Accessories</option>
                    <option value="Answer Sheets">Answer Sheets</option>
                    <option value="Best Deal Combos">Best Deal Combos</option>
                  </select>
                  <select
                    value={stCondition}
                    onChange={(e) => setStCondition(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold"
                  >
                    <option value="NEW">NEW ITEM</option>
                    <option value="USED">USED ITEM</option>
                  </select>
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="Price (₹) *"
                    value={stPrice}
                    onChange={(e) => setStPrice(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <button type="submit" className="px-4 py-2 bg-[#5A4BDA] text-white font-bold rounded-xl">
                    + Add Item
                  </button>
                </form>

                {storeItemsList.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">No stationery items in Saathi Store yet.</div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs max-h-96 overflow-y-auto">
                    {storeItemsList.map(it => (
                      <div key={it.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded ${it.condition === 'USED' ? 'bg-[#0F766E] text-white' : 'bg-[#5A4BDA] text-white'}`}>
                            {it.condition}
                          </span>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate">{it.title}</div>
                            <div className="text-[11px] text-slate-500">{it.category} • ₹{it.price} • By {it.seller_name}</div>
                          </div>
                        </div>
                        <button
                          onClick={async () => {
                            await fetch(`/api/store/items/${it.id}`, { method: 'DELETE' });
                            setStoreItemsList(prev => prev.filter(x => x.id !== it.id));
                            showToast('Store item deleted');
                          }}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SECTION 7: NCERT BOOKS */}
          {activeMenu === 'NCERT Books' && (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-6 animate-in fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">NCERT Curriculum Management</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Linked with Official NCERT Portal (<a href="https://ncert.nic.in/textbook.php" target="_blank" rel="noopener noreferrer" className="text-[#5A4BDA] font-semibold hover:underline">ncert.nic.in/textbook.php</a>)</p>
                </div>
                
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleImportOfficialNcert}
                    className="bg-[#0F766E] hover:bg-teal-800 text-white font-bold text-xs px-4 py-2 rounded-xl transition flex items-center gap-1.5 shadow-xs"
                  >
                    <Download className="w-4 h-4" />
                    <span>Sync Official NCERT Books</span>
                  </button>
                  <button
                    onClick={() => setActiveModal('addNcert')}
                    className="bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold text-xs px-4 py-2 rounded-xl transition flex items-center gap-1.5 shadow-xs"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add NCERT Book</span>
                  </button>
                </div>
              </div>

              {ncertList.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                  No NCERT books published yet. Click "Sync Official NCERT Books" or "Add NCERT Book" to link textbooks from ncert.nic.in.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {ncertList.map(b => (
                    <div key={b.id} className="p-4 rounded-2xl border border-slate-200 hover:border-indigo-400 transition space-y-2 bg-white flex items-start justify-between gap-2">
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-bold bg-zinc-900 text-white px-2 py-0.5 rounded inline-block">
                          Class {b.class} • {b.subject}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900">{b.bookTitle}</h4>
                        <p className="text-xs text-slate-400">{b.totalPages} Pages • {b.board || 'NCERT'}</p>
                        <div className="flex flex-wrap gap-2 pt-1">
                          <a
                            href={b.officialUrl || 'https://ncert.nic.in/textbook.php'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] font-bold text-[#5A4BDA] hover:underline flex items-center gap-1"
                          >
                            <span>Official Portal ↗</span>
                          </a>
                          {b.pdfUrl && (
                            <a
                              href={b.pdfUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] font-bold text-[#0F766E] hover:underline"
                            >
                              PDF ↗
                            </a>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteNcert(b.id)}
                        className="p-1.5 text-slate-400 hover:text-black rounded-lg shrink-0"
                        title="Delete NCERT Book"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

            </div>
          )}

          {/* SECTION 8D: MENTOR & STUDENT SUBSCRIPTIONS + REVIEWS MODERATION */}
          {activeMenu === 'Subscriptions' && (
            <div className="space-y-6 animate-in fade-in">
              {/* Create Plan */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Mentor &amp; Student Subscription Plans</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Create, pause, or update UrbanPro-style Mentor Lead Plans and Student Class Pass Subscriptions.
                  </p>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!planName.trim()) return;
                    const res = await fetch('/api/admin/subscription-plans', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        audience: planAudience,
                        name: planName,
                        price: planPrice || 0,
                        benefitLimit: planLimit || 5,
                        badge: planBadge,
                        features: planFeatures
                      })
                    });
                    const data = await res.json();
                    if (res.ok && data.plan) {
                      setAdminPlans(prev => [...prev, data.plan]);
                      setPlanName('');
                      setPlanPrice('');
                      setPlanFeatures('');
                      showToast(`Created ${data.plan.audience} plan "${data.plan.name}"`);
                    }
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <select
                    value={planAudience}
                    onChange={(e) => setPlanAudience(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold"
                  >
                    <option value="mentor">Mentor Plan</option>
                    <option value="student">Student Class Pass</option>
                  </select>
                  <input
                    type="text"
                    required
                    placeholder="Plan Name *"
                    value={planName}
                    onChange={(e) => setPlanName(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Price ₹ (0=Free)"
                    value={planPrice}
                    onChange={(e) => setPlanPrice(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="number"
                    min="1"
                    placeholder={planAudience === 'mentor' ? 'Leads Limit' : 'Classes Limit'}
                    value={planLimit}
                    onChange={(e) => setPlanLimit(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Features (1 per line)"
                    value={planFeatures}
                    onChange={(e) => setPlanFeatures(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <button type="submit" className="px-4 py-2 bg-[#5A4BDA] text-white font-bold rounded-xl">
                    + Create Plan
                  </button>
                </form>

                {/* Existing Plans List */}
                <div className="divide-y divide-slate-100 text-xs">
                  {adminPlans.map(pl => (
                    <div key={pl.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${pl.audience === 'mentor' ? 'bg-zinc-900 text-white' : 'bg-[#5A4BDA] text-white'}`}>
                            {pl.audience}
                          </span>
                          <span className="font-bold text-slate-900">{pl.name}</span>
                          <span className="font-black text-[#0F766E]">{pl.price === 0 ? 'FREE' : `₹${pl.price}/mo`}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          Limit: {pl.leadsLimit >= 9999 ? 'Unlimited' : pl.leadsLimit} {pl.audience === 'mentor' ? 'Leads' : 'Classes'} • {(pl.features || []).join(' • ')}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={async () => {
                            const next = !pl.isActive;
                            await fetch(`/api/admin/subscription-plans/${pl.id}`, {
                              method: 'PUT',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ isActive: next })
                            });
                            setAdminPlans(prev => prev.map(x => x.id === pl.id ? { ...x, isActive: next } : x));
                          }}
                          className={`px-3 py-1 rounded-lg font-bold ${pl.isActive ? 'bg-teal-50 text-[#0F766E]' : 'bg-slate-100 text-slate-500'}`}
                        >
                          {pl.isActive ? 'Active' : 'Paused'}
                        </button>
                        <button
                          onClick={async () => {
                            await fetch(`/api/admin/subscription-plans/${pl.id}`, { method: 'DELETE' });
                            setAdminPlans(prev => prev.filter(x => x.id !== pl.id));
                            showToast('Plan deleted');
                          }}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Active Subscribers (Mentors & Students) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900">Mentor Subscriptions ({adminSubscriptions.length})</h3>
                  {adminSubscriptions.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No mentor subscriptions yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                      {adminSubscriptions.map(sub => (
                        <div key={sub.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-slate-900">{sub.mentor_email}</div>
                            <div className="text-[11px] text-slate-500">{sub.plan_name} • ₹{sub.price} • {sub.status}</div>
                          </div>
                          <button
                            onClick={async () => {
                              const nextStatus = sub.status === 'active' ? 'cancelled' : 'active';
                              await fetch(`/api/admin/subscriptions/mentor/${sub.id}/status`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ status: nextStatus })
                              });
                              setAdminSubscriptions(prev => prev.map(x => x.id === sub.id ? { ...x, status: nextStatus } : x));
                            }}
                            className={`px-2.5 py-1 rounded-lg font-bold text-[10px] ${sub.status === 'active' ? 'bg-teal-50 text-[#0F766E]' : 'bg-rose-50 text-rose-600'}`}
                          >
                            {sub.status === 'active' ? 'Active (Cancel)' : 'Cancelled (Activate)'}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900">Student Class Passes ({adminStudentSubs.length})</h3>
                  {adminStudentSubs.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No student class passes yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                      {adminStudentSubs.map(sub => (
                        <div key={sub.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-slate-900">{sub.student_name || sub.student_email}</div>
                            <div className="text-[11px] text-slate-500">{sub.plan_name} • ₹{sub.price} • {sub.status}</div>
                          </div>
                          <button
                            onClick={async () => {
                              const nextStatus = sub.status === 'active' ? 'cancelled' : 'active';
                              await fetch(`/api/admin/subscriptions/student/${sub.id}/status`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ status: nextStatus })
                              });
                              setAdminStudentSubs(prev => prev.map(x => x.id === sub.id ? { ...x, status: nextStatus } : x));
                            }}
                            className={`px-2.5 py-1 rounded-lg font-bold text-[10px] ${sub.status === 'active' ? 'bg-teal-50 text-[#0F766E]' : 'bg-rose-50 text-rose-600'}`}
                          >
                            {sub.status === 'active' ? 'Active (Cancel)' : 'Cancelled (Activate)'}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Reviews Moderation */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                <h3 className="text-base font-bold text-slate-900">
                  Student Reviews Moderation ({(adminReviews.noteReviews?.length || 0) + (adminReviews.mentorReviews?.length || 0)})
                </h3>
                {[...(adminReviews.mentorReviews || []), ...(adminReviews.noteReviews || [])].length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-400">No student reviews submitted yet.</div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                    {[...(adminReviews.mentorReviews || []), ...(adminReviews.noteReviews || [])].map(rev => (
                      <div key={rev.id} className="py-2.5 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 truncate">
                            [{rev.reviewType.toUpperCase()}] {rev.target_title || 'Item'} — {rev.rating} ★
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">{rev.user_name}: "{rev.comment}"</div>
                        </div>
                        <button
                          onClick={async () => {
                            await fetch(`/api/admin/reviews/${rev.reviewType}/${rev.id}`, { method: 'DELETE' });
                            setAdminReviews(prev => ({
                              noteReviews: rev.reviewType === 'note' ? prev.noteReviews.filter(x => x.id !== rev.id) : prev.noteReviews,
                              mentorReviews: rev.reviewType === 'mentor' ? prev.mentorReviews.filter(x => x.id !== rev.id) : prev.mentorReviews
                            }));
                            showToast('Review deleted & rating updated');
                          }}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SECTION 8B: COMMUNITY, STUDY GROUPS, NCERT PROGRESS & PLATFORM RULES */}
          {activeMenu === 'Community & Rules' && (
            <div className="space-y-6 animate-in fade-in">
              {/* Platform Rules Control */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Admin Feature Controls &amp; Platform Rules</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Control what students and visitors can post across Doubts, Study Groups, and News.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  {[
                    { key: 'allow_student_doubts', label: 'Allow Posting Doubts', desc: 'Students can post public doubts in Study Community' },
                    { key: 'allow_student_study_groups', label: 'Allow Study Groups & Chat', desc: 'Students can create & chat in study groups' },
                    { key: 'allow_student_news_post', label: 'Allow Public News Posts', desc: 'Students & mentors can publish to News' }
                  ].map(rule => {
                    const enabled = systemSettings[rule.key] !== 'false';
                    return (
                      <div key={rule.key} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between gap-3">
                        <div>
                          <div className="font-bold text-slate-900">{rule.label}</div>
                          <p className="text-[11px] text-slate-500 mt-1">{rule.desc}</p>
                        </div>
                        <button
                          onClick={async () => {
                            const nextVal = enabled ? 'false' : 'true';
                            await fetch('/api/admin/settings', {
                              method: 'PUT',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ [rule.key]: nextVal })
                            });
                            setSystemSettings(prev => ({ ...prev, [rule.key]: nextVal }));
                            showToast(`${rule.label} ${nextVal === 'true' ? 'enabled' : 'disabled'}`);
                          }}
                          className={`px-3.5 py-2 rounded-xl font-bold transition ${
                            enabled ? 'bg-[#0F766E] text-white' : 'bg-rose-600 text-white'
                          }`}
                        >
                          {enabled ? 'Enabled (Click to Pause)' : 'Paused (Click to Enable)'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Study Groups & Public Doubts Moderation */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900">Student Study Groups ({studyGroupsList.length})</h3>
                  </div>
                  {studyGroupsList.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No study groups created yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-80 overflow-y-auto">
                      {studyGroupsList.map(g => (
                        <div key={g.id} className="py-3 flex items-center justify-between gap-3">
                          <div>
                            <div className="font-bold text-slate-900">{g.name}</div>
                            <div className="text-[11px] text-slate-500">{g.subject} • {g.members_count || 1} members • {g.messagesCount || 0} msgs</div>
                          </div>
                          <button
                            onClick={async () => {
                              await fetch(`/api/community/groups/${g.id}`, { method: 'DELETE' });
                              setStudyGroupsList(prev => prev.filter(x => x.id !== g.id));
                              showToast('Study group deleted');
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                            title="Delete Group"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900">Public Doubts Feed ({communityPostsList.length})</h3>
                  </div>
                  {communityPostsList.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No doubts posted yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-80 overflow-y-auto">
                      {communityPostsList.map(p => (
                        <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate">{p.title}</div>
                            <div className="text-[11px] text-slate-500">{p.subject} • By {p.author} • {p.repliesCount || 0} replies</div>
                          </div>
                          <button
                            onClick={async () => {
                              await fetch(`/api/community/${p.id}`, { method: 'DELETE' });
                              setCommunityPostsList(prev => prev.filter(x => x.id !== p.id));
                              showToast('Doubt post removed');
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg shrink-0"
                            title="Delete Doubt"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Recent NCERT Test Attempts & Newsletter Subscribers */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900">Recent Student NCERT Test Attempts ({ncertAttemptsList.length})</h3>
                  {ncertAttemptsList.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No NCERT chapter tests submitted yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                      {ncertAttemptsList.slice(0, 20).map(att => (
                        <div key={att.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-slate-900">{att.user_name || att.user_email} • Class {att.class_num} {att.subject}</div>
                            <div className="text-[11px] text-slate-500">{att.chapter_title} ({att.level.toUpperCase()})</div>
                          </div>
                          <span className="font-extrabold text-[#0F766E]">{att.score}/{att.total_questions} ({att.accuracy_pct}%)</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900">Newsletter Subscribers ({newsletterSubscribers.length})</h3>
                  {newsletterSubscribers.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No subscribers yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                      {newsletterSubscribers.map(sub => (
                        <div key={sub.id} className="py-2.5 flex items-center justify-between">
                          <span className="font-bold text-slate-800">{sub.email}</span>
                          <span className="text-[11px] text-slate-400">{String(sub.created_at || '').split(' ')[0]}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Reviews Moderation & Mentor Subscriptions */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900">
                    Reviews Moderation ({(adminReviews.noteReviews?.length || 0) + (adminReviews.mentorReviews?.length || 0)})
                  </h3>
                  {[...(adminReviews.mentorReviews || []), ...(adminReviews.noteReviews || [])].length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No student reviews submitted yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                      {[...(adminReviews.mentorReviews || []), ...(adminReviews.noteReviews || [])].map(rev => (
                        <div key={rev.id} className="py-2.5 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate">
                              [{rev.reviewType.toUpperCase()}] {rev.target_title || 'Item'} — {rev.rating} ★
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">{rev.user_name}: "{rev.comment}"</div>
                          </div>
                          <button
                            onClick={async () => {
                              await fetch(`/api/admin/reviews/${rev.reviewType}/${rev.id}`, { method: 'DELETE' });
                              setAdminReviews(prev => ({
                                noteReviews: rev.reviewType === 'note' ? prev.noteReviews.filter(x => x.id !== rev.id) : prev.noteReviews,
                                mentorReviews: rev.reviewType === 'mentor' ? prev.mentorReviews.filter(x => x.id !== rev.id) : prev.mentorReviews
                              }));
                              showToast('Review deleted & rating updated');
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg shrink-0"
                            title="Delete Review"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900">Mentor Lead Subscriptions ({adminSubscriptions.length})</h3>
                  {adminSubscriptions.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No paid/upgraded mentor subscriptions yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                      {adminSubscriptions.map(sub => (
                        <div key={sub.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-slate-900">{sub.mentor_email}</div>
                            <div className="text-[11px] text-slate-500">{sub.plan_name} • ₹{sub.price} • {sub.status}</div>
                          </div>
                          <span className="text-[11px] font-bold text-[#0F766E]">
                            {sub.leads_limit >= 9999 ? 'Unlimited' : `${sub.leads_limit} Leads`}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 8C: MOVING HERO BANNERS & SAATHI STORE */}
          {activeMenu === 'Hero & Store' && (
            <div className="space-y-6 animate-in fade-in">
              {/* Hero Banners Control */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Homepage Moving Hero Banners</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Add, pause, or remove moving carousel slides shown at the top of the Student Website.
                  </p>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!bnrTitle.trim()) return;
                    const res = await fetch('/api/hero-banners', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        title: bnrTitle,
                        subtitle: bnrSubtitle,
                        badge: bnrBadge,
                        ctaText: bnrCtaText,
                        ctaPage: bnrCtaPage,
                        imageUrl: bnrImageUrl
                      })
                    });
                    const data = await res.json();
                    if (res.ok && data.banner) {
                      setHeroBannersList(prev => [data.banner, ...prev]);
                      setBnrTitle('');
                      setBnrSubtitle('');
                      setBnrImageUrl('');
                      showToast('Hero banner published to Student Homepage!');
                    }
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <input
                    type="text"
                    required
                    placeholder="Banner Headline *"
                    value={bnrTitle}
                    onChange={(e) => setBnrTitle(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Subtitle / Offer details"
                    value={bnrSubtitle}
                    onChange={(e) => setBnrSubtitle(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Badge (e.g. NEET 2026)"
                    value={bnrBadge}
                    onChange={(e) => setBnrBadge(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Button Text (e.g. Explore Now)"
                    value={bnrCtaText}
                    onChange={(e) => setBnrCtaText(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <select
                    value={bnrCtaPage}
                    onChange={(e) => setBnrCtaPage(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold"
                  >
                    <option value="mentors">Link to: 1-on-1 Mentors</option>
                    <option value="store">Link to: Saathi Store</option>
                    <option value="ncert">Link to: NCERT Hub</option>
                    <option value="notes">Link to: Notes Marketplace</option>
                    <option value="pyqs">Link to: PYQs</option>
                    <option value="current-affairs">Link to: News</option>
                  </select>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      placeholder="Image URL (optional)"
                      value={bnrImageUrl}
                      onChange={(e) => setBnrImageUrl(e.target.value)}
                      className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl"
                    />
                    <button type="submit" className="px-4 py-2 bg-[#5A4BDA] text-white font-bold rounded-xl shrink-0">
                      + Add Slide
                    </button>
                  </div>
                </form>

                {heroBannersList.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-400">
                    Using built-in default slides until you add custom Hero Banners above.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs">
                    {heroBannersList.map(b => (
                      <div key={b.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold bg-zinc-900 text-white px-2 py-0.5 rounded">{b.badge}</span>
                            <span className="font-bold text-slate-900">{b.title}</span>
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">{b.subtitle} • CTA: {b.cta_text} → {b.cta_page}</div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={async () => {
                              const next = b.is_active ? 0 : 1;
                              await fetch(`/api/hero-banners/${b.id}`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ is_active: next })
                              });
                              setHeroBannersList(prev => prev.map(x => x.id === b.id ? { ...x, is_active: next } : x));
                            }}
                            className={`px-3 py-1 rounded-lg font-bold ${b.is_active ? 'bg-teal-50 text-[#0F766E]' : 'bg-slate-100 text-slate-500'}`}
                          >
                            {b.is_active ? 'Active' : 'Paused'}
                          </button>
                          <button
                            onClick={async () => {
                              await fetch(`/api/hero-banners/${b.id}`, { method: 'DELETE' });
                              setHeroBannersList(prev => prev.filter(x => x.id !== b.id));
                              showToast('Banner removed');
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Saathi Store Management */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Saathi Store Inventory (NEW &amp; USED Stationery)</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Add official stationery items or moderate student-listed NEW and USED items.
                  </p>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!stTitle.trim() || stPrice === '') return;
                    const res = await fetch('/api/store/items', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        title: stTitle,
                        category: stCategory,
                        condition: stCondition,
                        price: stPrice,
                        imageUrl: stImageUrl,
                        sellerName: 'StudySaathi Official Store',
                        sellerRole: 'Admin'
                      })
                    });
                    const data = await res.json();
                    if (res.ok && data.item) {
                      setStoreItemsList(prev => [data.item, ...prev]);
                      setStTitle('');
                      setStPrice('');
                      setStImageUrl('');
                      showToast(data.message);
                    }
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <input
                    type="text"
                    required
                    placeholder="Stationery Name *"
                    value={stTitle}
                    onChange={(e) => setStTitle(e.target.value)}
                    className="lg:col-span-2 px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <select
                    value={stCategory}
                    onChange={(e) => setStCategory(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold"
                  >
                    <option value="Paper Stationery">Paper Stationery</option>
                    <option value="Writing Essentials">Writing Essentials</option>
                    <option value="Gadgets & Accessories">Gadgets &amp; Accessories</option>
                    <option value="Answer Sheets">Answer Sheets</option>
                    <option value="Best Deal Combos">Best Deal Combos</option>
                  </select>
                  <select
                    value={stCondition}
                    onChange={(e) => setStCondition(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold"
                  >
                    <option value="NEW">NEW ITEM</option>
                    <option value="USED">USED ITEM</option>
                  </select>
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="Price (₹) *"
                    value={stPrice}
                    onChange={(e) => setStPrice(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <button type="submit" className="px-4 py-2 bg-[#5A4BDA] text-white font-bold rounded-xl">
                    + Add Item
                  </button>
                </form>

                {storeItemsList.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">No stationery items in Saathi Store yet.</div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs max-h-96 overflow-y-auto">
                    {storeItemsList.map(it => (
                      <div key={it.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded ${it.condition === 'USED' ? 'bg-[#0F766E] text-white' : 'bg-[#5A4BDA] text-white'}`}>
                            {it.condition}
                          </span>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate">{it.title}</div>
                            <div className="text-[11px] text-slate-500">{it.category} • ₹{it.price} • By {it.seller_name}</div>
                          </div>
                        </div>
                        <button
                          onClick={async () => {
                            await fetch(`/api/store/items/${it.id}`, { method: 'DELETE' });
                            setStoreItemsList(prev => prev.filter(x => x.id !== it.id));
                            showToast('Store item deleted');
                          }}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SECTION 8: NEWS */}
          {activeMenu === 'News' && (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-6 animate-in fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">News Publishing Desk</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Publish official Admin news, media briefs, and manage community posts</p>
                </div>
                <button
                  onClick={() => setActiveModal('addCa')}
                  className="bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold text-xs px-4 py-2 rounded-xl transition flex items-center gap-1.5 shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Publish Article</span>
                </button>
              </div>

              {currentAffairsList.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                  No News articles published yet.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 text-xs">
                  {currentAffairsList.map(a => (
                    <div key={a.id} className="py-3.5 flex items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] bg-zinc-900 text-white font-bold px-2 py-0.5 rounded">{a.category}</span>
                          <span className="text-slate-400">{a.date}</span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 mt-1">{a.title}</h4>
                        <p className="text-slate-500 mt-0.5 line-clamp-1">{a.excerpt}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-semibold text-[#5A4BDA]">Published</span>
                        <button
                          onClick={() => handleDeleteCa(a.id)}
                          className="p-1.5 text-slate-400 hover:text-black rounded-lg"
                          title="Delete Article"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </div>
          )}

          {/* SECTION 8D: MENTOR & STUDENT SUBSCRIPTIONS + REVIEWS MODERATION */}
          {activeMenu === 'Subscriptions' && (
            <div className="space-y-6 animate-in fade-in">
              {/* Create Plan */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Mentor &amp; Student Subscription Plans</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Create, pause, or update UrbanPro-style Mentor Lead Plans and Student Class Pass Subscriptions.
                  </p>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!planName.trim()) return;
                    const res = await fetch('/api/admin/subscription-plans', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        audience: planAudience,
                        name: planName,
                        price: planPrice || 0,
                        benefitLimit: planLimit || 5,
                        badge: planBadge,
                        features: planFeatures
                      })
                    });
                    const data = await res.json();
                    if (res.ok && data.plan) {
                      setAdminPlans(prev => [...prev, data.plan]);
                      setPlanName('');
                      setPlanPrice('');
                      setPlanFeatures('');
                      showToast(`Created ${data.plan.audience} plan "${data.plan.name}"`);
                    }
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <select
                    value={planAudience}
                    onChange={(e) => setPlanAudience(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold"
                  >
                    <option value="mentor">Mentor Plan</option>
                    <option value="student">Student Class Pass</option>
                  </select>
                  <input
                    type="text"
                    required
                    placeholder="Plan Name *"
                    value={planName}
                    onChange={(e) => setPlanName(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Price ₹ (0=Free)"
                    value={planPrice}
                    onChange={(e) => setPlanPrice(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="number"
                    min="1"
                    placeholder={planAudience === 'mentor' ? 'Leads Limit' : 'Classes Limit'}
                    value={planLimit}
                    onChange={(e) => setPlanLimit(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Features (1 per line)"
                    value={planFeatures}
                    onChange={(e) => setPlanFeatures(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <button type="submit" className="px-4 py-2 bg-[#5A4BDA] text-white font-bold rounded-xl">
                    + Create Plan
                  </button>
                </form>

                {/* Existing Plans List */}
                <div className="divide-y divide-slate-100 text-xs">
                  {adminPlans.map(pl => (
                    <div key={pl.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${pl.audience === 'mentor' ? 'bg-zinc-900 text-white' : 'bg-[#5A4BDA] text-white'}`}>
                            {pl.audience}
                          </span>
                          <span className="font-bold text-slate-900">{pl.name}</span>
                          <span className="font-black text-[#0F766E]">{pl.price === 0 ? 'FREE' : `₹${pl.price}/mo`}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          Limit: {pl.leadsLimit >= 9999 ? 'Unlimited' : pl.leadsLimit} {pl.audience === 'mentor' ? 'Leads' : 'Classes'} • {(pl.features || []).join(' • ')}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={async () => {
                            const next = !pl.isActive;
                            await fetch(`/api/admin/subscription-plans/${pl.id}`, {
                              method: 'PUT',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ isActive: next })
                            });
                            setAdminPlans(prev => prev.map(x => x.id === pl.id ? { ...x, isActive: next } : x));
                          }}
                          className={`px-3 py-1 rounded-lg font-bold ${pl.isActive ? 'bg-teal-50 text-[#0F766E]' : 'bg-slate-100 text-slate-500'}`}
                        >
                          {pl.isActive ? 'Active' : 'Paused'}
                        </button>
                        <button
                          onClick={async () => {
                            await fetch(`/api/admin/subscription-plans/${pl.id}`, { method: 'DELETE' });
                            setAdminPlans(prev => prev.filter(x => x.id !== pl.id));
                            showToast('Plan deleted');
                          }}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Active Subscribers (Mentors & Students) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900">Mentor Subscriptions ({adminSubscriptions.length})</h3>
                  {adminSubscriptions.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No mentor subscriptions yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                      {adminSubscriptions.map(sub => (
                        <div key={sub.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-slate-900">{sub.mentor_email}</div>
                            <div className="text-[11px] text-slate-500">{sub.plan_name} • ₹{sub.price} • {sub.status}</div>
                          </div>
                          <button
                            onClick={async () => {
                              const nextStatus = sub.status === 'active' ? 'cancelled' : 'active';
                              await fetch(`/api/admin/subscriptions/mentor/${sub.id}/status`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ status: nextStatus })
                              });
                              setAdminSubscriptions(prev => prev.map(x => x.id === sub.id ? { ...x, status: nextStatus } : x));
                            }}
                            className={`px-2.5 py-1 rounded-lg font-bold text-[10px] ${sub.status === 'active' ? 'bg-teal-50 text-[#0F766E]' : 'bg-rose-50 text-rose-600'}`}
                          >
                            {sub.status === 'active' ? 'Active (Cancel)' : 'Cancelled (Activate)'}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900">Student Class Passes ({adminStudentSubs.length})</h3>
                  {adminStudentSubs.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No student class passes yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                      {adminStudentSubs.map(sub => (
                        <div key={sub.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-slate-900">{sub.student_name || sub.student_email}</div>
                            <div className="text-[11px] text-slate-500">{sub.plan_name} • ₹{sub.price} • {sub.status}</div>
                          </div>
                          <button
                            onClick={async () => {
                              const nextStatus = sub.status === 'active' ? 'cancelled' : 'active';
                              await fetch(`/api/admin/subscriptions/student/${sub.id}/status`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ status: nextStatus })
                              });
                              setAdminStudentSubs(prev => prev.map(x => x.id === sub.id ? { ...x, status: nextStatus } : x));
                            }}
                            className={`px-2.5 py-1 rounded-lg font-bold text-[10px] ${sub.status === 'active' ? 'bg-teal-50 text-[#0F766E]' : 'bg-rose-50 text-rose-600'}`}
                          >
                            {sub.status === 'active' ? 'Active (Cancel)' : 'Cancelled (Activate)'}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Reviews Moderation */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                <h3 className="text-base font-bold text-slate-900">
                  Student Reviews Moderation ({(adminReviews.noteReviews?.length || 0) + (adminReviews.mentorReviews?.length || 0)})
                </h3>
                {[...(adminReviews.mentorReviews || []), ...(adminReviews.noteReviews || [])].length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-400">No student reviews submitted yet.</div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                    {[...(adminReviews.mentorReviews || []), ...(adminReviews.noteReviews || [])].map(rev => (
                      <div key={rev.id} className="py-2.5 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 truncate">
                            [{rev.reviewType.toUpperCase()}] {rev.target_title || 'Item'} — {rev.rating} ★
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">{rev.user_name}: "{rev.comment}"</div>
                        </div>
                        <button
                          onClick={async () => {
                            await fetch(`/api/admin/reviews/${rev.reviewType}/${rev.id}`, { method: 'DELETE' });
                            setAdminReviews(prev => ({
                              noteReviews: rev.reviewType === 'note' ? prev.noteReviews.filter(x => x.id !== rev.id) : prev.noteReviews,
                              mentorReviews: rev.reviewType === 'mentor' ? prev.mentorReviews.filter(x => x.id !== rev.id) : prev.mentorReviews
                            }));
                            showToast('Review deleted & rating updated');
                          }}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SECTION 8B: COMMUNITY, STUDY GROUPS, NCERT PROGRESS & PLATFORM RULES */}
          {activeMenu === 'Community & Rules' && (
            <div className="space-y-6 animate-in fade-in">
              {/* Platform Rules Control */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Admin Feature Controls &amp; Platform Rules</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Control what students and visitors can post across Doubts, Study Groups, and News.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  {[
                    { key: 'allow_student_doubts', label: 'Allow Posting Doubts', desc: 'Students can post public doubts in Study Community' },
                    { key: 'allow_student_study_groups', label: 'Allow Study Groups & Chat', desc: 'Students can create & chat in study groups' },
                    { key: 'allow_student_news_post', label: 'Allow Public News Posts', desc: 'Students & mentors can publish to News' }
                  ].map(rule => {
                    const enabled = systemSettings[rule.key] !== 'false';
                    return (
                      <div key={rule.key} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between gap-3">
                        <div>
                          <div className="font-bold text-slate-900">{rule.label}</div>
                          <p className="text-[11px] text-slate-500 mt-1">{rule.desc}</p>
                        </div>
                        <button
                          onClick={async () => {
                            const nextVal = enabled ? 'false' : 'true';
                            await fetch('/api/admin/settings', {
                              method: 'PUT',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ [rule.key]: nextVal })
                            });
                            setSystemSettings(prev => ({ ...prev, [rule.key]: nextVal }));
                            showToast(`${rule.label} ${nextVal === 'true' ? 'enabled' : 'disabled'}`);
                          }}
                          className={`px-3.5 py-2 rounded-xl font-bold transition ${
                            enabled ? 'bg-[#0F766E] text-white' : 'bg-rose-600 text-white'
                          }`}
                        >
                          {enabled ? 'Enabled (Click to Pause)' : 'Paused (Click to Enable)'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Study Groups & Public Doubts Moderation */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900">Student Study Groups ({studyGroupsList.length})</h3>
                  </div>
                  {studyGroupsList.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No study groups created yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-80 overflow-y-auto">
                      {studyGroupsList.map(g => (
                        <div key={g.id} className="py-3 flex items-center justify-between gap-3">
                          <div>
                            <div className="font-bold text-slate-900">{g.name}</div>
                            <div className="text-[11px] text-slate-500">{g.subject} • {g.members_count || 1} members • {g.messagesCount || 0} msgs</div>
                          </div>
                          <button
                            onClick={async () => {
                              await fetch(`/api/community/groups/${g.id}`, { method: 'DELETE' });
                              setStudyGroupsList(prev => prev.filter(x => x.id !== g.id));
                              showToast('Study group deleted');
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                            title="Delete Group"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900">Public Doubts Feed ({communityPostsList.length})</h3>
                  </div>
                  {communityPostsList.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No doubts posted yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-80 overflow-y-auto">
                      {communityPostsList.map(p => (
                        <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate">{p.title}</div>
                            <div className="text-[11px] text-slate-500">{p.subject} • By {p.author} • {p.repliesCount || 0} replies</div>
                          </div>
                          <button
                            onClick={async () => {
                              await fetch(`/api/community/${p.id}`, { method: 'DELETE' });
                              setCommunityPostsList(prev => prev.filter(x => x.id !== p.id));
                              showToast('Doubt post removed');
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg shrink-0"
                            title="Delete Doubt"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Recent NCERT Test Attempts & Newsletter Subscribers */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900">Recent Student NCERT Test Attempts ({ncertAttemptsList.length})</h3>
                  {ncertAttemptsList.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No NCERT chapter tests submitted yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                      {ncertAttemptsList.slice(0, 20).map(att => (
                        <div key={att.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-slate-900">{att.user_name || att.user_email} • Class {att.class_num} {att.subject}</div>
                            <div className="text-[11px] text-slate-500">{att.chapter_title} ({att.level.toUpperCase()})</div>
                          </div>
                          <span className="font-extrabold text-[#0F766E]">{att.score}/{att.total_questions} ({att.accuracy_pct}%)</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900">Newsletter Subscribers ({newsletterSubscribers.length})</h3>
                  {newsletterSubscribers.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No subscribers yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                      {newsletterSubscribers.map(sub => (
                        <div key={sub.id} className="py-2.5 flex items-center justify-between">
                          <span className="font-bold text-slate-800">{sub.email}</span>
                          <span className="text-[11px] text-slate-400">{String(sub.created_at || '').split(' ')[0]}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Reviews Moderation & Mentor Subscriptions */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900">
                    Reviews Moderation ({(adminReviews.noteReviews?.length || 0) + (adminReviews.mentorReviews?.length || 0)})
                  </h3>
                  {[...(adminReviews.mentorReviews || []), ...(adminReviews.noteReviews || [])].length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No student reviews submitted yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                      {[...(adminReviews.mentorReviews || []), ...(adminReviews.noteReviews || [])].map(rev => (
                        <div key={rev.id} className="py-2.5 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate">
                              [{rev.reviewType.toUpperCase()}] {rev.target_title || 'Item'} — {rev.rating} ★
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">{rev.user_name}: "{rev.comment}"</div>
                          </div>
                          <button
                            onClick={async () => {
                              await fetch(`/api/admin/reviews/${rev.reviewType}/${rev.id}`, { method: 'DELETE' });
                              setAdminReviews(prev => ({
                                noteReviews: rev.reviewType === 'note' ? prev.noteReviews.filter(x => x.id !== rev.id) : prev.noteReviews,
                                mentorReviews: rev.reviewType === 'mentor' ? prev.mentorReviews.filter(x => x.id !== rev.id) : prev.mentorReviews
                              }));
                              showToast('Review deleted & rating updated');
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg shrink-0"
                            title="Delete Review"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900">Mentor Lead Subscriptions ({adminSubscriptions.length})</h3>
                  {adminSubscriptions.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No paid/upgraded mentor subscriptions yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                      {adminSubscriptions.map(sub => (
                        <div key={sub.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-slate-900">{sub.mentor_email}</div>
                            <div className="text-[11px] text-slate-500">{sub.plan_name} • ₹{sub.price} • {sub.status}</div>
                          </div>
                          <span className="text-[11px] font-bold text-[#0F766E]">
                            {sub.leads_limit >= 9999 ? 'Unlimited' : `${sub.leads_limit} Leads`}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 8C: MOVING HERO BANNERS & SAATHI STORE */}
          {activeMenu === 'Hero & Store' && (
            <div className="space-y-6 animate-in fade-in">
              {/* Hero Banners Control */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Homepage Moving Hero Banners</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Add, pause, or remove moving carousel slides shown at the top of the Student Website.
                  </p>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!bnrTitle.trim()) return;
                    const res = await fetch('/api/hero-banners', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        title: bnrTitle,
                        subtitle: bnrSubtitle,
                        badge: bnrBadge,
                        ctaText: bnrCtaText,
                        ctaPage: bnrCtaPage,
                        imageUrl: bnrImageUrl
                      })
                    });
                    const data = await res.json();
                    if (res.ok && data.banner) {
                      setHeroBannersList(prev => [data.banner, ...prev]);
                      setBnrTitle('');
                      setBnrSubtitle('');
                      setBnrImageUrl('');
                      showToast('Hero banner published to Student Homepage!');
                    }
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <input
                    type="text"
                    required
                    placeholder="Banner Headline *"
                    value={bnrTitle}
                    onChange={(e) => setBnrTitle(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Subtitle / Offer details"
                    value={bnrSubtitle}
                    onChange={(e) => setBnrSubtitle(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Badge (e.g. NEET 2026)"
                    value={bnrBadge}
                    onChange={(e) => setBnrBadge(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Button Text (e.g. Explore Now)"
                    value={bnrCtaText}
                    onChange={(e) => setBnrCtaText(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <select
                    value={bnrCtaPage}
                    onChange={(e) => setBnrCtaPage(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold"
                  >
                    <option value="mentors">Link to: 1-on-1 Mentors</option>
                    <option value="store">Link to: Saathi Store</option>
                    <option value="ncert">Link to: NCERT Hub</option>
                    <option value="notes">Link to: Notes Marketplace</option>
                    <option value="pyqs">Link to: PYQs</option>
                    <option value="current-affairs">Link to: News</option>
                  </select>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      placeholder="Image URL (optional)"
                      value={bnrImageUrl}
                      onChange={(e) => setBnrImageUrl(e.target.value)}
                      className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl"
                    />
                    <button type="submit" className="px-4 py-2 bg-[#5A4BDA] text-white font-bold rounded-xl shrink-0">
                      + Add Slide
                    </button>
                  </div>
                </form>

                {heroBannersList.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-400">
                    Using built-in default slides until you add custom Hero Banners above.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs">
                    {heroBannersList.map(b => (
                      <div key={b.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold bg-zinc-900 text-white px-2 py-0.5 rounded">{b.badge}</span>
                            <span className="font-bold text-slate-900">{b.title}</span>
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">{b.subtitle} • CTA: {b.cta_text} → {b.cta_page}</div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={async () => {
                              const next = b.is_active ? 0 : 1;
                              await fetch(`/api/hero-banners/${b.id}`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ is_active: next })
                              });
                              setHeroBannersList(prev => prev.map(x => x.id === b.id ? { ...x, is_active: next } : x));
                            }}
                            className={`px-3 py-1 rounded-lg font-bold ${b.is_active ? 'bg-teal-50 text-[#0F766E]' : 'bg-slate-100 text-slate-500'}`}
                          >
                            {b.is_active ? 'Active' : 'Paused'}
                          </button>
                          <button
                            onClick={async () => {
                              await fetch(`/api/hero-banners/${b.id}`, { method: 'DELETE' });
                              setHeroBannersList(prev => prev.filter(x => x.id !== b.id));
                              showToast('Banner removed');
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Saathi Store Management */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Saathi Store Inventory (NEW &amp; USED Stationery)</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Add official stationery items or moderate student-listed NEW and USED items.
                  </p>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!stTitle.trim() || stPrice === '') return;
                    const res = await fetch('/api/store/items', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        title: stTitle,
                        category: stCategory,
                        condition: stCondition,
                        price: stPrice,
                        imageUrl: stImageUrl,
                        sellerName: 'StudySaathi Official Store',
                        sellerRole: 'Admin'
                      })
                    });
                    const data = await res.json();
                    if (res.ok && data.item) {
                      setStoreItemsList(prev => [data.item, ...prev]);
                      setStTitle('');
                      setStPrice('');
                      setStImageUrl('');
                      showToast(data.message);
                    }
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <input
                    type="text"
                    required
                    placeholder="Stationery Name *"
                    value={stTitle}
                    onChange={(e) => setStTitle(e.target.value)}
                    className="lg:col-span-2 px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <select
                    value={stCategory}
                    onChange={(e) => setStCategory(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold"
                  >
                    <option value="Paper Stationery">Paper Stationery</option>
                    <option value="Writing Essentials">Writing Essentials</option>
                    <option value="Gadgets & Accessories">Gadgets &amp; Accessories</option>
                    <option value="Answer Sheets">Answer Sheets</option>
                    <option value="Best Deal Combos">Best Deal Combos</option>
                  </select>
                  <select
                    value={stCondition}
                    onChange={(e) => setStCondition(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold"
                  >
                    <option value="NEW">NEW ITEM</option>
                    <option value="USED">USED ITEM</option>
                  </select>
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="Price (₹) *"
                    value={stPrice}
                    onChange={(e) => setStPrice(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <button type="submit" className="px-4 py-2 bg-[#5A4BDA] text-white font-bold rounded-xl">
                    + Add Item
                  </button>
                </form>

                {storeItemsList.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">No stationery items in Saathi Store yet.</div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs max-h-96 overflow-y-auto">
                    {storeItemsList.map(it => (
                      <div key={it.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded ${it.condition === 'USED' ? 'bg-[#0F766E] text-white' : 'bg-[#5A4BDA] text-white'}`}>
                            {it.condition}
                          </span>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate">{it.title}</div>
                            <div className="text-[11px] text-slate-500">{it.category} • ₹{it.price} • By {it.seller_name}</div>
                          </div>
                        </div>
                        <button
                          onClick={async () => {
                            await fetch(`/api/store/items/${it.id}`, { method: 'DELETE' });
                            setStoreItemsList(prev => prev.filter(x => x.id !== it.id));
                            showToast('Store item deleted');
                          }}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SECTION 9: PYQS BANK */}
          {activeMenu === 'PYQs' && (
            <div className="space-y-6 animate-in fade-in">
              {/* Admin PYQ Categories Manager */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">PYQ Categories &amp; Folder Controls</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Create, enable/disable, or delete PYQ folders shown on the Student PYQ Portal.
                  </p>
                </div>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newPyqCatName.trim()) return;
                    const res = await fetch('/api/admin/pyq-categories', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ name: newPyqCatName.trim(), trackGroup: newPyqCatTrack })
                    });
                    const data = await res.json();
                    if (res.ok && data.success) {
                      showToast('PYQ Category added!');
                      setNewPyqCatName('');
                      loadAllAdminData();
                    } else {
                      showToast(data.error || 'Could not add category', 'error');
                    }
                  }}
                  className="flex flex-wrap gap-2 text-xs"
                >
                  <input
                    type="text"
                    required
                    placeholder="New Category / Course Folder (e.g. BCA, MSc Physics, CLAT)"
                    value={newPyqCatName}
                    onChange={(e) => setNewPyqCatName(e.target.value)}
                    className="flex-1 min-w-[200px] px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  />
                  <select
                    value={newPyqCatTrack}
                    onChange={(e) => setNewPyqCatTrack(e.target.value)}
                    className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold outline-none"
                  >
                    <option value="School & Boards">School &amp; Boards</option>
                    <option value="JEE & NEET">JEE &amp; NEET</option>
                    <option value="Govt & Civil Services">Govt &amp; Civil Services</option>
                    <option value="PG & Masters">PG &amp; Masters</option>
                  </select>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-black text-white font-bold rounded-xl hover:bg-zinc-800 transition"
                  >
                    + Add Folder
                  </button>
                </form>

                <div className="flex flex-wrap gap-2">
                  {pyqCategories.map((cat) => (
                    <div
                      key={cat.id}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold ${
                        cat.is_active ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-100 border-slate-200 text-slate-400 line-through'
                      }`}
                    >
                      <span>{cat.name}</span>
                      <span className="text-[10px] text-slate-400">({cat.track_group})</span>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/pyq-categories/${cat.id}`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ isActive: !cat.is_active })
                          });
                          loadAllAdminData();
                        }}
                        className="text-[10px] text-[#5A4BDA] hover:underline"
                      >
                        {cat.is_active ? 'Hide' : 'Show'}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/pyq-categories/${cat.id}`, { method: 'DELETE' });
                          loadAllAdminData();
                        }}
                        className="text-red-500 hover:text-red-700"
                        title="Delete Category"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">PYQ Question Paper PDF Repository</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Upload Free, Subscription-Locked, or Paid PYQ PDFs by exam, year, and subject</p>
                </div>
                <button
                  onClick={() => setActiveModal('addPyq')}
                  className="bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold text-xs px-4 py-2 rounded-xl transition flex items-center gap-1.5 shadow-xs"
                >
                  <Upload className="w-4 h-4" />
                  <span>Upload PYQ PDF</span>
                </button>
              </div>

              {pyqsList.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                  No Previous Year Question Paper PDFs uploaded yet. Click "Upload PYQ PDF" to add one.
                </div>
              ) : (
                <div className="space-y-3">
                  {pyqsList.map(q => (
                    <div key={q.id} className="p-4 rounded-2xl border border-slate-200 space-y-2 text-xs bg-slate-50/40 flex items-start justify-between gap-3">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold">
                          <span className="bg-zinc-900 text-white px-2 py-0.5 rounded uppercase">{q.exam} • {q.stage} • {q.year}</span>
                          <span className={`px-2 py-0.5 rounded uppercase ${
                            q.accessType === 'subscription'
                              ? 'bg-indigo-100 text-[#5A4BDA]'
                              : Number(q.price || 0) > 0
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-700'
                          }`}>
                            {q.accessType === 'subscription' ? 'Subscription Locked' : Number(q.price || 0) > 0 ? `Paid ₹${q.price}` : 'Free (₹0)'}
                          </span>
                          <span className="text-slate-500">• {q.subject}</span>
                          {q.fileSize && <span className="bg-indigo-50 text-[#5A4BDA] px-2 py-0.5 rounded">{q.fileSize}</span>}
                        </div>
                        <p className="font-bold text-sm text-slate-900">{q.title || q.question}</p>
                        {q.explanation && <p className="text-slate-500">{q.explanation}</p>}
                        <div className="pt-1">
                          <a
                            href={`/api/pyqs/${q.id}/download`}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#5A4BDA] hover:underline"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download Question Paper PDF</span>
                          </a>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeletePyq(q.id)}
                        className="p-1.5 text-slate-400 hover:text-black rounded-lg shrink-0"
                        title="Delete PYQ Paper"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              </div>
            </div>
          )}

          {/* SECTION 8D: MENTOR & STUDENT SUBSCRIPTIONS + REVIEWS MODERATION */}
          {activeMenu === 'Subscriptions' && (
            <div className="space-y-6 animate-in fade-in">
              {/* Create Plan */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Mentor &amp; Student Subscription Plans</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Create, pause, or update UrbanPro-style Mentor Lead Plans and Student Class Pass Subscriptions.
                  </p>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!planName.trim()) return;
                    const res = await fetch('/api/admin/subscription-plans', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        audience: planAudience,
                        name: planName,
                        price: planPrice || 0,
                        benefitLimit: planLimit || 5,
                        badge: planBadge,
                        features: planFeatures
                      })
                    });
                    const data = await res.json();
                    if (res.ok && data.plan) {
                      setAdminPlans(prev => [...prev, data.plan]);
                      setPlanName('');
                      setPlanPrice('');
                      setPlanFeatures('');
                      showToast(`Created ${data.plan.audience} plan "${data.plan.name}"`);
                    }
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <select
                    value={planAudience}
                    onChange={(e) => setPlanAudience(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold"
                  >
                    <option value="mentor">Mentor Plan</option>
                    <option value="student">Student Class Pass</option>
                  </select>
                  <input
                    type="text"
                    required
                    placeholder="Plan Name *"
                    value={planName}
                    onChange={(e) => setPlanName(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Price ₹ (0=Free)"
                    value={planPrice}
                    onChange={(e) => setPlanPrice(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="number"
                    min="1"
                    placeholder={planAudience === 'mentor' ? 'Leads Limit' : 'Classes Limit'}
                    value={planLimit}
                    onChange={(e) => setPlanLimit(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Features (1 per line)"
                    value={planFeatures}
                    onChange={(e) => setPlanFeatures(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <button type="submit" className="px-4 py-2 bg-[#5A4BDA] text-white font-bold rounded-xl">
                    + Create Plan
                  </button>
                </form>

                {/* Existing Plans List */}
                <div className="divide-y divide-slate-100 text-xs">
                  {adminPlans.map(pl => (
                    <div key={pl.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${pl.audience === 'mentor' ? 'bg-zinc-900 text-white' : 'bg-[#5A4BDA] text-white'}`}>
                            {pl.audience}
                          </span>
                          <span className="font-bold text-slate-900">{pl.name}</span>
                          <span className="font-black text-[#0F766E]">{pl.price === 0 ? 'FREE' : `₹${pl.price}/mo`}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          Limit: {pl.leadsLimit >= 9999 ? 'Unlimited' : pl.leadsLimit} {pl.audience === 'mentor' ? 'Leads' : 'Classes'} • {(pl.features || []).join(' • ')}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={async () => {
                            const next = !pl.isActive;
                            await fetch(`/api/admin/subscription-plans/${pl.id}`, {
                              method: 'PUT',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ isActive: next })
                            });
                            setAdminPlans(prev => prev.map(x => x.id === pl.id ? { ...x, isActive: next } : x));
                          }}
                          className={`px-3 py-1 rounded-lg font-bold ${pl.isActive ? 'bg-teal-50 text-[#0F766E]' : 'bg-slate-100 text-slate-500'}`}
                        >
                          {pl.isActive ? 'Active' : 'Paused'}
                        </button>
                        <button
                          onClick={async () => {
                            await fetch(`/api/admin/subscription-plans/${pl.id}`, { method: 'DELETE' });
                            setAdminPlans(prev => prev.filter(x => x.id !== pl.id));
                            showToast('Plan deleted');
                          }}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Active Subscribers (Mentors & Students) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900">Mentor Subscriptions ({adminSubscriptions.length})</h3>
                  {adminSubscriptions.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No mentor subscriptions yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                      {adminSubscriptions.map(sub => (
                        <div key={sub.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-slate-900">{sub.mentor_email}</div>
                            <div className="text-[11px] text-slate-500">{sub.plan_name} • ₹{sub.price} • {sub.status}</div>
                          </div>
                          <button
                            onClick={async () => {
                              const nextStatus = sub.status === 'active' ? 'cancelled' : 'active';
                              await fetch(`/api/admin/subscriptions/mentor/${sub.id}/status`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ status: nextStatus })
                              });
                              setAdminSubscriptions(prev => prev.map(x => x.id === sub.id ? { ...x, status: nextStatus } : x));
                            }}
                            className={`px-2.5 py-1 rounded-lg font-bold text-[10px] ${sub.status === 'active' ? 'bg-teal-50 text-[#0F766E]' : 'bg-rose-50 text-rose-600'}`}
                          >
                            {sub.status === 'active' ? 'Active (Cancel)' : 'Cancelled (Activate)'}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900">Student Class Passes ({adminStudentSubs.length})</h3>
                  {adminStudentSubs.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No student class passes yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                      {adminStudentSubs.map(sub => (
                        <div key={sub.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-slate-900">{sub.student_name || sub.student_email}</div>
                            <div className="text-[11px] text-slate-500">{sub.plan_name} • ₹{sub.price} • {sub.status}</div>
                          </div>
                          <button
                            onClick={async () => {
                              const nextStatus = sub.status === 'active' ? 'cancelled' : 'active';
                              await fetch(`/api/admin/subscriptions/student/${sub.id}/status`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ status: nextStatus })
                              });
                              setAdminStudentSubs(prev => prev.map(x => x.id === sub.id ? { ...x, status: nextStatus } : x));
                            }}
                            className={`px-2.5 py-1 rounded-lg font-bold text-[10px] ${sub.status === 'active' ? 'bg-teal-50 text-[#0F766E]' : 'bg-rose-50 text-rose-600'}`}
                          >
                            {sub.status === 'active' ? 'Active (Cancel)' : 'Cancelled (Activate)'}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Reviews Moderation */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                <h3 className="text-base font-bold text-slate-900">
                  Student Reviews Moderation ({(adminReviews.noteReviews?.length || 0) + (adminReviews.mentorReviews?.length || 0)})
                </h3>
                {[...(adminReviews.mentorReviews || []), ...(adminReviews.noteReviews || [])].length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-400">No student reviews submitted yet.</div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                    {[...(adminReviews.mentorReviews || []), ...(adminReviews.noteReviews || [])].map(rev => (
                      <div key={rev.id} className="py-2.5 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 truncate">
                            [{rev.reviewType.toUpperCase()}] {rev.target_title || 'Item'} — {rev.rating} ★
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">{rev.user_name}: "{rev.comment}"</div>
                        </div>
                        <button
                          onClick={async () => {
                            await fetch(`/api/admin/reviews/${rev.reviewType}/${rev.id}`, { method: 'DELETE' });
                            setAdminReviews(prev => ({
                              noteReviews: rev.reviewType === 'note' ? prev.noteReviews.filter(x => x.id !== rev.id) : prev.noteReviews,
                              mentorReviews: rev.reviewType === 'mentor' ? prev.mentorReviews.filter(x => x.id !== rev.id) : prev.mentorReviews
                            }));
                            showToast('Review deleted & rating updated');
                          }}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SECTION 8B: COMMUNITY, STUDY GROUPS, NCERT PROGRESS & PLATFORM RULES */}
          {activeMenu === 'Community & Rules' && (
            <div className="space-y-6 animate-in fade-in">
              {/* Platform Rules Control */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Admin Feature Controls &amp; Platform Rules</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Control what students and visitors can post across Doubts, Study Groups, and News.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  {[
                    { key: 'allow_student_doubts', label: 'Allow Posting Doubts', desc: 'Students can post public doubts in Study Community' },
                    { key: 'allow_student_study_groups', label: 'Allow Study Groups & Chat', desc: 'Students can create & chat in study groups' },
                    { key: 'allow_student_news_post', label: 'Allow Public News Posts', desc: 'Students & mentors can publish to News' }
                  ].map(rule => {
                    const enabled = systemSettings[rule.key] !== 'false';
                    return (
                      <div key={rule.key} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between gap-3">
                        <div>
                          <div className="font-bold text-slate-900">{rule.label}</div>
                          <p className="text-[11px] text-slate-500 mt-1">{rule.desc}</p>
                        </div>
                        <button
                          onClick={async () => {
                            const nextVal = enabled ? 'false' : 'true';
                            await fetch('/api/admin/settings', {
                              method: 'PUT',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ [rule.key]: nextVal })
                            });
                            setSystemSettings(prev => ({ ...prev, [rule.key]: nextVal }));
                            showToast(`${rule.label} ${nextVal === 'true' ? 'enabled' : 'disabled'}`);
                          }}
                          className={`px-3.5 py-2 rounded-xl font-bold transition ${
                            enabled ? 'bg-[#0F766E] text-white' : 'bg-rose-600 text-white'
                          }`}
                        >
                          {enabled ? 'Enabled (Click to Pause)' : 'Paused (Click to Enable)'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Study Groups & Public Doubts Moderation */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900">Student Study Groups ({studyGroupsList.length})</h3>
                  </div>
                  {studyGroupsList.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No study groups created yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-80 overflow-y-auto">
                      {studyGroupsList.map(g => (
                        <div key={g.id} className="py-3 flex items-center justify-between gap-3">
                          <div>
                            <div className="font-bold text-slate-900">{g.name}</div>
                            <div className="text-[11px] text-slate-500">{g.subject} • {g.members_count || 1} members • {g.messagesCount || 0} msgs</div>
                          </div>
                          <button
                            onClick={async () => {
                              await fetch(`/api/community/groups/${g.id}`, { method: 'DELETE' });
                              setStudyGroupsList(prev => prev.filter(x => x.id !== g.id));
                              showToast('Study group deleted');
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                            title="Delete Group"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900">Public Doubts Feed ({communityPostsList.length})</h3>
                  </div>
                  {communityPostsList.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No doubts posted yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-80 overflow-y-auto">
                      {communityPostsList.map(p => (
                        <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate">{p.title}</div>
                            <div className="text-[11px] text-slate-500">{p.subject} • By {p.author} • {p.repliesCount || 0} replies</div>
                          </div>
                          <button
                            onClick={async () => {
                              await fetch(`/api/community/${p.id}`, { method: 'DELETE' });
                              setCommunityPostsList(prev => prev.filter(x => x.id !== p.id));
                              showToast('Doubt post removed');
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg shrink-0"
                            title="Delete Doubt"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Recent NCERT Test Attempts & Newsletter Subscribers */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900">Recent Student NCERT Test Attempts ({ncertAttemptsList.length})</h3>
                  {ncertAttemptsList.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No NCERT chapter tests submitted yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                      {ncertAttemptsList.slice(0, 20).map(att => (
                        <div key={att.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-slate-900">{att.user_name || att.user_email} • Class {att.class_num} {att.subject}</div>
                            <div className="text-[11px] text-slate-500">{att.chapter_title} ({att.level.toUpperCase()})</div>
                          </div>
                          <span className="font-extrabold text-[#0F766E]">{att.score}/{att.total_questions} ({att.accuracy_pct}%)</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900">Newsletter Subscribers ({newsletterSubscribers.length})</h3>
                  {newsletterSubscribers.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No subscribers yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                      {newsletterSubscribers.map(sub => (
                        <div key={sub.id} className="py-2.5 flex items-center justify-between">
                          <span className="font-bold text-slate-800">{sub.email}</span>
                          <span className="text-[11px] text-slate-400">{String(sub.created_at || '').split(' ')[0]}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Reviews Moderation & Mentor Subscriptions */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900">
                    Reviews Moderation ({(adminReviews.noteReviews?.length || 0) + (adminReviews.mentorReviews?.length || 0)})
                  </h3>
                  {[...(adminReviews.mentorReviews || []), ...(adminReviews.noteReviews || [])].length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No student reviews submitted yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                      {[...(adminReviews.mentorReviews || []), ...(adminReviews.noteReviews || [])].map(rev => (
                        <div key={rev.id} className="py-2.5 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate">
                              [{rev.reviewType.toUpperCase()}] {rev.target_title || 'Item'} — {rev.rating} ★
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">{rev.user_name}: "{rev.comment}"</div>
                          </div>
                          <button
                            onClick={async () => {
                              await fetch(`/api/admin/reviews/${rev.reviewType}/${rev.id}`, { method: 'DELETE' });
                              setAdminReviews(prev => ({
                                noteReviews: rev.reviewType === 'note' ? prev.noteReviews.filter(x => x.id !== rev.id) : prev.noteReviews,
                                mentorReviews: rev.reviewType === 'mentor' ? prev.mentorReviews.filter(x => x.id !== rev.id) : prev.mentorReviews
                              }));
                              showToast('Review deleted & rating updated');
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg shrink-0"
                            title="Delete Review"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900">Mentor Lead Subscriptions ({adminSubscriptions.length})</h3>
                  {adminSubscriptions.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No paid/upgraded mentor subscriptions yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                      {adminSubscriptions.map(sub => (
                        <div key={sub.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-slate-900">{sub.mentor_email}</div>
                            <div className="text-[11px] text-slate-500">{sub.plan_name} • ₹{sub.price} • {sub.status}</div>
                          </div>
                          <span className="text-[11px] font-bold text-[#0F766E]">
                            {sub.leads_limit >= 9999 ? 'Unlimited' : `${sub.leads_limit} Leads`}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 8C: MOVING HERO BANNERS & SAATHI STORE */}
          {activeMenu === 'Hero & Store' && (
            <div className="space-y-6 animate-in fade-in">
              {/* Hero Banners Control */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Homepage Moving Hero Banners</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Add, pause, or remove moving carousel slides shown at the top of the Student Website.
                  </p>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!bnrTitle.trim()) return;
                    const res = await fetch('/api/hero-banners', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        title: bnrTitle,
                        subtitle: bnrSubtitle,
                        badge: bnrBadge,
                        ctaText: bnrCtaText,
                        ctaPage: bnrCtaPage,
                        imageUrl: bnrImageUrl
                      })
                    });
                    const data = await res.json();
                    if (res.ok && data.banner) {
                      setHeroBannersList(prev => [data.banner, ...prev]);
                      setBnrTitle('');
                      setBnrSubtitle('');
                      setBnrImageUrl('');
                      showToast('Hero banner published to Student Homepage!');
                    }
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <input
                    type="text"
                    required
                    placeholder="Banner Headline *"
                    value={bnrTitle}
                    onChange={(e) => setBnrTitle(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Subtitle / Offer details"
                    value={bnrSubtitle}
                    onChange={(e) => setBnrSubtitle(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Badge (e.g. NEET 2026)"
                    value={bnrBadge}
                    onChange={(e) => setBnrBadge(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Button Text (e.g. Explore Now)"
                    value={bnrCtaText}
                    onChange={(e) => setBnrCtaText(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <select
                    value={bnrCtaPage}
                    onChange={(e) => setBnrCtaPage(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold"
                  >
                    <option value="mentors">Link to: 1-on-1 Mentors</option>
                    <option value="store">Link to: Saathi Store</option>
                    <option value="ncert">Link to: NCERT Hub</option>
                    <option value="notes">Link to: Notes Marketplace</option>
                    <option value="pyqs">Link to: PYQs</option>
                    <option value="current-affairs">Link to: News</option>
                  </select>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      placeholder="Image URL (optional)"
                      value={bnrImageUrl}
                      onChange={(e) => setBnrImageUrl(e.target.value)}
                      className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl"
                    />
                    <button type="submit" className="px-4 py-2 bg-[#5A4BDA] text-white font-bold rounded-xl shrink-0">
                      + Add Slide
                    </button>
                  </div>
                </form>

                {heroBannersList.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-400">
                    Using built-in default slides until you add custom Hero Banners above.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs">
                    {heroBannersList.map(b => (
                      <div key={b.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold bg-zinc-900 text-white px-2 py-0.5 rounded">{b.badge}</span>
                            <span className="font-bold text-slate-900">{b.title}</span>
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">{b.subtitle} • CTA: {b.cta_text} → {b.cta_page}</div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={async () => {
                              const next = b.is_active ? 0 : 1;
                              await fetch(`/api/hero-banners/${b.id}`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ is_active: next })
                              });
                              setHeroBannersList(prev => prev.map(x => x.id === b.id ? { ...x, is_active: next } : x));
                            }}
                            className={`px-3 py-1 rounded-lg font-bold ${b.is_active ? 'bg-teal-50 text-[#0F766E]' : 'bg-slate-100 text-slate-500'}`}
                          >
                            {b.is_active ? 'Active' : 'Paused'}
                          </button>
                          <button
                            onClick={async () => {
                              await fetch(`/api/hero-banners/${b.id}`, { method: 'DELETE' });
                              setHeroBannersList(prev => prev.filter(x => x.id !== b.id));
                              showToast('Banner removed');
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Saathi Store Management */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Saathi Store Inventory (NEW &amp; USED Stationery)</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Add official stationery items or moderate student-listed NEW and USED items.
                  </p>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!stTitle.trim() || stPrice === '') return;
                    const res = await fetch('/api/store/items', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        title: stTitle,
                        category: stCategory,
                        condition: stCondition,
                        price: stPrice,
                        imageUrl: stImageUrl,
                        sellerName: 'StudySaathi Official Store',
                        sellerRole: 'Admin'
                      })
                    });
                    const data = await res.json();
                    if (res.ok && data.item) {
                      setStoreItemsList(prev => [data.item, ...prev]);
                      setStTitle('');
                      setStPrice('');
                      setStImageUrl('');
                      showToast(data.message);
                    }
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <input
                    type="text"
                    required
                    placeholder="Stationery Name *"
                    value={stTitle}
                    onChange={(e) => setStTitle(e.target.value)}
                    className="lg:col-span-2 px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <select
                    value={stCategory}
                    onChange={(e) => setStCategory(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold"
                  >
                    <option value="Paper Stationery">Paper Stationery</option>
                    <option value="Writing Essentials">Writing Essentials</option>
                    <option value="Gadgets & Accessories">Gadgets &amp; Accessories</option>
                    <option value="Answer Sheets">Answer Sheets</option>
                    <option value="Best Deal Combos">Best Deal Combos</option>
                  </select>
                  <select
                    value={stCondition}
                    onChange={(e) => setStCondition(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold"
                  >
                    <option value="NEW">NEW ITEM</option>
                    <option value="USED">USED ITEM</option>
                  </select>
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="Price (₹) *"
                    value={stPrice}
                    onChange={(e) => setStPrice(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <button type="submit" className="px-4 py-2 bg-[#5A4BDA] text-white font-bold rounded-xl">
                    + Add Item
                  </button>
                </form>

                {storeItemsList.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">No stationery items in Saathi Store yet.</div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs max-h-96 overflow-y-auto">
                    {storeItemsList.map(it => (
                      <div key={it.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded ${it.condition === 'USED' ? 'bg-[#0F766E] text-white' : 'bg-[#5A4BDA] text-white'}`}>
                            {it.condition}
                          </span>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate">{it.title}</div>
                            <div className="text-[11px] text-slate-500">{it.category} • ₹{it.price} • By {it.seller_name}</div>
                          </div>
                        </div>
                        <button
                          onClick={async () => {
                            await fetch(`/api/store/items/${it.id}`, { method: 'DELETE' });
                            setStoreItemsList(prev => prev.filter(x => x.id !== it.id));
                            showToast('Store item deleted');
                          }}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SECTION 10: CONTENT MANAGEMENT (ANNOUNCEMENTS & BANNERS) */}
          {activeMenu === 'Content Management' && (
            <div className="space-y-6 animate-in fade-in">
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Platform Announcements &amp; Student Notifications</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Every announcement published here automatically pushes to the Student Portal Notification Bell &amp; Home Banner</p>
                </div>
                <button
                  onClick={() => setActiveModal('addAnnouncement')}
                  className="bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold text-xs px-4 py-2 rounded-xl transition flex items-center gap-1.5 shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Announcement</span>
                </button>
              </div>

              <div className="space-y-3">
                {announcementsList.map(ann => (
                  <div key={ann.id} className="p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-zinc-900 text-white uppercase">
                          {ann.badge}
                        </span>
                        <span className="text-[11px] text-slate-400">{ann.created_at}</span>
                      </div>
                      <h4 className="font-bold text-slate-900 text-sm">{ann.title}</h4>
                      <p className="text-xs text-slate-600 max-w-2xl">{ann.content}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleToggleAnnouncement(ann.id, ann.is_active)}
                        className={`px-3 py-1 rounded-xl text-xs font-bold transition ${
                          ann.is_active ? 'bg-indigo-50 text-[#4938C7] border border-indigo-200' : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {ann.is_active ? 'Active' : 'Draft'}
                      </button>
                      <button
                        onClick={() => handleDeleteAnnouncement(ann.id)}
                        className="p-1.5 text-slate-400 hover:text-black rounded-lg"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* COUPONS & PROMO OFFERS MANAGER */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Coupons &amp; Promo Offers Control</h2>
                <p className="text-xs text-slate-500 mt-0.5">Create percentage or flat discount coupons usable at checkout across Notes, Mentors, Test Series, PYQs &amp; Subscriptions.</p>
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newCoupon.code.trim()) return;
                  const res = await fetch('/api/admin/coupons', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newCoupon)
                  });
                  const data = await res.json();
                  if (res.ok && data.success) {
                    showToast(`Coupon ${data.coupon.code} created!`);
                    setNewCoupon({ code: '', discountType: 'percent', discountValue: 20, minAmount: 99, maxUses: 500 });
                    loadAllAdminData();
                  } else {
                    showToast(data.error || 'Could not create coupon', 'error');
                  }
                }}
                className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-xs"
              >
                <input
                  type="text"
                  required
                  placeholder="Code (SAATHI20)"
                  value={newCoupon.code}
                  onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                  className="col-span-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono uppercase outline-none"
                />
                <select
                  value={newCoupon.discountType}
                  onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value })}
                  className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold outline-none"
                >
                  <option value="percent">% Off</option>
                  <option value="flat">Flat ₹ Off</option>
                </select>
                <input
                  type="number"
                  min="1"
                  placeholder="Value"
                  value={newCoupon.discountValue}
                  onChange={(e) => setNewCoupon({ ...newCoupon, discountValue: Number(e.target.value) })}
                  className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Min ₹"
                  value={newCoupon.minAmount}
                  onChange={(e) => setNewCoupon({ ...newCoupon, minAmount: Number(e.target.value) })}
                  className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                />
                <button type="submit" className="px-4 py-2 bg-[#5A4BDA] text-white font-bold rounded-xl hover:bg-[#4938C7] transition">
                  + Create
                </button>
              </form>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                {adminCoupons.map((cpn) => (
                  <div key={cpn.id} className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-mono font-black text-sm text-slate-900">{cpn.code}</div>
                      <div className="text-[11px] text-slate-500">
                        {cpn.discount_type === 'flat' ? `₹${cpn.discount_value} OFF` : `${cpn.discount_value}% OFF`} • Min ₹{cpn.min_amount}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/coupons/${cpn.id}`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ isActive: !cpn.is_active })
                          });
                          loadAllAdminData();
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${cpn.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}
                      >
                        {cpn.is_active ? 'Active' : 'Paused'}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/coupons/${cpn.id}`, { method: 'DELETE' });
                          loadAllAdminData();
                        }}
                        className="p-1 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* HERO SECTION ADVERTISEMENTS & BANNERS */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Homepage Hero Advertisements &amp; Carousel Banners</h2>
                <p className="text-xs text-slate-500 mt-0.5">Publish promotional ads or featured exam banners directly into the Student Homepage Hero Carousel.</p>
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newHeroAd.title.trim()) return;
                  const res = await fetch('/api/admin/hero-banners', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newHeroAd)
                  });
                  if (res.ok) {
                    showToast('Hero Advertisement Banner published!');
                    setNewHeroAd({ title: '', subtitle: '', badge: 'SPONSORED AD', ctaText: 'Explore Now', ctaLink: 'test-series', imageUrl: '' });
                    loadAllAdminData();
                  }
                }}
                className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs"
              >
                <input
                  type="text"
                  required
                  placeholder="Ad / Banner Headline (e.g. Mega Scholarship Test 2026)"
                  value={newHeroAd.title}
                  onChange={(e) => setNewHeroAd({ ...newHeroAd, title: e.target.value })}
                  className="sm:col-span-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                />
                <input
                  type="text"
                  placeholder="Badge (e.g. NEW OFFER / AD)"
                  value={newHeroAd.badge}
                  onChange={(e) => setNewHeroAd({ ...newHeroAd, badge: e.target.value })}
                  className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                />
                <input
                  type="text"
                  placeholder="Subtitle / Offer Details"
                  value={newHeroAd.subtitle}
                  onChange={(e) => setNewHeroAd({ ...newHeroAd, subtitle: e.target.value })}
                  className="sm:col-span-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                />
                <select
                  value={newHeroAd.ctaLink}
                  onChange={(e) => setNewHeroAd({ ...newHeroAd, ctaLink: e.target.value })}
                  className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold outline-none"
                >
                  <option value="test-series">Link to: Test Series</option>
                  <option value="mentors">Link to: 1-on-1 Mentors</option>
                  <option value="notes">Link to: Notes Marketplace</option>
                  <option value="pyqs">Link to: PYQ Portal</option>
                  <option value="store">Link to: Saathi Store</option>
                </select>
                <input
                  type="url"
                  placeholder="Optional Ad Banner Image URL..."
                  value={newHeroAd.imageUrl}
                  onChange={(e) => setNewHeroAd({ ...newHeroAd, imageUrl: e.target.value })}
                  className="sm:col-span-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                />
                <button type="submit" className="px-4 py-2 bg-black text-white font-bold rounded-xl hover:bg-zinc-800 transition">
                  + Publish Hero Ad
                </button>
              </form>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {heroBannersList.map((b) => (
                  <div key={b.id} className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-indigo-100 text-[#5A4BDA]">{b.badge || 'AD'}</span>
                      <div className="font-bold text-slate-900 truncate mt-1">{b.title}</div>
                      <div className="text-[11px] text-slate-500 truncate">{b.subtitle}</div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/hero-banners/${b.id}`, { method: 'DELETE' });
                        loadAllAdminData();
                      }}
                      className="p-1.5 text-slate-400 hover:text-red-600 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* COMMUNITY GROUPS & MODERATION CONTROL */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Community Groups, Chat &amp; Moderation Controls</h2>
                <p className="text-xs text-slate-500 mt-0.5">Control student group creation, public doubts, and delete inappropriate groups or posts.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                {[
                  { key: 'allow_student_groups', label: 'Allow Study Group Creation' },
                  { key: 'allow_student_doubts', label: 'Allow Public Doubt Posting' },
                  { key: 'allow_student_news_post', label: 'Allow Public News Posts' }
                ].map((rule) => {
                  const isOn = systemSettings[rule.key] !== '0';
                  return (
                    <div key={rule.key} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="font-bold text-slate-800">{rule.label}</span>
                      <button
                        type="button"
                        onClick={async () => {
                          const nextVal = isOn ? '0' : '1';
                          setSystemSettings((prev) => ({ ...prev, [rule.key]: nextVal }));
                          await fetch('/api/admin/settings', {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ [rule.key]: nextVal })
                          });
                          showToast('Community rule updated');
                        }}
                        className={`px-2.5 py-1 rounded-lg font-bold text-[10px] ${isOn ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-700'}`}
                      >
                        {isOn ? 'Allowed' : 'Locked'}
                      </button>
                    </div>
                  );
                })}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-2">
                  <div className="font-bold text-slate-800">Active Study Groups ({studyGroupsList.length})</div>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto">
                    {studyGroupsList.map((g) => (
                      <div key={g.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                        <span className="font-bold text-slate-900 truncate">{g.name} ({g.subject})</span>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/community/groups/${g.id}`, { method: 'DELETE' });
                            loadAllAdminData();
                          }}
                          className="text-red-500 hover:text-red-700 font-bold"
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="font-bold text-slate-800">Public Doubts ({communityPostsList.length})</div>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto">
                    {communityPostsList.map((p) => (
                      <div key={p.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                        <span className="font-bold text-slate-900 truncate">{p.title}</span>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/community/${p.id}`, { method: 'DELETE' });
                            loadAllAdminData();
                          }}
                          className="text-red-500 hover:text-red-700 font-bold"
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            </div>
          )}

          {/* SECTION 8C: MOVING HERO BANNERS & SAATHI STORE */}
          {activeMenu === 'Hero & Store' && (
            <div className="space-y-6 animate-in fade-in">
              {/* Hero Banners Control */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Homepage Moving Hero Banners</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Add, pause, or remove moving carousel slides shown at the top of the Student Website.
                  </p>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!bnrTitle.trim()) return;
                    const res = await fetch('/api/hero-banners', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        title: bnrTitle,
                        subtitle: bnrSubtitle,
                        badge: bnrBadge,
                        ctaText: bnrCtaText,
                        ctaPage: bnrCtaPage,
                        imageUrl: bnrImageUrl
                      })
                    });
                    const data = await res.json();
                    if (res.ok && data.banner) {
                      setHeroBannersList(prev => [data.banner, ...prev]);
                      setBnrTitle('');
                      setBnrSubtitle('');
                      setBnrImageUrl('');
                      showToast('Hero banner published to Student Homepage!');
                    }
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <input
                    type="text"
                    required
                    placeholder="Banner Headline *"
                    value={bnrTitle}
                    onChange={(e) => setBnrTitle(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Subtitle / Offer details"
                    value={bnrSubtitle}
                    onChange={(e) => setBnrSubtitle(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Badge (e.g. NEET 2026)"
                    value={bnrBadge}
                    onChange={(e) => setBnrBadge(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Button Text (e.g. Explore Now)"
                    value={bnrCtaText}
                    onChange={(e) => setBnrCtaText(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <select
                    value={bnrCtaPage}
                    onChange={(e) => setBnrCtaPage(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold"
                  >
                    <option value="mentors">Link to: 1-on-1 Mentors</option>
                    <option value="store">Link to: Saathi Store</option>
                    <option value="ncert">Link to: NCERT Hub</option>
                    <option value="notes">Link to: Notes Marketplace</option>
                    <option value="pyqs">Link to: PYQs</option>
                    <option value="current-affairs">Link to: News</option>
                  </select>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      placeholder="Image URL (optional)"
                      value={bnrImageUrl}
                      onChange={(e) => setBnrImageUrl(e.target.value)}
                      className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl"
                    />
                    <button type="submit" className="px-4 py-2 bg-[#5A4BDA] text-white font-bold rounded-xl shrink-0">
                      + Add Slide
                    </button>
                  </div>
                </form>

                {heroBannersList.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-400">
                    Using built-in default slides until you add custom Hero Banners above.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs">
                    {heroBannersList.map(b => (
                      <div key={b.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold bg-zinc-900 text-white px-2 py-0.5 rounded">{b.badge}</span>
                            <span className="font-bold text-slate-900">{b.title}</span>
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">{b.subtitle} • CTA: {b.cta_text} → {b.cta_page}</div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={async () => {
                              const next = b.is_active ? 0 : 1;
                              await fetch(`/api/hero-banners/${b.id}`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ is_active: next })
                              });
                              setHeroBannersList(prev => prev.map(x => x.id === b.id ? { ...x, is_active: next } : x));
                            }}
                            className={`px-3 py-1 rounded-lg font-bold ${b.is_active ? 'bg-teal-50 text-[#0F766E]' : 'bg-slate-100 text-slate-500'}`}
                          >
                            {b.is_active ? 'Active' : 'Paused'}
                          </button>
                          <button
                            onClick={async () => {
                              await fetch(`/api/hero-banners/${b.id}`, { method: 'DELETE' });
                              setHeroBannersList(prev => prev.filter(x => x.id !== b.id));
                              showToast('Banner removed');
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Saathi Store Management */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Saathi Store Inventory (NEW &amp; USED Stationery)</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Add official stationery items or moderate student-listed NEW and USED items.
                  </p>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!stTitle.trim() || stPrice === '') return;
                    const res = await fetch('/api/store/items', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        title: stTitle,
                        category: stCategory,
                        condition: stCondition,
                        price: stPrice,
                        imageUrl: stImageUrl,
                        sellerName: 'StudySaathi Official Store',
                        sellerRole: 'Admin'
                      })
                    });
                    const data = await res.json();
                    if (res.ok && data.item) {
                      setStoreItemsList(prev => [data.item, ...prev]);
                      setStTitle('');
                      setStPrice('');
                      setStImageUrl('');
                      showToast(data.message);
                    }
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <input
                    type="text"
                    required
                    placeholder="Stationery Name *"
                    value={stTitle}
                    onChange={(e) => setStTitle(e.target.value)}
                    className="lg:col-span-2 px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <select
                    value={stCategory}
                    onChange={(e) => setStCategory(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold"
                  >
                    <option value="Paper Stationery">Paper Stationery</option>
                    <option value="Writing Essentials">Writing Essentials</option>
                    <option value="Gadgets & Accessories">Gadgets &amp; Accessories</option>
                    <option value="Answer Sheets">Answer Sheets</option>
                    <option value="Best Deal Combos">Best Deal Combos</option>
                  </select>
                  <select
                    value={stCondition}
                    onChange={(e) => setStCondition(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold"
                  >
                    <option value="NEW">NEW ITEM</option>
                    <option value="USED">USED ITEM</option>
                  </select>
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="Price (₹) *"
                    value={stPrice}
                    onChange={(e) => setStPrice(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <button type="submit" className="px-4 py-2 bg-[#5A4BDA] text-white font-bold rounded-xl">
                    + Add Item
                  </button>
                </form>

                {storeItemsList.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">No stationery items in Saathi Store yet.</div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs max-h-96 overflow-y-auto">
                    {storeItemsList.map(it => (
                      <div key={it.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded ${it.condition === 'USED' ? 'bg-[#0F766E] text-white' : 'bg-[#5A4BDA] text-white'}`}>
                            {it.condition}
                          </span>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate">{it.title}</div>
                            <div className="text-[11px] text-slate-500">{it.category} • ₹{it.price} • By {it.seller_name}</div>
                          </div>
                        </div>
                        <button
                          onClick={async () => {
                            await fetch(`/api/store/items/${it.id}`, { method: 'DELETE' });
                            setStoreItemsList(prev => prev.filter(x => x.id !== it.id));
                            showToast('Store item deleted');
                          }}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SECTION 11: REPORTS & ANALYTICS */}
          {activeMenu === 'Reports & Analytics' && (
            <div className="space-y-6 animate-in fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Platform Analytics & Audit Reports</h2>
                  <p className="text-xs text-slate-500 mt-0.5">High-level growth KPIs, cohort metrics and compliance export</p>
                </div>
                <button
                  onClick={handleExportOrdersCsv}
                  className="bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold text-xs px-4 py-2 rounded-xl transition flex items-center gap-1.5 shadow-xs"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Platform Audit CSV</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs">
                  <span className="text-xs text-slate-500 font-semibold">Buyer Conversion Rate</span>
                  <div className="text-2xl font-bold text-slate-900 mt-1">{adminData?.stats?.conversionRate ?? 0}%</div>
                  <span className="text-[11px] text-[#5A4BDA] font-medium">Paying users vs registered accounts</span>
                </div>

                <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs">
                  <span className="text-xs text-slate-500 font-semibold">Average Order Value</span>
                  <div className="text-2xl font-bold text-slate-900 mt-1">₹ {adminData?.stats?.avgOrderValue ?? 0}</div>
                  <span className="text-[11px] text-slate-400 font-medium">Across {adminData?.stats?.totalOrders ?? 0} verified orders</span>
                </div>

                <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs">
                  <span className="text-xs text-slate-500 font-semibold">Total Resource Downloads</span>
                  <div className="text-2xl font-bold text-slate-900 mt-1">{adminData?.stats?.totalDownloads ?? 0}</div>
                  <span className="text-[11px] text-[#5A4BDA] font-medium">Combined notes & study material downloads</span>
                </div>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
                <h3 className="font-bold text-slate-900 text-sm">Top Contributors & Mentors Leaderboard</h3>
                {adminData?.stats?.topSellers && adminData.stats.topSellers.length > 0 ? (
                  <div className="divide-y divide-slate-100 text-xs">
                    {adminData.stats.topSellers.map((seller, idx) => (
                      <div key={idx} className="py-2.5 flex items-center justify-between font-semibold">
                        <span>{idx + 1}. {seller.name} ({seller.title || 'Verified Educator'})</span>
                        <span className="font-extrabold text-slate-900">₹ {seller.wallet_balance} ({seller.total_sold} sales/sessions)</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-8 text-center text-xs text-slate-400">
                    No contributor earnings recorded yet. Sales & 1-on-1 session bookings will appear here in real time.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SECTION 8C: MOVING HERO BANNERS & SAATHI STORE */}
          {activeMenu === 'Hero & Store' && (
            <div className="space-y-6 animate-in fade-in">
              {/* Hero Banners Control */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Homepage Moving Hero Banners</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Add, pause, or remove moving carousel slides shown at the top of the Student Website.
                  </p>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!bnrTitle.trim()) return;
                    const res = await fetch('/api/hero-banners', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        title: bnrTitle,
                        subtitle: bnrSubtitle,
                        badge: bnrBadge,
                        ctaText: bnrCtaText,
                        ctaPage: bnrCtaPage,
                        imageUrl: bnrImageUrl
                      })
                    });
                    const data = await res.json();
                    if (res.ok && data.banner) {
                      setHeroBannersList(prev => [data.banner, ...prev]);
                      setBnrTitle('');
                      setBnrSubtitle('');
                      setBnrImageUrl('');
                      showToast('Hero banner published to Student Homepage!');
                    }
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <input
                    type="text"
                    required
                    placeholder="Banner Headline *"
                    value={bnrTitle}
                    onChange={(e) => setBnrTitle(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Subtitle / Offer details"
                    value={bnrSubtitle}
                    onChange={(e) => setBnrSubtitle(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Badge (e.g. NEET 2026)"
                    value={bnrBadge}
                    onChange={(e) => setBnrBadge(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Button Text (e.g. Explore Now)"
                    value={bnrCtaText}
                    onChange={(e) => setBnrCtaText(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <select
                    value={bnrCtaPage}
                    onChange={(e) => setBnrCtaPage(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold"
                  >
                    <option value="mentors">Link to: 1-on-1 Mentors</option>
                    <option value="store">Link to: Saathi Store</option>
                    <option value="ncert">Link to: NCERT Hub</option>
                    <option value="notes">Link to: Notes Marketplace</option>
                    <option value="pyqs">Link to: PYQs</option>
                    <option value="current-affairs">Link to: News</option>
                  </select>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      placeholder="Image URL (optional)"
                      value={bnrImageUrl}
                      onChange={(e) => setBnrImageUrl(e.target.value)}
                      className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl"
                    />
                    <button type="submit" className="px-4 py-2 bg-[#5A4BDA] text-white font-bold rounded-xl shrink-0">
                      + Add Slide
                    </button>
                  </div>
                </form>

                {heroBannersList.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-400">
                    Using built-in default slides until you add custom Hero Banners above.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs">
                    {heroBannersList.map(b => (
                      <div key={b.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold bg-zinc-900 text-white px-2 py-0.5 rounded">{b.badge}</span>
                            <span className="font-bold text-slate-900">{b.title}</span>
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">{b.subtitle} • CTA: {b.cta_text} → {b.cta_page}</div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={async () => {
                              const next = b.is_active ? 0 : 1;
                              await fetch(`/api/hero-banners/${b.id}`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ is_active: next })
                              });
                              setHeroBannersList(prev => prev.map(x => x.id === b.id ? { ...x, is_active: next } : x));
                            }}
                            className={`px-3 py-1 rounded-lg font-bold ${b.is_active ? 'bg-teal-50 text-[#0F766E]' : 'bg-slate-100 text-slate-500'}`}
                          >
                            {b.is_active ? 'Active' : 'Paused'}
                          </button>
                          <button
                            onClick={async () => {
                              await fetch(`/api/hero-banners/${b.id}`, { method: 'DELETE' });
                              setHeroBannersList(prev => prev.filter(x => x.id !== b.id));
                              showToast('Banner removed');
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Saathi Store Management */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Saathi Store Inventory (NEW &amp; USED Stationery)</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Add official stationery items or moderate student-listed NEW and USED items.
                  </p>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!stTitle.trim() || stPrice === '') return;
                    const res = await fetch('/api/store/items', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        title: stTitle,
                        category: stCategory,
                        condition: stCondition,
                        price: stPrice,
                        imageUrl: stImageUrl,
                        sellerName: 'StudySaathi Official Store',
                        sellerRole: 'Admin'
                      })
                    });
                    const data = await res.json();
                    if (res.ok && data.item) {
                      setStoreItemsList(prev => [data.item, ...prev]);
                      setStTitle('');
                      setStPrice('');
                      setStImageUrl('');
                      showToast(data.message);
                    }
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <input
                    type="text"
                    required
                    placeholder="Stationery Name *"
                    value={stTitle}
                    onChange={(e) => setStTitle(e.target.value)}
                    className="lg:col-span-2 px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <select
                    value={stCategory}
                    onChange={(e) => setStCategory(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold"
                  >
                    <option value="Paper Stationery">Paper Stationery</option>
                    <option value="Writing Essentials">Writing Essentials</option>
                    <option value="Gadgets & Accessories">Gadgets &amp; Accessories</option>
                    <option value="Answer Sheets">Answer Sheets</option>
                    <option value="Best Deal Combos">Best Deal Combos</option>
                  </select>
                  <select
                    value={stCondition}
                    onChange={(e) => setStCondition(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold"
                  >
                    <option value="NEW">NEW ITEM</option>
                    <option value="USED">USED ITEM</option>
                  </select>
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="Price (₹) *"
                    value={stPrice}
                    onChange={(e) => setStPrice(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <button type="submit" className="px-4 py-2 bg-[#5A4BDA] text-white font-bold rounded-xl">
                    + Add Item
                  </button>
                </form>

                {storeItemsList.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">No stationery items in Saathi Store yet.</div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs max-h-96 overflow-y-auto">
                    {storeItemsList.map(it => (
                      <div key={it.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded ${it.condition === 'USED' ? 'bg-[#0F766E] text-white' : 'bg-[#5A4BDA] text-white'}`}>
                            {it.condition}
                          </span>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate">{it.title}</div>
                            <div className="text-[11px] text-slate-500">{it.category} • ₹{it.price} • By {it.seller_name}</div>
                          </div>
                        </div>
                        <button
                          onClick={async () => {
                            await fetch(`/api/store/items/${it.id}`, { method: 'DELETE' });
                            setStoreItemsList(prev => prev.filter(x => x.id !== it.id));
                            showToast('Store item deleted');
                          }}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SECTION 12: SUPPORT & COMPLAINTS */}
          {activeMenu === 'Support & Complaints' && (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-6 animate-in fade-in">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Support & Grievances Desk</h2>
                <p className="text-xs text-slate-500 mt-0.5">Manage user reported tickets, broken link complaints, and payment questions</p>
              </div>

              {ticketsList.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                  Zero open support tickets. Student inquiries raised from Profile Help Desk will appear here.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 text-xs">
                  {ticketsList.map(t => (
                    <div key={t.id} className="py-4 flex flex-col gap-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-[#5A4BDA]">{t.id}</span>
                            <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">{t.category}</span>
                            <span className="text-slate-400">{t.created_at}</span>
                          </div>
                          <h4 className="font-bold text-slate-900">{t.subject}</h4>
                          <p className="text-slate-600">{t.message}</p>
                          {t.admin_reply && (
                            <p className="text-[11px] bg-indigo-50 text-indigo-900 px-3 py-1.5 rounded-lg border border-indigo-100 mt-1">
                              <strong>Admin Reply:</strong> {t.admin_reply}
                            </p>
                          )}
                          <div className="text-[11px] text-slate-400">By {t.user_name} ({t.user_email})</div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            t.status === 'Resolved' ? 'bg-indigo-50 text-[#4938C7] border border-indigo-200' : 'bg-zinc-200 text-zinc-800'
                          }`}>
                            {t.status}
                          </span>
                        </div>
                      </div>

                      {/* Live 2-Way Complaint Chat History */}
                      {Array.isArray(t.messages) && t.messages.length > 0 && (
                        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-2 max-h-48 overflow-y-auto">
                          {t.messages.map((m, idx) => (
                            <div key={m.id || idx} className={`flex flex-col ${m.sender_role === 'admin' ? 'items-end' : 'items-start'}`}>
                              <div className={`px-3 py-1.5 rounded-xl text-xs max-w-[85%] ${
                                m.sender_role === 'admin'
                                  ? 'bg-[#5A4BDA] text-white'
                                  : 'bg-white border border-slate-200 text-slate-800'
                              }`}>
                                <span className="font-bold block text-[10px] opacity-80">{m.sender_name}</span>
                                <span>{m.message}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {t.status !== 'Resolved' && (
                        <div className="flex flex-wrap gap-2">
                          <input
                            type="text"
                            placeholder="Write live chat reply to student..."
                            value={ticketReplyMap[t.id] || ''}
                            onChange={(e) => setTicketReplyMap(prev => ({ ...prev, [t.id]: e.target.value }))}
                            className="flex-1 min-w-[200px] px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#5A4BDA]"
                          />
                          <button
                            onClick={() => handleSendTicketChatReply(t.id)}
                            className="px-3.5 py-1.5 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl text-xs font-bold shrink-0"
                          >
                            Send Reply
                          </button>
                          <button
                            onClick={() => handleTicketStatus(t.id, 'Resolved')}
                            className="px-3.5 py-1.5 bg-[#0F766E] hover:bg-teal-800 text-white rounded-xl text-xs font-bold shrink-0"
                          >
                            Resolve Ticket
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

            </div>
          )}

          {/* SECTION 8D: MENTOR & STUDENT SUBSCRIPTIONS + REVIEWS MODERATION */}
          {activeMenu === 'Subscriptions' && (
            <div className="space-y-6 animate-in fade-in">
              {/* Create Plan */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Mentor &amp; Student Subscription Plans</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Create, pause, or update UrbanPro-style Mentor Lead Plans and Student Class Pass Subscriptions.
                  </p>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!planName.trim()) return;
                    const res = await fetch('/api/admin/subscription-plans', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        audience: planAudience,
                        name: planName,
                        price: planPrice || 0,
                        benefitLimit: planLimit || 5,
                        badge: planBadge,
                        features: planFeatures
                      })
                    });
                    const data = await res.json();
                    if (res.ok && data.plan) {
                      setAdminPlans(prev => [...prev, data.plan]);
                      setPlanName('');
                      setPlanPrice('');
                      setPlanFeatures('');
                      showToast(`Created ${data.plan.audience} plan "${data.plan.name}"`);
                    }
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <select
                    value={planAudience}
                    onChange={(e) => setPlanAudience(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold"
                  >
                    <option value="mentor">Mentor Plan</option>
                    <option value="student">Student Class Pass</option>
                  </select>
                  <input
                    type="text"
                    required
                    placeholder="Plan Name *"
                    value={planName}
                    onChange={(e) => setPlanName(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Price ₹ (0=Free)"
                    value={planPrice}
                    onChange={(e) => setPlanPrice(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="number"
                    min="1"
                    placeholder={planAudience === 'mentor' ? 'Leads Limit' : 'Classes Limit'}
                    value={planLimit}
                    onChange={(e) => setPlanLimit(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Features (1 per line)"
                    value={planFeatures}
                    onChange={(e) => setPlanFeatures(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <button type="submit" className="px-4 py-2 bg-[#5A4BDA] text-white font-bold rounded-xl">
                    + Create Plan
                  </button>
                </form>

                {/* Existing Plans List */}
                <div className="divide-y divide-slate-100 text-xs">
                  {adminPlans.map(pl => (
                    <div key={pl.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${pl.audience === 'mentor' ? 'bg-zinc-900 text-white' : 'bg-[#5A4BDA] text-white'}`}>
                            {pl.audience}
                          </span>
                          <span className="font-bold text-slate-900">{pl.name}</span>
                          <span className="font-black text-[#0F766E]">{pl.price === 0 ? 'FREE' : `₹${pl.price}/mo`}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          Limit: {pl.leadsLimit >= 9999 ? 'Unlimited' : pl.leadsLimit} {pl.audience === 'mentor' ? 'Leads' : 'Classes'} • {(pl.features || []).join(' • ')}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={async () => {
                            const next = !pl.isActive;
                            await fetch(`/api/admin/subscription-plans/${pl.id}`, {
                              method: 'PUT',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ isActive: next })
                            });
                            setAdminPlans(prev => prev.map(x => x.id === pl.id ? { ...x, isActive: next } : x));
                          }}
                          className={`px-3 py-1 rounded-lg font-bold ${pl.isActive ? 'bg-teal-50 text-[#0F766E]' : 'bg-slate-100 text-slate-500'}`}
                        >
                          {pl.isActive ? 'Active' : 'Paused'}
                        </button>
                        <button
                          onClick={async () => {
                            await fetch(`/api/admin/subscription-plans/${pl.id}`, { method: 'DELETE' });
                            setAdminPlans(prev => prev.filter(x => x.id !== pl.id));
                            showToast('Plan deleted');
                          }}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Active Subscribers (Mentors & Students) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900">Mentor Subscriptions ({adminSubscriptions.length})</h3>
                  {adminSubscriptions.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No mentor subscriptions yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                      {adminSubscriptions.map(sub => (
                        <div key={sub.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-slate-900">{sub.mentor_email}</div>
                            <div className="text-[11px] text-slate-500">{sub.plan_name} • ₹{sub.price} • {sub.status}</div>
                          </div>
                          <button
                            onClick={async () => {
                              const nextStatus = sub.status === 'active' ? 'cancelled' : 'active';
                              await fetch(`/api/admin/subscriptions/mentor/${sub.id}/status`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ status: nextStatus })
                              });
                              setAdminSubscriptions(prev => prev.map(x => x.id === sub.id ? { ...x, status: nextStatus } : x));
                            }}
                            className={`px-2.5 py-1 rounded-lg font-bold text-[10px] ${sub.status === 'active' ? 'bg-teal-50 text-[#0F766E]' : 'bg-rose-50 text-rose-600'}`}
                          >
                            {sub.status === 'active' ? 'Active (Cancel)' : 'Cancelled (Activate)'}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900">Student Class Passes ({adminStudentSubs.length})</h3>
                  {adminStudentSubs.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No student class passes yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                      {adminStudentSubs.map(sub => (
                        <div key={sub.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-slate-900">{sub.student_name || sub.student_email}</div>
                            <div className="text-[11px] text-slate-500">{sub.plan_name} • ₹{sub.price} • {sub.status}</div>
                          </div>
                          <button
                            onClick={async () => {
                              const nextStatus = sub.status === 'active' ? 'cancelled' : 'active';
                              await fetch(`/api/admin/subscriptions/student/${sub.id}/status`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ status: nextStatus })
                              });
                              setAdminStudentSubs(prev => prev.map(x => x.id === sub.id ? { ...x, status: nextStatus } : x));
                            }}
                            className={`px-2.5 py-1 rounded-lg font-bold text-[10px] ${sub.status === 'active' ? 'bg-teal-50 text-[#0F766E]' : 'bg-rose-50 text-rose-600'}`}
                          >
                            {sub.status === 'active' ? 'Active (Cancel)' : 'Cancelled (Activate)'}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Reviews Moderation */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                <h3 className="text-base font-bold text-slate-900">
                  Student Reviews Moderation ({(adminReviews.noteReviews?.length || 0) + (adminReviews.mentorReviews?.length || 0)})
                </h3>
                {[...(adminReviews.mentorReviews || []), ...(adminReviews.noteReviews || [])].length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-400">No student reviews submitted yet.</div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                    {[...(adminReviews.mentorReviews || []), ...(adminReviews.noteReviews || [])].map(rev => (
                      <div key={rev.id} className="py-2.5 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 truncate">
                            [{rev.reviewType.toUpperCase()}] {rev.target_title || 'Item'} — {rev.rating} ★
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">{rev.user_name}: "{rev.comment}"</div>
                        </div>
                        <button
                          onClick={async () => {
                            await fetch(`/api/admin/reviews/${rev.reviewType}/${rev.id}`, { method: 'DELETE' });
                            setAdminReviews(prev => ({
                              noteReviews: rev.reviewType === 'note' ? prev.noteReviews.filter(x => x.id !== rev.id) : prev.noteReviews,
                              mentorReviews: rev.reviewType === 'mentor' ? prev.mentorReviews.filter(x => x.id !== rev.id) : prev.mentorReviews
                            }));
                            showToast('Review deleted & rating updated');
                          }}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SECTION 8B: COMMUNITY, STUDY GROUPS, NCERT PROGRESS & PLATFORM RULES */}
          {activeMenu === 'Community & Rules' && (
            <div className="space-y-6 animate-in fade-in">
              {/* Platform Rules Control */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Admin Feature Controls &amp; Platform Rules</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Control what students and visitors can post across Doubts, Study Groups, and News.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  {[
                    { key: 'allow_student_doubts', label: 'Allow Posting Doubts', desc: 'Students can post public doubts in Study Community' },
                    { key: 'allow_student_study_groups', label: 'Allow Study Groups & Chat', desc: 'Students can create & chat in study groups' },
                    { key: 'allow_student_news_post', label: 'Allow Public News Posts', desc: 'Students & mentors can publish to News' }
                  ].map(rule => {
                    const enabled = systemSettings[rule.key] !== 'false';
                    return (
                      <div key={rule.key} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between gap-3">
                        <div>
                          <div className="font-bold text-slate-900">{rule.label}</div>
                          <p className="text-[11px] text-slate-500 mt-1">{rule.desc}</p>
                        </div>
                        <button
                          onClick={async () => {
                            const nextVal = enabled ? 'false' : 'true';
                            await fetch('/api/admin/settings', {
                              method: 'PUT',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ [rule.key]: nextVal })
                            });
                            setSystemSettings(prev => ({ ...prev, [rule.key]: nextVal }));
                            showToast(`${rule.label} ${nextVal === 'true' ? 'enabled' : 'disabled'}`);
                          }}
                          className={`px-3.5 py-2 rounded-xl font-bold transition ${
                            enabled ? 'bg-[#0F766E] text-white' : 'bg-rose-600 text-white'
                          }`}
                        >
                          {enabled ? 'Enabled (Click to Pause)' : 'Paused (Click to Enable)'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Study Groups & Public Doubts Moderation */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900">Student Study Groups ({studyGroupsList.length})</h3>
                  </div>
                  {studyGroupsList.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No study groups created yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-80 overflow-y-auto">
                      {studyGroupsList.map(g => (
                        <div key={g.id} className="py-3 flex items-center justify-between gap-3">
                          <div>
                            <div className="font-bold text-slate-900">{g.name}</div>
                            <div className="text-[11px] text-slate-500">{g.subject} • {g.members_count || 1} members • {g.messagesCount || 0} msgs</div>
                          </div>
                          <button
                            onClick={async () => {
                              await fetch(`/api/community/groups/${g.id}`, { method: 'DELETE' });
                              setStudyGroupsList(prev => prev.filter(x => x.id !== g.id));
                              showToast('Study group deleted');
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                            title="Delete Group"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900">Public Doubts Feed ({communityPostsList.length})</h3>
                  </div>
                  {communityPostsList.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No doubts posted yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-80 overflow-y-auto">
                      {communityPostsList.map(p => (
                        <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate">{p.title}</div>
                            <div className="text-[11px] text-slate-500">{p.subject} • By {p.author} • {p.repliesCount || 0} replies</div>
                          </div>
                          <button
                            onClick={async () => {
                              await fetch(`/api/community/${p.id}`, { method: 'DELETE' });
                              setCommunityPostsList(prev => prev.filter(x => x.id !== p.id));
                              showToast('Doubt post removed');
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg shrink-0"
                            title="Delete Doubt"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Recent NCERT Test Attempts & Newsletter Subscribers */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900">Recent Student NCERT Test Attempts ({ncertAttemptsList.length})</h3>
                  {ncertAttemptsList.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No NCERT chapter tests submitted yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                      {ncertAttemptsList.slice(0, 20).map(att => (
                        <div key={att.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-slate-900">{att.user_name || att.user_email} • Class {att.class_num} {att.subject}</div>
                            <div className="text-[11px] text-slate-500">{att.chapter_title} ({att.level.toUpperCase()})</div>
                          </div>
                          <span className="font-extrabold text-[#0F766E]">{att.score}/{att.total_questions} ({att.accuracy_pct}%)</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900">Newsletter Subscribers ({newsletterSubscribers.length})</h3>
                  {newsletterSubscribers.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No subscribers yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                      {newsletterSubscribers.map(sub => (
                        <div key={sub.id} className="py-2.5 flex items-center justify-between">
                          <span className="font-bold text-slate-800">{sub.email}</span>
                          <span className="text-[11px] text-slate-400">{String(sub.created_at || '').split(' ')[0]}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Reviews Moderation & Mentor Subscriptions */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900">
                    Reviews Moderation ({(adminReviews.noteReviews?.length || 0) + (adminReviews.mentorReviews?.length || 0)})
                  </h3>
                  {[...(adminReviews.mentorReviews || []), ...(adminReviews.noteReviews || [])].length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No student reviews submitted yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                      {[...(adminReviews.mentorReviews || []), ...(adminReviews.noteReviews || [])].map(rev => (
                        <div key={rev.id} className="py-2.5 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate">
                              [{rev.reviewType.toUpperCase()}] {rev.target_title || 'Item'} — {rev.rating} ★
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">{rev.user_name}: "{rev.comment}"</div>
                          </div>
                          <button
                            onClick={async () => {
                              await fetch(`/api/admin/reviews/${rev.reviewType}/${rev.id}`, { method: 'DELETE' });
                              setAdminReviews(prev => ({
                                noteReviews: rev.reviewType === 'note' ? prev.noteReviews.filter(x => x.id !== rev.id) : prev.noteReviews,
                                mentorReviews: rev.reviewType === 'mentor' ? prev.mentorReviews.filter(x => x.id !== rev.id) : prev.mentorReviews
                              }));
                              showToast('Review deleted & rating updated');
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg shrink-0"
                            title="Delete Review"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900">Mentor Lead Subscriptions ({adminSubscriptions.length})</h3>
                  {adminSubscriptions.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">No paid/upgraded mentor subscriptions yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs max-h-72 overflow-y-auto">
                      {adminSubscriptions.map(sub => (
                        <div key={sub.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-slate-900">{sub.mentor_email}</div>
                            <div className="text-[11px] text-slate-500">{sub.plan_name} • ₹{sub.price} • {sub.status}</div>
                          </div>
                          <span className="text-[11px] font-bold text-[#0F766E]">
                            {sub.leads_limit >= 9999 ? 'Unlimited' : `${sub.leads_limit} Leads`}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 8C: MOVING HERO BANNERS & SAATHI STORE */}
          {activeMenu === 'Hero & Store' && (
            <div className="space-y-6 animate-in fade-in">
              {/* Hero Banners Control */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Homepage Moving Hero Banners</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Add, pause, or remove moving carousel slides shown at the top of the Student Website.
                  </p>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!bnrTitle.trim()) return;
                    const res = await fetch('/api/hero-banners', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        title: bnrTitle,
                        subtitle: bnrSubtitle,
                        badge: bnrBadge,
                        ctaText: bnrCtaText,
                        ctaPage: bnrCtaPage,
                        imageUrl: bnrImageUrl
                      })
                    });
                    const data = await res.json();
                    if (res.ok && data.banner) {
                      setHeroBannersList(prev => [data.banner, ...prev]);
                      setBnrTitle('');
                      setBnrSubtitle('');
                      setBnrImageUrl('');
                      showToast('Hero banner published to Student Homepage!');
                    }
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <input
                    type="text"
                    required
                    placeholder="Banner Headline *"
                    value={bnrTitle}
                    onChange={(e) => setBnrTitle(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Subtitle / Offer details"
                    value={bnrSubtitle}
                    onChange={(e) => setBnrSubtitle(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Badge (e.g. NEET 2026)"
                    value={bnrBadge}
                    onChange={(e) => setBnrBadge(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Button Text (e.g. Explore Now)"
                    value={bnrCtaText}
                    onChange={(e) => setBnrCtaText(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <select
                    value={bnrCtaPage}
                    onChange={(e) => setBnrCtaPage(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold"
                  >
                    <option value="mentors">Link to: 1-on-1 Mentors</option>
                    <option value="store">Link to: Saathi Store</option>
                    <option value="ncert">Link to: NCERT Hub</option>
                    <option value="notes">Link to: Notes Marketplace</option>
                    <option value="pyqs">Link to: PYQs</option>
                    <option value="current-affairs">Link to: News</option>
                  </select>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      placeholder="Image URL (optional)"
                      value={bnrImageUrl}
                      onChange={(e) => setBnrImageUrl(e.target.value)}
                      className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl"
                    />
                    <button type="submit" className="px-4 py-2 bg-[#5A4BDA] text-white font-bold rounded-xl shrink-0">
                      + Add Slide
                    </button>
                  </div>
                </form>

                {heroBannersList.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-400">
                    Using built-in default slides until you add custom Hero Banners above.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs">
                    {heroBannersList.map(b => (
                      <div key={b.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold bg-zinc-900 text-white px-2 py-0.5 rounded">{b.badge}</span>
                            <span className="font-bold text-slate-900">{b.title}</span>
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">{b.subtitle} • CTA: {b.cta_text} → {b.cta_page}</div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={async () => {
                              const next = b.is_active ? 0 : 1;
                              await fetch(`/api/hero-banners/${b.id}`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ is_active: next })
                              });
                              setHeroBannersList(prev => prev.map(x => x.id === b.id ? { ...x, is_active: next } : x));
                            }}
                            className={`px-3 py-1 rounded-lg font-bold ${b.is_active ? 'bg-teal-50 text-[#0F766E]' : 'bg-slate-100 text-slate-500'}`}
                          >
                            {b.is_active ? 'Active' : 'Paused'}
                          </button>
                          <button
                            onClick={async () => {
                              await fetch(`/api/hero-banners/${b.id}`, { method: 'DELETE' });
                              setHeroBannersList(prev => prev.filter(x => x.id !== b.id));
                              showToast('Banner removed');
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Saathi Store Management */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Saathi Store Inventory (NEW &amp; USED Stationery)</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Add official stationery items or moderate student-listed NEW and USED items.
                  </p>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!stTitle.trim() || stPrice === '') return;
                    const res = await fetch('/api/store/items', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        title: stTitle,
                        category: stCategory,
                        condition: stCondition,
                        price: stPrice,
                        imageUrl: stImageUrl,
                        sellerName: 'StudySaathi Official Store',
                        sellerRole: 'Admin'
                      })
                    });
                    const data = await res.json();
                    if (res.ok && data.item) {
                      setStoreItemsList(prev => [data.item, ...prev]);
                      setStTitle('');
                      setStPrice('');
                      setStImageUrl('');
                      showToast(data.message);
                    }
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <input
                    type="text"
                    required
                    placeholder="Stationery Name *"
                    value={stTitle}
                    onChange={(e) => setStTitle(e.target.value)}
                    className="lg:col-span-2 px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <select
                    value={stCategory}
                    onChange={(e) => setStCategory(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-semibold"
                  >
                    <option value="Paper Stationery">Paper Stationery</option>
                    <option value="Writing Essentials">Writing Essentials</option>
                    <option value="Gadgets & Accessories">Gadgets &amp; Accessories</option>
                    <option value="Answer Sheets">Answer Sheets</option>
                    <option value="Best Deal Combos">Best Deal Combos</option>
                  </select>
                  <select
                    value={stCondition}
                    onChange={(e) => setStCondition(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold"
                  >
                    <option value="NEW">NEW ITEM</option>
                    <option value="USED">USED ITEM</option>
                  </select>
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="Price (₹) *"
                    value={stPrice}
                    onChange={(e) => setStPrice(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <button type="submit" className="px-4 py-2 bg-[#5A4BDA] text-white font-bold rounded-xl">
                    + Add Item
                  </button>
                </form>

                {storeItemsList.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">No stationery items in Saathi Store yet.</div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs max-h-96 overflow-y-auto">
                    {storeItemsList.map(it => (
                      <div key={it.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded ${it.condition === 'USED' ? 'bg-[#0F766E] text-white' : 'bg-[#5A4BDA] text-white'}`}>
                            {it.condition}
                          </span>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate">{it.title}</div>
                            <div className="text-[11px] text-slate-500">{it.category} • ₹{it.price} • By {it.seller_name}</div>
                          </div>
                        </div>
                        <button
                          onClick={async () => {
                            await fetch(`/api/store/items/${it.id}`, { method: 'DELETE' });
                            setStoreItemsList(prev => prev.filter(x => x.id !== it.id));
                            showToast('Store item deleted');
                          }}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SECTION 13: SETTINGS & DIAGNOSTICS */}
          {activeMenu === 'Settings' && (
            <div className="space-y-6 animate-in fade-in max-w-3xl">
              
              {/* Platform Feature Controls */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Platform Module &amp; Feature Controls</h3>
                  <p className="text-xs text-slate-500">Enable or pause live modules on the Student Website in real time</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {[
                    { key: 'feature_mentors', label: '1-on-1 Mentorship Network' },
                    { key: 'feature_test_series', label: 'Test Series & Exam Runner' },
                    { key: 'feature_pyqs', label: 'PYQ Portal (Free & Paid)' },
                    { key: 'feature_store', label: 'Saathi Store (New & Used)' },
                    { key: 'feature_community', label: 'Community, Groups & News' },
                    { key: 'feature_ncert', label: 'NCERT Chapter & Test Hub' }
                  ].map((feat) => {
                    const isOn = systemSettings[feat.key] !== '0';
                    return (
                      <div key={feat.key} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-200">
                        <span className="font-bold text-slate-800">{feat.label}</span>
                        <button
                          type="button"
                          onClick={async () => {
                            const nextVal = isOn ? '0' : '1';
                            setSystemSettings((prev) => ({ ...prev, [feat.key]: nextVal }));
                            await fetch('/api/admin/settings', {
                              method: 'PUT',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ [feat.key]: nextVal })
                            });
                            showToast(`${feat.label} ${nextVal === '1' ? 'enabled' : 'paused'}`);
                          }}
                          className={`px-3 py-1 rounded-lg font-extrabold text-[11px] transition ${
                            isOn ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-700'
                          }`}
                        >
                          {isOn ? 'Enabled' : 'Paused'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* SQLite Health Diagnostics Card */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-zinc-900 text-indigo-400 flex items-center justify-center">
                      <Database className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">Live SQLite Diagnostics</h3>
                      <p className="text-xs text-slate-500">Real-time database performance and journal telemetry</p>
                    </div>
                  </div>

                  <button
                    onClick={handleRunDiagnosticsPing}
                    className="px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-900 text-xs font-bold rounded-xl transition flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-[#5A4BDA]" />
                    <span>Ping DB</span>
                  </button>
                </div>

                {diagnosticsData && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-2 border-t border-slate-100">
                    <div className="p-3 bg-slate-50 rounded-xl">
                      <span className="text-slate-400 block text-[10px]">Ping Latency</span>
                      <span className="font-mono font-bold text-[#5A4BDA] text-sm">{diagnosticsData.queryLatencyMs} ms</span>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl">
                      <span className="text-slate-400 block text-[10px]">DB Size on Disk</span>
                      <span className="font-mono font-bold text-slate-800 text-sm">{diagnosticsData.fileSizeKb} KB</span>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl">
                      <span className="text-slate-400 block text-[10px]">Journal Mode</span>
                      <span className="font-mono font-bold text-zinc-900 text-sm">{diagnosticsData.journalMode?.toUpperCase()}</span>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl">
                      <span className="text-slate-400 block text-[10px]">Memory Heap</span>
                      <span className="font-mono font-bold text-slate-800 text-sm">{diagnosticsData.memoryUsageMb} MB</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Platform Settings Form */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Platform System Parameters</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Settings persisted directly to SQLite system_settings table</p>
                </div>

                <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Platform Name</label>
                    <input
                      type="text"
                      value={systemSettings.platform_name || 'StudySaathi Civil Services Ecosystem'}
                      onChange={(e) => setSystemSettings({ ...systemSettings, platform_name: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Platform Fee Commission (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="50"
                      value={systemSettings.platform_commission || '10'}
                      onChange={(e) => setSystemSettings({ ...systemSettings, platform_commission: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                    />
                    <span className="text-[11px] text-slate-400 mt-0.5 block">Creators automatically receive 100 - Commission% on every note sale.</span>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold py-2.5 px-6 rounded-xl transition shadow-xs"
                    >
                      Save System Parameters
                    </button>
                  </div>
                </form>
              </div>

              {/* Firebase Authentication & Console Settings */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <Shield className="w-5 h-5 text-[#5A4BDA]" />
                      <h2 className="text-xl font-bold text-slate-900">Firebase Authentication Console</h2>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Configure real Firebase API keys for live Google OAuth and Email/Password credentials.
                    </p>
                  </div>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                    systemSettings.firebase_api_key ? 'bg-indigo-50 text-[#4938C7] border-indigo-200' : 'bg-zinc-100 text-zinc-700 border-zinc-200'
                  }`}>
                    <span className={`w-2 h-2 rounded-full ${systemSettings.firebase_api_key ? 'bg-[#5A4BDA] animate-pulse' : 'bg-zinc-500'}`}></span>
                    {systemSettings.firebase_api_key ? 'Firebase OAuth Active' : 'Local SQLite Auth Active'}
                  </span>
                </div>

                <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Firebase Project ID</label>
                      <input
                        type="text"
                        value={systemSettings.firebase_project_id ?? ''}
                        onChange={(e) => setSystemSettings({ ...systemSettings, firebase_project_id: e.target.value })}
                        placeholder="e.g. studysaathi-prod"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-[11px]"
                      />
                    </div>

                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Firebase API Key</label>
                      <input
                        type="text"
                        value={systemSettings.firebase_api_key ?? ''}
                        onChange={(e) => setSystemSettings({ ...systemSettings, firebase_api_key: e.target.value })}
                        placeholder="Paste Web API Key (AIzaSy...)"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-[11px]"
                      />
                    </div>

                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Auth Domain</label>
                      <input
                        type="text"
                        value={systemSettings.firebase_auth_domain ?? ''}
                        onChange={(e) => setSystemSettings({ ...systemSettings, firebase_auth_domain: e.target.value })}
                        placeholder="your-project.firebaseapp.com"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-[11px]"
                      />
                    </div>

                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Web App ID</label>
                      <input
                        type="text"
                        value={systemSettings.firebase_app_id ?? ''}
                        onChange={(e) => setSystemSettings({ ...systemSettings, firebase_app_id: e.target.value })}
                        placeholder="1:123456789:web:abcdef"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-[11px]"
                      />
                    </div>

                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Storage Bucket</label>
                      <input
                        type="text"
                        value={systemSettings.firebase_storage_bucket ?? ''}
                        onChange={(e) => setSystemSettings({ ...systemSettings, firebase_storage_bucket: e.target.value })}
                        placeholder="your-project.firebasestorage.app"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-[11px]"
                      />
                    </div>

                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Messaging Sender ID</label>
                      <input
                        type="text"
                        value={systemSettings.firebase_messaging_sender_id ?? ''}
                        onChange={(e) => setSystemSettings({ ...systemSettings, firebase_messaging_sender_id: e.target.value })}
                        placeholder="Sender ID from Firebase Console"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-[11px]"
                      />
                    </div>
                  </div>

                  {/* Production Quick Guide Card */}
                  <div className="p-3.5 bg-zinc-950 text-white rounded-2xl border border-zinc-800 space-y-2 text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-indigo-400">Firebase Console Setup Instructions:</span>
                      <a
                        href="https://console.firebase.google.com/"
                        target="_blank"
                        rel="noreferrer"
                        className="text-zinc-400 hover:text-white flex items-center gap-1 underline text-[10px]"
                      >
                        <span>Open Firebase Console</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <ol className="list-decimal list-inside space-y-1 text-zinc-300">
                      <li>Log in to <span className="text-white font-mono">console.firebase.google.com</span> and create or open your project.</li>
                      <li>Navigate to <b>Build &gt; Authentication &gt; Sign-in method</b> and enable <b>Email/Password</b> and <b>Google</b>.</li>
                      <li>Go to <b>Project Settings &gt; General &gt; Your apps</b>, add a Web App, and paste the configuration keys into the inputs above.</li>
                      <li>Click <b>Save &amp; Apply Firebase Credentials</b> to persist keys in both SQLite and client runtime.</li>
                    </ol>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="submit"
                      className="bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold py-2.5 px-6 rounded-xl transition shadow-xs flex items-center gap-2"
                    >
                      <Shield className="w-4 h-4" />
                      <span>Save &amp; Apply Firebase Credentials</span>
                    </button>
                    <span className="text-zinc-500 text-[11px]">Dynamic reload without rebuild required</span>
                  </div>
                </form>
              </div>

              {/* Razorpay Payment Gateway Credentials */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">Razorpay Payment Gateway</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Add your Razorpay API Key ID &amp; Key Secret for dynamic live checkout, or use your Razorpay Payment Button ID.
                    </p>
                  </div>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                    (systemSettings.razorpay_key_id && systemSettings.razorpay_key_secret)
                      ? 'bg-teal-50 text-[#0F766E] border-teal-200'
                      : 'bg-indigo-50 text-[#4938C7] border-indigo-200'
                  }`}>
                    {(systemSettings.razorpay_key_id && systemSettings.razorpay_key_secret) ? 'Live API Keys Active' : 'Payment Button Active'}
                  </span>
                </div>

                <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Razorpay Key ID</label>
                      <input
                        type="text"
                        placeholder="rzp_live_... or rzp_test_..."
                        value={systemSettings.razorpay_key_id ?? ''}
                        onChange={(e) => setSystemSettings({ ...systemSettings, razorpay_key_id: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Razorpay Key Secret</label>
                      <input
                        type="password"
                        placeholder="Key Secret"
                        value={systemSettings.razorpay_key_secret ?? ''}
                        onChange={(e) => setSystemSettings({ ...systemSettings, razorpay_key_secret: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Payment Button ID</label>
                      <input
                        type="text"
                        value={systemSettings.razorpay_button_id ?? 'pl_P7Hy5PfOlQ2Uf2'}
                        onChange={(e) => setSystemSettings({ ...systemSettings, razorpay_button_id: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold py-2.5 px-6 rounded-xl transition shadow-xs"
                  >
                    Save Razorpay Gateway Config
                  </button>
                </form>
              </div>

              {/* Change Super Admin Password */}
              <form onSubmit={handleChangeAdminPassword} className="bg-white rounded-3xl border border-zinc-200 p-6 shadow-2xs space-y-4 text-xs">
                <div>
                  <h3 className="font-bold text-zinc-900 text-base flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-[#5A4BDA]" />
                    <span>Change Master Administrator Password</span>
                  </h3>
                  <p className="text-zinc-500 mt-0.5">Credentials are hashed immediately with salted scrypt in SQLite.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="password"
                    required
                    placeholder="Current Password"
                    value={adminCurrentPw}
                    onChange={(e) => setAdminCurrentPw(e.target.value)}
                    className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="New Password (6+ chars)"
                    value={adminNewPw}
                    onChange={(e) => setAdminNewPw(e.target.value)}
                    className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                  <input
                    type="password"
                    required
                    placeholder="Confirm New Password"
                    value={adminConfirmPw}
                    onChange={(e) => setAdminConfirmPw(e.target.value)}
                    className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-zinc-900 hover:bg-black text-white font-bold py-2 px-5 rounded-xl transition"
                >
                  Update Admin Password
                </button>
              </form>

              {/* Clean Production Database Reset */}
              <div className="bg-white rounded-3xl border border-zinc-200 p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-zinc-900 text-sm">Clean Platform Database Reset</h3>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Purge all uploaded notes, orders, study materials, and non-admin user rows to start fresh. Super Admin &amp; Settings are preserved.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCleanResetDb}
                  className="px-4 py-2.5 bg-zinc-900 hover:bg-black text-white rounded-xl text-xs font-bold shrink-0 transition"
                >
                  Clear Non-Admin Data
                </button>
              </div>

            </div>
          )}

        </main>

      </div>

      {/* ==========================================
          MODALS & DIALOGS
      ========================================== */}

      {/* MODAL 1: ADD USER */}
      {activeModal === 'addUser' && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Create New Platform User</h3>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreateUser} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Full Name</label>
                <input type="text" required value={newUserName} onChange={e => setNewUserName(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border rounded-xl" />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Email</label>
                <input type="email" required value={newUserEmail} onChange={e => setNewUserEmail(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border rounded-xl" />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Password</label>
                <input type="password" required value={newUserPassword} onChange={e => setNewUserPassword(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border rounded-xl" />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Account Role</label>
                <input 
                  type="text" 
                  disabled 
                  value="Student (Aspirant)" 
                  className="w-full px-3 py-2 bg-slate-100 border border-slate-200 text-slate-600 font-semibold rounded-xl" 
                />
                <span className="text-[10px] text-slate-400 mt-1 block">All created platform accounts are registered as Aspirant Students.</span>
              </div>
              <div className="pt-2 flex gap-2">
                <button type="button" onClick={() => setActiveModal(null)} className="flex-1 py-2 border rounded-xl">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold rounded-xl">Create User</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: DIRECT ADD MENTOR TO PLATFORM */}
      {activeModal === 'addMentor' && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-[#5A4BDA]" />
                <h3 className="font-bold text-slate-900 text-base">Add Verified Faculty Mentor</h3>
              </div>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleDirectAddMentor} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Mentor Full Name</label>
                  <input type="text" required value={mName} onChange={e => setMName(e.target.value)} placeholder="e.g. Dr. Alok Nath" className="w-full px-3 py-2 bg-slate-50 border rounded-xl" />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Email Address</label>
                  <input type="email" required value={mEmail} onChange={e => setMEmail(e.target.value)} placeholder="alok.faculty@gmail.com" className="w-full px-3 py-2 bg-slate-50 border rounded-xl" />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Mentor Login Password (Optional, min 6 chars)</label>
                <input type="password" minLength={6} value={mPassword} onChange={e => setMPassword(e.target.value)} placeholder="Leave blank for default setup credential" className="w-full px-3 py-2 bg-slate-50 border rounded-xl" />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Academic Credentials / Title</label>
                <input type="text" required value={mTitle} onChange={e => setMTitle(e.target.value)} placeholder="e.g. AIR 45, Ex-IRS Officer & Senior GS Faculty" className="w-full px-3 py-2 bg-slate-50 border rounded-xl" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Target Examinations</label>
                  <input type="text" required value={mExams} onChange={e => setMExams(e.target.value)} placeholder="e.g. UPSC CSE, State PCS, SSC CGL" className="w-full px-3 py-2 bg-slate-50 border rounded-xl" />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Subjects Handled</label>
                  <input type="text" required value={mSubjects} onChange={e => setMSubjects(e.target.value)} placeholder="e.g. Indian Polity, Modern History" className="w-full px-3 py-2 bg-slate-50 border rounded-xl" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Teaching Experience (Years)</label>
                  <input type="number" min="1" value={mExp} onChange={e => setMExp(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border rounded-xl" />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Hourly Fee (₹)</label>
                  <input type="number" min="99" step="50" value={mRate} onChange={e => setMRate(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border rounded-xl" />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Profile Photo Avatar Preset</label>
                <div className="flex items-center gap-2 mb-2">
                  {[
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
                    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80',
                    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
                    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80'
                  ].map((presetUrl, idx) => (
                    <img
                      key={idx}
                      src={presetUrl}
                      alt="Preset"
                      onClick={() => setMAvatar(presetUrl)}
                      className={`w-10 h-10 rounded-full object-cover cursor-pointer border-2 transition ${
                        mAvatar === presetUrl ? 'border-[#5A4BDA] scale-110 ring-2 ring-indigo-100' : 'border-slate-200 opacity-60 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
                <input type="text" value={mAvatar} onChange={e => setMAvatar(e.target.value)} placeholder="Or paste image URL" className="w-full px-3 py-2 bg-slate-50 border rounded-xl text-[11px]" />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Teaching Bio & Pedagogy</label>
                <textarea rows="2" value={mBio} onChange={e => setMBio(e.target.value)} placeholder="Pedagogy, focus on conceptual clarity, doubt clearing style..." className="w-full px-3 py-2 bg-slate-50 border rounded-xl"></textarea>
              </div>

              <div className="pt-2 flex gap-2">
                <button type="button" onClick={() => setActiveModal(null)} className="flex-1 py-2.5 border rounded-xl">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold rounded-xl shadow-xs transition">Add Mentor to Platform</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD STUDY MATERIAL (Real File Upload) */}
      {activeModal === 'addStudyMaterial' && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Upload Study Material</h3>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreateStudyMaterial} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Resource Title</label>
                <input type="text" required value={smTitle} onChange={e => setSmTitle(e.target.value)} placeholder="e.g. Rotational Mechanics Formula Sheet" className="w-full px-3 py-2 bg-slate-50 border rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Target Exam</label>
                  <select value={smExam} onChange={e => setSmExam(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border rounded-xl">
                    <option value="UPSC CSE">UPSC CSE</option>
                    <option value="JEE Main & Adv">JEE Main & Adv</option>
                    <option value="NEET UG">NEET UG</option>
                    <option value="State PCS">State PCS</option>
                    <option value="SSC">SSC</option>
                    <option value="Banking">Banking</option>
                    <option value="Defense">Defense</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Category</label>
                  <select value={smCategory} onChange={e => setSmCategory(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border rounded-xl">
                    <option value="Syllabus & Blueprint">Syllabus & Blueprint</option>
                    <option value="Mindmaps & Flowcharts">Mindmaps & Flowcharts</option>
                    <option value="Quick Revision Notes">Quick Revision Notes</option>
                    <option value="Maps & Atlases">Maps & Atlases</option>
                    <option value="Value Addition Materials">Value Addition Materials</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Short Summary / Description</label>
                <textarea rows="2" value={smDescription} onChange={e => setSmDescription(e.target.value)} placeholder="What topics or exam chapters does this file cover?" className="w-full px-3 py-2 bg-slate-50 border rounded-xl" />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Attach File (PDF, DOC, Image, TXT)</label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
                  onChange={e => setSmFile(e.target.files?.[0] || null)}
                  className="w-full px-3 py-2 bg-slate-50 border rounded-xl text-[11px] file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-zinc-900 file:text-white file:font-bold"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Or External Document Link (Optional)</label>
                <input type="url" value={smFileUrl} onChange={e => setSmFileUrl(e.target.value)} placeholder="https://..." className="w-full px-3 py-2 bg-slate-50 border rounded-xl" />
              </div>
              <div className="pt-2 flex gap-2">
                <button type="button" onClick={() => setActiveModal(null)} className="flex-1 py-2 border rounded-xl">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold rounded-xl">Upload &amp; Publish</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: CREATE ANNOUNCEMENT */}
      {activeModal === 'addAnnouncement' && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Broadcast Platform Announcement</h3>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreateAnnouncement} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Announcement Title</label>
                <input type="text" required value={annTitle} onChange={e => setAnnTitle(e.target.value)} placeholder="e.g. UPSC Prelims 2025 Test Series Live" className="w-full px-3 py-2 bg-slate-50 border rounded-xl" />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Badge Tag</label>
                <select value={annBadge} onChange={e => setAnnBadge(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border rounded-xl">
                  <option value="ANNOUNCEMENT">ANNOUNCEMENT</option>
                  <option value="FEATURED">FEATURED</option>
                  <option value="IMPORTANT">IMPORTANT</option>
                  <option value="NEW">NEW</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Content Details</label>
                <textarea rows="3" required value={annContent} onChange={e => setAnnContent(e.target.value)} placeholder="Describe announcement..." className="w-full px-3 py-2 bg-slate-50 border rounded-xl"></textarea>
              </div>
              <div className="pt-2 flex gap-2">
                <button type="button" onClick={() => setActiveModal(null)} className="flex-1 py-2 border rounded-xl">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold rounded-xl">Broadcast</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: INVOICE / RECEIPT VIEWER */}
      {selectedOrderForInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Tax Invoice & Receipt</h3>
                <span className="text-[11px] font-mono text-[#5A4BDA] font-bold">{selectedOrderForInvoice.id}</span>
              </div>
              <button onClick={() => setSelectedOrderForInvoice(null)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>

            <div className="space-y-3 text-xs bg-slate-50 p-4 rounded-2xl">
              <div className="flex justify-between">
                <span className="text-slate-500">Customer Name:</span>
                <span className="font-bold text-slate-900">{selectedOrderForInvoice.userName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Customer Email:</span>
                <span className="font-mono text-slate-800">{selectedOrderForInvoice.userEmail}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Resource:</span>
                <span className="font-bold text-slate-900">{selectedOrderForInvoice.resourceTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment Method:</span>
                <span className="text-slate-800">{selectedOrderForInvoice.paymentMethod || 'UPI (Google Pay)'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Transaction Status:</span>
                <span className="font-bold text-[#5A4BDA]">{selectedOrderForInvoice.status}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200">
                <span className="font-bold text-slate-900">Total Amount Paid:</span>
                <span className="text-base font-extrabold text-zinc-950">₹{selectedOrderForInvoice.amount}</span>
              </div>
            </div>

            <div className="pt-2 flex gap-2">
              <button 
                onClick={() => { window.print(); }} 
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl flex items-center justify-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                <span>Print Invoice</span>
              </button>
              <button 
                onClick={() => setSelectedOrderForInvoice(null)} 
                className="flex-1 py-2.5 bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 5: NOTE PREVIEW */}
      {selectedNoteForPreview && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Note Resource Preview</h3>
              <button onClick={() => setSelectedNoteForPreview(null)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            
            <div className="flex gap-4">
              <img src={selectedNoteForPreview.cover_image} alt="" className="w-24 h-32 object-cover rounded-xl border shrink-0" />
              <div className="space-y-1.5 text-xs">
                <span className="px-2 py-0.5 rounded bg-zinc-900 text-white font-bold text-[10px] uppercase">
                  {selectedNoteForPreview.exam} • {selectedNoteForPreview.subject}
                </span>
                <h4 className="font-bold text-slate-900 text-sm leading-tight">{selectedNoteForPreview.title}</h4>
                <p className="text-slate-500 line-clamp-2">{selectedNoteForPreview.description}</p>
                <div className="pt-1 flex items-center gap-3">
                  <span className="text-base font-extrabold text-zinc-950">₹{selectedNoteForPreview.price}</span>
                  <span className="text-slate-400">• {selectedNoteForPreview.pages} pages</span>
                </div>
              </div>
            </div>

            <div className="pt-2 flex gap-2">
              <button 
                onClick={() => setSelectedNoteForPreview(null)} 
                className="flex-1 py-2 border rounded-xl text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 6: ADD NCERT */}
      {activeModal === 'addNcert' && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Add NCERT Resource Link</h3>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAddNcert} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Book Title</label>
                <input type="text" required value={ncertTitle} onChange={e => setNcertTitle(e.target.value)} placeholder="e.g. Democratic Politics - II" className="w-full px-3 py-2 bg-slate-50 border rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Class</label>
                  <select value={ncertClass} onChange={e => setNcertClass(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border rounded-xl">
                    {[6, 7, 8, 9, 10, 11, 12].map(c => <option key={c} value={c}>Class {c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Subject</label>
                  <select value={ncertSubject} onChange={e => setNcertSubject(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border rounded-xl">
                    {['Polity', 'History', 'Geography', 'Economy', 'Physics', 'Chemistry', 'Biology', 'Science', 'Mathematics', 'English', 'Hindi'].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Official NCERT Link (ncert.nic.in/textbook.php)</label>
                <input type="url" value={ncertOfficialUrl} onChange={e => setNcertOfficialUrl(e.target.value)} placeholder="https://ncert.nic.in/textbook.php?keps2=0-10" className="w-full px-3 py-2 bg-slate-50 border rounded-xl" />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Upload Textbook PDF (Optional)</label>
                <input type="file" accept=".pdf" onChange={e => setNcertPdfFile(e.target.files[0])} className="w-full px-3 py-1.5 bg-slate-50 border rounded-xl text-[11px]" />
              </div>
              <div className="pt-2 flex gap-2">
                <button type="button" onClick={() => setActiveModal(null)} className="flex-1 py-2 border rounded-xl">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold rounded-xl">Save &amp; Link NCERT</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 7: ADD CURRENT AFFAIRS */}
      {activeModal === 'addCa' && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Publish News Article</h3>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAddCurrentAffairs} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Article Headline</label>
                <input type="text" required value={caTitle} onChange={e => setCaTitle(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border rounded-xl" />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Category</label>
                <select value={caCategory} onChange={e => setCaCategory(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border rounded-xl">
                  {['Economy', 'Environment', 'International Relations', 'Technology', 'Governance'].map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Brief Excerpt</label>
                <input type="text" required value={caExcerpt} onChange={e => setCaExcerpt(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border rounded-xl" />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Full In-depth Analysis</label>
                <textarea rows="4" required value={caContent} onChange={e => setCaContent(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border rounded-xl"></textarea>
              </div>
              <div className="pt-2 flex gap-2">
                <button type="button" onClick={() => setActiveModal(null)} className="flex-1 py-2 border rounded-xl">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold rounded-xl">Publish</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 8: ADD PYQ */}
      {activeModal === 'addPyq' && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Upload PYQ Question Paper PDF</h3>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAddPyq} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Question Paper Title *</label>
                <input type="text" required value={pyqTitle} onChange={e => setPyqTitle(e.target.value)} placeholder="e.g. UPSC CSE Prelims GS Paper 1 (2024)" className="w-full p-2.5 bg-slate-50 border rounded-xl" />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div>
                  <label className="font-semibold block mb-1">Exam / Level</label>
                  <select value={pyqExam} onChange={e => setPyqExam(e.target.value)} className="w-full p-2 bg-slate-50 border rounded-xl">
                    {ACADEMIC_EXAM_GROUPS.map(grp => (
                      <optgroup key={grp.group} label={grp.group}>
                        {grp.exams.map(ex => <option key={ex} value={ex}>{ex}</option>)}
                      </optgroup>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold block mb-1">Stage</label>
                  <select value={pyqStage} onChange={e => setPyqStage(e.target.value)} className="w-full p-2 bg-slate-50 border rounded-xl">
                    <option value="Prelims">Prelims</option>
                    <option value="Mains">Mains</option>
                    <option value="Tier 1">Tier 1</option>
                    <option value="Board Exam">Board Exam</option>
                    <option value="Semester / PG">Semester / PG</option>
                    <option value="Full Paper">Full Paper</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold block mb-1">Subject</label>
                  <select value={pyqSubject} onChange={e => setPyqSubject(e.target.value)} className="w-full p-2 bg-slate-50 border rounded-xl">
                    {SUBJECT_FILTERS.filter(s => s !== 'All Subjects').map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="font-semibold block mb-1">Year</label>
                  <select value={pyqYear} onChange={e => setPyqYear(e.target.value)} className="w-full p-2 bg-slate-50 border rounded-xl">
                    {[2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019].map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <label className="font-semibold block mb-1">Upload PYQ PDF *</label>
                  <input type="file" accept=".pdf" required onChange={e => setPyqFile(e.target.files[0])} className="w-full p-2 bg-slate-50 border rounded-xl text-[11px]" />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Access Control</label>
                  <select value={pyqAccessType} onChange={e => setPyqAccessType(e.target.value)} className="w-full p-2 bg-slate-50 border rounded-xl font-bold">
                    <option value="free">Free (₹0)</option>
                    <option value="subscription">Subscription Locked</option>
                    <option value="paid">Paid (One-Time ₹)</option>
                  </select>
                </div>
                {pyqAccessType === 'paid' && (
                  <div>
                    <label className="font-semibold block mb-1">Price (₹)</label>
                    <input type="number" min="1" value={pyqPrice} onChange={e => setPyqPrice(e.target.value)} placeholder="e.g. 49" className="w-full p-2 bg-slate-50 border rounded-xl" />
                  </div>
                )}
              </div>
              <div>
                <label className="font-semibold block mb-1">Paper Overview / Key Topics (Optional)</label>
                <textarea rows="2" value={pyqExp} onChange={e => setPyqExp(e.target.value)} placeholder="e.g. Official UPSC set A with answer key notes" className="w-full p-2 bg-slate-50 border rounded-xl"></textarea>
              </div>
              <div className="pt-2 flex gap-2">
                <button type="button" onClick={() => setActiveModal(null)} className="flex-1 py-2 border rounded-xl">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold rounded-xl">Upload PYQ PDF</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 9: ADD NOTE SHORTCUT */}
      {activeModal === 'addNote' && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 space-y-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-zinc-900 text-indigo-400 flex items-center justify-center mx-auto">
              <Plus className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Add Note to Marketplace</h3>
              <p className="text-xs text-slate-500 mt-1">
                Admins and verified sellers can upload notes with chapter previews, syllabus tags, and pricing via the Notes Upload Portal.
              </p>
            </div>
            <div className="flex gap-2 pt-2">
              <button onClick={() => setActiveModal(null)} className="flex-1 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold">Close</button>
              <button onClick={() => { setActiveModal(null); navigate('sell-notes'); }} className="flex-1 py-2 rounded-xl bg-[#5A4BDA] hover:bg-[#4938C7] text-white text-xs font-bold">Open Uploader</button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Footer */}
      <footer className="bg-white border-t border-slate-200 px-6 py-3 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400">
        <div>StudySaathi Admin Panel • SQLite Database Engine Connected</div>
        <div className="flex gap-4 mt-1 sm:mt-0">
          <span>Role: Super Admin ({user?.email})</span>
          <span>© 2025 StudySaathi. All rights reserved.</span>
        </div>
      </footer>

    </div>
  );
}
