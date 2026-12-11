import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  X, 
  Trash2, 
  ShoppingCart, 
  ArrowRight, 
  Tag, 
  BookOpen, 
  ShieldCheck 
} from 'lucide-react';

export default function CartDrawer() {
  const { 
    cart, 
    cartOpen, 
    setCartOpen, 
    removeFromCart, 
    openCheckout, 
    showToast 
  } = useApp();

  const [coupon, setCoupon] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);

  if (!cartOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.price, 0);
  const discountAmount = Math.round((subtotal * discountPercent) / 100);
  const total = subtotal - discountAmount;

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (coupon.trim().toUpperCase() === 'TOPPER15' || coupon.trim().toUpperCase() === 'STUDY10') {
      setDiscountPercent(15);
      showToast('Coupon code applied: 15% Topper Discount!');
    } else {
      showToast('Invalid coupon code. Try TOPPER15', 'info');
    }
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    setCartOpen(false);
    openCheckout({
      title: cart.length === 1 ? cart[0].title : `Cart Bundle (${cart.length} items)`,
      amount: total,
      orderId: '#ORD-' + Math.floor(1000 + Math.random() * 9000),
      isCart: true
    });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/70 backdrop-blur-xs flex justify-end animate-in fade-in">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300 border-l border-zinc-200">
        
        {/* Drawer Header */}
        <div className="p-4 sm:p-5 border-b border-zinc-200 flex items-center justify-between bg-zinc-50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-black text-white flex items-center justify-center font-bold shadow-sm border border-zinc-800">
              <ShoppingCart className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="font-black text-zinc-900 text-base">Your Study Cart</h3>
              <p className="text-xs text-zinc-500 font-medium">{cart.length} {cart.length === 1 ? 'item' : 'items'} selected</p>
            </div>
          </div>
          <button 
            onClick={() => setCartOpen(false)}
            className="p-2 text-zinc-400 hover:text-zinc-700 rounded-full hover:bg-zinc-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-zinc-400">
              <div className="w-16 h-16 rounded-full bg-zinc-100 flex items-center justify-center mb-4">
                <BookOpen className="w-8 h-8 text-zinc-400" />
              </div>
              <p className="font-bold text-zinc-800 text-base">Your cart is empty</p>
              <p className="text-xs text-zinc-500 max-w-xs mt-1">
                Explore notes, NCERT resources, and verified ranker materials to add them here.
              </p>
            </div>
          ) : (
            cart.map(item => (
              <div 
                key={item.id} 
                className="flex gap-3.5 p-3.5 rounded-2xl border border-zinc-200 hover:border-zinc-400 bg-white transition shadow-xs"
              >
                <img 
                  src={item.coverImage || "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=150&q=80"} 
                  alt={item.title} 
                  className="w-16 h-20 rounded-xl object-cover shrink-0 border border-zinc-200"
                />
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-black text-white px-2 py-0.5 rounded-md">
                        {item.exam || 'UPSC'}
                      </span>
                      <span className="text-[10px] text-zinc-500 font-medium">
                        {item.subject || 'Polity'}
                      </span>
                    </div>
                    <h4 className="text-xs sm:text-sm font-bold text-zinc-900 truncate">
                      {item.title}
                    </h4>
                  </div>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-zinc-100">
                    <span className="font-black text-zinc-950 text-sm">
                      {item.price === 0 ? 'FREE' : `₹${item.price}`}
                    </span>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-zinc-400 hover:text-black p-1 rounded-md transition"
                      title="Remove"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Drawer Footer */}
        {cart.length > 0 && (
          <div className="p-4 sm:p-6 border-t border-zinc-200 bg-zinc-50 space-y-4">
            
            {/* Coupon input */}
            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 absolute left-3 top-3 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Coupon (e.g. TOPPER15)"
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                  className="w-full text-xs pl-8 pr-3 py-2 bg-white rounded-xl border border-zinc-300 focus:outline-none focus:ring-1 focus:ring-zinc-900 uppercase font-semibold"
                />
              </div>
              <button
                type="submit"
                className="bg-zinc-900 hover:bg-black text-white text-xs font-bold px-3 py-2 rounded-xl transition"
              >
                Apply
              </button>
            </form>

            {/* Calculations */}
            <div className="text-xs space-y-1.5 text-zinc-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-zinc-800">₹{subtotal}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-zinc-900 font-bold">
                  <span>Topper Discount ({discountPercent}%)</span>
                  <span>-₹{discountAmount}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-bold text-zinc-900 pt-2 border-t border-zinc-200">
                <span>Total Amount</span>
                <span className="text-zinc-950 font-black text-lg">₹{total}</span>
              </div>
            </div>

            {/* Checkout Button */}
            <button
              onClick={handleCheckout}
              className="w-full bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold py-3.5 px-4 rounded-xl text-sm shadow-md shadow-[#5A4BDA]/30 transition flex items-center justify-center gap-2"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-zinc-500 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-zinc-800" />
              <span>Instant Digital Access after checkout</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
