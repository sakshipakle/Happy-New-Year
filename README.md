# Sakshi & Prathamesh — Our Little Island

An interactive 3D procedural island built with React, Vite, Three.js, Lucide Icons, and Tailwind CSS — ready to deploy cleanly on Vercel.

## Folder Structure

```text
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vercel.json
├── vite.config.js
└── src/
    ├── App.jsx
    ├── index.css
    ├── main.jsx
    ├── config/
    │   └── siteConfig.js          # Edit names, love letter, photos & song URL here
    ├── scene/
    │   └── IslandScene.js         # Three.js procedural 3D world
    └── components/
        ├── HUD.jsx                # Controls, quick-travel dock & zone popups
        ├── LoveLetterModal.jsx    # Wax-sealed love letter modal
        ├── GalleryModal.jsx       # Polaroid photo grid & lightbox viewer
        └── MusicPlayer.jsx        # Custom audio URL or built-in ambient melody
```

## Quick Start

Install dependencies and start the dev server:

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Customizing Content

Open [`src/config/siteConfig.js`](src/config/siteConfig.js) and edit the centralized `CONFIG` object:

- **Names, welcome & sky greeting**: Edit `CONFIG.coupleNames`, `CONFIG.welcomeText`, and `CONFIG.skyGreeting`.
- **Love letter**: Edit `CONFIG.loveLetter` (`title` and `message`).
- **Photos**: Place your images in `public/assets/` (for example `public/assets/photo1.jpg`) and update each `imageUrl` in `CONFIG.galleryPhotos` (ships with inline SVG gradient placeholders so nothing breaks out of the box).
- **Music**: Place your audio file at `public/assets/our-song.mp3` (or paste a direct MP3 URL in `CONFIG.songUrl`). If missing, a gentle built-in ambient melody plays automatically.

## Deploying to Vercel

1. Push this project to a GitHub repository.
2. Import the repository in [Vercel](https://vercel.com).
3. Vercel auto-detects **Vite** (`npm run build`, output directory `dist`).
4. [`vercel.json`](vercel.json) is preconfigured with SPA rewrites so all routes resolve cleanly.
