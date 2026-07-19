<div align="center">

# Reroom

**Snap your room. See it staged with real, buyable products.**

*Reroom turns a photo of your room into a shoppable renovation: real products composited into your exact space, an itemized bill of materials, and installer bids you can compare — powered by Gemini.*

🔗 **Live demo:** https://reroom.ai.studio/ · 📱 Installable PWA · Built at the **Stanford x DeepMind Hackathon**, July 19, 2026

</div>

---

## What it does

1. **Photograph your living room** (phone camera, mobile-first) and pick a style — modern, japandi, or mid-century — plus a materials budget.
2. **Gemini 3.5 Flash** analyzes the room and selects exactly one sofa, coffee table, rug, and floor lamp **from a fixed catalog of 20 real retailer products** (Article, IKEA, West Elm, Herman Miller/DWR, Boutique Rugs, Safavieh) via structured output.
3. **Gemini 3.1 Flash Image (Nano Banana 2)** composites the **exact product reference images** into your original photo — same walls, same windows, same light — shown on a before/after slider.
4. You get an **itemized bill of materials** (SKU, brand, dimensions, verified retail link, price), a sofa **fit check**, a scope-of-work spec, and a **deterministic comparison of two installer bids** that surfaces hidden scope exclusions.
5. **/wall** — a live gallery wall that tiles audience submissions in real time via QR code.

## Why it's not a chat wrapper — the trust layer

- **The AI never generates a price, dimension, product name, URL, or total.** Gemini only picks SKU ids; all product facts resolve from catalog data and all money math runs in application code, in integer cents.
- **Budget enforcement is deterministic:** if selections exceed budget, code swaps the most expensive category for the next-cheaper same-category SKU until under budget.
- **The render is grounded in real product images:** the exact catalog packshots are passed as reference images, and a **fidelity strip** below every render lets you compare the composited items against the real product photos.
- **Honest fallbacks:** if the image model is unavailable, the app shows a clearly labeled pre-rendered fallback — never a fake.
- **Verified catalog:** every product page URL was checked against live retailer pages on submission day — see [`CATALOG_VERIFICATION.md`](CATALOG_VERIFICATION.md) (13 of 20 AI-suggested URLs were stale and corrected; one nonexistent product was replaced).

## Architecture

- **Frontend:** React + TypeScript + Tailwind (Vite), mobile-first, installable PWA
- **Backend:** Node/Express — `POST /api/plan` (Gemini 3.5 Flash, structured output + Zod validation), `POST /api/render` (Gemini 3.1 Flash Image, multi-reference compositing with a filesystem reference guard), in-memory gallery feed
- **Hosting:** Google AI Studio → Cloud Run
- **Android:** Trusted Web Activity packaging (`public/.well-known/assetlinks.json` published)

## Run locally

```bash
npm install
# set GEMINI_API_KEY in .env.local (image generation requires a billing-enabled key)
npm run dev
```

## Judging criteria mapping

- **Technical feasibility** — live hosted demo; every Gemini call has a validated schema, retry, and labeled fallback
- **Innovation** — exact-SKU multi-reference compositing (2026-era capability): the picture *is* the purchase order
- **Real-world applicability** — real products, real prices, real retailer links, contractor-comparable scopes
- **Market** — $600B US home improvement; monetize the transaction (affiliate + qualified installer leads), not the picture
