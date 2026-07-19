import { ScopeTask, InstallerBid } from './types.js';

export const CANONICAL_TASKS: ScopeTask[] = [
  {
    id: "haul_away",
    name: "Furniture Haul-Away & Disposal",
    description: "Remove and responsibly discard or recycle existing sofa and living room clutter prior to staging.",
    standardPenaltyCents: 15000 // $150.00 penalty if omitted
  },
  {
    id: "delivery",
    name: "Freight Delivery & Unboxing",
    description: "Accept heavy-freight delivery, transport boxes into room, and inspect for manufacturing defects.",
    standardPenaltyCents: 8000 // $80.00 penalty if omitted
  },
  {
    id: "assemble_sofa",
    name: "Premium Sofa Assembly",
    description: "Unbox, mount legs, secure sectional joints, and fluff/align seat and backrest cushions.",
    standardPenaltyCents: 12000 // $120.00 penalty if omitted
  },
  {
    id: "assemble_table",
    name: "Coffee Table Assembly",
    description: "Unpack wood or glass components, bolt legs, align tabletop levelers, and test structural stability.",
    standardPenaltyCents: 6000 // $60.00 penalty if omitted
  },
  {
    id: "place_rug",
    name: "Rug Placement & Alignment",
    description: "Roll out non-slip rug pad, center heavy rug under sofa, and stretch flat to remove shipping creases.",
    standardPenaltyCents: 3000 // $30.00 penalty if omitted
  },
  {
    id: "install_lamp",
    name: "Floor Lamp Installation",
    description: "Assemble pole sections, connect weighted base, wire safety switches, and install temperature-matched LED bulb.",
    standardPenaltyCents: 4000 // $40.00 penalty if omitted
  },
  {
    id: "paint_touchup",
    name: "Wall & Paint Touch-Up",
    description: "Patch screw holes, sand surface smooth, and apply touch-up coat to match existing room wall paint.",
    standardPenaltyCents: 10000 // $100.00 penalty if omitted
  },
  {
    id: "cleanup",
    name: "Post-Job Cleanup & Disposal",
    description: "Deconstruct large cardboard boxes, bag plastic wraps, sweep floors, and remove all packaging debris from site.",
    standardPenaltyCents: 5000 // $50.00 penalty if omitted
  }
];

export const INSTALLED_BIDS: InstallerBid[] = [
  {
    id: "bid_a",
    contractorName: "SwiftCraft Installations",
    rating: 4.6,
    reviewsCount: 38,
    licenseNumber: "LIC-SC-884210",
    warrantyPeriod: "30-Day Workmanship",
    items: [
      { taskId: "haul_away", costCents: null, notes: "Excluded. Customer must arrange existing furniture removal." }, // omitted
      { taskId: "delivery", costCents: 8000, notes: "Standard room delivery service." },
      { taskId: "assemble_sofa", costCents: 12000, notes: "Assembles up to 3 cushions." },
      { taskId: "assemble_table", costCents: null, notes: "Excluded. Client to assemble coffee table." }, // omitted
      { taskId: "place_rug", costCents: 2000, notes: "Will place rug under assembled sofa." },
      { taskId: "install_lamp", costCents: 3000, notes: "Will plug in and test lamp lamp head." },
      { taskId: "paint_touchup", costCents: 10000, notes: "Minor patch and paint up to 3 holes." },
      { taskId: "cleanup", costCents: 5000, notes: "Debris bagged and placed in client's residential trash bin." }
    ]
  },
  {
    id: "bid_b",
    contractorName: "Apex Staging & Assembly Co.",
    rating: 4.9,
    reviewsCount: 114,
    licenseNumber: "LIC-AS-550341",
    warrantyPeriod: "1-Year Full Coverage",
    items: [
      { taskId: "haul_away", costCents: 12000, notes: "Eco-friendly disposal and recycling fees included." },
      { taskId: "delivery", costCents: 9000, notes: "White-glove inside delivery and unpacking." },
      { taskId: "assemble_sofa", costCents: 13000, notes: "Includes frame inspection and cushion steam cleaning." },
      { taskId: "assemble_table", costCents: 5000, notes: "Includes wood conditioning / glass polish." },
      { taskId: "place_rug", costCents: 1500, notes: "Dual-sided premium grip pad installation." },
      { taskId: "install_lamp", costCents: 4000, notes: "Full electrical fixture stability check." },
      { taskId: "paint_touchup", costCents: 11000, notes: "Unlimited spot patching and matching basecoat paint." },
      { taskId: "cleanup", costCents: 4000, notes: "Complete clean sweep, all rubbish hauled away to commercial dump." }
    ]
  }
];

// Calculation helper for a bid
export function calculateBidSummary(bid: InstallerBid) {
  let baseCents = 0;
  let penaltyCents = 0;
  
  const comparisonItems = CANONICAL_TASKS.map(task => {
    const bidItem = bid.items.find(item => item.taskId === task.id);
    const provided = bidItem && bidItem.costCents !== null;
    const cost = provided ? bidItem!.costCents! : 0;
    const penalty = provided ? 0 : task.standardPenaltyCents;
    
    baseCents += cost;
    penaltyCents += penalty;
    
    return {
      taskId: task.id,
      taskName: task.name,
      provided,
      costCents: provided ? cost : null,
      penaltyCents: penalty,
      notes: bidItem ? bidItem.notes : "Not specified"
    };
  });
  
  const totalCents = baseCents + penaltyCents;
  
  return {
    contractorName: bid.contractorName,
    rating: bid.rating,
    reviewsCount: bid.reviewsCount,
    licenseNumber: bid.licenseNumber,
    warrantyPeriod: bid.warrantyPeriod,
    baseCents,
    penaltyCents,
    totalCents,
    comparisonItems
  };
}
