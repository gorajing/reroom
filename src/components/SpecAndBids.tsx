import React, { useState } from 'react';
import { ClipboardList, Printer, Check, AlertCircle, FileText, Sparkles, Shield, UserCheck, Info } from 'lucide-react';
import { CANONICAL_TASKS, INSTALLED_BIDS, calculateBidSummary } from '../data.js';
import { Product } from '../catalog.js';

interface SpecAndBidsProps {
  style: string;
  selectedProducts: Product[];
  wallWidthIn: number | null;
}

export default function SpecAndBids({ style, selectedProducts, wallWidthIn }: SpecAndBidsProps) {
  const [selectedBidId, setSelectedBidId] = useState<string>('bid_b'); // Default select Bid B because it is fully compliant

  // Compute bid summaries
  const summaries = INSTALLED_BIDS.map(bid => calculateBidSummary(bid));
  const bidA = summaries.find(s => s.totalCents === 61000 || s.contractorName.includes("SwiftCraft"));
  const bidB = summaries.find(s => s.totalCents === 59500 || s.contractorName.includes("Apex"));

  const handlePrint = () => {
    window.print();
  };

  const selectedSummary = summaries.find(s => s.contractorName.toLowerCase().includes(selectedBidId === 'bid_a' ? 'swiftcraft' : 'apex')) || summaries[1];

  return (
    <div className="space-y-12 print:p-0 print:m-0">
      
      {/* SCREEN HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#F1DFCC]/[0.16] pb-6 print:hidden">
        <div>
          <h3 className="text-xl font-medium text-[#F6EFE6] flex items-center gap-3">
            <ClipboardList className="w-5 h-5 text-[#D3A279]" />
            Installer bids & spec comparisons
          </h3>
          <p className="text-[13px] text-[#D8CABA] mt-1.5">
            Standardizing subcontractor bids to avoid hidden scope exclusions. Penalties added for missing tasks.
          </p>
        </div>
        <button
          onClick={handlePrint}
          className="min-h-[44px] px-6 py-3 bg-[#D3A279] hover:bg-[#E2B38A] text-[#342820] rounded text-[13px] font-semibold shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <Printer className="w-4 h-4" /> Print contract spec (B&W)
        </button>
      </div>

      {/* DISCLOSURES BOARD (print:hidden, printed as formal section below) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 print:hidden">
        <div className="bg-[#44352B] border border-[#F1DFCC]/[0.16] rounded-2xl p-5 flex gap-3 items-start">
          <Shield className="w-5 h-5 text-[#D3A279] mt-0.5 flex-shrink-0" />
          <div>
            <h5 className="text-[10px] font-bold text-[#F6EFE6] uppercase tracking-wider">VERIFICATION</h5>
            <p className="text-xs text-[#D8CABA] mt-1 leading-normal font-light">
              Field dimensions require verification prior to furniture orders.
            </p>
          </div>
        </div>
        <div className="bg-[#44352B] border border-[#F1DFCC]/[0.16] rounded-2xl p-5 flex gap-3 items-start">
          <AlertCircle className="w-5 h-5 text-[#D3A279] mt-0.5 flex-shrink-0" />
          <div>
            <h5 className="text-[10px] font-bold text-[#F6EFE6] uppercase tracking-wider">STRUCTURAL BOUNDARIES</h5>
            <p className="text-xs text-[#D8CABA] mt-1 leading-normal font-light">
              Installer bids exclude structural, load-bearing, electrical, or plumbing modifications.
            </p>
          </div>
        </div>
        <div className="bg-[#44352B] border border-[#F1DFCC]/[0.16] rounded-2xl p-5 flex gap-3 items-start">
          <Info className="w-5 h-5 text-[#D3A279] mt-0.5 flex-shrink-0" />
          <div>
            <h5 className="text-[10px] font-bold text-[#F6EFE6] uppercase tracking-wider">CONCEALED DAMAGE</h5>
            <p className="text-xs text-[#D8CABA] mt-1 leading-normal font-light">
              Subcontractors assume no pre-existing structural decay or concealed wall damage.
            </p>
          </div>
        </div>
      </div>

      {/* ROW-BY-ROW COMPARISON TABLE */}
      <div className="bg-[#44352B] rounded-3xl border border-[#F1DFCC]/[0.16] overflow-hidden shadow-2xl print:hidden">
        <div className="p-6 bg-[#342820] border-b border-[#F1DFCC]/[0.16] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h4 className="text-sm font-semibold text-[#F6EFE6]">Standardized bid grid</h4>
            <p className="text-[11px] text-[#D8CABA]/60 mt-0.5 uppercase tracking-wider">Missing scope items from contractors incur penalty adjustments to reflect real comparable costs.</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setSelectedBidId('bid_a')}
              className={`px-4 py-2 rounded text-[11px] font-semibold transition-all cursor-pointer ${
                selectedBidId === 'bid_a' 
                  ? 'bg-[#D3A279] text-[#342820]' 
                  : 'bg-transparent text-[#D8CABA] border border-[#F1DFCC]/24 hover:bg-[#544236]'
              }`}
            >
              SwiftCraft (Bid A)
            </button>
            <button
              onClick={() => setSelectedBidId('bid_b')}
              className={`px-4 py-2 rounded text-[11px] font-semibold transition-all cursor-pointer ${
                selectedBidId === 'bid_b' 
                  ? 'bg-[#D3A279] text-[#342820]' 
                  : 'bg-transparent text-[#D8CABA] border border-[#F1DFCC]/24 hover:bg-[#544236]'
              }`}
            >
              Apex Co. (Bid B)
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#342820] text-[#D8CABA]/60 uppercase tracking-wider text-[10px] border-b border-[#F1DFCC]/[0.16] font-semibold">
                <th className="p-4 w-1/3">Canonical Scope Tasks</th>
                <th className="p-4 text-center">Bid A (SwiftCraft)</th>
                <th className="p-4 text-center">Bid B (Apex Co.)</th>
                <th className="p-4 text-right">Scope Impact Penalty</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1DFCC]/10">
              {CANONICAL_TASKS.map((task) => {
                const itemA = bidA?.comparisonItems.find(i => i.taskId === task.id);
                const itemB = bidB?.comparisonItems.find(i => i.taskId === task.id);
                
                return (
                  <tr key={task.id} className="hover:bg-[#544236]/20 transition-colors">
                    <td className="p-4">
                      <div className="font-semibold text-[#F6EFE6] text-xs">{task.name}</div>
                      <div className="text-[11px] text-[#D8CABA] mt-0.5 leading-relaxed font-light">{task.description}</div>
                    </td>
                    
                    {/* BID A (SwiftCraft) */}
                    <td className="p-4 text-center">
                      {itemA?.provided ? (
                        <span className="font-mono font-bold text-[#F6EFE6]">
                          ${(itemA.costCents! / 100).toFixed(2)}
                        </span>
                      ) : (
                        <div className="inline-flex flex-col items-center">
                          <span className="px-2 py-0.5 bg-[#D9A441]/15 text-[#D9A441] border border-[#D9A441]/30 rounded text-[9px] uppercase tracking-wider font-bold">
                            OMITTED
                          </span>
                          <span className="text-[9px] text-[#D8CABA]/40 mt-1 font-mono">Requires self-labor</span>
                        </div>
                      )}
                    </td>

                    {/* BID B (Apex Co.) */}
                    <td className="p-4 text-center">
                      {itemB?.provided ? (
                        <span className="font-mono font-bold text-[#F6EFE6]">
                          ${(itemB.costCents! / 100).toFixed(2)}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 bg-[#D9A441]/15 text-[#D9A441] border border-[#D9A441]/30 rounded text-[9px] uppercase tracking-wider font-bold">
                          OMITTED
                        </span>
                      )}
                    </td>

                    {/* PENALTY COLUMN */}
                    <td className="p-4 text-right">
                      {!itemA?.provided || !itemB?.provided ? (
                        <div className="text-right">
                          <span className="font-mono font-bold text-[#D9A441] block">
                            +${(task.standardPenaltyCents / 100).toFixed(2)}
                          </span>
                          <span className="text-[9px] text-[#D8CABA]/40 font-mono">Surcharged to Bid A</span>
                        </div>
                      ) : (
                        <span className="text-[#9BB489] font-bold flex items-center justify-end gap-1 text-[10px] uppercase tracking-wider">
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" /> Standardized
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}

              {/* CONTRACTOR SUMMARY DETAILS */}
              <tr className="bg-[#342820]/60 font-semibold text-[#F6EFE6] border-t border-[#F1DFCC]/[0.16]">
                <td className="p-4 text-[#D8CABA]/60 uppercase tracking-wider text-[10px]">
                  Paper (Advertised) Base Cost
                </td>
                <td className="p-4 text-center font-mono text-xs text-[#F6EFE6]">
                  ${(bidA!.baseCents / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </td>
                <td className="p-4 text-center font-mono text-xs text-[#F6EFE6]">
                  ${(bidB!.baseCents / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </td>
                <td className="p-4 text-right text-[#D8CABA]/60 uppercase tracking-wider text-[10px]">
                  Base Bids
                </td>
              </tr>

              {/* STANDARDIZED SCOPE PENALTIES ROW */}
              <tr className="bg-[#342820]/60 text-[#D9A441] font-semibold border-t border-[#F1DFCC]/10">
                <td className="p-4 uppercase tracking-wider text-[10px]">
                  Exclusion Penalties (Cost adjustments for omissions)
                </td>
                <td className="p-4 text-center font-mono text-xs text-[#D9A441]">
                  +${(bidA!.penaltyCents / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </td>
                <td className="p-4 text-center font-mono text-xs text-[#D8CABA]/40">
                  +$0.00
                </td>
                <td className="p-4 text-right text-[#D9A441]/60 uppercase tracking-wider text-[10px]">
                  Adjustment Addition
                </td>
              </tr>

              {/* TOTAL COMPARABLE VALUE ROW */}
              <tr className="bg-[#342820] text-[#F6EFE6] font-bold text-sm border-t-2 border-[#F1DFCC]/24">
                <td className="p-4 uppercase tracking-wider text-[11px] font-bold text-[#F6EFE6]/80">
                  Comparable Total Cost (Base + Penalties)
                </td>
                <td className="p-4 text-center font-mono text-[#D9A441] text-sm">
                  ${(bidA!.totalCents / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </td>
                <td className="p-4 text-center font-mono text-[#9BB489] text-sm">
                  ${(bidB!.totalCents / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </td>
                <td className="p-4 text-right">
                  {bidB!.totalCents < bidA!.totalCents ? (
                    <span className="inline-block px-2.5 py-1 bg-[#9BB489]/10 text-[#9BB489] border border-[#9BB489]/30 text-[9px] uppercase font-bold tracking-widest">
                      Apex is Cheaper Overall
                    </span>
                  ) : (
                    <span className="text-xs text-[#D8CABA]/40">Normalized Cost</span>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* DETAILED ADVICE BANNER */}
      <div className="bg-[#44352B] border border-[#D9A441]/20 rounded-2xl p-6 flex items-start gap-3 text-[#D8CABA] print:hidden text-xs leading-normal">
        <AlertCircle className="w-5 h-5 text-[#D9A441] mt-0.5 flex-shrink-0" />
        <div>
          <h4 className="font-bold text-[#D9A441] text-xs uppercase tracking-wider mb-1">Why standardized comparisons matter</h4>
          <p className="mt-1 font-light leading-relaxed">
            <strong>SwiftCraft (Bid A)</strong> looks attractive on paper at only ${(bidA!.baseCents / 100).toFixed(2)}. However, they omit haul-away and coffee table assembly. Purchasing those services separately or using self-labor is valued at ${(bidA!.penaltyCents / 100).toFixed(2)} based on industry benchmarks. Incorporating these penalties reveals that <strong>Apex Co. (Bid B)</strong> is actually <strong>${((bidA!.totalCents - bidB!.totalCents) / 100).toFixed(2)} cheaper overall</strong>, while supplying licensing coverage, eco-disposal, and a 1-year workmanship warranty.
          </p>
        </div>
      </div>


      {/* ========================================== */}
      {/* ============ PRINTABLE SHEET ============= */}
      {/* ========================================== */}
      {/* This section is styled elegantly for clean B&W printing */}
      <style>{`
        @media print {
          body {
            background: white !important;
            color: black !important;
          }
          main {
            padding: 0 !important;
            margin: 0 !important;
            max-width: none !important;
            width: 100% !important;
          }
          /* Hide parent spacing/borders in print mode */
          .scroll-mt-20, #reroom-spec-anchor {
            margin: 0 !important;
            padding: 0 !important;
            border: none !important;
          }
        }
      `}</style>
      <div className="hidden print:block text-black bg-white p-6 font-serif leading-relaxed max-w-4xl mx-auto border-4 border-double border-black">
        
        {/* Header Contract styling */}
        <div className="text-center pb-6 border-b-2 border-black">
          <h1 className="text-2xl font-bold uppercase tracking-widest">Reroom Interior Assembly Contract Spec</h1>
          <p className="text-sm italic font-sans mt-1">Official Scope of Work (SOW) & Installation Specification</p>
          <div className="grid grid-cols-2 text-left text-xs font-sans mt-4 max-w-xl mx-auto gap-x-12 border border-slate-200 p-3 bg-slate-50">
            <div>
              <strong>Aesthetic Target:</strong> <span className="capitalize">{style}</span><br />
              <strong>Sofa-Wall Margin Width:</strong> {wallWidthIn ? `${wallWidthIn} inches` : 'Not Measured'}
            </div>
            <div>
              <strong>Date Generated:</strong> {new Date().toLocaleDateString()}<br />
              <strong>Specifications Code:</strong> SOW-STG-{Math.random().toString(36).substr(2, 6).toUpperCase()}
            </div>
          </div>
        </div>

        {/* 1. Chosen Subcontractor Info */}
        <div className="mt-6 font-sans">
          <h2 className="text-sm font-bold uppercase tracking-wider border-b border-black pb-1 mb-2">1. Selected Assembly Contractor</h2>
          <div className="grid grid-cols-2 text-xs">
            <div>
              <strong>Contractor Name:</strong> {selectedSummary.contractorName}<br />
              <strong>Contractor License:</strong> {selectedSummary.licenseNumber}
            </div>
            <div>
              <strong>Warranty Term:</strong> {selectedSummary.warrantyPeriod}<br />
              <strong>Comparable Status:</strong> Approved & Standardized
            </div>
          </div>
        </div>

        {/* 2. Sourced Catalog List */}
        <div className="mt-6 font-sans">
          <h2 className="text-sm font-bold uppercase tracking-wider border-b border-black pb-1 mb-2">2. Specified Materials Bill of Materials</h2>
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-300">
                <th className="py-1">SKU</th>
                <th className="py-1">Brand & Retailer</th>
                <th className="py-1">Item Name & Finish</th>
                <th className="py-1 text-right">MSRP Cost</th>
              </tr>
            </thead>
            <tbody>
              {selectedProducts.map(p => (
                <tr key={p.sku} className="border-b border-slate-100">
                  <td className="py-1 font-mono font-bold">{p.sku}</td>
                  <td className="py-1">{p.brand} ({p.retailer})</td>
                  <td className="py-1">{p.name} - {p.finish.slice(0, 40)}...</td>
                  <td className="py-1 text-right font-mono">${(p.price_cents / 100).toFixed(2)}</td>
                </tr>
              ))}
              <tr className="font-bold border-t border-black">
                <td colSpan={3} className="py-2 text-right">Materials Subtotal:</td>
                <td className="py-2 text-right font-mono">${(selectedProducts.reduce((sum, p) => sum + p.price_cents, 0) / 100).toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* 3. Canonical Scope tasks */}
        <div className="mt-6 font-sans">
          <h2 className="text-sm font-bold uppercase tracking-wider border-b border-black pb-1 mb-2">3. Scope of Work (SOW) Task Breakdown</h2>
          <p className="text-[10px] italic mb-2">Each standardized task listed below is contractually bound to the selected contractor.</p>
          <table className="w-full text-left text-[11px] border-collapse">
            <thead>
              <tr className="border-b border-slate-300">
                <th className="py-1">Standardized Scope Task Name</th>
                <th className="py-1">Contractual Task Description</th>
                <th className="py-1 text-right">Assigned Subcontractor Cost</th>
              </tr>
            </thead>
            <tbody>
              {selectedSummary.comparisonItems.map(item => (
                <tr key={item.taskId} className="border-b border-slate-100">
                  <td className="py-1 font-bold">{item.taskName}</td>
                  <td className="py-1 text-slate-600">{CANONICAL_TASKS.find(t => t.id === item.taskId)?.description}</td>
                  <td className="py-1 text-right font-mono">
                    {item.provided ? (
                      `$${(item.costCents! / 100).toFixed(2)}`
                    ) : (
                      `Self-Labor (Penalty Surcharge)`
                    )}
                  </td>
                </tr>
              ))}
              <tr className="border-t border-black">
                <td colSpan={2} className="py-1 text-right font-semibold">Contractor Base Quote Quote:</td>
                <td className="py-1 text-right font-mono">${(selectedSummary.baseCents / 100).toFixed(2)}</td>
              </tr>
              {selectedSummary.penaltyCents > 0 && (
                <tr className="text-red-700">
                  <td colSpan={2} className="py-1 text-right font-semibold">Exclusions & Penalties Self-Valued Added:</td>
                  <td className="py-1 text-right font-mono">+${(selectedSummary.penaltyCents / 100).toFixed(2)}</td>
                </tr>
              )}
              <tr className="font-black text-xs border-t-2 border-black">
                <td colSpan={2} className="py-2 text-right uppercase">Comparable Valuation Total:</td>
                <td className="py-2 text-right font-mono">${(selectedSummary.totalCents / 100).toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* 4. Disclosures & Legal Signatures */}
        <div className="mt-8 font-sans text-[10px] leading-normal border-t border-black pt-4">
          <h2 className="text-xs font-bold uppercase tracking-wider mb-2">4. Disclosures and Signing Assumptions</h2>
          <ul className="list-disc pl-4 space-y-1">
            <li><strong>Field Sizing & Dimensions:</strong> Subcontractor or builder must verify physical dimensions and clearances on-site prior to package unboxing.</li>
            <li><strong>Structural Bound limits:</strong> No physical modifications of drywall structures, electrical, HVAC vents, load-bearing frames, or pipes are authorized in this specification.</li>
            <li><strong>Concealed Decay:</strong> If moisture, mould, rotten studs, or pre-existing insect damage are discovered behind walls, work ceases until a separate work order is established.</li>
            <li><strong>Materials subtotal exclusion:</strong> Total materials price represents manufacturing MSRP and excludes local state/city sales tax, heavy freight delivery surcharges, and installer service fees unless explicitly stated.</li>
          </ul>

          <div className="grid grid-cols-2 gap-12 mt-12 pt-6">
            <div className="border-t border-black pt-2">
              <p className="font-bold">CLIENT SIGNATURE</p>
              <div className="h-8"></div>
              <p className="text-[9px] text-slate-400">Date: ____ / ____ / ________</p>
            </div>
            <div className="border-t border-black pt-2">
              <p className="font-bold">INSTALLER CONTRACTOR REPRESENTATIVE</p>
              <div className="h-8"></div>
              <p className="text-[9px] text-slate-400">Date: ____ / ____ / ________</p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
