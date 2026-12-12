import React, { createContext, useContext, useState, useEffect } from 'react';
import confetti from 'canvas-confetti';

const AppContext = createContext();

export function AppProvider({ children, storagePrefix = 'studysaathi' }) {
  const userStorageKey = `${storagePrefix}_user`;
  const tokenStorageKey = `${storagePrefix}_token`;

  const [currentPage, setCurrentPage] = useState('home');
  const [history, setHistory] = useState(['home']);
  const [pageParams, setPageParams] = useState({});
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(userStorageKey);
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });
  const cartStorageKey = user?.email
    ? `${storagePrefix}_cart_${user.email.toLowerCase()}`
    : `${storagePrefix}_cart_guest`;
  const [authToken, setAuthToken] = useState(() => {
    try {
      return localStorage.getItem(tokenStorageKey) || '';
    } catch {
      return '';
    }
  });
  const [targetTrack, setTargetTrackState] = useState(() => {
    try {
      return localStorage.getItem(`${storagePrefix}_track`) || 'all';
    } catch {
      return 'all';
    }
  });
  const [trackModalOpen, setTrackModalOpen] = useState(false);

  const setTargetTrack = async (trackId) => {
    const clean = trackId || 'all';
    setTargetTrackState(clean);
    try {
      localStorage.setItem(`${storagePrefix}_track`, clean);
      if (user?.email) {
        localStorage.setItem(`${storagePrefix}_track_${user.email.toLowerCase()}`, clean);
      }
    } catch (_) {}
    if (user?.id) {
      setUser(prev => prev ? { ...prev, targetTrack: clean } : prev);
      try {
        await fetch('/api/auth/profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: user.id, targetTrack: clean })
        });
      } catch (_) {}
    }
  };

  const setAuthSession = (userData, token = '') => {
    setUser(userData);
    if (userData && token) {
      setAuthToken(token);
      try { localStorage.setItem(tokenStorageKey, token); } catch (_) {}
    } else if (!userData) {
      setAuthToken('');
      try { localStorage.removeItem(tokenStorageKey); } catch (_) {}
    }
    if (userData && userData.role !== 'admin') {
      const savedUserTrack = userData.targetTrack || localStorage.getItem(`${storagePrefix}_track_${(userData.email || '').toLowerCase()}`);
      if (savedUserTrack) {
        setTargetTrackState(savedUserTrack);
        try { localStorage.setItem(`${storagePrefix}_track`, savedUserTrack); } catch (_) {}
      } else {
        setTrackModalOpen(true);
      }
    }
  };

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(userStorageKey, JSON.stringify(user));
      } else {
        localStorage.removeItem(userStorageKey);
        localStorage.removeItem(tokenStorageKey);
      }
    } catch (e) {
      console.error(e);
    }
  }, [user, userStorageKey, tokenStorageKey]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const navigate = (page, params = {}) => {
    setHistory(prev => (prev[prev.length - 1] === page ? prev : [...prev, page]));
    setCurrentPage(page);
    setPageParams(params);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const goBack = () => {
    if (history.length > 1) {
      const updated = [...history];
      updated.pop(); // remove current
      const prev = updated[updated.length - 1] || 'home';
      setHistory(updated);
      setCurrentPage(prev);
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else {
      setCurrentPage('home');
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentItem, setPaymentItem] = useState(null);
  const [toast, setToast] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [quickActionModal, setQuickActionModal] = useState(null);

  // Load user-specific cart when user logs in; clear cart when logged out
  useEffect(() => {
    if (!user?.email) {
      setCart([]);
      setCartOpen(false);
      return;
    }
    try {
      const saved = localStorage.getItem(cartStorageKey);
      setCart(saved ? JSON.parse(saved) : []);
    } catch {
      setCart([]);
    }
  }, [user?.email, cartStorageKey]);

  useEffect(() => {
    if (!user?.email) return;
    try {
      localStorage.setItem(cartStorageKey, JSON.stringify(cart));
    } catch (e) {
      console.error(e);
    }
  }, [cart, cartStorageKey, user?.email]);

  const refreshNotifications = async () => {
    if (!user?.email) {
      setNotifications([]);
      return;
    }
    try {
      const params = new URLSearchParams();
      params.append('email', user.email);
      if (user?.role) params.append('role', user.role);
      const headers = authToken ? { Authorization: `Bearer ${authToken}` } : {};
      const res = await fetch(`/api/notifications?${params.toString()}`, { headers });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    refreshNotifications();
  }, [user?.email, user?.role]);

  const markAllNotificationsRead = async () => {
    if (!user?.email) return;
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    try {
      await fetch('/api/notifications/read-all', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {})
        },
        body: JSON.stringify({ email: user.email, role: user.role || 'student' })
      });
    } catch (e) {
      console.error(e);
    }
  };

  const addToCart = (note) => {
    if (!user) {
      showToast('Please sign in to add items to your cart', 'error');
      navigate('login');
      return;
    }
    if (cart.some(item => item.id === note.id)) {
      showToast('Item is already in your cart!', 'info');
      setCartOpen(true);
      return;
    }
    setCart(prev => [...prev, {
      id: note.id,
      title: note.title,
      exam: note.exam || note.category,
      subject: note.subject || note.condition,
      price: note.price,
      format: note.format || 'PDF',
      coverImage: note.coverImage || note.image_url
    }]);
    showToast(`Added "${note.title}" to cart!`);
    setCartOpen(true);
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(item => item.id !== id));
    showToast('Removed from cart', 'info');
  };

  const clearCart = () => setCart([]);

  const openCheckout = (item = null) => {
    if (!user) {
      showToast('Please sign in to place an order or make a payment', 'error');
      setCartOpen(false);
      navigate('login');
      return;
    }
    setPaymentItem(item || (cart.length > 0 ? {
      title: cart.length === 1 ? cart[0].title : `${cart.length} Study Resources Bundle`,
      amount: cart.reduce((sum, i) => sum + i.price, 0),
      orderId: '#ORD-' + Math.floor(1000 + Math.random() * 9000),
      id: cart.map(i => i.id).join(','),
      isCart: true
    } : null));
    setPaymentModalOpen(true);
  };

  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (e) {
      // safe fallback
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentPage,
        pageParams,
        navigate,
        goBack,
        user,
        setUser,
        authToken,
        setAuthSession,
        cart,
        cartOpen,
        setCartOpen,
        addToCart,
        removeFromCart,
        clearCart,
        paymentModalOpen,
        setPaymentModalOpen,
        paymentItem,
        openCheckout,
        openPaymentModal: openCheckout,
        toast,
        showToast,
        notifications,
        setNotifications,
        refreshNotifications,
        markAllNotificationsRead,
        quickActionModal,
        setQuickActionModal,
        targetTrack,
        setTargetTrack,
        trackModalOpen,
        setTrackModalOpen,
        triggerConfetti
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
