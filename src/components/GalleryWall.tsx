import React, { useState, useEffect } from 'react';
import { LayoutGrid, Share2, Sparkles, RefreshCw, Smartphone, TrendingUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SubShort {
  id: string;
  beforeImage: string;
  afterImage: string;
  style: 'modern' | 'japandi' | 'mid-century';
  budget_cents: number;
  width_in: number | null;
  subtotal_cents: number;
  createdAt: string;
}

export default function GalleryWall() {
  const [submissions, setSubmissions] = useState<SubShort[]>([]);
  const [totalRooms, setTotalRooms] = useState<number>(0);
  const [totalValueCents, setTotalValueCents] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [qrUrl, setQrUrl] = useState<string>('/');

  // Generate QR code URL on client mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const originUrl = window.location.origin + '/';
      setQrUrl(originUrl);
    }
  }, []);

  // Poll submissions every 3 seconds
  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        const res = await fetch('/api/submissions');
        if (res.ok) {
          const data = await res.json();
          setSubmissions(data.submissions || []);
          setTotalRooms(data.stats?.totalRooms || 0);
          setTotalValueCents(data.stats?.totalValueCents || 0);
        }
      } catch (err) {
        console.error("Failed to poll submissions", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSubmissions();
    const interval = setInterval(fetchSubmissions, 3000);
    return () => clearInterval(interval);
  }, []);

  // Format currency
  const formatCents = (cents: number) => {
    return (cents / 100).toLocaleString(undefined, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  };

  return (
    <div className="min-h-screen bg-[#342820] text-[#F6EFE6] flex flex-col justify-between font-sans relative overflow-hidden">
      
      {/* GLOWING AMBIENT BACKGROUND */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-[#D3A279]/[0.02] rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-[#D3A279]/[0.01] rounded-full blur-[100px] pointer-events-none" />

      {/* TOP HEADER STATUS RAIL */}
      <header className="border-b border-[#F1DFCC]/[0.16] bg-[#44352B]/85 backdrop-blur-md sticky top-0 z-50 px-6 py-5 md:py-7">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          
          {/* Logo Title */}
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-[#D3A279] flex items-center justify-center shadow-lg shadow-[#D3A279]/15">
              <Sparkles className="w-5 h-5 text-[#342820]" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-xl font-medium tracking-tight text-[#F6EFE6] italic">REROOM</h1>
                <span className="text-[10px] bg-[#9BB489]/15 text-[#9BB489] border border-[#9BB489]/30 font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider animate-pulse">LIVE FEED</span>
              </div>
              <p className="text-xs text-[#D8CABA] mt-1">Auto-refreshing designer wall for active room submissions</p>
            </div>
          </div>

          {/* RUNNING AGGREGATE TOTALS COUNTER */}
          <div className="flex items-center bg-[#44352B] border border-[#F1DFCC]/[0.16] rounded-2xl px-6 py-4 shadow-xl">
            <div className="text-left">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#D8CABA]/60">Staging statistics</div>
              <div className="text-lg md:text-xl font-light text-[#F6EFE6] font-mono mt-1 flex items-center gap-1.5">
                <span className="text-[#D3A279] font-bold">{totalRooms}</span>
                <span className="text-[#D8CABA] font-sans font-light text-xs lowercase">rooms</span>
                <span className="text-[#D8CABA]/30 font-light mx-1">·</span>
                <span className="text-[#D3A279] font-bold">${formatCents(totalValueCents)}</span>
                <span className="text-[#D8CABA] font-sans font-light text-xs lowercase">in specified materials</span>
              </div>
            </div>
          </div>

        </div>
      </header>

      {/* MAIN SCREEN AREA WITH LEFT QR PANEL & RIGHT GRID */}
      <main className="max-w-7xl mx-auto w-full px-6 py-10 flex-1 grid grid-cols-1 lg:grid-cols-4 gap-8 z-10">
        
        {/* LEFT PANEL: PROMINENT QR AUDIENCE ENTRY */}
        <div className="lg:col-span-1 flex flex-col justify-start">
          <div className="bg-[#44352B] border border-[#F1DFCC]/[0.16] rounded-3xl p-6 shadow-2xl text-center sticky top-28 overflow-hidden group">
            
            {/* Ambient laser effect inside QR container */}
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#D3A279] to-transparent opacity-40 group-hover:animate-bounce" />

            <div className="p-3 bg-[#544236] border border-[#F1DFCC]/12 rounded-full inline-flex items-center justify-center mb-4">
              <Smartphone className="w-5 h-5 text-[#D3A279]" />
            </div>
            
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#F6EFE6]">Reroom your space</h3>
            <p className="text-xs text-[#D8CABA] mt-2 max-w-xs mx-auto leading-relaxed font-light">
              Scan this QR with your phone camera to snap a photo, set your budget, and instantly design your sofa wall.
            </p>

            {/* HIGH FIDELITY QR BOX WITH ANIMATED LASER SCANNER LINE */}
            <div className="relative my-6 p-4 bg-[#342820] rounded-2xl border border-[#F1DFCC]/[0.16] max-w-[200px] mx-auto overflow-hidden">
              <img 
                src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&color=d3a279&bgcolor=44352b&data=${encodeURIComponent(qrUrl)}`}
                alt="Scan to join"
                className="w-full aspect-square object-contain rounded"
              />
              
              {/* Animated Laser Scanning Line */}
              <div className="absolute left-0 right-0 h-[2px] bg-[#D3A279]/80 shadow-lg shadow-[#D3A279]/50 animate-[scan_2.5s_ease-in-out_infinite]" style={{
                animation: 'scan 2.5s ease-in-out infinite'
              }} />
            </div>

            {/* Custom laser animation stylesheet block (injecting keyframe helper) */}
            <style>{`
              @keyframes scan {
                0% { top: 10%; opacity: 0.3; }
                50% { top: 90%; opacity: 1; }
                100% { top: 10%; opacity: 0.3; }
              }
            `}</style>

            <div className="bg-[#342820] border border-[#F1DFCC]/[0.16] rounded-lg p-3 text-left">
              <span className="text-[9px] font-mono text-[#D8CABA]/40 block uppercase tracking-wider">Direct Access Link</span>
              <a 
                href={qrUrl} 
                className="text-xs font-mono font-bold text-[#D3A279] underline truncate block hover:text-[#E2B38A]"
              >
                {qrUrl}
              </a>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: TILED SUBMISSIONS GRID */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
              <RefreshCw className="w-8 h-8 text-[#D3A279] animate-spin" />
              <p className="text-xs font-mono text-[#D8CABA]/60 uppercase tracking-widest">Connecting live pipeline...</p>
            </div>
          ) : submissions.length === 0 ? (
            <div className="text-center py-24 bg-[#44352B]/50 border border-[#F1DFCC]/[0.16] border-dashed rounded-3xl">
              <p className="text-sm text-[#F6EFE6] font-semibold uppercase tracking-wider">No submissions yet</p>
              <p className="text-xs text-[#D8CABA] mt-1">Scan the QR code to post your staged room first!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              <AnimatePresence mode="popLayout">
                {submissions.map((sub, idx) => {
                  const subtotalDollars = sub.subtotal_cents / 100;
                  const dateStr = new Date(sub.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                  // Wipe reveal for the absolute newest submission (idx === 0)
                  const isNewest = idx === 0;

                  return (
                    <motion.div
                      key={sub.id}
                      initial={isNewest ? { clipPath: 'inset(100% 0 0 0)', opacity: 0, scale: 0.95 } : { opacity: 1 }}
                      animate={{ clipPath: 'inset(0% 0 0 0)', opacity: 1, scale: 1 }}
                      transition={{ type: 'spring', duration: 1.2, bounce: 0.15 }}
                      className="bg-[#44352B] border border-[#F1DFCC]/12 hover:border-[#D3A279]/32 hover:bg-[#544236] transition-all rounded-2xl overflow-hidden shadow-lg flex flex-col justify-between"
                    >
                      {/* Before / After Mini comparisons */}
                      <div className="relative aspect-video w-full bg-[#342820] overflow-hidden group">
                        
                        {/* Side by side block or overlay split */}
                        <div className="grid grid-cols-2 h-full w-full">
                          <div className="relative h-full border-r border-[#342820]">
                            <img 
                              src={sub.beforeImage} 
                              alt="Before" 
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute bottom-2 left-2 bg-[#342820]/80 px-2 py-0.5 rounded text-[9px] font-mono tracking-wider text-[#D8CABA]">
                              BEFORE
                            </div>
                          </div>
                          <div className="relative h-full">
                            <img 
                              src={sub.afterImage} 
                              alt="After" 
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute bottom-2 right-2 bg-[#342820]/80 px-2 py-0.5 rounded text-[9px] font-mono tracking-wider text-[#F6EFE6]">
                              AFTER
                            </div>
                          </div>
                        </div>

                        {/* Stamping materials price tag on card */}
                        <div className="absolute top-3 left-3">
                          <span className="text-xs font-bold font-mono px-3 py-1.5 bg-[#D3A279] text-[#342820] rounded-full shadow-2xl leading-none flex items-center">
                            ${subtotalDollars.toLocaleString(undefined, { minimumFractionDigits: 0 })}
                          </span>
                        </div>

                        {/* Floating Time Stamp */}
                        <div className="absolute top-3 right-3 bg-[#342820]/60 px-2.5 py-1 rounded text-[9px] font-mono text-[#D8CABA]">
                          {dateStr}
                        </div>
                      </div>

                      {/* Card Meta Content */}
                      <div className="p-4 bg-[#44352B]">
                        <div className="flex justify-between items-center">
                          <div>
                            <span className="text-[10px] font-mono bg-[#544236] text-[#F6EFE6] border border-[#F1DFCC]/12 font-bold px-2.5 py-1 rounded uppercase tracking-wider capitalize">
                              {sub.style}
                            </span>
                          </div>
                          <div className="text-right">
                            {sub.width_in ? (
                              <span className="text-[10px] font-mono text-[#D8CABA]/60">
                                Wall: {sub.width_in}"
                              </span>
                            ) : (
                              <span className="text-[10px] font-mono text-[#D8CABA]/30 italic">
                                Sizing N/A
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="mt-3 pt-3 border-t border-[#F1DFCC]/12 flex justify-between items-center text-[9px] text-[#D8CABA]/50 font-mono">
                          <span>ID: {sub.id.slice(0, 8)}</span>
                          <span className="text-[8px] font-mono text-[#9BB489] font-bold uppercase tracking-wider">Verified</span>
                        </div>
                      </div>

                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>

      </main>

      {/* FOOTER */}
      <footer className="border-t border-[#F1DFCC]/[0.16] bg-[#342820] py-6 mt-12 text-center text-[10px] text-[#D8CABA]/60 uppercase tracking-widest leading-relaxed">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>Products are real SKUs from real retailers. Prices and dimensions come from catalog data.</p>
          <p className="font-semibold text-[#F6EFE6]/60">Reroom Digital Staging Feed</p>
        </div>
      </footer>

    </div>
  );
}
