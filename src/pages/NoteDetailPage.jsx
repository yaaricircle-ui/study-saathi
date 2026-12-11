import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  ChevronRight, 
  Star, 
  CheckCircle, 
  ShieldCheck, 
  ShoppingCart, 
  ArrowRight, 
  FileText, 
  ZoomIn, 
  ZoomOut, 
  Maximize2, 
  Download, 
  Share2, 
  Heart, 
  Flag, 
  Eye,
  Check,
  Sparkles
} from 'lucide-react';

export default function NoteDetailPage() {
  const { user, pageParams, navigate, addToCart, openCheckout, showToast } = useApp();
  const noteId = pageParams.id || '';

  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasPurchased, setHasPurchased] = useState(false);
  const [activePreviewIndex, setActivePreviewIndex] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [reviewText, setReviewText] = useState('');
  const [userRating, setUserRating] = useState(5);

  useEffect(() => {
    if (noteId) fetchNote();
    else setLoading(false);
  }, [noteId, user?.email]);

  const fetchNote = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/notes/${noteId}`);
      if (res.ok) {
        const data = await res.json();
        setNote(data.note);
        if (data.note?.price === 0) {
          setHasPurchased(true);
        } else if (user?.email) {
          const ordRes = await fetch(`/api/orders?email=${encodeURIComponent(user.email)}`);
          if (ordRes.ok) {
            const ordData = await ordRes.json();
            const owns = (ordData.orders || []).some(o =>
              String(o.resourceId || '').split(',').map(s => s.trim()).includes(noteId)
            );
            setHasPurchased(owns || user.role === 'admin' || data.note?.authorId === user.id);
          }
        }
      } else {
        setNote(null);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="w-10 h-10 border-2 border-[#5A4BDA] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-zinc-500 font-medium">Loading note details...</p>
      </div>
    );
  }

  if (!note) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-zinc-900">Note Not Found</h2>
        <button
          onClick={() => navigate('notes')}
          className="mt-4 bg-[#5A4BDA] text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-md shadow-[#5A4BDA]/30"
        >
          Return to Marketplace
        </button>
      </div>
    );
  }

  const previews = note.previewImages && note.previewImages.length > 0
    ? note.previewImages
    : [note.coverImage, note.coverImage, note.coverImage, note.coverImage];

  const handleBuyNow = () => {
    openCheckout({
      title: note.title,
      amount: note.price,
      orderId: '#ORD-' + Math.floor(1000 + Math.random() * 9000),
      id: note.id
    });
  };

  const handleAddReview = async (e) => {
    e.preventDefault();
    if (!reviewText.trim()) return;
    try {
      const res = await fetch(`/api/notes/${note.id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id || '',
          userName: user?.name || 'Verified Reader',
          rating: userRating,
          comment: reviewText.trim()
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setNote(prev => ({
          ...prev,
          rating: data.rating,
          reviewsCount: data.reviewsCount,
          reviews: data.reviews
        }));
        showToast('Your verified review has been saved!');
        setReviewText('');
      } else {
        showToast(data.error || 'Could not submit review', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to post review', 'error');
    }
  };

  const handleDownloadNote = () => {
    showToast(`Downloading "${note.title}"...`);
    window.open(`/api/notes/${note.id}/download`, '_blank');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 text-zinc-900">
      
      {/* Breadcrumb Navigation */}
      <div className="flex items-center justify-between">
        <nav className="flex items-center gap-1.5 text-xs text-zinc-500 font-medium truncate max-w-xl">
          <button onClick={() => navigate('home')} className="hover:text-[#5A4BDA] transition">Home</button>
          <ChevronRight className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          <button onClick={() => navigate('notes')} className="hover:text-[#5A4BDA] transition">Notes</button>
          <ChevronRight className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          <span className="font-bold text-zinc-900 truncate">{note.title}</span>
        </nav>
        <button
          onClick={() => navigate('notes')}
          className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-700 text-xs font-semibold shadow-xs transition"
        >
          <span>← Back to Notes</span>
        </button>
      </div>

      {/* Main Detail Grid: Preview on Left, Details on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Big Document Previewer (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-zinc-200 p-5 shadow-2xs space-y-4">
          
          {/* Preview Container */}
          <div className="relative rounded-2xl bg-zinc-950 overflow-hidden flex flex-col items-center justify-center min-h-[440px] max-h-[580px] p-4 group border border-zinc-800">
            
            {/* Top Toolbar */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10 pointer-events-none">
              <span className="bg-[#5A4BDA] text-white font-bold text-[11px] px-3 py-1 rounded-full uppercase tracking-wider shadow-sm pointer-events-auto">
                PREVIEW • Page {activePreviewIndex + 1} of {previews.length}
              </span>

              <div className="flex items-center gap-1 bg-black/80 backdrop-blur-md p-1 rounded-xl pointer-events-auto text-white border border-white/10">
                <button 
                  onClick={() => setZoomLevel(prev => Math.max(70, prev - 15))}
                  className="p-1.5 hover:bg-white/20 rounded-lg transition" 
                  title="Zoom Out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="text-[10px] font-mono px-1">{zoomLevel}%</span>
                <button 
                  onClick={() => setZoomLevel(prev => Math.min(160, prev + 15))}
                  className="p-1.5 hover:bg-white/20 rounded-lg transition" 
                  title="Zoom In"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Simulated Note Preview Paper */}
            <div 
              className="bg-white rounded-xl shadow-2xl overflow-hidden transition-all duration-200 w-full max-w-md aspect-[1/1.35] relative paper-pattern p-6 flex flex-col justify-between"
              style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'center center' }}
            >
              {/* Handwritten Note Appearance Simulation */}
              <div className="space-y-4">
                <div className="border-b-2 border-zinc-300 pb-2 flex justify-between items-baseline">
                  <h3 className="font-handwriting text-2xl font-bold text-zinc-950">
                    {note.title} — Summary
                  </h3>
                  <span className="font-mono text-xs text-zinc-400">P.{activePreviewIndex + 1}</span>
                </div>

                <div className="space-y-3 font-handwriting text-lg text-zinc-800 leading-relaxed">
                  <p className="underline decoration-[#5A4BDA] decoration-2 font-bold">
                    Core Theoretical Framework & Problem Solving:
                  </p>
                  <p>
                    • Fundamental conservation principles derived directly from first principles.
                  </p>
                  <p>
                    • Step-by-step resolution of previous year JEE / UPSC tricky concepts.
                  </p>
                  <p>
                    • Quick examination shortcuts, mindmaps, and mnemonics for swift revision.
                  </p>
                </div>

                {/* Hand-drawn flowchart box */}
                <div className="border border-dashed border-zinc-400 bg-zinc-50 p-3 rounded-lg text-xs space-y-1 font-sans">
                  <div className="font-bold text-[#4938C7] uppercase tracking-wider text-[10px]">
                    Topper's Concept Anchor
                  </div>
                  <div className="flex items-center justify-between text-zinc-800 font-semibold text-[11px]">
                    <span>Theory Analysis</span>
                    <span>➔</span>
                    <span>Standard Numerical</span>
                    <span>➔</span>
                    <span>Advanced PYQ Application</span>
                  </div>
                  <div className="text-[10px] text-zinc-500 text-center font-medium">
                    (Standard 3-Tier Problem Solving Mastery)
                  </div>
                </div>
              </div>

              {/* Watermark */}
              <div className="pt-4 text-center border-t border-zinc-200 text-[11px] text-zinc-400 font-sans flex items-center justify-between">
                <span>StudySaathi Verified Digital Edition</span>
                <span>Watermark Protected</span>
              </div>
            </div>

          </div>

          {/* Interactive Thumbnails Selector */}
          <div className="flex items-center gap-3 overflow-x-auto pb-1 pt-1">
            {previews.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setActivePreviewIndex(idx)}
                className={`relative w-20 h-24 rounded-xl overflow-hidden border-2 shrink-0 transition ${
                  activePreviewIndex === idx
                    ? 'border-[#5A4BDA] ring-2 ring-indigo-100 scale-105'
                    : 'border-zinc-200 hover:border-zinc-400 opacity-70 hover:opacity-100'
                }`}
              >
                <img src={img} alt={`Page ${idx + 1}`} className="w-full h-full object-cover" />
                <span className="absolute bottom-1 right-1 bg-black/80 text-white text-[9px] px-1 rounded font-bold">
                  {idx + 1}
                </span>
              </button>
            ))}
          </div>

        </div>

        {/* Right Column: Note Meta, Author, Highlights & Actions (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-zinc-200 p-6 sm:p-7 shadow-2xs space-y-6">
          
          {/* Title & Tags */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-zinc-950 text-white text-xs font-bold px-2.5 py-1 rounded-md">
                {note.exam}
              </span>
              <span className="bg-zinc-100 text-zinc-800 text-xs font-semibold px-2.5 py-1 rounded-md">
                {note.format}
              </span>
              <span className="bg-zinc-100 text-zinc-800 text-xs font-semibold px-2.5 py-1 rounded-md">
                {note.year}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 leading-tight">
              {note.title}
            </h1>
          </div>

          {/* Author / Seller Info */}
          <div className="flex items-center justify-between py-3 px-4 bg-zinc-50 rounded-2xl border border-zinc-200">
            <div className="flex items-center gap-3">
              <img
                src={note.authorAvatar}
                alt={note.author}
                className="w-10 h-10 rounded-full object-cover ring-2 ring-white"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold text-zinc-900">{note.author}</span>
                  {note.isVerifiedSeller && (
                    <span className="flex items-center gap-0.5 text-[10px] bg-indigo-50 text-[#4938C7] border border-indigo-200 font-bold px-1.5 py-0.5 rounded">
                      <CheckCircle className="w-3 h-3 text-[#5A4BDA]" />
                      Verified Notes
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1 text-xs text-zinc-700 mt-0.5">
                  <Star className="w-3.5 h-3.5 fill-zinc-900 text-zinc-900" />
                  <span className="font-bold text-zinc-800">{note.rating}</span>
                  <span className="text-zinc-500 text-[11px]">({note.reviewsCount} reviews)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Pricing Box */}
          <div className="flex items-baseline gap-3">
            <div className="text-3xl font-black text-zinc-950">
              {note.price === 0 ? 'FREE' : `₹${note.price}`}
            </div>
            {note.originalPrice && note.originalPrice > note.price && (
              <div className="text-base text-zinc-400 line-through font-medium">
                ₹{note.originalPrice}
              </div>
            )}
            <span className="text-xs bg-zinc-100 text-zinc-800 border border-zinc-200 px-2.5 py-0.5 rounded font-bold">
              Instant PDF Download
            </span>
          </div>

          {/* Main Action Buttons */}
          <div className="space-y-3 pt-1">
            {hasPurchased ? (
              <button
                onClick={handleDownloadNote}
                className="w-full bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold py-3.5 px-6 rounded-2xl text-sm shadow-md shadow-[#5A4BDA]/30 transition flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Download Resource File</span>
              </button>
            ) : (
              <>
                <button
                  onClick={handleBuyNow}
                  className="w-full bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold py-3.5 px-6 rounded-2xl text-sm shadow-md shadow-[#5A4BDA]/30 transition flex items-center justify-center gap-2"
                >
                  <span>Buy Now</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => addToCart(note)}
                  className="w-full border-2 border-zinc-900 text-zinc-900 hover:bg-zinc-900 hover:text-white font-bold py-3 px-6 rounded-2xl text-sm transition flex items-center justify-center gap-2"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Add to Cart</span>
                </button>
              </>
            )}
          </div>

          {/* Key Highlights list */}
          <div className="space-y-2.5 pt-2 border-t border-zinc-100">
            <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-wider">
              Key Highlights
            </h4>
            <div className="space-y-2">
              {(note.keyHighlights || [
                `${note.pages} pages`,
                'Handwritten notes',
                'Well structured',
                'Easy to understand'
              ]).map((highlight, index) => (
                <div key={index} className="flex items-center gap-2.5 text-xs text-zinc-700">
                  <div className="w-4 h-4 rounded-full bg-zinc-900 text-white flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </div>
                  <span>{highlight}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Description section */}
          <div className="space-y-2 pt-2 border-t border-zinc-100">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-wider">
                Description
              </h4>
              <button 
                onClick={() => showToast('Issue reported to review team.', 'info')}
                className="text-[11px] text-zinc-400 hover:text-zinc-700 flex items-center gap-1 transition"
              >
                <Flag className="w-3 h-3" />
                <span>Report</span>
              </button>
            </div>
            <p className="text-xs text-zinc-600 leading-relaxed">
              {note.description}
            </p>
          </div>

          {/* Quick Review Form & Verified Reviews */}
          <form onSubmit={handleAddReview} className="pt-2 border-t border-zinc-100 space-y-2.5">
            <label className="text-xs font-bold text-zinc-800 block">
              Leave a Verified Review
            </label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setUserRating(star)}
                  className="text-zinc-900 hover:scale-110 transition"
                >
                  <Star className={`w-4 h-4 ${star <= userRating ? 'fill-zinc-900 text-zinc-900' : 'text-zinc-300'}`} />
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Share your experience with this note..."
                className="w-full text-xs px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:border-[#5A4BDA]"
              />
              <button
                type="submit"
                className="bg-zinc-900 hover:bg-black text-white text-xs font-bold px-4 py-2 rounded-xl shrink-0 transition"
              >
                Submit
              </button>
            </div>
          </form>

          {note.reviews && note.reviews.length > 0 && (
            <div className="pt-2 border-t border-zinc-100 space-y-2">
              <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-wider">
                Student Reviews ({note.reviews.length})
              </h4>
              <div className="space-y-2 max-h-44 overflow-y-auto">
                {note.reviews.map(rev => (
                  <div key={rev.id} className="p-2.5 rounded-xl bg-zinc-50 border border-zinc-100 text-xs">
                    <div className="flex items-center justify-between font-bold text-zinc-900">
                      <span>{rev.user_name}</span>
                      <span>★ {rev.rating}.0</span>
                    </div>
                    <p className="text-zinc-600 mt-1">{rev.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
