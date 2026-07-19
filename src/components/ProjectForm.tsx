import React, { useState, useRef } from 'react';
import { Camera, Upload, Sliders, Ruler, Layout, ArrowRight, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';

interface ProjectFormProps {
  onSubmit: (formData: {
    beforeImage: string;
    style: 'modern' | 'japandi' | 'mid-century';
    budgetCents: number;
    widthIn: number | null;
  }) => void;
  isLoading: boolean;
  loadingText?: string;
}

const LOADING_MESSAGES = [
  "Reading your room…",
  "Choosing real products under your budget…",
  "Optimizing fit check clearances…",
  "Staging photorealistic renders…"
];

function downscaleImage(dataUrl: string, maxEdge: number = 1280, quality: number = 0.8): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let width = img.width;
      let height = img.height;

      if (width > maxEdge || height > maxEdge) {
        if (width > height) {
          height = Math.round((height * maxEdge) / width);
          width = maxEdge;
        } else {
          width = Math.round((width * maxEdge) / height);
          height = maxEdge;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      } else {
        resolve(dataUrl);
      }
    };
    img.onerror = () => {
      resolve(dataUrl);
    };
    img.src = dataUrl;
  });
}

export default function ProjectForm({ onSubmit, isLoading, loadingText }: ProjectFormProps) {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [style, setStyle] = useState<'modern' | 'japandi' | 'mid-century'>('modern');
  const [budget, setBudget] = useState<number>(5000); // Default $5,000
  const [widthIn, setWidthIn] = useState<string>('');
  const [loadingMessage, setLoadingMessage] = useState<string>("Reading your room…");

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!isLoading) {
      setLoadingMessage("Reading your room…");
      return;
    }

    let index = 0;
    const interval = setInterval(() => {
      index = (index + 1) % LOADING_MESSAGES.length;
      setLoadingMessage(LOADING_MESSAGES[index]);
    }, 3500);

    return () => clearInterval(interval);
  }, [isLoading]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const originalDataUrl = reader.result as string;
        downscaleImage(originalDataUrl).then((downscaled) => {
          setImagePreview(downscaled);
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerCamera = () => {
    cameraInputRef.current?.click();
  };

  const triggerFile = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!imagePreview) return;
    onSubmit({
      beforeImage: imagePreview,
      style,
      budgetCents: budget * 100, // Convert to cents
      widthIn: widthIn ? Number(widthIn) : null
    });
  };

  const stylesConfig = [
    {
      id: 'modern' as const,
      name: 'Modern',
      description: 'Sleek lines, high contrast, minimalist metal, and bold geometric silhouettes.',
      color: 'from-slate-700 to-slate-900',
      tagColor: 'bg-slate-100 text-slate-800'
    },
    {
      id: 'japandi' as const,
      name: 'Japandi',
      description: 'Warm organic textures, light-toned jute, low profile, and serene raw elements.',
      color: 'from-amber-700 to-stone-800',
      tagColor: 'bg-amber-50 text-amber-900'
    },
    {
      id: 'mid-century' as const,
      name: 'Mid-Century Modern',
      description: 'Pecan wood tapered legs, premium tan leather, organic curves, and retro shapes.',
      color: 'from-orange-700 to-yellow-800',
      tagColor: 'bg-orange-50 text-orange-900'
    }
  ];

  return (
    <div className="w-full max-w-2xl mx-auto bg-[#44352B] rounded-3xl border border-[#F1DFCC]/[0.16] overflow-hidden shadow-2xl">
      <div className="p-8 border-b border-[#F1DFCC]/[0.16] bg-[#44352B]">
        <h2 className="text-xl font-medium text-[#F6EFE6] flex items-center gap-3">
          <Layout className="w-5 h-5 text-[#D3A279]" />
          Reroom Designer
        </h2>
        <p className="text-[15px] text-[#D8CABA] mt-2 font-light leading-[1.6]">
          Upload a photo of your room, pick a style and budget, and see it staged in seconds.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="p-8 md:p-10 space-y-12 bg-[#44352B]">
        {/* ROOM PHOTO UPLOAD (Dual hidden inputs for camera and standard selection) */}
        <div className="space-y-4">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-[#D8CABA]/60">ROOM PHOTO INPUT</label>
          
          {/* Dual Inputs */}
          <input 
            type="file" 
            ref={cameraInputRef}
            id="camera-capture-input"
            accept="image/*" 
            capture="environment" // iOS/Android Safari Camera
            className="hidden" 
            onChange={handleImageChange}
          />
          <input 
            type="file" 
            ref={fileInputRef}
            id="standard-file-input"
            accept="image/*" 
            className="hidden" 
            onChange={handleImageChange}
          />

          {imagePreview ? (
            <div className="relative rounded-2xl overflow-hidden border border-[#F1DFCC]/[0.16] aspect-video group bg-[#342820]/40">
              <img 
                src={imagePreview} 
                alt="Uploaded Room Preview" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={triggerCamera}
                  className="px-5 py-2.5 bg-[#D3A279] hover:bg-[#E2B38A] rounded text-[#342820] font-semibold text-[13px] shadow-lg transition-transform hover:scale-105 flex items-center gap-2 min-h-[44px] cursor-pointer"
                >
                  <Camera className="w-4 h-4" /> Retake
                </button>
                <button
                  type="button"
                  onClick={triggerFile}
                  className="px-5 py-2.5 bg-[#D3A279] hover:bg-[#E2B38A] rounded text-[#342820] font-semibold text-[13px] shadow-lg transition-transform hover:scale-105 flex items-center gap-2 min-h-[44px] cursor-pointer"
                >
                  <Upload className="w-4 h-4" /> Replace
                </button>
              </div>
            </div>
          ) : (
            <div className="border-2 border-dashed border-[#F1DFCC]/20 hover:border-[#D3A279] rounded-2xl p-10 text-center bg-[#342820]/40 transition-colors">
              <div className="flex flex-col items-center justify-center">
                <div className="p-4 bg-[#44352B] rounded-full border border-[#F1DFCC]/[0.16] mb-4">
                  <Camera className="w-6 h-6 text-[#D3A279]" />
                </div>
                <p className="text-[16px] font-semibold text-[#F6EFE6] mb-1">
                  Upload your empty room photo
                </p>
                <p className="text-sm text-[#D8CABA] max-w-sm mb-6 font-light leading-relaxed">
                  For best results, face the primary blank wall where your sofa will be placed.
                </p>
                
                {/* Touch-Friendly Buttons with 44px+ Heights */}
                <div className="flex flex-col sm:flex-row gap-3 w-full max-w-md justify-center">
                  <button
                    type="button"
                    onClick={triggerCamera}
                    className="flex-1 min-h-[44px] px-6 py-3 bg-[#D3A279] hover:bg-[#E2B38A] active:bg-[#D3A279] text-[#342820] rounded text-[13px] font-semibold shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Camera className="w-4 h-4" /> Snap photo (camera)
                  </button>
                  <button
                    type="button"
                    onClick={triggerFile}
                    className="flex-1 min-h-[44px] px-6 py-3 bg-transparent hover:bg-[#544236] active:bg-[#544236] text-[#F6EFE6] border border-[#F1DFCC]/32 rounded text-[13px] font-semibold shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Upload className="w-4 h-4" /> Select file (photos)
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* STYLE CHOICES (Visual selection tiles) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#D8CABA]/60">CHOOSE AESTHETIC STYLE</label>
            <span className="text-[10px] font-mono px-2.5 py-1 rounded bg-[#342820] text-[#D3A279] border border-[#F1DFCC]/[0.16] capitalize">{style}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {stylesConfig.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setStyle(item.id)}
                className={`text-left p-6 rounded-xl border transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between h-48 bg-[#342820] ${
                  style === item.id 
                    ? 'border-[#D3A279] bg-[#544236]/20 ring-1 ring-[#D3A279]/50' 
                    : 'border-[#F1DFCC]/[0.16] hover:border-[#D3A279]/40 bg-[#342820]'
                }`}
              >
                <div>
                  <div className="font-medium text-[#F6EFE6] text-sm mb-2">{item.name}</div>
                  <div className="text-[12px] text-[#D8CABA] leading-relaxed font-light line-clamp-3">{item.description}</div>
                </div>
                
                {/* Decorative Pill indicator */}
                <div className="mt-3">
                  <span className={`text-[11px] font-medium px-3 py-1 rounded transition-colors ${
                    style === item.id ? 'bg-[#D3A279] text-[#342820]' : 'bg-[#44352B] text-[#D8CABA] border border-[#F1DFCC]/10'
                  }`}>
                    {style === item.id ? 'Selected' : 'Select'}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* BUDGET SLIDER ($2,000 - $15,000) */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#D8CABA]/60 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#D3A279]" />
              MATERIALS BUDGET (FURNITURE ONLY)
            </label>
            <span className="text-lg font-bold text-[#F6EFE6] bg-[#342820] border border-[#F1DFCC]/[0.16] px-4 py-1.5 rounded font-mono">
              ${budget.toLocaleString()}
            </span>
          </div>
          <input
            type="range"
            min="2000"
            max="15000"
            step="500"
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value))}
            className="w-full h-1.5 bg-[#342820] rounded-lg appearance-none cursor-pointer accent-[#D3A279]"
          />
          <div className="flex justify-between text-[10px] font-mono text-[#D8CABA]/50 uppercase tracking-widest px-1">
            <span>$2,000 (Value)</span>
            <span>$8,500 (Mid)</span>
            <span>$15,000 (Premium)</span>
          </div>
        </div>

        {/* MEASURED WALL WIDTH INCHES (Optional) */}
        <div className="space-y-4">
          <label className="text-[10px] font-bold uppercase tracking-wider text-[#D8CABA]/60 flex items-center gap-2">
            <Ruler className="w-4 h-4 text-[#D3A279]" />
            SOFA-WALL WIDTH (OPTIONAL FIT CHECK)
          </label>
          <div className="relative max-w-xs">
            <input
              type="number"
              min="20"
              max="300"
              placeholder="e.g., 96"
              value={widthIn}
              onChange={(e) => setWidthIn(e.target.value)}
              className="w-full min-h-[44px] px-4 py-3 bg-[#342820] border border-[#F1DFCC]/[0.16] rounded text-[#F6EFE6] placeholder-[#D8CABA]/30 focus:outline-none focus:border-[#D3A279] font-mono text-sm"
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <span className="text-[10px] font-mono font-bold text-[#D3A279] uppercase">Inches</span>
            </div>
          </div>
          <p className="text-[11px] text-[#D8CABA] leading-normal">
            Provides a safety warning if the selected sofa plus 2 inches of side clearance exceeds this width.
          </p>
        </div>

        {/* ONE BIG REROOM IT BUTTON */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isLoading || !imagePreview}
            className={`w-full min-h-[48px] rounded font-semibold text-[14px] shadow-2xl transition-all flex items-center justify-center gap-2.5 cursor-pointer ${
              imagePreview 
                ? 'bg-[#D3A279] hover:bg-[#E2B38A] text-[#342820] active:scale-[0.98]' 
                : 'bg-[#44352B] text-[#D8CABA]/30 border border-[#F1DFCC]/12 cursor-not-allowed'
            }`}
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                {loadingText || loadingMessage}
              </>
            ) : (
              <>
                Reroom it now
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
          {!imagePreview && (
            <p className="text-[11px] text-center text-[#D8CABA]/60 mt-3">
              Please snap or upload a room photo first to activate staging.
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
