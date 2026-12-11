import React, { createContext, useContext, useState, useEffect } from 'react';
import confetti from 'canvas-confetti';

const AppContext = createContext();

export function AppProvider({ children, storagePrefix = 'studysaathi' }) {
  const userStorageKey = `${storagePrefix}_user`;
  const tokenStorageKey = `${storagePrefix}_token`;
  const cartStorageKey = `${storagePrefix}_cart`;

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
  const [authToken, setAuthToken] = useState(() => {
    try {
      return localStorage.getItem(tokenStorageKey) || '';
    } catch {
      return '';
    }
  });

  const setAuthSession = (userData, token = '') => {
    setUser(userData);
    if (userData && token) {
      setAuthToken(token);
      try { localStorage.setItem(tokenStorageKey, token); } catch (_) {}
    } else if (!userData) {
      setAuthToken('');
      try { localStorage.removeItem(tokenStorageKey); } catch (_) {}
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
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(cartStorageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentItem, setPaymentItem] = useState(null);
  const [toast, setToast] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [quickActionModal, setQuickActionModal] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(cartStorageKey, JSON.stringify(cart));
    } catch (e) {
      console.error(e);
    }
  }, [cart, cartStorageKey]);

  const refreshNotifications = async () => {
    try {
      const params = new URLSearchParams();
      if (user?.email) params.append('email', user.email);
      if (user?.role) params.append('role', user.role);
      const res = await fetch(`/api/notifications?${params.toString()}`);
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
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    try {
      await fetch('/api/notifications/read-all', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user?.email || '', role: user?.role || 'student' })
      });
    } catch (e) {
      console.error(e);
    }
  };

  const addToCart = (note) => {
    if (cart.some(item => item.id === note.id)) {
      showToast('Note is already in your cart!', 'info');
      setCartOpen(true);
      return;
    }
    setCart(prev => [...prev, {
      id: note.id,
      title: note.title,
      exam: note.exam,
      subject: note.subject,
      price: note.price,
      format: note.format || 'PDF',
      coverImage: note.coverImage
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
        triggerConfetti
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
