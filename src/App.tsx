import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Undo2, LayoutGrid, Smartphone, HelpCircle } from 'lucide-react';
import ProjectForm from './components/ProjectForm.jsx';
import ProjectResult from './components/ProjectResult.jsx';
import SpecAndBids from './components/SpecAndBids.jsx';
import GalleryWall from './components/GalleryWall.jsx';
import { Submission } from './types.js';

export default function App() {
  const [path, setPath] = useState<string>('/');
  const [currentSubmission, setCurrentSubmission] = useState<Submission | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingText, setLoadingText] = useState<string>('');
  const [isAddingToWall, setIsAddingToWall] = useState<boolean>(false);
  const [addedToWall, setAddedToWall] = useState<boolean>(false);

  // Read path on mount and popstate
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setPath(window.location.pathname);
    }

    const handlePopState = () => {
      setPath(window.location.pathname);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (toPath: string) => {
    window.history.pushState({}, '', toPath);
    setPath(toPath);
    // Scroll to top on page switches
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFormSubmit = async (formData: {
    beforeImage: string;
    style: 'modern' | 'japandi' | 'mid-century';
    budgetCents: number;
    widthIn: number | null;
  }) => {
    setIsLoading(true);
    setLoadingText('');
    try {
      const res = await fetch('/api/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          beforeImage: formData.beforeImage,
          style: formData.style,
          budget_cents: formData.budgetCents,
          width_in: formData.widthIn
        })
      });

      if (res.ok) {
        const sub: Submission = await res.json();
        
        // Stage 2: Rendering stage with exact message
        setLoadingText("Rendering your exact items…");
        
        const best_of_2 = window.location.search.includes('director=1');
        const renderPayload = {
          beforeImage: formData.beforeImage,
          products: sub.products,
          best_of_2
        };

        const fetchRenderWithTimeout = async (payload: any, attempt: number = 1): Promise<any> => {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 20000);

          try {
            const renderRes = await fetch('/api/render', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload),
              signal: controller.signal
            });
            clearTimeout(timeoutId);

            if (renderRes.ok) {
              return await renderRes.json();
            }
            throw new Error(`HTTP error ${renderRes.status}`);
          } catch (err) {
            clearTimeout(timeoutId);
            console.error(`Render attempt ${attempt} failed:`, err);
            if (attempt < 2) {
              return await fetchRenderWithTimeout(payload, attempt + 1);
            }
            return { images: ['/room_after.jpg'], fallback: true, reason: 'timeout_or_error' };
          }
        };

        const renderResult = await fetchRenderWithTimeout(renderPayload);
        
        sub.renderImages = renderResult.images;
        sub.renderFallback = renderResult.fallback;
        sub.activeRenderIndex = 0;
        sub.afterImage = renderResult.images[0] || '/room_after.jpg';

        setCurrentSubmission(sub);
        setAddedToWall(false); // Reset wall shared state
        
        // Scroll to results top
        setTimeout(() => {
          document.getElementById('reroom-result-anchor')?.scrollIntoView({ behavior: 'smooth' });
        }, 300);
      } else {
        const errData = await res.json();
        alert(`Design processing failed: ${errData.error || 'Unknown error'}`);
      }
    } catch (err) {
      console.error(err);
      alert("Network error: Failed to connect to Reroom engine.");
    } finally {
      setIsLoading(false);
      setLoadingText('');
    }
  };

  const handleAddToWall = async () => {
    if (!currentSubmission || addedToWall) return;
    setIsAddingToWall(true);
    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          beforeImage: currentSubmission.beforeImage,
          afterImage: currentSubmission.afterImage,
          style: currentSubmission.style,
          budget_cents: currentSubmission.budget_cents,
          subtotal_cents: currentSubmission.subtotal_cents,
          width_in: currentSubmission.width_in,
          products: currentSubmission.products
        })
      });

      if (res.ok) {
        setAddedToWall(true);
      } else {
        const errData = await res.json();
        alert(`Failed to add to wall: ${errData.error || 'Unknown error'}`);
      }
    } catch (err) {
      console.error(err);
      alert("Network error: Failed to publish staging to the gallery wall.");
    } finally {
      setIsAddingToWall(false);
    }
  };

  const handleReset = () => {
    setCurrentSubmission(null);
    setAddedToWall(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSpec = () => {
    document.getElementById('reroom-spec-anchor')?.scrollIntoView({ behavior: 'smooth' });
  };

  // Serve Live Gallery Wall directly if requested
  if (path === '/wall') {
    return <GalleryWall />;
  }

  return (
    <div className="min-h-screen bg-[#342820] text-[#F6EFE6] flex flex-col font-sans">
      
      {/* GLOBAL BANNER RAIL */}
      <div className="bg-[#44352B] text-[#D8CABA]/80 text-[10px] font-mono py-2 px-6 flex justify-end items-center border-b border-[#F1DFCC]/[0.16] print:hidden">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/wall')} 
            className="hover:text-[#F6EFE6] flex items-center gap-1.5 transition-colors cursor-pointer text-[#D8CABA]/80 text-[10px] uppercase tracking-wider"
          >
            <LayoutGrid className="w-3.5 h-3.5" /> View Live Audience Feed
          </button>
        </div>
      </div>

      {/* NAVIGATION HEADER */}
      <header className="bg-[#44352B] border-b border-[#F1DFCC]/[0.16] px-6 py-4 sticky top-0 z-40 print:hidden">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          
          {/* Logo Brand */}
          <div 
            onClick={handleReset}
            className="flex items-center gap-4 cursor-pointer hover:opacity-90 select-none"
          >
            <span className="text-2xl font-light tracking-tighter uppercase italic text-[#F6EFE6]">REROOM</span>
          </div>

          {/* Action Links */}
          <div className="flex items-center gap-3">
            {currentSubmission && (
              <button
                onClick={handleReset}
                className="px-4 py-2 border border-[#F1DFCC]/32 hover:bg-[#544236] text-[#F6EFE6] rounded text-[11px] font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" /> Start new
              </button>
            )}
            <button
              onClick={() => navigate('/wall')}
              className="px-4 py-2 bg-[#D3A279] hover:bg-[#E2B38A] text-[#342820] rounded text-[11px] font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <LayoutGrid className="w-3.5 h-3.5" /> Gallery Wall Feed
            </button>
          </div>

        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-12 space-y-16">
        
        {/* VIEW 1: PROJECT INPUT PANEL (Renders if no active submission is present) */}
        {!currentSubmission && (
          <div className="space-y-16">
            
            {/* Minimal editorial welcome statement */}
            <div className="text-center max-w-xl mx-auto space-y-6 pt-4">
              <span className="px-3 py-1 bg-[#44352B] text-[#D8CABA] border border-[#F1DFCC]/[0.16] text-[10px] font-mono uppercase tracking-[0.2em] rounded-full">
                COMMERCIAL STAGING PLATFORM
              </span>
              <h2 className="text-3xl md:text-4xl font-light text-[#F6EFE6] leading-[1.15] tracking-normal">
                Design with exact product transparency.
              </h2>
              <p className="text-[15px] md:text-[16px] text-[#D8CABA] font-light leading-[1.6] max-w-[65ch] mx-auto">
                Snap your room. We stage it with real products you can actually buy — priced, itemized, and ready to quote.
              </p>
            </div>

            <ProjectForm onSubmit={handleFormSubmit} isLoading={isLoading} loadingText={loadingText} />
          </div>
        )}

        {/* VIEW 2: RESULTS & SPECS DECK (Renders once a submission lands) */}
        {currentSubmission && (
          <div className="space-y-16 scroll-mt-24" id="reroom-result-anchor">
            
            {/* Quick Back Arrow */}
            <div className="print:hidden">
              <button
                onClick={handleReset}
                className="text-[11px] font-semibold text-[#D8CABA] hover:text-[#F6EFE6] flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                ← Back to input workspace
              </button>
            </div>

            {/* Core Results (Hero Slider, Fidelity Strip, Bill of Materials) */}
            <ProjectResult 
              submission={currentSubmission} 
              onViewSpec={scrollToSpec} 
              onAddToWall={handleAddToWall} 
              isAddingToWall={isAddingToWall} 
              addedToWall={addedToWall} 
            />

            {/* Spec & Bid Comparison Sheet Anchor */}
            <div id="reroom-spec-anchor" className="scroll-mt-20 pt-6 border-t border-[#F1DFCC]/[0.16] print:border-none print:pt-0">
              <SpecAndBids 
                style={currentSubmission.style} 
                selectedProducts={currentSubmission.products || []} 
                wallWidthIn={currentSubmission.width_in} 
              />
            </div>
          </div>
        )}

      </main>

      {/* CONSTANT SYSTEM FOOTER */}
      <footer className="border-t border-[#F1DFCC]/[0.16] bg-[#44352B] py-12 mt-24 print:hidden">
        <div className="max-w-5xl mx-auto px-6 text-center md:text-left flex flex-col md:flex-row justify-between gap-8 items-center">
          
          <div className="space-y-2">
            <div className="text-[10px] font-mono text-[#D3A279] uppercase tracking-[0.2em] flex items-center justify-center md:justify-start gap-1.5">
              <HelpCircle className="w-3.5 h-3.5" /> How it works
            </div>
            <p className="text-[10px] text-[#D8CABA]/60 uppercase tracking-[0.1em] leading-relaxed max-w-xl">
              Reference visualization only. Verify product identity and field fit. Field dimensions require verification. Materials subtotal excludes tax, delivery, labor unless stated. Products are real SKUs from real retailers.
            </p>
          </div>

          <div className="text-[9px] text-[#D8CABA]/60 uppercase tracking-[0.2em] font-mono">
            Reroom Sandbox Engine v1.0.0 · © 2026
          </div>

        </div>
      </footer>

    </div>
  );
}
