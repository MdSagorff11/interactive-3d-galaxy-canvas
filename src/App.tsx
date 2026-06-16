/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState, useRef } from "react";
import { GalaxySettings, DEFAULT_SETTINGS } from "./types";
import SettingsForm from "./components/SettingsForm";
import IntroScreen from "./components/IntroScreen";
import GalaxyCanvas from "./components/GalaxyCanvas";
import FinalScreen from "./components/FinalScreen";
import { Heart } from "lucide-react";

export default function App() {
  const [screen, setScreen] = useState<number>(0); // 0: Settings, 1: Intro, 2: Galaxy, 3: Final
  const [settings, setSettings] = useState<GalaxySettings>(DEFAULT_SETTINGS);
  const [isRecipient, setIsRecipient] = useState<boolean>(false);
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const canvasBgRef = useRef<HTMLCanvasElement>(null);

  // Parse URL parameters on initial load
  useEffect(() => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      
      // 1. Try to load from compact Base64 parameter 's'
      if (urlParams.has("s")) {
        const payload = urlParams.get("s") || "";
        let b64 = payload.replace(/-/g, "+").replace(/_/g, "/");
        const pad = b64.length % 4;
        if (pad) {
          b64 += "=".repeat(4 - pad);
        }
        const binString = atob(b64);
        const bytes = Uint8Array.from(binString, (char) => char.charCodeAt(0));
        const decodedJson = new TextDecoder().decode(bytes);
        const parsed = JSON.parse(decodedJson);

        const loadedSettings: GalaxySettings = {
          title: parsed.t || DEFAULT_SETTINGS.title,
          introMedia: parsed.i !== undefined ? parsed.i : DEFAULT_SETTINGS.introMedia,
          centerName: parsed.c !== undefined ? parsed.c : DEFAULT_SETTINGS.centerName,
          orbitText: parsed.o !== undefined ? parsed.o : DEFAULT_SETTINGS.orbitText,
          timer: typeof parsed.g === "number" ? parsed.g : DEFAULT_SETTINGS.timer,
          finalMedia: parsed.f !== undefined ? parsed.f : DEFAULT_SETTINGS.finalMedia,
          finalHeading: parsed.h !== undefined ? parsed.h : DEFAULT_SETTINGS.finalHeading,
          finalCaption: parsed.m !== undefined ? parsed.m : DEFAULT_SETTINGS.finalCaption,
          galaxyTheme: parsed.th || DEFAULT_SETTINGS.galaxyTheme,
          bgImage: parsed.bg || DEFAULT_SETTINGS.bgImage,
          starDensity: typeof parsed.d === "number" ? parsed.d : DEFAULT_SETTINGS.starDensity,
        };
        
        setSettings(loadedSettings);
        setIsRecipient(true);
        setScreen(1); // Skip editor and directly show customized Intro screen
      } 
      // 2. Fallback to old individual parameters if present
      else if (
        urlParams.has("title") ||
        urlParams.has("heading") ||
        urlParams.has("center") ||
        urlParams.has("orbit")
      ) {
        const loadedSettings: GalaxySettings = {
          title: urlParams.get("title") || DEFAULT_SETTINGS.title,
          introMedia: urlParams.get("intro") || DEFAULT_SETTINGS.introMedia,
          centerName: urlParams.get("center") || DEFAULT_SETTINGS.centerName,
          orbitText: urlParams.get("orbit") || DEFAULT_SETTINGS.orbitText,
          timer: parseInt(urlParams.get("timer") || String(DEFAULT_SETTINGS.timer)) || DEFAULT_SETTINGS.timer,
          finalMedia: urlParams.get("fmedia") || DEFAULT_SETTINGS.finalMedia,
          finalHeading: urlParams.get("heading") || DEFAULT_SETTINGS.finalHeading,
          finalCaption: urlParams.get("caption") || DEFAULT_SETTINGS.finalCaption,
          galaxyTheme: urlParams.get("theme") || DEFAULT_SETTINGS.galaxyTheme,
          bgImage: urlParams.get("bg") || DEFAULT_SETTINGS.bgImage,
          starDensity: parseInt(urlParams.get("density") || "1200") || DEFAULT_SETTINGS.starDensity,
        };
        setSettings(loadedSettings);
        setIsRecipient(true);
        setScreen(1); // Skip editor and directly show customized Intro screen
      }
    } catch (e) {
      console.error("Failed to parse sharing parameters:", e);
    }
  }, []);

  // Soft background star animations for settings & other static screens
  useEffect(() => {
    if (screen === 2) return; // Disable background during active fullscreen canvas screen to conserve CPU

    const canvas = canvasBgRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const resizeHandler = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    window.addEventListener("resize", resizeHandler);

    // Dynamic background colors corresponding to theme selected
    const theme = settings.galaxyTheme || "pink";
    let radialColorCenter = "rgba(40, 10, 45, 0.22)";
    let starColor = "rgba(255, 120, 180, alpha)";

    if (theme === "blue") {
      radialColorCenter = "rgba(10, 40, 50, 0.25)";
      starColor = "rgba(120, 220, 255, alpha)";
    } else if (theme === "purple") {
      radialColorCenter = "rgba(35, 10, 50, 0.25)";
      starColor = "rgba(215, 120, 255, alpha)";
    } else if (theme === "gold") {
      radialColorCenter = "rgba(50, 38, 10, 0.25)";
      starColor = "rgba(255, 230, 120, alpha)";
    } else if (theme === "emerald") {
      radialColorCenter = "rgba(10, 50, 30, 0.22)";
      starColor = "rgba(120, 255, 180, alpha)";
    }

    // Warm twinkling particles
    interface TwinkleStar {
      x: number;
      y: number;
      size: number;
      alpha: number;
      fadeSpeed: number;
      growing: boolean;
    }

    const stars: TwinkleStar[] = Array.from({ length: 90 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 1.6 + 0.4,
      alpha: Math.random(),
      fadeSpeed: Math.random() * 0.012 + 0.004,
      growing: Math.random() > 0.5,
    }));

    let animationId: number;

    const render = () => {
      ctx.fillStyle = "#040106";
      ctx.fillRect(0, 0, width, height);

      // Subtle warm pink/purple radial ambient glow in background
      const gradient = ctx.createRadialGradient(
        width / 2,
        height / 2,
        10,
        width / 2,
        height / 2,
        Math.max(width, height) * 0.8
      );
      gradient.addColorStop(0, radialColorCenter);
      gradient.addColorStop(0.55, "rgba(12, 5, 20, 0.15)");
      gradient.addColorStop(1, "rgba(4, 1, 6, 0.35)");
      
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      // Draw starry sky
      for (const s of stars) {
        if (s.growing) {
          s.alpha += s.fadeSpeed;
          if (s.alpha >= 0.85) s.growing = false;
        } else {
          s.alpha -= s.fadeSpeed;
          if (s.alpha <= 0.15) s.growing = true;
        }

        ctx.fillStyle = starColor.replace("alpha", String(s.alpha));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resizeHandler);
    };
  }, [screen, settings.galaxyTheme]);

  const copyShareLink = () => {
    try {
      const baseUrl = window.location.href.split("?")[0];
      
      const compactData = {
        t: settings.title,
        i: settings.introMedia,
        c: settings.centerName,
        o: settings.orbitText,
        g: settings.timer,
        f: settings.finalMedia,
        h: settings.finalHeading,
        m: settings.finalCaption,
        th: settings.galaxyTheme || "pink",
        bg: settings.bgImage || "",
        d: settings.starDensity || 1200,
      };

      const jsonStr = JSON.stringify(compactData);
      const binString = Array.from(new TextEncoder().encode(jsonStr), (byte) => String.fromCharCode(byte)).join("");
      const b64 = btoa(binString);
      const urlSafeB64 = b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

      const shareUrl = `${baseUrl}?s=${urlSafeB64}`;

      // Write to Clipboard
      navigator.clipboard.writeText(shareUrl).then(
        () => {
          setIsCopied(true);
          setTimeout(() => setIsCopied(false), 2500);
        },
        () => {
          // Backup manual fallback method
          const tempField = document.createElement("input");
          tempField.value = shareUrl;
          document.body.appendChild(tempField);
          tempField.select();
          document.execCommand("copy");
          document.body.removeChild(tempField);
          setIsCopied(true);
          setTimeout(() => setIsCopied(false), 2500);
        }
      );
    } catch (e) {
      console.error("Unable to generate sharing URL:", e);
    }
  };

  const downloadHtmlFile = () => {
    const titleEscaped = settings.title.replace(/"/g, "&quot;");
    const introEscaped = settings.introMedia.replace(/"/g, "&quot;");
    const centerEscaped = settings.centerName.replace(/"/g, "&quot;");
    const orbitEscaped = settings.orbitText.replace(/"/g, "&quot;");
    const finalMediaEscaped = settings.finalMedia.replace(/"/g, "&quot;");
    const headingEscaped = settings.finalHeading.replace(/"/g, "&quot;");
    const captionEscaped = settings.finalCaption.replace(/"/g, "&quot;");
    const themeSelected = settings.galaxyTheme || "pink";
    const bgImgUrl = settings.bgImage ? settings.bgImage.replace(/"/g, "&quot;").trim() : "";
    const numStars = settings.starDensity || 1200;

    const timerInMs = settings.timer * 1000;

    // Compile absolute pure HTML template that embeds identical layout, presets, and dynamic constellation stars!
    const htmlCode = `<!DOCTYPE html>
<html lang="bn">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${titleEscaped}</title>
    <!-- Tailwind CSS dynamic CDN for identical visual quality -->
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&family=Playfair+Display:ital,wght@1,600;1,800&display=swap" rel="stylesheet">
    <style>
        body {
            background-color: #040106;
            margin: 0;
            overflow: hidden;
            font-family: 'Inter', sans-serif;
            color: white;
            height: 100vh;
        }
        .font-serif-g {
            font-family: 'Playfair Display', Georgia, serif;
        }
        @keyframes customPulse {
            0% { transform: scale(1); filter: drop-shadow(0 0 10px rgba(255,0,85,0.4)); }
            100% { transform: scale(1.12); filter: drop-shadow(0 0 25px rgba(255,0,85,0.8)); }
        }
    </style>
</head>
<body class="flex items-center justify-center min-h-screen relative">

    <!-- Screen 1: Intro Card Screen -->
    <div id="screen-intro" class="relative flex flex-col justify-center items-center text-center p-6 md:p-8 w-full max-w-md min-h-[460px] bg-[#0c0510]/80 backdrop-blur-md border border-pink-500/10 rounded-3xl shadow-[0_0_40px_rgba(255,0,85,0.1)] z-10 mx-4 transition-all duration-700 block">
        <!-- Decoration sparkles -->
        <div class="absolute inset-0 overflow-hidden rounded-3xl opacity-30 pointer-events-none">
            <div class="absolute top-1/4 left-1/4 w-1 h-1 bg-white rounded-full"></div>
            <div class="absolute top-2/3 right-1/3 w-1.5 h-1.5 bg-pink-400 rounded-full"></div>
        </div>
        <div class="px-3.5 py-1 rounded-full bg-pink-500/10 border border-pink-500/30 text-pink-300 text-[10px] font-bold tracking-widest uppercase mb-6">
            ✨ Created For You ✨
        </div>
        <h1 class="text-3xl md:text-4xl font-extrabold tracking-tight text-[#ffb3c6] mb-8 font-serif-g" style="text-shadow: 0 0 15px #ff0055;">
            ${titleEscaped}
        </h1>
        <div class="mb-8 min-h-[120px] flex items-center justify-center">
            <div id="intro-media-holder" class="flex justify-center items-center"></div>
        </div>
        <p class="tracking-[4px] text-[10px] font-mono text-pink-400/80 mb-8 uppercase">✦ SPACE & BEYOND ✦</p>
        <button onclick="startGalaxyAnimation()" class="px-10 py-3.5 bg-gradient-to-r from-[#d90429] to-[#ef233c] hover:from-[#ef233c] hover:to-[#ff0055] text-white font-bold rounded-full tracking-widest shadow-[0_0_15px_#d90429] transform hover:scale-105 active:scale-95 transition-all outline-none text-sm md:text-base cursor-pointer">
            INICIAR
        </button>
    </div>

    <!-- Screen 2: Active Galaxy Screen -->
    <div id="screen-galaxy" class="hidden absolute inset-0 w-full h-full overflow-hidden flex-col justify-between">
        <canvas id="galaxyCanvas" class="absolute inset-0 w-full h-full block bg-[#030004]"></canvas>
        <div class="absolute top-0 left-0 w-full h-1.5 bg-pink-950/40 z-20 overflow-hidden">
            <div id="progress-line" class="h-full bg-gradient-to-r from-pink-500 via-purple-500 to-rose-400 ease-linear" style="width: 100%; transition: width ${settings.timer}s linear;"></div>
        </div>
        <div class="absolute top-4 right-6 text-pink-400/70 font-mono text-xs tracking-widest z-20 uppercase select-none">
            Active Journey (${themeSelected} Space)
        </div>
        
        <!-- Constellation guide label -->
        <div class="absolute top-[32%] left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center z-10 pointer-events-none select-none">
            <p class="text-[9px] font-mono tracking-[5px] text-gray-500 uppercase opacity-40 animate-pulse">
                Constellation Particle Map
            </p>
        </div>

        <div id="orbit-container" class="absolute top-[42%] left-1/2 w-0 h-0 z-10 pointer-events-none"></div>
        <div class="w-full z-10 text-center pb-12 pt-4 px-6 bg-gradient-to-t from-[#030004] via-[#030004]/80 to-transparent pointer-events-none flex flex-col items-center">
            <div class="flex gap-3 items-center justify-center bg-pink-950/20 backdrop-blur-md px-4 py-2 rounded-full border border-pink-500/10 shadow-inner">
                <div id="footer-media-holder" class="flex select-none"></div>
                <div class="text-left select-none">
                    <p class="text-[9px] text-rose-400 font-mono uppercase tracking-widest">Active Broadcast</p>
                    <h4 class="text-xs font-semibold text-white tracking-wide truncate max-w-[180px]">${titleEscaped}</h4>
                </div>
            </div>
        </div>
    </div>

    <!-- Screen 3: Final Card Screen -->
    <div id="screen-final" class="hidden relative flex flex-col justify-center items-center text-center p-6 md:p-8 w-full max-w-md min-h-[460px] bg-[#0c0510]/85 backdrop-blur-md border border-pink-500/15 rounded-3xl shadow-[0_0_50px_rgba(255,0,85,0.15)] z-10 mx-4 transition-all duration-700">
        <div class="absolute w-44 h-44 rounded-full border border-pink-500/5 animate-[spin_10s_linear_infinite]"></div>
        <div class="mb-6 min-h-[120px] flex items-center justify-center">
            <div id="final-media-holder" class="flex justify-center items-center"></div>
        </div>
        <h2 class="text-2xl md:text-3xl font-black text-[#ffb3c6] mb-4 font-serif-g tracking-wide leading-tight px-2" style="text-shadow: 0 0 12px #ff0055;">
            ${headingEscaped}
        </h2>
        <p class="text-xs md:text-sm text-gray-200 leading-relaxed max-w-sm px-4 mb-8">
            ${captionEscaped}
        </p>
        <button onclick="replayService()" class="px-6 py-3 bg-gradient-to-r from-pink-600 via-rose-600 to-purple-600 text-white font-bold rounded-2xl text-xs tracking-widest hover:scale-103 transition-transform shadow-md cursor-pointer">
            REPLAY GALAXY 🔄
        </button>
    </div>

    <!-- Persistent soft star field behind views -->
    <canvas id="ambientStars" class="absolute inset-0 w-full h-full block bg-[#040106] -z-10"></canvas>

    <script>
        // Set optional background image if provided
        const customBg = "${bgImgUrl}";
        if (customBg) {
            document.body.style.backgroundImage = 'linear-gradient(to bottom, rgba(5,0,5,0.85), rgba(3,0,4,0.92)), url("' + customBg + '")';
            document.body.style.backgroundSize = "cover";
            document.body.style.backgroundPosition = "center";
        }

        // Media loaders
        function loadMediaIntoElement(val, targetId, imgClasses, emojiClasses) {
            const target = document.getElementById(targetId);
            if (!target) return;
            if (val.trim().startsWith("http") || val.trim().startsWith("/") || val.trim().startsWith("data:image")) {
                target.innerHTML = '<img src="' + val.trim() + '" class="' + imgClasses + '" referrerPolicy="no-referrer">';
            } else {
                target.innerHTML = '<span class="' + emojiClasses + '">' + val + '</span>';
            }
        }

        // Initialize setup
        loadMediaIntoElement("${introEscaped}", "intro-media-holder", "max-w-[120px] max-h-[120px] object-cover rounded-2xl border-2 border-pink-500/30 shadow-[0_0_20px_rgba(255,0,85,0.3)]", "text-6xl filter drop-shadow-[0_0_10px_rgba(255,0,85,0.5)]");
        loadMediaIntoElement("${introEscaped}", "footer-media-holder", "w-8 h-8 object-cover rounded-full border border-pink-500/50 shadow-inner", "text-xl");
        loadMediaIntoElement("${finalMediaEscaped}", "final-media-holder", "max-w-[124px] max-h-[124px] object-cover rounded-2xl border-2 border-pink-500/30 shadow-[0_0_20px_rgba(255,0,85,0.3)]", "text-6xl filter drop-shadow-[0_0_15px_rgba(255,0,85,0.5)]");

        // Theme colors maps config
        const selectedTheme = "${themeSelected}";
        function getColors() {
            switch(selectedTheme) {
                case "purple":
                    return { glow: 'rgba(157, 78, 221, 0.75)', list: ['#c77dff', '#9d4edd', '#e0a1ff', '#7b2cbf', '#ffffff'] };
                case "blue":
                    return { glow: 'rgba(6, 182, 212, 0.75)', list: ['#00bfff', '#4cc9f0', '#72efdd', '#4895ef', '#ffffff'] };
                case "gold":
                    return { glow: 'rgba(245, 158, 11, 0.75)', list: ['#ffd700', '#ffb703', '#fff3b0', '#ff9f1c', '#ffffff'] };
                case "emerald":
                    return { glow: 'rgba(16, 185, 129, 0.75)', list: ['#00ff88', '#52b788', '#b5e48c', '#74c69d', '#ffffff'] };
                case "pink":
                default:
                    return { glow: 'rgba(255, 0, 85, 0.75)', list: ['#ff0055', '#ff7b9c', '#ffccd5', '#c77dff', '#ffffff'] };
            }
        }
        const colors = getColors();

        // Ambient Star Background Engine
        (function() {
            const canvasBg = document.getElementById('ambientStars');
            if(!canvasBg) return;
            const ctxBg = canvasBg.getContext('2d');
            let w = canvasBg.width = window.innerWidth;
            let h = canvasBg.height = window.innerHeight;
            
            window.addEventListener('resize', function() {
                w = canvasBg.width = window.innerWidth;
                h = canvasBg.height = window.innerHeight;
            });

            const ambientStars = Array.from({ length: 70 }, () => ({
                x: Math.random() * w, y: Math.random() * h,
                size: Math.random() * 1.5 + 0.5,
                alpha: Math.random(), fade: Math.random() * 0.01 + 0.005,
                grow: Math.random() > 0.5
            }));

            function drawAmbient() {
                ctxBg.fillStyle = '#040106';
                ctxBg.fillRect(0,0,w,h);
                
                const grad = ctxBg.createRadialGradient(w/2, h/2, 10, w/2, h/2, Math.max(w, h)*0.8);
                grad.addColorStop(0, selectedTheme === "blue" ? 'rgba(10,35,46,0.18)' : 'rgba(40,10,42,0.18)');
                grad.addColorStop(1, 'rgba(4,1,6,0.35)');
                ctxBg.fillStyle = grad;
                ctxBg.fillRect(0,0,w,h);

                for(let s of ambientStars) {
                    if (s.grow) {
                        s.alpha += s.fade; if (s.alpha >= 0.8) s.grow = false;
                    } else {
                        s.alpha -= s.fade; if (s.alpha <= 0.2) s.grow = true;
                    }
                    ctxBg.fillStyle = 'rgba(255,100,160,' + s.alpha + ')';
                    ctxBg.beginPath(); ctxBg.arc(s.x, s.y, s.size, 0, Math.PI * 2); ctxBg.fill();
                }
                requestAnimationFrame(drawAmbient);
            }
            drawAmbient();
        })();

        // Galaxy animation control variables
        let animationId;
        function startGalaxyAnimation() {
            document.getElementById('screen-intro').classList.replace('block', 'hidden');
            document.getElementById('screen-galaxy').classList.replace('hidden', 'flex');
            
            // Trigger progress line width decrease
            setTimeout(() => {
                document.getElementById('progress-line').style.width = '0%';
            }, 50);

            // Set countdown timeout
            setTimeout(() => {
                cancelAnimationFrame(animationId);
                document.getElementById('screen-galaxy').classList.replace('flex', 'hidden');
                document.getElementById('screen-final').classList.replace('hidden', 'block');
            }, ${timerInMs});

            // Run high performance particle canvas
            const canvas = document.getElementById('galaxyCanvas');
            const ctx = canvas.getContext('2d');
            let width = canvas.width = window.innerWidth;
            let height = canvas.height = window.innerHeight;
            
            window.addEventListener('resize', function() {
                width = canvas.width = window.innerWidth;
                height = canvas.height = window.innerHeight;
            });

            // Standard Star Density
            const starsToCreate = ${numStars};

            // Particles init
            const particles = [];
            for(let i = 0; i < starsToCreate; i++) {
                const diameter = Math.random() * 380 + 15;
                const armIndex = i % 3;
                const offset = (armIndex * 2 * Math.PI) / 3;
                const armAngle = (diameter / 150) * Math.PI + offset + (Math.random() - 0.5) * 0.7;

                particles.push({
                    angle: armAngle,
                    radius: diameter,
                    speed: (Math.random() * 0.009 + 0.002) * (180 / Math.max(diameter, 60)),
                    size: Math.random() * 2.2 + 0.4,
                    color: colors.list[Math.floor(Math.random() * colors.list.length)]
                });
            }

            // Central Constellation Shape coordinates scanning
            const constStars = [];
            const shapePoints = [];
            const scanCanvas = document.createElement("canvas");
            scanCanvas.width = 160;
            scanCanvas.height = 160;
            const scanCtx = scanCanvas.getContext("2d");
            if (scanCtx) {
                scanCtx.fillStyle = "#000000";
                scanCtx.fillRect(0,0,160,160);
                scanCtx.fillStyle = "#ffffff";
                const isEmoji = /\\p{Emoji}/u.test("${centerEscaped}") && "${centerEscaped}".length <= 4;
                scanCtx.font = isEmoji ? "bold 60px sans-serif" : "bold 32px sans-serif";
                scanCtx.textAlign = "center";
                scanCtx.textBaseline = "middle";
                scanCtx.fillText("${centerEscaped}", 80, 80);

                const data = scanCtx.getImageData(0,0,160,160);
                for(let y=0; y<160; y+=4) {
                    for(let x=0; x<160; x+=4) {
                        const idx = (y*160 + x)*4;
                        if(data.data[idx] > 40) {
                            shapePoints.push({ x: (x-80)*1.5, y: (y-80)*1.5 });
                        }
                    }
                }
            }

            if(shapePoints.length === 0) {
                for (let t = 0; t < Math.PI * 2; t += 0.06) {
                    const sx = 16 * Math.pow(Math.sin(t), 3) * 5;
                    const sy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 5;
                    shapePoints.push({ x: sx, y: sy });
                }
            }

            const constStarsCount = Math.min(550, shapePoints.length * 2);
            for(let i=0; i<constStarsCount; i++) {
                const target = shapePoints[i % shapePoints.length];
                constStars.push({
                    x: (Math.random() - 0.5) * width,
                    y: (Math.random() - 0.5) * height,
                    tx: target.x,
                    ty: target.y,
                    size: Math.random() * 2.2 + 0.5,
                    color: colors.list[Math.floor(Math.random() * colors.list.length)],
                    speed: 0.045 + Math.random() * 0.04,
                    alpha: Math.random() * 0.7 + 0.3
                });
            }

            // Text listing
            const wordSource = "${orbitEscaped}".split(',').map(s => s.trim()).filter(Boolean);
            const container = document.getElementById('orbit-container');
            container.innerHTML = '';
            
            const txtElements = [];
            const totalWords = Math.max(10, wordSource.length);
            for(let i = 0; i < totalWords; i++) {
                const span = document.createElement('span');
                span.className = 'absolute font-black uppercase select-none tracking-widest text-[#ffccd5] text-[10px] sm:text-xs';
                span.style.textShadow = '0 0 10px ' + colors.glow;
                span.innerText = wordSource[i % wordSource.length] || "LOVE";
                container.appendChild(span);
                txtElements.push({
                    el: span,
                    angle: (i / totalWords) * Math.PI * 2
                });
            }

            // Meteors update
            const meteors = [];

            function draw() {
                ctx.fillStyle = 'rgba(5, 0, 5, 0.12)';
                ctx.fillRect(0,0,width,height);

                // Run Meteors
                if (Math.random() < 0.015 && meteors.length < 3) {
                    meteors.push({
                        x: Math.random() * width, y: Math.random() * height * 0.4,
                        speed: Math.random() * 12 + 8, len: Math.random() * 60 + 40
                    });
                }
                for(let i=meteors.length-1; i>=0; i--) {
                    const m = meteors[i];
                    m.x -= m.speed; m.y += m.speed * 0.4;
                    ctx.strokeStyle = "rgba(255,255,255,0.7)";
                    ctx.lineWidth = 1;
                    ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x + m.len, m.y - m.len * 0.4); ctx.stroke();
                    if(m.x < -100 || m.y > height + 100) meteors.splice(i, 1);
                }

                ctx.save();
                ctx.translate(width/2, height * 0.42);
                ctx.scale(1, 0.35);

                const glow = ctx.createRadialGradient(0,0,0,0,0,130);
                glow.addColorStop(0, colors.glow);
                glow.addColorStop(1, 'rgba(5,0,5,0)');
                ctx.fillStyle = glow;
                ctx.beginPath(); ctx.arc(0,0,130,0,Math.PI*2); ctx.fill();

                for(let p of particles) {
                    p.angle += p.speed;
                    const px = Math.cos(p.angle) * p.radius;
                    const py = Math.sin(p.angle) * p.radius;
                    ctx.fillStyle = p.color;
                    ctx.beginPath(); ctx.arc(px,py,p.size,0,Math.PI*2); ctx.fill();
                }
                ctx.restore();

                // Draw Constellation Stars Center
                ctx.save();
                ctx.translate(width/2, height * 0.42);
                for(let s of constStars) {
                    s.x += (s.tx - s.x) * s.speed;
                    s.y += (s.ty - s.y) * s.speed;
                    ctx.fillStyle = s.color;
                    ctx.globalAlpha = s.alpha + (Math.random() - 0.5)*0.25;
                    ctx.beginPath(); ctx.arc(s.x, s.y, s.size, 0, Math.PI*2); ctx.fill();
                }
                ctx.restore();
                ctx.globalAlpha = 1.0;

                // Animate HTML texts orbiting
                for(let item of txtElements) {
                    item.angle += 0.0055;
                    const rX = Math.min(width * 0.38, 230);
                    const rY = Math.min(height * 0.12, 80);
                    const tx = Math.cos(item.angle) * rX;
                    const ty = Math.sin(item.angle) * rY;
                    const scale = ((ty + rY) / (rY * 2)) * 0.55 + 0.45;

                    item.el.style.transform = 'translate(-50%, -50%) translate3d(' + tx + 'px, ' + ty + 'px, 0)';
                    item.el.style.opacity = scale;
                    item.el.style.fontSize = (scale * 1.05) + 'rem';
                    item.el.style.zIndex = Math.round(scale * 100);
                }

                animationId = requestAnimationFrame(draw);
            }
            draw();
        }

        function replayService() {
            window.location.reload();
        }
    </script>
</body>
</html>`;

    // Make blob & download
    try {
        const blob = new Blob([htmlCode], { type: "text/html;charset=utf-8" });
        const downloadLink = document.createElement("a");
        downloadLink.download = `${settings.title.replace(/\s+/g, "_")}_Cosmic_Gift.html`;
        downloadLink.href = URL.createObjectURL(blob);
        downloadLink.click();
        URL.revokeObjectURL(downloadLink.href);
    } catch (e) {
        console.error("HTML File extraction failed:", e);
    }
  };

  const handleReset = () => {
    if (isRecipient) {
      // If client was a recipient, hitting reset lets them become a creator!
      setIsRecipient(false);
      setSettings(DEFAULT_SETTINGS);
      // Strip location searches clean
      window.history.pushState({}, document.title, window.location.pathname);
      setScreen(0);
    } else {
      setScreen(0);
    }
  };

  // Check if background image is specified for general pages
  const backgroundStyle = settings.bgImage?.trim() && screen !== 2
    ? {
        backgroundImage: `linear-gradient(to bottom, rgba(5,0,5,0.85), rgba(3,0,4,0.92)), url("${settings.bgImage.trim()}")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : undefined;

  return (
    <main 
      style={backgroundStyle}
      className="relative w-screen h-screen flex flex-col justify-center items-center overflow-hidden font-sans text-white transition-all duration-700"
    >
      {/* Dynamic Background Twinkling Space Canvas */}
      <canvas 
        ref={canvasBgRef} 
        style={{ opacity: settings.bgImage?.trim() ? 0.4 : 1 }}
        className="absolute inset-0 w-full h-full block -z-20 pointer-events-none" 
      />

      {/* Aesthetic header (only on setup view and intro screen) */}
      {screen !== 2 && (
        <header className="absolute top-6 left-6 z-30 flex items-center gap-2.5 select-none">
          <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-pink-500/10 border border-pink-500/30 text-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.2)] animate-pulse">
            <Heart className="w-5 h-5 fill-current" />
          </div>
          <div>
            <h1 className="text-sm font-black tracking-widest text-[#ffccd5] uppercase font-serif">
              Galaxy Card
            </h1>
            <p className="text-[9px] text-gray-500 tracking-wider">
              SHAREABLE ETERNAL GIFT
            </p>
          </div>
        </header>
      )}

      {/* Screen selector routing */}
      {screen === 0 && (
        <section className="relative z-10 w-full h-full flex justify-center items-center p-4 pt-16 overflow-y-auto">
          <SettingsForm
            settings={settings}
            onChange={setSettings}
            onTest={() => setScreen(1)}
            onDownload={downloadHtmlFile}
            onCopyLink={copyShareLink}
            isCopied={isCopied}
          />
        </section>
      )}

      {screen === 1 && (
        <section className="relative z-10 w-full h-full flex justify-center items-center p-4">
          <IntroScreen
            settings={settings}
            onStart={() => setScreen(2)}
            isRecipient={isRecipient}
          />
        </section>
      )}

      {screen === 2 && (
        <section className="absolute inset-0 w-full h-full z-10">
          <GalaxyCanvas
            settings={settings}
            onComplete={() => setScreen(3)}
          />
        </section>
      )}

      {screen === 3 && (
        <section className="relative z-10 w-full h-full flex justify-center items-center p-4">
          <FinalScreen
            settings={settings}
            onReset={handleReset}
            isRecipient={isRecipient}
          />
        </section>
      )}

      {/* Space grid overlay for general layout feeling */}
      {screen !== 2 && (
        <div className="absolute inset-0 w-full h-full bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:32px_32px] -z-10 pointer-events-none opacity-30" />
      )}
    </main>
  );
}
