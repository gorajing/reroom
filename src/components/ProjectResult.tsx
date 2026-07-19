import React, { useState, useRef, useEffect } from 'react';
import { ShoppingCart, Ruler, Info, ArrowRight, Share2, Sparkles, Check, AlertTriangle, ExternalLink } from 'lucide-react';
import { Product } from '../catalog.js';
import { Submission } from '../types.js';

interface ProjectResultProps {
  submission: Submission;
  onViewSpec: () => void;
  onAddToWall: () => void;
  isAddingToWall: boolean;
  addedToWall: boolean;
}

export default function ProjectResult({
  submission,
  onViewSpec,
  onAddToWall,
  isAddingToWall,
  addedToWall,
}: ProjectResultProps) {
  const [sliderPos, setSliderPos] = useState<number>(35); // Default slider position 35%
  const [selectedRenderIndex, setSelectedRenderIndex] = useState<number>(submission.activeRenderIndex ?? 0);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef<boolean>(false);

  useEffect(() => {
    setSelectedRenderIndex(submission.activeRenderIndex ?? 0);
  }, [submission]);

  // Parse products from submission
  const products = submission.products || [];
  const materialsSubtotalCents = submission.subtotal_cents;

  // Fit check computation
  const sofa = products.find(p => p.category === "sofa");
  const sofaWidth = sofa ? sofa.dimensions.width_in : 0;
  const requiredWallWidth = sofaWidth + 2; // sofa width + 2in clearance
  const hasFitCheck = submission.width_in !== null;
  const isFitPass = hasFitCheck && submission.width_in! >= requiredWallWidth;

  const handleMove = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPos(percentage);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    isDragging.current = true;
    handleMove(e.clientX);
    containerRef.current?.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current) return;
    handleMove(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    isDragging.current = false;
    containerRef.current?.releasePointerCapture(e.pointerId);
  };

  const scrollToProduct = (sku: string) => {
    const el = document.getElementById(`prod-card-${sku}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      // Add a brief highlight flash
      el.classList.add('ring-2', 'ring-emerald-500', 'ring-offset-2');
      setTimeout(() => {
        el.classList.remove('ring-2', 'ring-emerald-500', 'ring-offset-2');
      }, 1500);
    }
  };

  return (
    <div className="space-y-12 print:hidden">
      
      {/* HERO SECTION WITH HERO SLIDER */}
      <div className="bg-[#44352B] text-[#F6EFE6] rounded-3xl p-8 md:p-10 border border-[#F1DFCC]/[0.16] shadow-2xl relative overflow-hidden">
        
        {/* Editorial Subheader */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <span className="text-[10px] font-mono tracking-wider text-[#D8CABA]/60 uppercase flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#D3A279]" />
              Reroom Render Stage
            </span>
            <h2 className="text-2xl md:text-3xl font-light text-[#F6EFE6] mt-1">
              Your new living room space
            </h2>
          </div>
          <div className="text-right flex flex-col items-end gap-2">
            <div>
              <span className="text-[10px] font-mono text-[#D8CABA]/60 uppercase tracking-wider">Aesthetic target</span>
              <div className="text-sm font-bold text-[#D3A279] uppercase tracking-wider flex items-center justify-end gap-2 mt-0.5">
                <span className="inline-block w-2 h-2 rounded-full bg-[#D3A279] shadow-[0_0_8px_#D3A279]" />
                {submission.style}
              </div>
            </div>
            <div className="flex gap-2 flex-wrap justify-end">
              {submission.repaired && (
                <span className="bg-[#D9A441]/10 text-[#D9A441] border border-[#D9A441]/20 text-[9px] font-mono font-bold uppercase tracking-wider px-2 py-1 rounded flex items-center gap-1">
                  🛠️ adjusted to fit your budget
                </span>
              )}
              {submission.fallback_used && (
                <span className="bg-[#D3A279]/10 text-[#D3A279] border border-[#D3A279]/20 text-[9px] font-mono font-bold uppercase tracking-wider px-2 py-1 rounded flex items-center gap-1">
                  📋 prevalidated bundle
                </span>
              )}
            </div>
          </div>
        </div>

        {/* COMPARISON SLIDER */}
        {!!(submission.renderFallback || submission.fallback_used) && (
          <div className="mb-6 rounded-xl border border-[#D9A441]/20 bg-[#D9A441]/5 px-4 py-3 flex items-center justify-between gap-3 text-[#D9A441]">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 text-[#D9A441] shrink-0" />
              <div className="text-xs">
                <span className="font-bold uppercase font-mono text-[10px] tracking-wider text-[#D9A441] mr-2 bg-[#D9A441]/10 px-1.5 py-0.5 rounded">
                  Fallback Mode
                </span>
                <span className="font-light">Using a pre-rendered high-fidelity visual matching your chosen products. The live AI rendering engine is currently unavailable.</span>
              </div>
            </div>
          </div>
        )}

        <div className="relative aspect-[16/10] md:aspect-[16/9] w-full rounded-2xl overflow-hidden select-none border border-[#F1DFCC]/[0.16] bg-[#342820] shadow-inner">
          <div 
            ref={containerRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="w-full h-full relative cursor-ew-resize touch-none"
            id="reroom-slider-container"
          >
            {/* A/B picker for best_of_2 results */}
            {submission.renderImages && submission.renderImages.length > 1 && (
              <div className="absolute top-6 left-6 z-20 flex bg-[#342820]/90 backdrop-blur-md rounded-full border border-[#F1DFCC]/[0.16] p-0.5 gap-0.5">
                {submission.renderImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedRenderIndex(idx);
                      if (submission.renderImages) {
                        submission.afterImage = submission.renderImages[idx];
                      }
                      submission.activeRenderIndex = idx;
                    }}
                    className={`px-3 py-1 text-[11px] font-semibold rounded-full transition-all cursor-pointer ${
                      selectedRenderIndex === idx
                        ? 'bg-[#D3A279] text-[#342820] shadow-lg'
                        : 'text-[#D8CABA] hover:text-[#F6EFE6] hover:bg-[#544236]'
                    }`}
                  >
                    Render {idx === 0 ? 'A' : 'B'}
                  </button>
                ))}
              </div>
            )}

            {/* Fallback badge */}
            {!!(submission.renderFallback || submission.fallback_used) && (
              <div className="absolute top-6 right-6 z-20 bg-[#D9A441] text-[#342820] px-2.5 py-1 rounded text-[10px] font-mono font-bold uppercase tracking-wider shadow-lg flex items-center gap-1.5 animate-pulse">
                <AlertTriangle className="w-3 h-3" /> Pre-rendered Fallback
              </div>
            )}

            {/* BOTTOM LAYER: After Render Image */}
            <img 
              src={(submission.renderImages && submission.renderImages[selectedRenderIndex]) || submission.afterImage} 
              alt="Staging Proposal After" 
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
              referrerPolicy="no-referrer"
            />

            {/* TOP LAYER: Before Uploaded Image (clipped) */}
            <div 
              className="absolute inset-y-0 left-0 overflow-hidden h-full pointer-events-none"
              style={{ width: `${sliderPos}%` }}
            >
              <img 
                src={submission.beforeImage} 
                alt="Original Space Before" 
                className="absolute inset-y-0 left-0 h-full object-cover pointer-events-none max-w-none"
                style={{ width: containerRef.current?.getBoundingClientRect().width }}
                referrerPolicy="no-referrer"
              />
              
              {/* Before Overlay Label */}
              <div className="absolute bottom-6 left-6 bg-[#342820]/80 px-3 py-1 rounded text-[10px] font-mono tracking-wider font-bold text-[#D8CABA]">
                BEFORE
              </div>
            </div>

            {/* After Overlay Label */}
            <div className="absolute bottom-6 right-6 bg-[#342820]/80 px-3 py-1 rounded text-[10px] font-mono tracking-wider font-bold text-[#D3A279]">
              STAGED PROPOSAL
            </div>

            {/* SLIDER CONTROLLER HANDLE BAR */}
            <div 
              className="absolute inset-y-0 w-[1px] bg-[#F1DFCC]/40 pointer-events-none"
              style={{ left: `${sliderPos}%` }}
            >
              {/* Circle Grab Handle */}
              <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full border border-[#D3A279] bg-[#D3A279] shadow-lg flex items-center justify-center pointer-events-auto">
                <div className="flex gap-0.5">
                  <div className="w-[1.5px] h-3 bg-[#342820]"></div>
                  <div className="w-[1.5px] h-3 bg-[#342820]"></div>
                </div>
              </div>
            </div>

            {/* INTERACTIVE PRICE CHIPS (Only interactive overlay on After portion) */}
            {products.map((prod) => {
              // Only reveal chip if its position is to the right of the slider line (After portion)
              const isVisible = prod.tag_x > sliderPos;
              
              return (
                <button
                  key={prod.sku}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isVisible) scrollToProduct(prod.sku);
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 z-10 transition-all duration-300 flex items-center gap-1.5 ${
                    isVisible 
                      ? 'pointer-events-auto scale-100 opacity-100 hover:scale-105 active:scale-95' 
                      : 'pointer-events-none scale-75 opacity-20'
                  }`}
                  style={{ top: `${prod.tag_y}%`, left: `${prod.tag_x}%` }}
                >
                  {/* Glowing Marker */}
                  <span className="relative flex h-5 w-5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D3A279] opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-5 w-5 bg-[#D3A279] border-2 border-[#342820] items-center justify-center text-[10px] font-bold text-[#342820]">
                      $
                    </span>
                  </span>

                  {/* Expandable Price Tag */}
                  {isVisible && (
                    <div className="bg-[#D3A279] text-[#342820] px-3 py-1 rounded-full text-[11px] font-semibold font-mono shadow-2xl flex items-center gap-2 transform transition hover:scale-105 border border-[#342820]/20">
                      <span>{prod.sku}</span>
                      <span className="opacity-80 font-bold">${(prod.price_cents / 100).toLocaleString(undefined, { minimumFractionDigits: 0 })}</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* DRAG INSTRUCTION */}
        <p className="text-center text-[11px] text-[#D8CABA]/60 mt-4">
          ← Drag or touch slider handle to inspect original space and staging →
        </p>

        {/* FIDELITY STRIP */}
        <div className="mt-12 border-t border-[#F1DFCC]/[0.16] pt-8">
          <h4 className="text-[10px] font-mono tracking-wider text-[#D8CABA]/60 uppercase mb-4">
            Staging fidelity strip (catalog items matched in render)
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {products.map((p) => (
              <div 
                key={p.sku} 
                onClick={() => scrollToProduct(p.sku)}
                className="bg-[#342820]/60 rounded-xl p-4 border border-[#F1DFCC]/[0.16] hover:border-[#D3A279]/40 transition-all cursor-pointer flex items-center gap-3 group"
              >
                <div className="w-12 h-12 rounded bg-[#44352B] overflow-hidden flex-shrink-0 border border-[#F1DFCC]/[0.16] group-hover:scale-105 transition-transform flex items-center justify-center">
                  <img 
                    src={p.image_path} 
                    alt={p.name} 
                    className="w-full h-full object-contain"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] font-mono text-[#D3A279] font-bold">{p.sku}</div>
                  <div className="text-xs font-semibold text-[#F6EFE6] truncate">{p.name}</div>
                  <div className="text-[10px] text-[#D8CABA]/60 truncate">{p.brand}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* QUICK FLOATING HEADER IN RES-VIEW */}
        <div className="mt-12 flex flex-col sm:flex-row gap-6 items-stretch sm:items-center justify-between bg-[#342820] border border-[#F1DFCC]/[0.16] rounded-2xl p-8">
          <div className="flex items-center gap-3">
            <span className="p-3 bg-[#44352B] border border-[#F1DFCC]/[0.16] rounded text-[#D3A279]">
              <ShoppingCart className="w-5 h-5" />
            </span>
            <div>
              <div className="text-[10px] text-[#D8CABA]/60 font-mono uppercase tracking-wider">Materials subtotal</div>
              <div className="text-2xl font-semibold text-[#F6EFE6] font-mono mt-0.5">
                ${(materialsSubtotalCents / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={onViewSpec}
              className="px-6 py-4 bg-[#D3A279] hover:bg-[#E2B38A] text-[#342820] text-[13px] font-semibold rounded transition cursor-pointer"
            >
              View spec & bids
            </button>
            <button
              onClick={onAddToWall}
              disabled={isAddingToWall || addedToWall}
              className={`px-6 py-4 rounded text-[13px] font-semibold transition cursor-pointer ${
                addedToWall 
                  ? 'bg-[#44352B] text-[#D8CABA]/40 cursor-not-allowed border border-[#F1DFCC]/12'
                  : 'border border-[#D3A279]/40 text-[#D3A279] hover:bg-[#544236] shadow-lg'
              }`}
            >
              {isAddingToWall ? (
                <>Adding...</>
              ) : addedToWall ? (
                <>Added to live gallery</>
              ) : (
                <>Add to wall</>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* AI ROOM INSIGHTS PANEL */}
      {submission.insights && (
        <div className="rounded-2xl border border-[#F1DFCC]/[0.16] bg-[#44352B] overflow-hidden p-8 space-y-8 mt-12">
          <div className="flex items-center gap-2 pb-4 border-b border-[#F1DFCC]/10">
            <Sparkles className="w-5 h-5 text-[#9BB489]" />
            <div>
              <h4 className="text-[15px] font-semibold text-[#F6EFE6]">Staging AI room analysis</h4>
              <p className="text-[10px] uppercase tracking-wider text-[#D8CABA]/60">Computed from uploaded living room profile</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Visible Existing Elements */}
            <div className="space-y-3">
              <h5 className="text-[10px] font-mono tracking-wider text-[#9BB489] uppercase font-bold">Visible elements</h5>
              <ul className="space-y-2">
                {submission.insights.visible_existing_elements.map((el, idx) => (
                  <li key={idx} className="text-xs text-[#D8CABA] font-light flex items-start gap-2">
                    <span className="text-[#9BB489] mt-0.5">✓</span>
                    <span>{el}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Constraints Identified */}
            <div className="space-y-3">
              <h5 className="text-[10px] font-mono tracking-wider text-[#D9A441] uppercase font-bold">Identified constraints</h5>
              <ul className="space-y-2">
                {submission.insights.constraints.map((el, idx) => (
                  <li key={idx} className="text-xs text-[#D8CABA] font-light flex items-start gap-2">
                    <span className="text-[#D9A441] mt-0.5">!</span>
                    <span>{el}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Unknowns / Field Verifications */}
            <div className="space-y-3">
              <h5 className="text-[10px] font-mono tracking-wider text-[#D8CABA]/60 uppercase font-bold">Field verifications</h5>
              <ul className="space-y-2">
                {submission.insights.unknowns.map((el, idx) => (
                  <li key={idx} className="text-xs text-[#D8CABA]/80 font-light flex items-start gap-2">
                    <span className="text-[#D8CABA]/40 mt-0.5">?</span>
                    <span>{el}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* FIT CHECK ROW */}
      {hasFitCheck && (
        <div className="rounded-2xl p-8 border border-[#F1DFCC]/[0.16] bg-[#44352B] flex flex-col sm:flex-row sm:items-center justify-between gap-6 mt-12">
          <div className="flex items-start gap-3">
            <span className="p-3 bg-[#342820] border border-[#F1DFCC]/[0.16] rounded-lg mt-0.5 text-[#D3A279]">
              <Ruler className="w-5 h-5" />
            </span>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-[#D8CABA]/60 mb-1 font-mono">Fit check: Sofa vs Wall</p>
              <p className="text-sm text-[#F6EFE6]">
                Sofa ({sofaWidth}") + 2" Clearance <span className="text-[#D8CABA]/40 italic">vs</span> Wall ({submission.width_in}")
              </p>
              <div className="flex flex-wrap gap-x-6 gap-y-1.5 mt-2 text-xs font-mono text-[#D8CABA]/60">
                <div>
                  <span className="font-semibold text-[#D8CABA]">Sofa Code:</span> {sofa?.sku}
                </div>
                <div>
                  <span className="font-semibold text-[#D8CABA] font-mono">Required:</span> {requiredWallWidth}"
                </div>
              </div>
            </div>
          </div>
          <div className="flex-shrink-0 flex items-center gap-2 bg-[#342820] border border-[#F1DFCC]/[0.16] rounded-full px-4 py-2">
            {isFitPass ? (
              <>
                <span className="text-[11px] font-bold text-[#9BB489] tracking-wider">PASS</span>
                <div className="h-4 w-4 rounded-full bg-[#9BB489]/20 flex items-center justify-center">
                  <div className="h-1.5 w-1.5 bg-[#9BB489] rounded-full"></div>
                </div>
              </>
            ) : (
              <>
                <span className="text-[11px] font-bold text-[#D9A441] tracking-wider">FAIL</span>
                <div className="h-4 w-4 rounded-full bg-[#D9A441]/20 flex items-center justify-center">
                  <div className="h-1.5 w-1.5 bg-[#D9A441] rounded-full"></div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ITEMIZED BILL OF MATERIALS */}
      <div>
        <div className="flex items-end justify-between mb-6">
          <div>
            <h3 className="text-2xl font-light text-[#F6EFE6]">
              Itemized bill of materials
            </h3>
            <p className="text-[13px] text-[#D8CABA] mt-1.5">
              Fully transparent sourcing catalog. Review dimensions, brand credentials, and live checkout links.
            </p>
          </div>
          <div className="text-right font-mono text-[10px] text-[#D3A279] uppercase tracking-wider">
            {products.length} cataloged products
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
          {products.map((p) => (
            <div 
              key={p.sku}
              id={`prod-card-${p.sku}`}
              className="bg-[#44352B] rounded-2xl p-6 border border-[#F1DFCC]/[0.16] hover:border-[#D3A279]/40 flex flex-col justify-between transition relative group"
            >
              <div>
                {/* Category label */}
                <div className="flex justify-between items-center mb-4">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider bg-[#342820] text-[#D3A279] border border-[#F1DFCC]/[0.16] px-2.5 py-1 rounded">
                    {p.category === "sofa" ? "Sofa" : 
                     p.category === "coffee_table" ? "Coffee Table" : 
                     p.category === "rug" ? "Rug" : "Floor Lamp"}
                  </span>
                  <span className="text-[11px] font-mono text-[#D8CABA]/60">SKU: {p.sku}</span>
                </div>

                {/* Catalog Card Image and core details */}
                <div className="flex gap-4">
                  <div className="w-24 h-24 rounded bg-[#342820] border border-[#F1DFCC]/[0.16] overflow-hidden flex-shrink-0 flex items-center justify-center p-1.5 relative">
                    <img 
                      src={p.image_path} 
                      alt={p.name} 
                      className="w-full h-full object-contain"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-semibold text-[#F6EFE6] truncate" title={p.name}>
                      {p.name}
                    </h4>
                    <p className="text-xs text-[#D8CABA] font-semibold mt-1">
                      {p.brand} <span className="text-[#D8CABA]/20 font-normal">|</span> Retailer: {p.retailer}
                    </p>
                    <p className="text-xs font-mono text-[#D8CABA]/60 mt-2">
                      DIM: {p.dimensions.width_in}"W × {p.dimensions.depth_in}"D × {p.dimensions.height_in}"H
                    </p>
                  </div>
                </div>

                {/* Technical spec panel */}
                <div className="mt-4 bg-[#342820] rounded p-3 text-xs space-y-1.5 border border-[#F1DFCC]/10">
                  <div>
                    <span className="text-[#D8CABA]/60 font-semibold">Finish / Material:</span> <span className="text-[#F6EFE6] font-medium">{p.finish}</span>
                  </div>
                  <div className="flex justify-between text-[10px] font-mono text-[#D8CABA]/40 pt-1 border-t border-[#F1DFCC]/10">
                    <span>Verified Catalog Link</span>
                    <span>Last checked: {p.last_checked}</span>
                  </div>
                </div>
              </div>

              {/* Sourcing and Checkout Footer */}
              <div className="mt-6 pt-4 border-t border-[#F1DFCC]/10 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#D8CABA]/60 block">Retail price</span>
                  <span className="text-lg font-semibold text-[#F6EFE6] font-mono">
                    ${(p.price_cents / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <a 
                  href={p.product_url} 
                  target="_blank" 
                  rel="noreferrer"
                  className="px-4 py-2.5 bg-transparent hover:bg-[#544236] text-[#F6EFE6] border border-[#F1DFCC]/32 text-[11px] font-semibold rounded transition flex items-center gap-1.5 cursor-pointer"
                >
                  Sourcing page
                  <ExternalLink className="w-3.5 h-3.5 text-[#D3A279]" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* PERMANENT ASSUMPTIONS BLOCK */}
      <div className="bg-[#44352B] border border-[#F1DFCC]/[0.16] rounded-2xl p-6 text-[#D8CABA]/60 text-xs leading-normal space-y-3 mt-12">
        <h4 className="font-bold text-[#F6EFE6] uppercase tracking-wider text-[10px] flex items-center gap-1.5">
          <Info className="w-4 h-4 text-[#D3A279]" />
          MANDATORY PROJECT DISCLOSURES & ASSUMPTIONS
        </h4>
        <p>
          Reference visualization only. Verify product identity and field fit. Field dimensions require verification. Materials subtotal excludes tax, delivery, labor unless stated.
        </p>
        <p className="text-[11px] text-[#D8CABA]/40">
          The visualization displays an estimate representing typical placements. Real-world clearances may vary depending on outlet locations, heating vents, and room molding profiles.
        </p>
      </div>

    </div>
  );
}
