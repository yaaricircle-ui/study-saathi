import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  ShoppingBag,
  Plus,
  Search,
  Sparkles,
  Tag,
  Package,
  ShoppingCart,
  CheckCircle2,
  X,
  Upload,
  BookOpen,
  PenTool,
  Laptop,
  Layers
} from 'lucide-react';

const STORE_CATEGORIES = [
  { id: 'All', label: 'All Stationery', icon: Layers },
  { id: 'Paper Stationery', label: 'Paper Stationery', icon: BookOpen },
  { id: 'Writing Essentials', label: 'Writing Essentials', icon: PenTool },
  { id: 'Gadgets & Accessories', label: 'Gadgets & Accessories', icon: Laptop },
  { id: 'Answer Sheets', label: 'Answer Sheets', icon: Package },
  { id: 'Best Deal Combos', label: 'Best Deal Combos', icon: Sparkles }
];

export default function SaathiStorePage() {
  const { user, addToCart, openCheckout, showToast } = useApp();

  const [conditionTab, setConditionTab] = useState('NEW'); // 'NEW' | 'USED'
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Upload Stationery Item Modal
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [itemTitle, setItemTitle] = useState('');
  const [itemCategory, setItemCategory] = useState('Paper Stationery');
  const [itemCondition, setItemCondition] = useState('NEW');
  const [itemPrice, setItemPrice] = useState('');
  const [itemOriginalPrice, setItemOriginalPrice] = useState('');
  const [itemStock, setItemStock] = useState('5');
  const [itemDescription, setItemDescription] = useState('');
  const [itemImageUrl, setItemImageUrl] = useState('');
  const [itemImageFile, setItemImageFile] = useState(null);
  const [sellerName, setSellerName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchStoreItems();
  }, [conditionTab, selectedCategory]);

  const fetchStoreItems = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('condition', conditionTab);
      if (selectedCategory !== 'All') params.set('category', selectedCategory);
      if (searchQuery.trim()) params.set('search', searchQuery.trim());
      const res = await fetch(`/api/store/items?${params.toString()}`);
      const data = await res.json();
      setItems(data.items || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchStoreItems();
  };

  const handleUploadItem = async (e) => {
    e.preventDefault();
    if (!itemTitle.trim() || itemPrice === '') {
      showToast('Please enter item title and price', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', itemTitle);
      formData.append('category', itemCategory);
      formData.append('condition', itemCondition);
      formData.append('price', itemPrice);
      if (itemOriginalPrice) formData.append('originalPrice', itemOriginalPrice);
      formData.append('stock', itemStock || '5');
      formData.append('description', itemDescription);
      formData.append('imageUrl', itemImageUrl);
      formData.append('sellerName', user?.name || sellerName.trim() || 'Student Seller');
      formData.append('sellerEmail', user?.email || '');
      formData.append('sellerRole', user?.role === 'admin' ? 'Admin' : user?.role === 'mentor' ? 'Mentor' : 'Student');
      if (itemImageFile) formData.append('imageFile', itemImageFile);

      const res = await fetch('/api/store/items', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showToast(data.error || 'Could not list stationery item', 'error');
        return;
      }
      showToast(data.message || 'Stationery item listed!');
      setIsUploadOpen(false);
      setItemTitle('');
      setItemPrice('');
      setItemOriginalPrice('');
      setItemDescription('');
      setItemImageUrl('');
      setItemImageFile(null);
      if (itemCondition === conditionTab) {
        fetchStoreItems();
      } else {
        setConditionTab(itemCondition);
      }
    } catch {
      showToast('Network error listing item', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBuyNow = (item) => {
    openCheckout({
      id: item.id,
      title: `${item.title} (${item.condition} Stationery)`,
      amount: item.price,
      type: 'store_item'
    });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Store Header Banner */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-[#5A4BDA] text-[11px] font-black uppercase tracking-wider">
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Saathi Store • Student Stationery Hub</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#1B2124] tracking-tight">
              Stationery, Study Gear &amp; Exam Essentials
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
              Shop brand-new stationery or budget-friendly pre-owned student gear. Upload your own stationery marked as <strong>NEW</strong> or <strong>USED</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => {
                setItemCondition(conditionTab);
                setIsUploadOpen(true);
              }}
              className="px-5 py-3 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-2xl text-xs font-extrabold shadow-md shadow-[#5A4BDA]/20 transition flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Upload Stationery Item</span>
            </button>
          </div>
        </div>

        {/* Two Dedicated Sections: NEW ITEMS vs USED ITEMS + Search */}
        <div className="bg-white rounded-2xl border border-slate-200 p-3 sm:p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="grid grid-cols-2 sm:inline-flex bg-slate-100 p-1 rounded-xl gap-1">
            <button
              onClick={() => setConditionTab('NEW')}
              className={`px-5 py-2.5 rounded-lg text-xs font-black tracking-wide transition flex items-center justify-center gap-2 ${
                conditionTab === 'NEW'
                  ? 'bg-[#5A4BDA] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>NEW ITEMS</span>
            </button>
            <button
              onClick={() => setConditionTab('USED')}
              className={`px-5 py-2.5 rounded-lg text-xs font-black tracking-wide transition flex items-center justify-center gap-2 ${
                conditionTab === 'USED'
                  ? 'bg-[#0F766E] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Tag className="w-3.5 h-3.5" />
              <span>USED ITEMS</span>
            </button>
          </div>

          <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${conditionTab === 'NEW' ? 'brand-new' : 'pre-owned'} notebooks, pens, calculators...`}
              className="w-full pl-10 pr-20 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#5A4BDA]"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1.5 bottom-1.5 px-3.5 bg-zinc-950 text-white rounded-lg text-[11px] font-bold"
            >
              Find
            </button>
          </form>
        </div>

        {/* PW-Store Style Category Strip */}
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
          {STORE_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2.5 rounded-2xl border text-xs font-bold whitespace-nowrap flex items-center gap-2 transition shrink-0 ${
                  active
                    ? 'bg-zinc-950 text-white border-zinc-950 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="py-16 text-center text-xs text-slate-500">
            Loading {conditionTab} ITEMS from Saathi Store...
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center space-y-3">
            <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-base font-extrabold text-slate-900">
              No {conditionTab} ITEMS listed in "{selectedCategory}" yet
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Be the first to list a {conditionTab === 'NEW' ? 'brand-new' : 'gently used'} notebook, pen set, calculator, or study lamp in Saathi Store!
            </p>
            <button
              onClick={() => {
                setItemCondition(conditionTab);
                setIsUploadOpen(true);
              }}
              className="px-5 py-2.5 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl text-xs font-bold transition"
            >
              + Upload {conditionTab} Item
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200/90 hover:border-[#5A4BDA] hover:shadow-md transition overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  <div className="relative h-44 bg-slate-100 overflow-hidden">
                    <img
                      src={item.image_url || 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=600&q=80'}
                      alt={item.title}
                      onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=600&q=80'; }}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                      <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-md shadow-xs ${
                        item.condition === 'USED'
                          ? 'bg-[#0F766E] text-white'
                          : 'bg-[#5A4BDA] text-white'
                      }`}>
                        {item.condition}
                      </span>
                      <span className="bg-zinc-950/85 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                        {item.category}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 space-y-1.5">
                    <h3 className="text-sm font-extrabold text-slate-900 line-clamp-2 leading-snug">
                      {item.title}
                    </h3>
                    {item.description && (
                      <p className="text-[11px] text-slate-500 line-clamp-2">{item.description}</p>
                    )}
                    <div className="text-[11px] text-slate-400 pt-1 flex items-center justify-between">
                      <span>By {item.seller_name}</span>
                      <span className="text-[#0F766E] font-semibold">Stock: {item.stock || 1}</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 pt-3 border-t border-slate-100 space-y-2.5">
                  <div className="flex items-baseline gap-2">
                    <span className="text-lg font-black text-zinc-950">₹{item.price}</span>
                    {item.original_price && item.original_price > item.price && (
                      <span className="text-xs text-slate-400 line-through">₹{item.original_price}</span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => addToCart({ ...item, title: `${item.title} (${item.condition})`, author: item.seller_name })}
                      className="py-2 px-2.5 rounded-xl border border-slate-200 hover:border-zinc-900 text-slate-800 text-[11px] font-bold transition flex items-center justify-center gap-1"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>ADD</span>
                    </button>
                    <button
                      onClick={() => handleBuyNow(item)}
                      className="py-2 px-2.5 rounded-xl bg-[#5A4BDA] hover:bg-[#4938C7] text-white text-[11px] font-bold transition"
                    >
                      Buy Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upload Stationery Modal */}
      {isUploadOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Upload className="w-4 h-4 text-[#5A4BDA]" />
                <span>Upload Stationery to Saathi Store</span>
              </h3>
              <button onClick={() => setIsUploadOpen(false)} className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUploadItem} className="space-y-3 text-xs">
              {/* Condition Selector: NEW vs USED */}
              <div>
                <label className="font-bold text-slate-700 block mb-1.5">Item Condition *</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {['NEW', 'USED'].map((cond) => (
                    <button
                      type="button"
                      key={cond}
                      onClick={() => setItemCondition(cond)}
                      className={`py-2.5 rounded-xl border font-black transition flex items-center justify-center gap-1.5 ${
                        itemCondition === cond
                          ? cond === 'NEW'
                            ? 'bg-[#5A4BDA] text-white border-[#5A4BDA]'
                            : 'bg-[#0F766E] text-white border-[#0F766E]'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{cond} ITEM</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Stationery Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. A4 Spiral Notebook Pack (6 Books) or Casio fx-991EX Calculator"
                  value={itemTitle}
                  onChange={(e) => setItemTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-[#5A4BDA]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Category</label>
                  <select
                    value={itemCategory}
                    onChange={(e) => setItemCategory(e.target.value)}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 font-semibold"
                  >
                    {STORE_CATEGORIES.filter(c => c.id !== 'All').map(c => (
                      <option key={c.id} value={c.id}>{c.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    min="1"
                    value={itemStock}
                    onChange={(e) => setItemStock(e.target.value)}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Selling Price (₹) *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="e.g. 249"
                    value={itemPrice}
                    onChange={(e) => setItemPrice(e.target.value)}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">MRP / Original Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="e.g. 399"
                    value={itemOriginalPrice}
                    onChange={(e) => setItemOriginalPrice(e.target.value)}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              {!user && (
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Seller Name</label>
                  <input
                    type="text"
                    placeholder="Your Name"
                    value={sellerName}
                    onChange={(e) => setSellerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl"
                  />
                </div>
              )}

              <div>
                <label className="font-bold text-slate-700 block mb-1">Description / Condition Notes</label>
                <textarea
                  rows="2"
                  placeholder="Describe pages, brand, condition, or included accessories..."
                  value={itemDescription}
                  onChange={(e) => setItemDescription(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-[#5A4BDA]"
                />
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <label className="font-bold text-slate-700 block">Upload Product Photo</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setItemImageFile(e.target.files?.[0] || null)}
                  className="w-full text-[11px] bg-white border border-slate-200 rounded-xl p-2"
                />
                <input
                  type="url"
                  placeholder="Or paste Image URL (https://...)"
                  value={itemImageUrl}
                  onChange={(e) => setItemImageUrl(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold rounded-xl transition"
              >
                {submitting ? 'Listing Item...' : `Publish under ${itemCondition} ITEMS`}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
