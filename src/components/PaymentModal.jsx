import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { 
  ShieldCheck, 
  CreditCard, 
  Smartphone, 
  Building2, 
  Wallet, 
  CheckCircle2, 
  X, 
  Lock, 
  ArrowRight,
  Download,
  QrCode
} from 'lucide-react';

function RazorpayPaymentButton({ buttonId = 'pl_P7Hy5PfOlQ2Uf2', isLiveKeysConfigured, razorpayPayIdInput, setRazorpayPayIdInput }) {
  const formRef = useRef(null);

  useEffect(() => {
    const container = formRef.current;
    if (!container) return;
    container.innerHTML = '';
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/payment-button.js';
    script.setAttribute('data-payment_button_id', buttonId);
    script.async = true;
    container.appendChild(script);
    return () => {
      if (container) container.innerHTML = '';
    };
  }, [buttonId]);

  return (
    <div className="p-4 rounded-2xl bg-indigo-50/80 border border-indigo-200 space-y-3 text-center">
      <div className="text-xs font-bold text-[#1B2124]">
        {isLiveKeysConfigured ? 'Official Razorpay API Checkout Ready' : 'Official Razorpay Payment Button'}
      </div>
      {isLiveKeysConfigured ? (
        <p className="text-[11px] text-slate-600">
          Click <strong>Pay Now</strong> below to open the official Razorpay Checkout popup for the exact amount. Payments sync directly to your Razorpay Dashboard.
        </p>
      ) : (
        <>
          <p className="text-[11px] text-slate-600">
            Step 1: Pay directly on Razorpay using the official button below (records on <strong>dashboard.razorpay.com</strong>):
          </p>
          <div className="flex justify-center pt-1">
            <form ref={formRef}></form>
          </div>
          <div className="text-left pt-2 border-t border-indigo-200/80 space-y-1.5">
            <label className="text-[11px] font-bold text-slate-700 block">
              Step 2: Paste Razorpay Payment ID from receipt (e.g. <span className="font-mono">pay_...</span>) to unlock immediately:
            </label>
            <input
              type="text"
              value={razorpayPayIdInput}
              onChange={(e) => setRazorpayPayIdInput(e.target.value)}
              placeholder="pay_P7Hy5... (from Razorpay receipt)"
              className="w-full px-3 py-2 bg-white border border-indigo-200 rounded-xl text-xs font-mono focus:outline-none focus:border-[#5A4BDA]"
            />
            <p className="text-[10px] text-slate-500">
              Tip: Add Razorpay Key ID &amp; Key Secret in Admin Settings → Razorpay Payment Gateway for 1-click auto-verified exact-amount Razorpay popup.
            </p>
          </div>
        </>
      )}
    </div>
  );
}

export default function PaymentModal() {
  const { 
    paymentModalOpen, 
    setPaymentModalOpen, 
    paymentItem, 
    clearCart, 
    showToast, 
    triggerConfetti,
    refreshNotifications,
    user,
    setUser,
    authToken,
    navigate
  } = useApp();

  const [paymentMethod, setPaymentMethod] = useState('razorpay'); // 'razorpay' | 'upi' | 'card' | 'netbanking' | 'wallet'
  const [razorpayButtonId, setRazorpayButtonId] = useState('pl_P7Hy5PfOlQ2Uf2');
  const [razorpayPayIdInput, setRazorpayPayIdInput] = useState('');
  const [isLiveKeysConfigured, setIsLiveKeysConfigured] = useState(false);
  const [upiId, setUpiId] = useState('');
  const [selectedUpiApp, setSelectedUpiApp] = useState('Google Pay');
  const [buyerName, setBuyerName] = useState(user?.name || '');
  const [buyerEmail, setBuyerEmail] = useState(user?.email || '');
  const [cardNumber, setCardNumber] = useState('');
  const [liveWalletBalance, setLiveWalletBalance] = useState(Number(user?.walletBalance || 0));
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponDiscount, setCouponDiscount] = useState(0);

  useEffect(() => {
    if (paymentModalOpen) {
      setIsSuccess(false);
      setIsProcessing(false);
      setCompletedOrder(null);
      setCouponCode('');
      setAppliedCoupon(null);
      setCouponDiscount(0);
      setPaymentMethod('razorpay');
      fetch('/api/config/payment')
        .then(r => r.json())
        .then(d => {
          if (d.razorpayButtonId) setRazorpayButtonId(d.razorpayButtonId);
          setIsLiveKeysConfigured(Boolean(d.isLiveKeysConfigured));
        })
        .catch(() => {});
      if (user?.email) {
        fetch(`/api/auth/me?email=${encodeURIComponent(user.email)}`)
          .then(r => r.json())
          .then(d => {
            if (d.user) {
              const bal = Number(d.user.walletBalance || 0);
              setLiveWalletBalance(bal);
              setUser(prev => prev ? { ...prev, walletBalance: bal } : prev);
            }
          })
          .catch(() => setLiveWalletBalance(Number(user?.walletBalance || 0)));
      } else {
        setLiveWalletBalance(0);
      }
    }
  }, [paymentModalOpen, paymentItem?.id, paymentItem?.amount, paymentItem?.type, user?.email]);

  const loadRazorpaySdk = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);

  if (!paymentModalOpen || !paymentItem) return null;

  const effectiveName = user?.name || buyerName.trim();
  const effectiveEmail = user?.email || buyerEmail.trim();
  const payableAmount = Math.max(0, Number(paymentItem.amount || 0) - couponDiscount);

  const handlePay = async () => {
    if (!effectiveEmail) {
      showToast('Please enter your email or sign in to complete checkout', 'error');
      return;
    }
    if (paymentMethod === 'wallet') {
      if (!user) {
        showToast('Please sign in to pay using StudySaathi Wallet', 'error');
        return;
      }
      if (liveWalletBalance < payableAmount) {
        const shortfall = Math.ceil(payableAmount - liveWalletBalance);
        showToast(`Insufficient wallet balance (₹${liveWalletBalance}). Top up ₹${shortfall} more to pay via Wallet.`, 'error');
        return;
      }
    }
    if (paymentMethod === 'razorpay' && !isLiveKeysConfigured && paymentItem.amount > 0) {
      if (!razorpayPayIdInput.trim() || !razorpayPayIdInput.trim().startsWith('pay_')) {
        showToast('Please complete payment on the Razorpay button above and enter the Razorpay Payment ID (starts with pay_)', 'error');
        return;
      }
    }
    if (paymentMethod === 'wallet' && paymentItem.amount > 0) {
      if (!user) {
        showToast('Please sign in to pay with StudySaathi Wallet', 'error');
        return;
      }
      if ((user.walletBalance || 0) < paymentItem.amount) {
        showToast(`Insufficient wallet balance (₹${user.walletBalance || 0}). Please pay via Razorpay or top up your wallet.`, 'error');
        return;
      }
    }

    setIsProcessing(true);

    const completeBackendPurchase = async (methodLabel, gatewayTxId = '') => {
      try {
        // 0. Mentor Subscription Upgrade Payment
        if (paymentItem.type === 'mentor_subscription') {
          const res = await fetch('/api/mentors/subscription/upgrade', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: effectiveEmail,
              planId: paymentItem.planId,
              paymentId: gatewayTxId || ('SUB-' + Date.now())
            })
          });
          const data = await res.json();
          if (!res.ok || !data.success) {
            setIsProcessing(false);
            showToast(data.error || 'Subscription upgrade failed', 'error');
            return;
          }
          setIsProcessing(false);
          setIsSuccess(true);
          setCompletedOrder({
            id: gatewayTxId || ('SUB-' + Date.now().toString().slice(-6)),
            userName: effectiveName || effectiveEmail.split('@')[0],
            userEmail: effectiveEmail,
            resourceTitle: paymentItem.title,
            amount: paymentItem.amount,
            status: 'Active (30 Days)',
            date: new Date().toISOString().split('T')[0],
            type: 'mentor_subscription'
          });
          triggerConfetti();
          if (refreshNotifications) refreshNotifications();
          return;
        }

        // 0B. Student Class Pass Subscription Payment
        if (paymentItem.type === 'student_subscription') {
          const res = await fetch('/api/student/subscription/upgrade', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: effectiveEmail,
              studentName: effectiveName || effectiveEmail.split('@')[0],
              planId: paymentItem.planId,
              paymentId: gatewayTxId || ('SSUB-' + Date.now())
            })
          });
          const data = await res.json();
          if (!res.ok || !data.success) {
            setIsProcessing(false);
            showToast(data.error || 'Class Pass activation failed', 'error');
            return;
          }
          setIsProcessing(false);
          setIsSuccess(true);
          setCompletedOrder({
            id: gatewayTxId || ('SSUB-' + Date.now().toString().slice(-6)),
            userName: effectiveName || effectiveEmail.split('@')[0],
            userEmail: effectiveEmail,
            resourceTitle: paymentItem.title,
            amount: paymentItem.amount,
            status: 'Active (30 Days)',
            date: new Date().toISOString().split('T')[0],
            type: 'student_subscription'
          });
          triggerConfetti();
          if (refreshNotifications) refreshNotifications();
          return;
        }

        // 0C. Test Series Purchase Payment
        if (paymentItem.type === 'test_series') {
          const res = await fetch('/api/test-series/purchase', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              userEmail: effectiveEmail,
              userName: effectiveName || effectiveEmail.split('@')[0],
              seriesId: paymentItem.id,
              amount: paymentItem.amount,
              paymentId: gatewayTxId || ('TSP-' + Date.now())
            })
          });
          const data = await res.json();
          if (!res.ok || !data.success) {
            setIsProcessing(false);
            showToast(data.error || 'Test Series unlock failed', 'error');
            return;
          }
          setIsProcessing(false);
          setIsSuccess(true);
          setCompletedOrder({
            id: gatewayTxId || ('TSP-' + Date.now().toString().slice(-6)),
            userName: effectiveName || effectiveEmail.split('@')[0],
            userEmail: effectiveEmail,
            resourceTitle: paymentItem.title,
            amount: paymentItem.amount,
            status: 'Unlocked',
            date: new Date().toISOString().split('T')[0],
            type: 'test_series'
          });
          triggerConfetti();
          if (refreshNotifications) refreshNotifications();
          return;
        }

        // 0D. Mentor Application Subscription Payment
        if (paymentItem.type === 'mentor_application_sub' && paymentItem.applicationData) {
          const res = await fetch('/api/mentors/apply', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ...paymentItem.applicationData,
              subscriptionPaymentId: gatewayTxId || ('MSUB-' + Date.now())
            })
          });
          const data = await res.json();
          if (!res.ok || !data.success) {
            setIsProcessing(false);
            showToast(data.error || 'Mentor application submission failed', 'error');
            return;
          }
          setIsProcessing(false);
          setIsSuccess(true);
          setCompletedOrder({
            id: data.applicationId || ('APP-' + Date.now().toString().slice(-6)),
            userName: effectiveName || effectiveEmail.split('@')[0],
            userEmail: effectiveEmail,
            resourceTitle: paymentItem.title,
            amount: paymentItem.amount,
            status: 'Submitted for Admin Approval',
            date: new Date().toISOString().split('T')[0],
            type: 'mentor_application_sub'
          });
          triggerConfetti();
          if (refreshNotifications) refreshNotifications();
          return;
        }

        // 0E. Paid PYQ Paper Unlock
        if (paymentItem.type === 'pyq') {
          const res = await fetch('/api/pyqs/purchase', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              userEmail: effectiveEmail,
              pyqId: paymentItem.id,
              amount: paymentItem.amount,
              paymentId: gatewayTxId || ('PYQ-' + Date.now()),
              paymentMethod: methodLabel
            })
          });
          const data = await res.json();
          if (!res.ok || !data.success) {
            setIsProcessing(false);
            showToast(data.error || 'PYQ unlock failed', 'error');
            return;
          }
          setIsProcessing(false);
          setIsSuccess(true);
          setCompletedOrder({
            id: gatewayTxId || ('PYQ-' + Date.now().toString().slice(-6)),
            userName: effectiveName || effectiveEmail.split('@')[0],
            userEmail: effectiveEmail,
            resourceTitle: paymentItem.title,
            amount: paymentItem.amount,
            status: 'Unlocked',
            date: new Date().toISOString().split('T')[0],
            type: 'pyq'
          });
          triggerConfetti();
          return;
        }

        // 1. Mentor Class Booking Payment
        if (paymentItem.type === 'mentor_booking' && paymentItem.bookingData) {
          const res = await fetch('/api/mentors/book', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ...paymentItem.bookingData,
              studentName: effectiveName || effectiveEmail.split('@')[0],
              studentEmail: effectiveEmail,
              paymentMethod: methodLabel
            })
          });
          const data = await res.json();
          if (!res.ok || !data.success) {
            setIsProcessing(false);
            showToast(data.error || 'Class payment failed', 'error');
            return;
          }
          setIsProcessing(false);
          setIsSuccess(true);
          setCompletedOrder({
            id: data.booking?.id || ('MB-' + Date.now()),
            userName: effectiveName || effectiveEmail.split('@')[0],
            userEmail: effectiveEmail,
            resourceTitle: paymentItem.title,
            amount: paymentItem.amount,
            status: 'Confirmed',
            date: paymentItem.bookingData.date,
            type: 'mentor_booking'
          });
          triggerConfetti();
          if (user) {
            setUser(prev => ({ ...prev, totalPurchases: (prev.totalPurchases || 0) + 1 }));
          }
          if (refreshNotifications) refreshNotifications();
          return;
        }

        // 2. Wallet Top-Up Payment
        if (paymentItem.type === 'wallet_topup') {
          const res = await fetch('/api/auth/wallet', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              userId: user?.id,
              amount: paymentItem.amount,
              action: 'topup',
              paymentMethod: methodLabel,
              transactionId: gatewayTxId || ('PAY-' + Date.now().toString().slice(-6))
            })
          });
          const data = await res.json();
          if (!res.ok || !data.success) {
            setIsProcessing(false);
            showToast(data.error || 'Wallet top-up failed', 'error');
            return;
          }
          setIsProcessing(false);
          setIsSuccess(true);
          setCompletedOrder({
            id: gatewayTxId || ('WLT-' + Date.now().toString().slice(-6)),
            userName: effectiveName || effectiveEmail.split('@')[0],
            userEmail: effectiveEmail,
            resourceTitle: `Wallet Top-Up (₹${paymentItem.amount})`,
            amount: paymentItem.amount,
            status: 'Completed',
            date: new Date().toISOString().split('T')[0],
            type: 'wallet_topup'
          });
          triggerConfetti();
          if (user) {
            setUser(prev => ({ ...prev, walletBalance: data.walletBalance }));
          }
          if (refreshNotifications) refreshNotifications();
          return;
        }

        // 3. Notes / Cart Purchase Order
        const response = await fetch('/api/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(authToken ? { Authorization: `Bearer ${authToken}` } : {})
          },
          body: JSON.stringify({
            userId: user?.id || '',
            userName: effectiveName || effectiveEmail.split('@')[0],
            userEmail: effectiveEmail,
            resourceTitle: paymentItem.title,
            resourceId: paymentItem.id || '',
            amount: paymentItem.amount,
            paymentMethod: methodLabel
          })
        });

        const data = await response.json();
        if (!response.ok || !data.success) {
          setIsProcessing(false);
          showToast(data.error || 'Checkout failed', 'error');
          return;
        }

        setIsProcessing(false);
        setIsSuccess(true);
        setCompletedOrder(data.order);
        triggerConfetti();

        if (user) {
          setUser(prev => ({
            ...prev,
            walletBalance: data.updatedWalletBalance !== undefined ? data.updatedWalletBalance : prev.walletBalance,
            totalPurchases: (prev.totalPurchases || 0) + 1
          }));
        }

        if (paymentItem.isCart) {
          clearCart();
        }
        if (refreshNotifications) refreshNotifications();
      } catch (err) {
        console.error(err);
        setIsProcessing(false);
        showToast('Network error while completing payment', 'error');
      }
    };

    // Real Razorpay Standard Checkout for any online payment mode when API keys are configured
    if (paymentMethod !== 'wallet' && isLiveKeysConfigured && paymentItem.amount > 0) {
      const sdkLoaded = await loadRazorpaySdk();
      if (!sdkLoaded) {
        setIsProcessing(false);
        showToast('Could not load Razorpay Checkout SDK. Check internet connection.', 'error');
        return;
      }
      try {
        const orderRes = await fetch('/api/payments/razorpay/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: paymentItem.amount,
            receipt: `ss_${Date.now()}`,
            notes: { title: paymentItem.title, email: effectiveEmail }
          })
        });
        const orderData = await orderRes.json();
        if (!orderRes.ok || !orderData.success) {
          setIsProcessing(false);
          showToast(orderData.error || 'Razorpay order creation failed', 'error');
          return;
        }

        const rzp = new window.Razorpay({
          key: orderData.keyId,
          amount: orderData.amount,
          currency: orderData.currency || 'INR',
          name: 'StudySaathi',
          description: paymentItem.title,
          order_id: orderData.orderId,
          prefill: {
            name: effectiveName || '',
            email: effectiveEmail || ''
          },
          theme: { color: '#5A4BDA' },
          modal: {
            ondismiss: () => {
              setIsProcessing(false);
              showToast('Razorpay checkout cancelled', 'info');
            }
          },
          handler: async (rzpResponse) => {
            try {
              const verifyRes = await fetch('/api/payments/razorpay/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(rzpResponse)
              });
              const verifyData = await verifyRes.json();
              if (verifyRes.ok && verifyData.verified) {
                await completeBackendPurchase(`RAZORPAY (${rzpResponse.razorpay_payment_id})`, rzpResponse.razorpay_payment_id);
              } else {
                setIsProcessing(false);
                showToast(verifyData.error || 'Razorpay signature verification failed', 'error');
              }
            } catch {
              setIsProcessing(false);
              showToast('Network error verifying Razorpay payment', 'error');
            }
          }
        });
        rzp.on('payment.failed', (resp) => {
          setIsProcessing(false);
          showToast(resp?.error?.description || 'Payment failed in Razorpay. Please try again.', 'error');
        });
        rzp.open();
        return;
      } catch (err) {
        setIsProcessing(false);
        showToast('Could not initialize Razorpay checkout', 'error');
        return;
      }
    }

    const methodLabel = paymentMethod === 'razorpay'
      ? `RAZORPAY (${razorpayPayIdInput.trim() || razorpayButtonId})`
      : paymentMethod.toUpperCase() + (paymentMethod === 'upi' && upiId ? ` (${upiId.trim()})` : '');
    await completeBackendPurchase(methodLabel);
  };

  const handleDownloadReceipt = () => {
    if (!completedOrder) return;
    const text = [
      'STUDYSAATHI OFFICIAL PAYMENT RECEIPT',
      `Order ID: ${completedOrder.id}`,
      `Buyer: ${completedOrder.userName || effectiveName} (${completedOrder.userEmail || effectiveEmail})`,
      `Resource: ${completedOrder.resourceTitle}`,
      `Amount Paid: INR ${completedOrder.amount}`,
      `Status: ${completedOrder.status}`,
      `Date: ${completedOrder.date}`
    ].join('\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `StudySaathi_Receipt_${completedOrder.id.replace(/[^a-zA-Z0-9-]/g, '')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Receipt downloaded');
  };

  const handleClose = () => {
    setPaymentModalOpen(false);
    setIsSuccess(false);
    setIsProcessing(false);
    setCompletedOrder(null);
  };

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-zinc-200 overflow-hidden animate-in fade-in zoom-in-95">
        
        {/* Header */}
        <div className="bg-zinc-50 px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-zinc-900 text-white flex items-center justify-center font-bold">
              <Lock className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="font-black text-zinc-900 text-base">Secure Checkout</h3>
              <p className="text-[11px] text-zinc-500 font-medium">256-Bit SSL Encrypted Payment Gateway</p>
            </div>
          </div>
          <button 
            onClick={handleClose}
            className="text-zinc-400 hover:text-zinc-700 p-1.5 rounded-full hover:bg-zinc-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isSuccess ? (
          /* Payment Success State */
          <div className="p-8 text-center">
            <div className="w-18 h-18 bg-zinc-100 text-zinc-900 rounded-full flex items-center justify-center mx-auto mb-4 border border-zinc-300">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h4 className="text-2xl font-black text-zinc-900">Payment Confirmed!</h4>
            <p className="text-sm text-zinc-500 mt-1">
              Your order <span className="font-mono font-bold text-zinc-900">{completedOrder?.id}</span> is ready for instant access.
            </p>

            <div className="bg-zinc-50 rounded-2xl p-4 my-6 text-left border border-zinc-200 text-xs space-y-2.5">
              <div className="flex justify-between">
                <span className="text-zinc-500">Resource</span>
                <span className="font-bold text-zinc-900 truncate max-w-xs">{completedOrder?.resourceTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Amount Paid</span>
                <span className="font-black text-zinc-950 text-sm">₹{completedOrder?.amount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Payment Status</span>
                <span className="text-white bg-black px-2.5 py-0.5 rounded font-bold">Completed</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Date</span>
                <span className="text-zinc-700 font-medium">{completedOrder?.date}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => {
                  const target = completedOrder?.type === 'mentor_booking' ? 'classes' : 'profile';
                  handleClose();
                  navigate(target);
                  showToast(
                    completedOrder?.type === 'mentor_booking'
                      ? 'Your 1-on-1 class is scheduled! Join anytime from Classes.'
                      : 'Access your purchased notes in My Profile'
                  );
                }}
                className="flex-1 bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold py-3 px-4 rounded-xl text-sm transition shadow-md shadow-[#5A4BDA]/30"
              >
                {completedOrder?.type === 'mentor_booking' ? 'View Scheduled Classes' : 'Go to My Library'}
              </button>
              <button
                onClick={handleDownloadReceipt}
                className="flex-1 border border-zinc-300 hover:bg-zinc-50 text-zinc-800 font-bold py-3 px-4 rounded-xl text-sm transition flex items-center justify-center gap-1.5"
              >
                <Download className="w-4 h-4" /> Download Receipt
              </button>
            </div>
          </div>
        ) : (
          /* Payment Form */
          <div className="p-6">
            
            {/* Amount & Item Box */}
            <div className="bg-black text-white rounded-2xl p-5 border border-zinc-800 mb-6 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block">Total Payable</span>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <div className="text-3xl font-black text-white">
                    ₹{payableAmount}
                  </div>
                  {couponDiscount > 0 && (
                    <span className="text-xs line-through text-zinc-400">₹{paymentItem.amount}</span>
                  )}
                </div>
                <div className="text-xs text-zinc-300 font-medium mt-1 truncate max-w-xs">
                  {paymentItem.title}
                </div>
                <div className="text-[10px] text-zinc-500 font-mono mt-0.5">Order ID: {paymentItem.orderId || '#ORD-4587'}</div>
              </div>
              <div className="text-right">
                <span className="inline-block bg-zinc-800 border border-zinc-700 text-white text-xs px-3 py-1 rounded-full font-bold">
                  Instant Access
                </span>
              </div>
            </div>

            {/* Guest Buyer Contact Inputs if not logged in */}
            {!user && (
              <div className="mb-4 p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-2 text-xs">
                <span className="font-bold text-zinc-800 block">Buyer Account Details</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    className="px-3 py-2 bg-white border border-zinc-200 rounded-xl focus:outline-none focus:border-zinc-900"
                  />
                  <input
                    type="email"
                    placeholder="Email Address"
                    value={buyerEmail}
                    onChange={(e) => setBuyerEmail(e.target.value)}
                    className="px-3 py-2 bg-white border border-zinc-200 rounded-xl focus:outline-none focus:border-zinc-900"
                  />
                </div>
              </div>
            )}

            {/* Coupon Code Box (hidden for Wallet Top-up) */}
            {paymentItem.type !== 'wallet_topup' && Number(paymentItem.amount || 0) > 0 && (
              <div className="mb-4 p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-700">Have a Promo / Coupon Code?</span>
                  {appliedCoupon && (
                    <span className="text-[11px] font-extrabold text-emerald-700">
                      Applied {appliedCoupon.code} (-₹{couponDiscount})
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="Enter code (e.g. SAATHI20)"
                    className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl font-mono uppercase text-xs outline-none focus:border-[#5A4BDA]"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const res = await fetch('/api/coupons/validate', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ code: couponCode, amount: paymentItem.amount })
                        });
                        const data = await res.json();
                        if (res.ok && data.valid) {
                          setAppliedCoupon(data.coupon);
                          setCouponDiscount(data.discountAmount);
                          showToast(`Coupon ${data.coupon.code} applied! Saved ₹${data.discountAmount}`);
                        } else {
                          setAppliedCoupon(null);
                          setCouponDiscount(0);
                          showToast(data.error || 'Invalid coupon', 'error');
                        }
                      } catch {
                        showToast('Could not validate coupon', 'error');
                      }
                    }}
                    className="px-4 py-2 rounded-xl bg-black text-white font-bold text-xs hover:bg-zinc-800 transition"
                  >
                    Apply
                  </button>
                </div>
              </div>
            )}

            {/* Payment Method Tabs */}
            <div className="space-y-3 mb-6">
              <label className="text-xs font-bold text-zinc-700 uppercase tracking-wider block">
                Select Payment Mode
              </label>

              {/* Razorpay Live Gateway Option */}
              <div 
                onClick={() => setPaymentMethod('razorpay')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition flex items-center justify-between ${
                  paymentMethod === 'razorpay' ? 'border-[#5A4BDA] bg-indigo-50/70 ring-1 ring-[#5A4BDA]' : 'border-zinc-200 hover:bg-zinc-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#5A4BDA] text-white flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-zinc-900">Razorpay Checkout (UPI / Cards / Netbanking)</div>
                    <div className="text-xs text-zinc-500 font-medium">Official live Razorpay Payment Gateway</div>
                  </div>
                </div>
                <input 
                  type="radio" 
                  name="payment" 
                  checked={paymentMethod === 'razorpay'} 
                  onChange={() => setPaymentMethod('razorpay')} 
                  className="w-4 h-4 accent-[#5A4BDA]"
                />
              </div>

              {paymentMethod === 'razorpay' && (
                <RazorpayPaymentButton
                  buttonId={razorpayButtonId}
                  isLiveKeysConfigured={isLiveKeysConfigured}
                  razorpayPayIdInput={razorpayPayIdInput}
                  setRazorpayPayIdInput={setRazorpayPayIdInput}
                />
              )}

              {!isLiveKeysConfigured && (
                <>
              {/* UPI Option */}
              <div 
                onClick={() => setPaymentMethod('upi')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition flex items-center justify-between ${
                  paymentMethod === 'upi' ? 'border-black bg-zinc-100/70 ring-1 ring-black' : 'border-zinc-200 hover:bg-zinc-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-zinc-900 text-white flex items-center justify-center">
                    <Smartphone className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-zinc-900">UPI (Google Pay, PhonePe, Paytm, BHIM)</div>
                    <div className="text-xs text-zinc-500 font-medium">Zero transaction fees &amp; fastest confirmation</div>
                  </div>
                </div>
                <input 
                  type="radio" 
                  name="payment" 
                  checked={paymentMethod === 'upi'} 
                  onChange={() => setPaymentMethod('upi')} 
                  className="w-4 h-4 accent-black"
                />
              </div>

              {paymentMethod === 'upi' && (
                <div className="ml-4 pl-6 border-l-2 border-black py-2 space-y-3 animate-in fade-in">
                  <div className="flex gap-2">
                    {[
                      { name: 'Google Pay', suffix: '@okaxis' },
                      { name: 'PhonePe', suffix: '@ybl' },
                      { name: 'Paytm', suffix: '@paytm' }
                    ].map(app => (
                      <button
                        key={app.name}
                        type="button"
                        onClick={() => {
                          setSelectedUpiApp(app.name);
                          if (!upiId.trim() || upiId.includes('@')) {
                            const handle = (upiId.split('@')[0] || (effectiveEmail ? effectiveEmail.split('@')[0] : 'aspirant')).replace(/[^a-zA-Z0-9._-]/g, '');
                            setUpiId(`${handle}${app.suffix}`);
                          }
                        }}
                        className={`text-xs px-3 py-1.5 rounded-lg border font-semibold transition ${
                          selectedUpiApp === app.name
                            ? 'bg-[#5A4BDA] text-white border-[#5A4BDA]'
                            : 'border-zinc-200 bg-white text-zinc-800 hover:border-zinc-900'
                        }`}
                      >
                        {app.name}
                      </button>
                    ))}
                  </div>
                  <div>
                    <label className="text-[11px] text-zinc-600 font-bold block mb-1">Enter {selectedUpiApp} UPI VPA ID</label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="e.g. yourname@oksbi"
                      className="w-full text-xs px-3 py-2 border rounded-xl bg-white border-zinc-300 focus:outline-none focus:ring-1 focus:ring-black font-mono"
                    />
                  </div>
                </div>
              )}

              {/* Card Option */}
              <div 
                onClick={() => setPaymentMethod('card')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition flex items-center justify-between ${
                  paymentMethod === 'card' ? 'border-black bg-zinc-100/70 ring-1 ring-black' : 'border-zinc-200 hover:bg-zinc-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-zinc-900 text-white flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-zinc-900">Credit / Debit Card</div>
                    <div className="text-xs text-zinc-500 font-medium">Visa, Mastercard, RuPay cards accepted</div>
                  </div>
                </div>
                <input 
                  type="radio" 
                  name="payment" 
                  checked={paymentMethod === 'card'} 
                  onChange={() => setPaymentMethod('card')} 
                  className="w-4 h-4 accent-black"
                />
              </div>

              {paymentMethod === 'card' && (
                <div className="ml-4 pl-6 border-l-2 border-black py-2 space-y-2.5 animate-in fade-in">
                  <div>
                    <label className="text-[11px] text-zinc-600 font-bold block">Card Number</label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full text-xs px-3 py-2 border rounded-xl bg-white border-zinc-300 focus:outline-none focus:ring-1 focus:ring-black font-mono"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] text-zinc-600 font-bold block">Expiry (MM/YY)</label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full text-xs px-3 py-2 border rounded-xl bg-white border-zinc-300 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-zinc-600 font-bold block">CVV</label>
                      <input
                        type="password"
                        maxLength="4"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        className="w-full text-xs px-3 py-2 border rounded-xl bg-white border-zinc-300 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Net Banking */}
              <div 
                onClick={() => setPaymentMethod('netbanking')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition flex items-center justify-between ${
                  paymentMethod === 'netbanking' ? 'border-black bg-zinc-100/70 ring-1 ring-black' : 'border-zinc-200 hover:bg-zinc-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-zinc-900 text-white flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-zinc-900">Net Banking</div>
                    <div className="text-xs text-zinc-500 font-medium">All major Indian banks supported</div>
                  </div>
                </div>
                <input 
                  type="radio" 
                  name="payment" 
                  checked={paymentMethod === 'netbanking'} 
                  onChange={() => setPaymentMethod('netbanking')} 
                  className="w-4 h-4 accent-black"
                />
              </div>
                </>
              )}

              {/* Wallets */}
              {/* Wallet Option (Hidden for Wallet Top-Up) */}
              {paymentItem.type !== 'wallet_topup' && (
              <div className="space-y-2">
              <div 
                onClick={() => setPaymentMethod('wallet')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition flex items-center justify-between ${
                  paymentMethod === 'wallet' ? 'border-black bg-zinc-100/70 ring-1 ring-black' : 'border-zinc-200 hover:bg-zinc-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-zinc-900 text-white flex items-center justify-center">
                    <Wallet className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-zinc-900">StudySaathi Wallet</div>
                    <div className="text-xs text-zinc-500 font-medium">
                      {user ? `Available Balance: ₹${liveWalletBalance}` : 'Sign in to use StudySaathi Wallet'}
                    </div>
                  </div>
                </div>
                <input 
                  type="radio" 
                  name="payment" 
                  checked={paymentMethod === 'wallet'} 
                  onChange={() => setPaymentMethod('wallet')} 
                  className="w-4 h-4 accent-black"
                />
              </div>
              {paymentMethod === 'wallet' && (!user || liveWalletBalance < payableAmount) && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    {!user
                      ? 'Sign in to check your wallet balance.'
                      : `Insufficient balance (₹${liveWalletBalance}). Need ₹${Math.ceil(payableAmount - liveWalletBalance)} more.`}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentModalOpen(false);
                      navigate(user ? 'profile' : 'login');
                    }}
                    className="px-3 py-1 rounded-lg bg-black text-white font-bold text-[11px] hover:bg-zinc-800 transition"
                  >
                    {user ? 'Top Up Wallet →' : 'Sign In →'}
                  </button>
                </div>
              )}
              </div>
              )}
            </div>

            {/* Pay Button */}
            <button
              onClick={handlePay}
              disabled={isProcessing || (paymentMethod === 'wallet' && (!user || liveWalletBalance < payableAmount))}
              className="w-full bg-[#5A4BDA] hover:bg-[#4938C7] disabled:opacity-50 disabled:cursor-not-allowed text-white font-black py-3.5 px-6 rounded-2xl text-base shadow-lg shadow-[#5A4BDA]/30 transition flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Processing Secure Payment...</span>
                </>
              ) : (
                <>
                  <span>Pay Now ₹{payableAmount}</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>

            {/* Guarantee Footer */}
            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-zinc-500 font-medium">
              <ShieldCheck className="w-4 h-4 text-zinc-800" />
              <span>100% Encrypted Payment</span>
              <span>•</span>
              <span>Instant Download Access</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
