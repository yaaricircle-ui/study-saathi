import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ACADEMIC_EXAM_GROUPS, getSubjectsForExam } from '../constants/exams';
import { 
  Home, 
  FileText, 
  BookOpen, 
  Calendar, 
  HelpCircle, 
  Layers, 
  ShoppingBag, 
  Wallet, 
  UploadCloud, 
  CheckCircle2, 
  ArrowRight,
  Sparkles,
  Lock
} from 'lucide-react';

export default function SellNotesPage() {
  const { user, navigate, showToast } = useApp();

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [exam, setExam] = useState('');
  const [price, setPrice] = useState('');
  const [pages, setPages] = useState('');
  const [description, setDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [thumbnailUrl, setThumbnailUrl] = useState('https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80');
  const [isDragging, setIsDragging] = useState(false);

  const THUMBNAIL_PRESETS = [
    { label: 'Classic Study Desk', url: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80' },
    { label: 'Science & Lab', url: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=600&q=80' },
    { label: 'Mathematics & Chalkboard', url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=600&q=80' },
    { label: 'Law, Polity & Books', url: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=600&q=80' }
  ];
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      showToast('Please sign in first to upload study notes', 'error');
      navigate('login');
      return;
    }

    if (!title || !subject || !exam || price === '') {
      showToast('Please fill all mandatory fields', 'error');
      return;
    }

    setUploading(true);
    setUploadProgress(25);

    const interval = setInterval(() => {
      setUploadProgress(prev => (prev >= 90 ? 90 : prev + 20));
    }, 200);

    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('subject', subject.trim());
      formData.append('exam', exam);
      formData.append('price', Number(price));
      formData.append('pages', Number(pages) || 60);
      formData.append('description', description.trim());
      formData.append('authorId', user.id);
      formData.append('author', user.name);
      if (selectedFile) {
        formData.append('file', selectedFile);
      }
      if (thumbnailFile) {
        formData.append('thumbnail', thumbnailFile);
      } else if (thumbnailUrl.trim()) {
        formData.append('thumbnailUrl', thumbnailUrl.trim());
      }

      const res = await fetch('/api/notes', {
        method: 'POST',
        body: formData
      });

      clearInterval(interval);
      setUploadProgress(100);

      const data = await res.json();

      if (res.ok) {
        showToast(data.message || 'Your note has been uploaded!');
        setTimeout(() => {
          setUploading(false);
          navigate('notes');
        }, 600);
      } else {
        setUploading(false);
        showToast(data.error || 'Upload failed', 'error');
      }

    } catch (err) {
      console.error(err);
      setUploading(false);
      showToast('Error uploading note. Please verify connection.', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-zinc-900">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Sidebar Navigation (3 cols) */}
        <aside className="lg:col-span-3 bg-white rounded-2xl border border-zinc-200 p-4 shadow-2xs space-y-1">
          <div className="px-3 py-2 text-xs font-bold text-zinc-400 uppercase tracking-wider">
            Explore Portal
          </div>

          <button
            onClick={() => navigate('home')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-zinc-600 hover:text-black hover:bg-zinc-50 transition"
          >
            <Home className="w-4 h-4 text-zinc-400" />
            <span>Home</span>
          </button>

          <button
            onClick={() => navigate('notes')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-[#5A4BDA] bg-indigo-50 border-l-2 border-[#5A4BDA] transition"
          >
            <FileText className="w-4 h-4 text-[#5A4BDA]" />
            <span>Notes</span>
          </button>

          <button
            onClick={() => navigate('ncert')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-zinc-600 hover:text-black hover:bg-zinc-50 transition"
          >
            <BookOpen className="w-4 h-4 text-zinc-400" />
            <span>NCERT Books</span>
          </button>

          <button
            onClick={() => navigate('current-affairs')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-zinc-600 hover:text-black hover:bg-zinc-50 transition"
          >
            <Calendar className="w-4 h-4 text-zinc-400" />
            <span>News</span>
          </button>

          <button
            onClick={() => navigate('pyqs')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-zinc-600 hover:text-black hover:bg-zinc-50 transition"
          >
            <HelpCircle className="w-4 h-4 text-zinc-400" />
            <span>PYQs</span>
          </button>

          <div className="pt-3 border-t border-zinc-100 my-2"></div>

          <button
            onClick={() => navigate('profile')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-zinc-600 hover:text-black hover:bg-zinc-50 transition"
          >
            <ShoppingBag className="w-4 h-4 text-zinc-400" />
            <span>Orders</span>
          </button>

          <button
            onClick={() => navigate('profile')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-zinc-600 hover:text-black hover:bg-zinc-50 transition"
          >
            <Wallet className="w-4 h-4 text-zinc-400" />
            <span>My Wallet</span>
          </button>
        </aside>

        {/* Main Content Area (9 cols) */}
        <main className="lg:col-span-9 space-y-6">
          
          {/* If user is NOT logged in: Prompt to Sign In */}
          {!user ? (
            <div className="bg-white rounded-3xl border border-zinc-200 p-8 shadow-2xs space-y-6 text-center max-w-lg mx-auto">
              <div className="w-16 h-16 rounded-3xl bg-zinc-900 text-white flex items-center justify-center mx-auto shadow-md">
                <BookOpen className="w-8 h-8 text-indigo-400 stroke-[2.2]" />
              </div>
              
              <div className="space-y-2">
                <h2 className="text-2xl font-black text-zinc-900">Sign In to Upload Notes</h2>
                <p className="text-xs text-zinc-500 max-w-sm mx-auto leading-relaxed">
                  Join our academic community of competitive exam aspirants to share your handwritten notes, diagrams, and revision mindmaps.
                </p>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => navigate('login')}
                  className="w-full bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold py-3.5 px-6 rounded-2xl text-xs shadow-md shadow-[#5A4BDA]/30 transition flex items-center justify-center gap-2"
                >
                  <span>Sign In to Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            /* If user IS logged in: Show Full Upload Form */
            <div className="bg-white rounded-3xl border border-zinc-200 p-6 sm:p-8 shadow-2xs space-y-6">
              
              {/* Header Badge */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-100">
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl sm:text-2xl font-black text-zinc-900">
                      Upload Your Study Notes
                    </h1>
                    <span className="bg-indigo-50 text-[#4938C7] border border-indigo-200 text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Contributor: {user?.name}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Share your notes, set your price, and earn 90% royalties on every verified student download
                  </p>
                </div>

                <div className="text-right">
                  <div className="text-xs text-zinc-400 font-bold uppercase tracking-wider">Your Balance</div>
                  <div className="text-lg font-black text-zinc-950">
                    ₹{(user?.walletBalance || 0).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                
                {/* Drag & Drop Box */}
                <div
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-3xl p-8 text-center transition flex flex-col items-center justify-center cursor-pointer ${
                    isDragging
                      ? 'border-[#5A4BDA] bg-indigo-50/50'
                      : selectedFile
                      ? 'border-[#5A4BDA] bg-indigo-50/30'
                      : 'border-zinc-200 hover:border-[#5A4BDA] bg-zinc-50/60'
                  }`}
                >
                  <input
                    id="note-file-upload"
                    type="file"
                    accept=".pdf,.doc,.docx,.jpg,.png"
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  <div className="w-14 h-14 rounded-2xl bg-zinc-900 text-white flex items-center justify-center mb-3">
                    <UploadCloud className="w-7 h-7 text-indigo-400" />
                  </div>

                  {selectedFile ? (
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-[#4938C7] font-bold text-sm">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{selectedFile.name}</span>
                      </div>
                      <p className="text-xs text-zinc-400">
                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready for publication
                      </p>
                      <label
                        htmlFor="note-file-upload"
                        className="inline-block mt-2 text-xs text-[#5A4BDA] font-bold hover:underline cursor-pointer"
                      >
                        Replace file
                      </label>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <p className="text-sm font-bold text-zinc-900">
                        Drag & drop your files here
                      </p>
                      <p className="text-xs text-zinc-400">or</p>
                      <label
                        htmlFor="note-file-upload"
                        className="inline-block bg-white border border-zinc-300 hover:border-[#5A4BDA] px-4 py-2 rounded-xl text-xs font-bold text-zinc-800 shadow-2xs hover:bg-indigo-50 cursor-pointer transition"
                      >
                        Choose Files
                      </label>
                      <p className="text-[11px] text-zinc-400 mt-2 block">
                        Supported formats: PDF, DOC, DOCX, JPG, PNG (Max 50MB)
                      </p>
                    </div>
                  )}
                </div>

                {/* Title */}
                <div>
                  <label className="text-xs font-bold text-zinc-700 block mb-1">
                    Title <span className="text-[#5A4BDA]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter note title (e.g. JEE Advanced Rotational Dynamics Complete Numerical Framework)"
                    className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs sm:text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-[#5A4BDA] focus:bg-white transition font-medium"
                  />
                </div>

                {/* Subject & Exam */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-zinc-700 block mb-1">
                      Subject <span className="text-[#5A4BDA]">*</span>
                    </label>
                    <select
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-3 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs sm:text-sm font-semibold text-zinc-800 focus:outline-none focus:border-[#5A4BDA]"
                    >
                      <option value="">Select subject</option>
                      {getSubjectsForExam(exam || 'All Exams').filter(s => s !== 'All Subjects').map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-zinc-700 block mb-1">
                      Target Exam / Level <span className="text-[#5A4BDA]">*</span>
                    </label>
                    <select
                      required
                      value={exam}
                      onChange={(e) => {
                        const nextEx = e.target.value;
                        setExam(nextEx);
                        if (subject && !getSubjectsForExam(nextEx).includes(subject)) {
                          setSubject('');
                        }
                      }}
                      className="w-full px-3 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs sm:text-sm font-semibold text-zinc-800 focus:outline-none focus:border-[#5A4BDA]"
                    >
                      <option value="">Select exam or degree</option>
                      {ACADEMIC_EXAM_GROUPS.map(grp => (
                        <optgroup key={grp.group} label={grp.group}>
                          {grp.exams.map(ex => <option key={ex} value={ex}>{ex}</option>)}
                        </optgroup>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Price (₹) & Estimated Pages */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-zinc-700 block mb-1">
                      Price (₹) <span className="text-[#5A4BDA]">*</span>
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="Enter price (0 for Free)"
                      className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs sm:text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-[#5A4BDA] focus:bg-white transition font-medium"
                    />
                    <span className="text-[10px] text-zinc-500 mt-1 block">You keep 90% of every sale royalty</span>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-zinc-700 block mb-1">
                      Estimated Pages
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={pages}
                      onChange={(e) => setPages(e.target.value)}
                      placeholder="e.g. 180"
                      className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs sm:text-sm text-zinc-900 focus:outline-none focus:border-[#5A4BDA] font-medium"
                    />
                  </div>
                </div>

                {/* Decorative Front Thumbnail / Cover Image */}
                <div className="p-4 rounded-2xl border border-zinc-200 bg-zinc-50/70 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-zinc-800">
                      Front Cover Thumbnail (Decorative Picture)
                    </label>
                    <span className="text-[10px] font-semibold text-zinc-500">Shown on Marketplace cards</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {THUMBNAIL_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => { setThumbnailFile(null); setThumbnailUrl(preset.url); }}
                        className={`rounded-xl overflow-hidden border-2 transition text-left ${
                          !thumbnailFile && thumbnailUrl === preset.url ? 'border-[#5A4BDA] ring-2 ring-indigo-100' : 'border-zinc-200 hover:border-zinc-400'
                        }`}
                      >
                        <img src={preset.url} alt={preset.label} className="w-full h-14 object-cover" />
                        <div className="px-2 py-1 text-[10px] font-bold text-zinc-700 truncate bg-white">{preset.label}</div>
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setThumbnailFile(e.target.files?.[0] || null)}
                      className="px-3 py-2 bg-white border border-zinc-200 rounded-xl text-xs file:mr-2 file:py-1 file:px-2 file:rounded-lg file:border-0 file:bg-zinc-900 file:text-white file:text-[10px] file:font-bold"
                    />
                    <input
                      type="url"
                      placeholder="Or paste custom cover image URL..."
                      value={thumbnailUrl}
                      onChange={(e) => { setThumbnailFile(null); setThumbnailUrl(e.target.value); }}
                      className="px-3 py-2 bg-white border border-zinc-200 rounded-xl text-xs outline-none focus:border-[#5A4BDA]"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="text-xs font-bold text-zinc-700 block mb-1">
                    Description & Key Highlights
                  </label>
                  <textarea
                    rows="4"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Tell aspirants about your notes (topics covered, handwritten or typed, standard diagrams, previous ranker notes)..."
                    className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs sm:text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-[#5A4BDA] focus:bg-white transition font-medium"
                  ></textarea>
                </div>

                {/* Upload Progress Bar */}
                {uploading && (
                  <div className="space-y-1.5 animate-in fade-in">
                    <div className="flex justify-between text-xs font-semibold text-zinc-600">
                      <span>Publishing note to SQLite database...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="w-full bg-zinc-100 rounded-full h-2 overflow-hidden">
                      <div 
                        className="bg-[#5A4BDA] h-full rounded-full transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={uploading}
                  className="w-full bg-[#5A4BDA] hover:bg-[#4938C7] disabled:opacity-60 text-white font-black py-3.5 px-6 rounded-2xl text-sm shadow-md shadow-[#5A4BDA]/30 transition flex items-center justify-center gap-2"
                >
                  <span>Upload & Publish Note</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

              </form>

            </div>
          )}

        </main>

      </div>
    </div>
  );
}
