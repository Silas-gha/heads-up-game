# Heads Up! Charades PWA

A small, mobile-first party charades game I built for friends—free, ad-free, and open for anyone to play or use.

**Play Live:** https://play-heads-up-free.pages.dev

---

## How to Play
1. **Pick a deck & timer:** Choose from 27 categories and set your round duration.
2. **Hold the phone to your forehead:** Make sure the screen faces your friends so they can see the word while you can't.
3. **Guess & tilt (or tap):**
   - **Got it right?** Tilt the phone forward/down (or tap the **Correct** side) to score a point.
   - **Stuck?** Tilt the phone back/up (or tap **Pass**) to skip to the next word.
4. **Beat the clock:** Score as many words as you can before the timer runs out.

## Install on Your Phone (Offline Ready)
- **iPhone (Safari):** Open the live link, tap **Share**, and select **Add to Home Screen**.
- **Android (Chrome):** Open the live link, tap the **three-dots menu (`⋮`)**, and select **Install app** or **Add to Home screen**.

## Features
- 27 playable word categories
- Customizable round timer
- Tilt controls with on-screen tap fallback
- Works offline once loaded

## Run Locally
If you want to download the code, tweak the categories, or run your own copy:

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Start the local dev server:**
   ```bash
   npm run dev
   ```
3. **Build for production:**
   ```bash
   npm run build
   ```

Built with React, TypeScript, and Vite. Feel free to fork, remix, or share the link with your own group!
