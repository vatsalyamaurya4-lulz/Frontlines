# Frontline 1916

A 2D First World War tactical battle simulator built with React, TypeScript, HTML5 Canvas, and Web Audio. Deploy formations for the **Central Powers** and **Entente**, start the engagement, and watch units advance, take cover, retreat to regenerate, and launch bayonet charges.

## Features

- **9 Distinct WWI Unit Classes**:
  - **Soldier (Rifleman)** — Frontline infantry that initiates a **2× speed & 2× damage Bayonet Charge** when the opposing side has only Machine Gunners or Artillery left.
  - **Machine Gunner (Heavy MG)** — Rapid 3-round burst suppression team.
  - **Artillery (Field Gun)** — Full-battlefield arcing explosive barrage with splash damage and shell craters.
  - **Early Tank (Mark I Landship)** — Heavy armored breakthrough vehicle leaving caterpillar tread decals.
  - **Bicycle (Cyclist, Entente Exclusive)** — Super-fast pistol cyclist for rapid flanking.
  - **Stormtroopers (Stoßtruppen, Central Powers Exclusive)** — High-speed assault troops (bayonet-charge sprint speed) that throw a stick grenade and fire a 3-round burst for 60 total damage every 2 seconds.
  - **Cavalry (Saber Charger)** — Ultra-fast mounted shock troops charging 2× faster than Bicycle troops (`244` speed), dealing `50` melee sword damage every `1.5s` with `40` HP.
  - **Zeppelin (Airship, Central Powers Exclusive)** — Tank-speed flying bomber (`25` speed, `450` HP) that can be attacked by all enemy units, retreats to repair when low, and drops `60`-damage splash bombs at short range every `3s`.
  - **Biplane (Scout Plane)** — Fast flying scout (`244` speed, `80` HP) with Machine Gunner strafing fire (`9×3` tracer bursts, `250` range) that can only be shot by Machine Gunners and Artillery.
- **3 Historical Formation Presets**: *Somme Line*, *Tank Push*, and *Barrage Duel*, plus full custom click-and-drag deployment.
- **Tactical Simulation Mechanics**:
  - Animated unit states (*Idle*, *Moving*, *Attacking*, *Retreating*).
  - Low-HP units retreat to their rear trench line and regenerate **+5 HP/s** before rallying back to the front.
  - Synthesized Web Audio sound effects (whistles, gunfire, grenades, cavalry sabers, artillery, explosions) with persistent mute toggle.
- **Single-File Offline Export**: Click **Save Offline** in the toolbar to download a self-contained `frontline-1916.html` build that runs directly via `file://` with zero network requests.

## Controls & Shortcuts

- **Left-Click / Drag**: Deploy selected unit on the battlefield (or erase when Remove tool is active).
- **Right-Click**: Remove unit under cursor during setup.
- **`1`–`9`**: Select unit class (`1` Soldier, `2` Machine Gunner, `3` Artillery, `4` Early Tank, `5` Bicycle, `6` Stormtroopers, `7` Cavalry, `8` Zeppelin, `9` Biplane).
- **`E` / `X`**: Toggle Remove tool.
- **`Space`**: Start battle / Pause & Resume / Replay after victory.
- **`R`**: Reset back to the saved formation.

## Development & Publishing

### Prerequisites
- Node.js 20+ and npm

### Commands

```bash
# Install dependencies
npm install

# Type-check
npm run lint

# Build production bundle (also emits dist/frontline-1916-offline.html)
npm run build

# Run local preview server on port 3000
npm run dev

# Run locally as a desktop app (Electron)
npm run desktop:dev

# Package desktop installers for your current OS (outputs to release/)
npm run desktop:dist
```

### Publishing a Downloadable App via GitHub Releases

This repository includes an automated GitHub Actions release workflow (`.github/workflows/release.yml`) configured with Electron and `electron-builder`:

1. Update `"version"` in `package.json` (e.g., `1.0.0`).
2. Commit and push your changes to GitHub.
3. Create and push a matching version tag:
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```
4. GitHub Actions automatically builds and attaches the following downloadable files to a new **GitHub Release**:
   - **Windows**: Installer (`.exe`) and Portable standalone executable (`.exe`)
   - **macOS**: Apple Silicon & Intel disk image (`.dmg`) and archive (`.zip`)
   - **Linux**: Portable `AppImage` and `.tar.gz`
   - **Browser Offline**: Single-file `frontline-1916-offline.html`

### Deploying as a Web App
Run `npm run build` and publish the generated `dist/` directory to any static host (GitHub Pages, Netlify, Cloudflare Pages, Vercel, or S3), or share `dist/frontline-1916-offline.html` directly as a standalone playable file.
