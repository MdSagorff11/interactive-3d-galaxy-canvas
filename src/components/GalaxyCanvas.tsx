/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState, MouseEvent, TouchEvent } from "react";
import { GalaxySettings } from "../types";
import ImageSlideshow from "./ImageSlideshow";
import { 
  Volume2, 
  VolumeX, 
  Sparkles, 
  Heart, 
  Compass, 
  Zap, 
  Sliders, 
  RotateCcw, 
  Eye, 
  Star, 
  Activity, 
  ChevronDown, 
  ChevronUp 
} from "lucide-react";

// 1. Luxe Web Audio Space Drone Synthesizer & Celestial Touch Chimes
class CosmicSynth {
  ctx: AudioContext | null = null;
  droneOscs: OscillatorNode[] = [];
  droneGains: GainNode[] = [];
  masterGain: GainNode | null = null;

  init() {
    if (this.ctx) return;
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    try {
      this.ctx = new AudioContextClass();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.24, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    } catch (e) {
      console.warn("Failed to initialize AudioContext:", e);
    }
  }

  playDrone() {
    this.init();
    if (!this.ctx || !this.masterGain) return;
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }

    // Stop current drone is already running
    this.stop();

    try {
      // Warm, majestic Cosmic frequencies major pentatonic drone (Om & Solfeggio tones)
      const baseFreqs = [136.1, 204.15, 272.2, 340.25, 408.3];
      
      baseFreqs.forEach((freq, idx) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        // Alternate waves to create deep spatial richness
        osc.type = idx % 2 === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        
        // Gentle frequency detune to prevent stagnation
        osc.frequency.linearRampToValueAtTime(freq + (Math.random() - 0.5) * 2, this.ctx.currentTime + 10);
        
        // Slow peaceful wave modulation (LFO)
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        lfo.type = "sine";
        lfo.frequency.setValueAtTime(0.045 + idx * 0.015, this.ctx.currentTime);
        lfoGain.gain.setValueAtTime(0.02, this.ctx.currentTime);
        
        lfo.connect(lfoGain);
        lfoGain.connect(gain.gain);
        
        gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
        
        osc.connect(gain);
        gain.connect(this.masterGain);
        
        osc.start();
        lfo.start();
        
        this.droneOscs.push(osc);
        (osc as any).lfo = lfo;
        this.droneGains.push(gain);
      });
    } catch (e) {
      console.warn("Failed to start cosmic drone synth:", e);
    }
  }

  playChime(pitchRatio = 1.0) {
    if (!this.ctx || !this.masterGain) return;
    try {
      if (this.ctx.state === "suspended") {
        this.ctx.resume();
      }

      // Beautiful crystalline pentatonic frequencies (G-Major and C-major vibes)
      const chimeBaseFreqs = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50];
      const randomBase = chimeBaseFreqs[Math.floor(Math.random() * chimeBaseFreqs.length)];
      const freq = randomBase * pitchRatio;

      const osc1 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(freq, this.ctx.currentTime);

      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(freq * 1.5, this.ctx.currentTime);

      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(2200, this.ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 1.2);

      gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 1.3);

      gain2.gain.setValueAtTime(0.018, this.ctx.currentTime);
      gain2.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.6);

      osc1.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc2.connect(filter);
      filter.connect(gain2);
      gain2.connect(this.masterGain);

      osc1.start();
      osc1.stop(this.ctx.currentTime + 1.4);

      osc2.start();
      osc2.stop(this.ctx.currentTime + 0.7);
    } catch (e) {
      // Audio safety fail catch
    }
  }

  stop() {
    try {
      this.droneOscs.forEach(o => {
        try { o.stop(); } catch(e){}
        try { (o as any).lfo?.stop(); } catch(e){}
      });
      this.droneOscs = [];
      this.droneGains = [];
    } catch (e) {
      // Silence
    }
  }
}

interface Point3D {
  x: number;
  y: number;
  z: number;
}

// 3D gravity disturbance wave representation
interface GravityWave {
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  maxRadius: number;
  force: number;
  speed: number;
  color: string;
}

interface GalaxyCanvasProps {
  settings: GalaxySettings;
  onComplete: () => void;
}

export default function GalaxyCanvas({ settings, onComplete }: GalaxyCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [timeLeft, setTimeLeft] = useState(settings.timer);

  // Trigger onComplete when timer finishes, safely outside rendering phase
  useEffect(() => {
    if (timeLeft === 0) {
      onComplete();
    }
  }, [timeLeft, onComplete]);

  const selectedTheme = settings.galaxyTheme || "pink";
  const starDensity = settings.starDensity || 1200;

  // New highly interactive states!
  const [isAudioActive, setIsAudioActive] = useState(false);
  const [orbitSpeed, setOrbitSpeed] = useState(0.85); // slower majestic default
  const [currentTheme, setCurrentTheme] = useState(selectedTheme);
  const [meteorRateMultiplier, setMeteorRateMultiplier] = useState(1.4); // spawn rate
  const [constellationAttraction, setConstellationAttraction] = useState(1.0); // magnetism strength
  const [gravStrength, setGravStrength] = useState(1.0); // click disturbance force
  const [activeCenterShapeLabel, setActiveCenterShapeLabel] = useState("Custom Text");
  const [showHUD, setShowHUD] = useState(false); // custom cosmic config slide-out

  const dragDistTracker = useRef(0);
  const synthRef = useRef<CosmicSynth | null>(null);
  const gravityWaves = useRef<GravityWave[]>([]);
  const morphNewTargetsRef = useRef<Point3D[] | null>(null);

  // Keep references synced directly to allow 60fps canvas tick to scan without tear-downs
  const orbitSpeedRef = useRef(0.85);
  const meteorRateRef = useRef(1.4);
  const constAttractionRef = useRef(1.0);
  const gravStrengthRef = useRef(1.0);
  const isAudioActiveRef = useRef(false);
  const activeThemeRef = useRef(selectedTheme);

  useEffect(() => {
    orbitSpeedRef.current = orbitSpeed;
  }, [orbitSpeed]);

  useEffect(() => {
    meteorRateRef.current = meteorRateMultiplier;
  }, [meteorRateMultiplier]);

  useEffect(() => {
    constAttractionRef.current = constellationAttraction;
  }, [constellationAttraction]);

  useEffect(() => {
    gravStrengthRef.current = gravStrength;
  }, [gravStrength]);

  useEffect(() => {
    isAudioActiveRef.current = isAudioActive;
  }, [isAudioActive]);

  useEffect(() => {
    activeThemeRef.current = currentTheme;
  }, [currentTheme]);

  // Handle lazy synthesizer initialize
  useEffect(() => {
    synthRef.current = new CosmicSynth();
    return () => {
      synthRef.current?.stop();
    };
  }, []);

  const toggleSound = () => {
    const nextState = !isAudioActive;
    setIsAudioActive(nextState);
    if (nextState) {
      synthRef.current?.playDrone();
    } else {
      synthRef.current?.stop();
    }
  };

  // Interactivity state
  const isDragging = useRef(false);
  const previousPointerX = useRef(0);
  const previousPointerY = useRef(0);

  // 3D rotations (Euler angles)
  const rotYRef = useRef(0.0);  // Horizontal yaw rotation helper
  const rotXRef = useRef(0.25); // Slight tilt pitch by default (looking somewhat down on the galaxy disc)

  const targetRotYRef = useRef(0.0);
  const targetRotXRef = useRef(0.25);

  const spinVelocityX = useRef(0.0); // momentum tracking
  const spinVelocityY = useRef(0.0);

  const lastTimeRef = useRef(performance.now());
  const startTimeRef = useRef(Date.now());

  // Theme-specific starry color sets
  const getThemeColors = (theme: string) => {
    switch (theme) {
      case "purple":
        return {
          primary: "#c77dff",
          secondary: "#9d4edd",
          accent: "#e0a1ff",
          glow: "rgba(157, 78, 221, 0.7)",
          particles: ["#c77dff", "#9d4edd", "#e0a1ff", "#7b2cbf", "#ffffff", "#e0a1ff"],
        };
      case "blue":
        return {
          primary: "#00bfff",
          secondary: "#4cc9f0",
          accent: "#72efdd",
          glow: "rgba(6, 182, 212, 0.7)",
          particles: ["#00bfff", "#4cc9f0", "#72efdd", "#4895ef", "#ffffff", "#b5e2fa"],
        };
      case "gold":
        return {
          primary: "#ffd700",
          secondary: "#ffb703",
          accent: "#fff3b0",
          glow: "rgba(245, 158, 11, 0.7)",
          particles: ["#ffd700", "#ffb703", "#fff3b0", "#ff9f1c", "#ffffff", "#ffe49e"],
        };
      case "emerald":
        return {
          primary: "#00ff88",
          secondary: "#52b788",
          accent: "#b5e48c",
          glow: "rgba(16, 185, 129, 0.7)",
          particles: ["#00ff88", "#52b788", "#b5e48c", "#74c69d", "#ffffff", "#d8f3dc"],
        };
      case "pink":
      default:
        return {
          primary: "#ff0055",
          secondary: "#ff7b9c",
          accent: "#ffccd5",
          glow: "rgba(255, 0, 85, 0.7)",
          particles: ["#ff0055", "#ff7b9c", "#ffccd5", "#c77dff", "#ffffff", "#ffccd5"],
        };
    }
  };

  const themeConfig = getThemeColors(selectedTheme);

  // Parse orbit words
  const words = settings.orbitText
    ? settings.orbitText.split(",").map((t) => t.trim()).filter(Boolean)
    : ["TE AMO", "FOREVER", "INFINITO"];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    canvas.width = width;
    canvas.height = height;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: entryWidth, height: entryHeight } = entry.contentRect;
        width = entryWidth || window.innerWidth;
        height = entryHeight || window.innerHeight;
        if (canvas) {
          canvas.width = width;
          canvas.height = height;
        }
      }
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    // 3D Point definitions
    interface Point3D {
      x: number;
      y: number;
      z: number;
    }

    // 1. Text Constellation Shape Scanner
    // Generates 3D targets in shape of center emoji/word
    const constellationPoints: Point3D[] = [];
    const scanCanvas = document.createElement("canvas");
    scanCanvas.width = 180;
    scanCanvas.height = 180;
    const scanCtx = scanCanvas.getContext("2d");

    if (scanCtx) {
      scanCtx.fillStyle = "#000000";
      scanCtx.fillRect(0, 0, 180, 180);

      scanCtx.fillStyle = "#ffffff";
      const textToDraw = settings.centerName ? settings.centerName.trim() : "❤️";
      // Check if emoji-only to resize text box beautifully
      const isEmojiOnly = /\p{Emoji}/u.test(textToDraw) && textToDraw.length <= 4;
      scanCtx.font = isEmojiOnly 
        ? "bold 75px sans-serif" 
        : textToDraw.length > 8 
          ? "bold 24px sans-serif" 
          : "bold 40px sans-serif";

      scanCtx.textBaseline = "middle";
      scanCtx.textAlign = "center";
      scanCtx.fillText(textToDraw, 90, 90);

      const imgData = scanCtx.getImageData(0, 0, 180, 180);
      for (let y = 0; y < 180; y += 3) {
        for (let x = 0; x < 180; x += 3) {
          const idx = (y * 180 + x) * 4;
          if (imgData.data[idx] > 35) {
            // Map 2D coordinate to a lush 3D curved cylinder/sphere shape
            const cx = (x - 90) * 1.8;
            const cy = (y - 90) * 1.8;
            // Introduce subtle dome depth spherical projection (z varies based on distance from center)
            const distFromCenter = Math.sqrt(cx * cx + cy * cy);
            const cz = Math.sin((1 - Math.min(distFromCenter / 120, 1.0)) * Math.PI) * 22; // 3D curve!
            constellationPoints.push({
              x: cx,
              y: cy,
              z: cz + (Math.random() - 0.5) * 6, // minor depth fuzziness
            });
          }
        }
      }
    }

    // Elegant 3D heart backup structure if scan fails
    if (constellationPoints.length === 0) {
      for (let t = 0; t < Math.PI * 2; t += 0.04) {
        const sx = 16 * Math.pow(Math.sin(t), 3) * 5.5;
        const sy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 5.5;
        // Map heart depth (z) to give it actual thick 3D volume
        for (let depth = -15; depth <= 15; depth += 6) {
          constellationPoints.push({
            x: sx,
            y: sy,
            z: depth + (Math.random() - 0.5) * 3,
          });
        }
      }
    }

    // 2. Initialize Constellation Particles (form the center emoji/word)
    interface ConstellationParticle {
      x: number; // current 3D position
      y: number;
      z: number;
      tx: number; // target shape position
      ty: number;
      tz: number;
      origTx: number; // original relative X coordinate
      origTz: number; // original relative Z coordinate
      size: number;
      color: string;
      alpha: number;
      speed: number;
    }

    const constCount = Math.min(750, constellationPoints.length * 2.5);
    const constParticles: ConstellationParticle[] = [];
    const colorsList = themeConfig.particles;

    for (let i = 0; i < constCount; i++) {
      const srcPoint = constellationPoints[i % constellationPoints.length];
      constParticles.push({
        // Initialize directly at target positions to avoid slow startup gathering/accumulation
        x: srcPoint.x,
        y: srcPoint.y,
        z: srcPoint.z,
        tx: srcPoint.x,
        ty: srcPoint.y,
        tz: srcPoint.z,
        origTx: srcPoint.x,
        origTz: srcPoint.z,
        size: Math.random() * 2.5 + 0.6,
        color: colorsList[Math.floor(Math.random() * colorsList.length)],
        alpha: Math.random() * 0.75 + 0.25,
        speed: 0.03 + Math.random() * 0.04, // magnetic attraction speed
      });
    }

    // 3. Initialize Galaxy Spiral Disc in 3D Space (outer orbit stars)
    interface Star3D {
      x: number;
      y: number;
      z: number;
      size: number;
      color: string;
      alpha: number;
      rotSpeed: number;
      initialAngle: number;
      radius: number;
    }

    const stars: Star3D[] = [];
    for (let i = 0; i < starDensity; i++) {
      // radius from core
      const radius = Math.random() * 450 + 10;
      // 3-arm logarithmic spiral mathematical structure
      const armIdx = i % 3;
      const armAngleOffset = (armIdx * 2 * Math.PI) / 3;
      const spiralAngle = (radius / 160) * Math.PI + armAngleOffset + (Math.random() - 0.5) * 0.7;

      // Translate 2D polar to 3D Cartesian coords on a moderately thick 3D disk
      const sx = Math.cos(spiralAngle) * radius;
      const sz = Math.sin(spiralAngle) * radius;
      // Stars are thicker horizontally at the center and thin out towards outer space
      const sy = (Math.random() - 0.5) * 55 * Math.max(0.1, 1 - radius / 380);

      stars.push({
        x: sx,
        y: sy,
        z: sz,
        size: Math.random() * 2.2 + 0.4,
        color: colorsList[Math.floor(Math.random() * colorsList.length)],
        alpha: Math.random() * 0.8 + 0.2,
        rotSpeed: (Math.random() * 0.045 + 0.015) * (180 / Math.max(radius, 40)), // beautiful, realistic slow-orbiting angular velocity (rad/sec)
        initialAngle: spiralAngle,
        radius: radius,
      });
    }

    // 4. Orbiting text labels distributed in 3D circles
    interface OrbitLabel3D {
      text: string;
      initialAngle: number;
      radius: number;
      heightOffset: number; // y coordinate offset
      speed: number;
    }

    const labels: OrbitLabel3D[] = [];
    const totalWords = Math.max(12, words.length);
    for (let i = 0; i < totalWords; i++) {
      labels.push({
        text: words[i % words.length] || "LOVE",
        initialAngle: (i / totalWords) * Math.PI * 2,
        // Distribute orbit distances nicely to present multi-layered ring look
        radius: 200 + (i % 3) * 60,
        heightOffset: (i % 2 === 0 ? 1 : -1) * (15 + Math.random() * 20),
        speed: 0.02 + Math.random() * 0.02, // elegant and continuous orbit velocity (rad/sec)
      });
    }

    // 5. Meteors/Shooting Stars physics
    interface ShootingStar {
      x: number;
      y: number;
      speed: number;
      len: number;
    }
    const meteors: ShootingStar[] = [];

    // Trigger random meteors helper based on custom selector frequency
    const updateAndDrawMeteors = () => {
      const spawnChance = 0.015 * meteorRateRef.current;
      const maxActiveMeteors = Math.round(3 * meteorRateRef.current);
      
      if (Math.random() < spawnChance && meteors.length < maxActiveMeteors) {
        meteors.push({
          x: Math.random() * width,
          y: Math.random() * height * 0.35,
          speed: Math.random() * 15 + 8,
          len: Math.random() * 75 + 40,
        });
      }

      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x -= m.speed;
        m.y += m.speed * 0.45;

        // Draw meteor trail
        ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
        ctx.lineWidth = 1.45;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x + m.len, m.y - m.len * 0.45);
        ctx.stroke();

        if (m.x < -100 || m.y > height + 100) {
          meteors.splice(i, 1);
        }
      }
    };

    let animId: number;

    // 6. Main render frame tick with interactive parameters
    const tick = () => {
      // Retrieve the current live customization settings on-the-fly
      const liveTheme = activeThemeRef.current;
      const liveConfig = getThemeColors(liveTheme);
      const liveColors = liveConfig.particles;

      // Dynamic morph shape target updater
      if (morphNewTargetsRef.current) {
        const targets = morphNewTargetsRef.current;
        for (let i = 0; i < constParticles.length; i++) {
          const cp = constParticles[i];
          const targetPoint = targets[i % targets.length];
          cp.tx = targetPoint.x;
          cp.ty = targetPoint.y;
          cp.tz = targetPoint.z;
          cp.origTx = targetPoint.x;
          cp.origTz = targetPoint.z;
          // Temporarily boost attraction speed for fluid fly-in morph animation
          cp.speed = 0.095 + Math.random() * 0.02;
          setTimeout(() => {
            cp.speed = 0.03 + Math.random() * 0.04;
          }, 1200);
        }
        morphNewTargetsRef.current = null;
      }

      // 3D gravity disturbance wave displacement updates
      if (gravityWaves.current.length > 0) {
        gravityWaves.current.forEach((wave) => {
          wave.radius += wave.speed;
        });

        const waveStrengthCoeff = gravStrengthRef.current;
        const thickness = 38;

        gravityWaves.current.forEach((wave) => {
          // Push spiral stars near shockwave front
          for (const s of stars) {
            const dx = s.x - wave.centerX;
            const dy = s.y - wave.centerY;
            const dz = s.z - wave.centerZ;
            const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
            if (Math.abs(dist - wave.radius) < thickness) {
              const pushForce = (1 - Math.abs(dist - wave.radius) / thickness) * (wave.force / (dist + 60)) * waveStrengthCoeff;
              s.x += dx * pushForce * 3.5;
              s.y += dy * pushForce * 3.5;
              s.z += dz * pushForce * 3.5;
            }
          }

          // Push constellation centerpiece particles near shockwave front
          for (const c of constParticles) {
            const dx = c.x - wave.centerX;
            const dy = c.y - wave.centerY;
            const dz = c.z - wave.centerZ;
            const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
            if (Math.abs(dist - wave.radius) < thickness) {
              const pushForce = (1 - Math.abs(dist - wave.radius) / thickness) * (wave.force / (dist + 60)) * waveStrengthCoeff;
              c.x += dx * pushForce * 3.5;
              c.y += dy * pushForce * 3.5;
              c.z += dz * pushForce * 3.5;
            }
          }
        });

        // Filter out fully expanded waves
        gravityWaves.current = gravityWaves.current.filter((w) => w.radius < w.maxRadius);
      }

      // Fade trail backdrop
      ctx.fillStyle = "rgba(4, 1, 6, 0.11)";
      ctx.fillRect(0, 0, width, height);

      // Handle Shooting stars
      updateAndDrawMeteors();

      // High precision timing equations
      const currentTime = performance.now();
      const dt = Math.min(3.0, (currentTime - lastTimeRef.current) / 16.666); // normalizes to 1.0 at standard 60fps
      lastTimeRef.current = currentTime;

      const elapsedSeconds = (Date.now() - startTimeRef.current) / 1000;

      // Inertia dynamics (seamless rotation deceleration momentum) with dt scaling
      if (!isDragging.current) {
        // Friction dampening
        spinVelocityX.current *= Math.pow(0.95, dt);
         spinVelocityY.current *= Math.pow(0.95, dt);

        // Apply natural majestic rotation over time
        targetRotYRef.current += (0.007 + spinVelocityY.current) * dt;
        targetRotXRef.current += spinVelocityX.current * dt;
      } else {
        // Active rotation targeting
        targetRotYRef.current += spinVelocityY.current * dt;
        targetRotXRef.current += spinVelocityX.current * dt;
        // Bleed momentum out so it doesn't spin wildly
        spinVelocityX.current *= Math.pow(0.4, dt);
        spinVelocityY.current *= Math.pow(0.4, dt);
      }

      // Smooth interpolation ease (frame-rate independent lerp math)
      const lerpFactor = 1 - Math.pow(1 - 0.14, dt);
      rotYRef.current += (targetRotYRef.current - rotYRef.current) * lerpFactor;
      rotXRef.current += (targetRotXRef.current - rotXRef.current) * lerpFactor;

      // Projection parameters
      const focalLength = 360;
      const centerY = height * 0.42;
      const centerX = width / 2;

      const cosY = Math.cos(rotYRef.current);
      const sinY = Math.sin(rotYRef.current);
      const cosX = Math.cos(rotXRef.current);
      const sinX = Math.sin(rotXRef.current);

      // 3D rotation projection helper
      const project = (pt: Point3D) => {
        // 1. Rotate around Y axis (horizontal yaw)
        const rx = pt.x * cosY - pt.z * sinY;
        const rz = pt.x * sinY + pt.z * cosY;

        // 2. Rotate around X axis (vertical pitch)
        const ry = pt.y * cosX - rz * sinX;
        const rz2 = pt.y * sinX + rz * cosX;

        // 3. Apply perspective projection scale
        const scale = focalLength / (focalLength + rz2);
        const px = centerX + rx * scale;
        const py = centerY + ry * scale;

        return { px, py, scale, depth: rz2 };
      };

      // Draw Center Nebula Gas Clouds
      for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 3) {
        const cx = Math.cos(angle + Date.now() * 0.0003) * 50;
        const cz = Math.sin(angle + Date.now() * 0.0003) * 50;
        const cy = Math.cos(angle) * 10;
        const proj = project({ x: cx, y: cy, z: cz });

        if (proj.scale > 0) {
          const cloudRadius = 140 * proj.scale;
          // Set color based on live morphable theme
          let col = "rgba(255, 0, 85, 0.08)";
          if (liveTheme === "blue") col = "rgba(6, 182, 212, 0.08)";
          else if (liveTheme === "purple") col = "rgba(157, 78, 221, 0.08)";
          else if (liveTheme === "gold") col = "rgba(245, 158, 11, 0.08)";
          else if (liveTheme === "emerald") col = "rgba(16, 185, 129, 0.08)";

          const gradient = ctx.createRadialGradient(proj.px, proj.py, 0, proj.px, proj.py, cloudRadius);
          gradient.addColorStop(0, col);
          gradient.addColorStop(1, "rgba(4,1,6,0)");
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(proj.px, proj.py, cloudRadius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw active gravity wave circles projected on layout plane
      gravityWaves.current.forEach((wave) => {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const opacity = (1 - wave.radius / wave.maxRadius) * 0.28;
        ctx.strokeStyle = liveConfig.primary;
        ctx.globalAlpha = opacity;
        ctx.lineWidth = 2.0;

        ctx.beginPath();
        ctx.arc(centerX + wave.centerX, centerY + wave.centerY, wave.radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = liveConfig.accent;
        ctx.globalAlpha = opacity * 0.45;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.arc(centerX + wave.centerX, centerY + wave.centerY, wave.radius * 1.15, 0, Math.PI * 2);
        ctx.stroke();

        ctx.restore();
      });

      // Draw central heavy star core bright point
      const coreProj = project({ x: 0, y: 0, z: 0 });
      if (coreProj.scale > 0) {
        const coreGradient = ctx.createRadialGradient(coreProj.px, coreProj.py, 0, coreProj.px, coreProj.py, 125 * coreProj.scale);
        coreGradient.addColorStop(0, liveConfig.glow);
        coreGradient.addColorStop(0.4, "rgba(3,1,5,0.2)");
        coreGradient.addColorStop(1, "rgba(3,1,5,0)");
        ctx.fillStyle = coreGradient;
        ctx.beginPath();
        ctx.arc(coreProj.px, coreProj.py, 125 * coreProj.scale, 0, Math.PI * 2);
        ctx.fill();
      }

      // 1. Draw Spiral Outer Stars (directly projected, with dynamic speed scale)
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.shadowBlur = 0; // Disable slow native blurs
      for (const s of stars) {
        // Update spiral arm rotation orbiting coordinates, scaled by interactive orbit speed slider
        const currentAngle = s.initialAngle + elapsedSeconds * s.rotSpeed * orbitSpeedRef.current;
        s.x = Math.cos(currentAngle) * s.radius;
        s.z = Math.sin(currentAngle) * s.radius;

        const proj = project({ x: s.x, y: s.y, z: s.z });
        if (proj.scale > 0) {
          let alpha = (s.alpha || 0.8) * Math.min(1.0, proj.scale * 1.5);
          // Random star twinkle effect
          if (Math.random() < 0.008) alpha = Math.random() * 0.4 + 0.5;

          const baseAlpha = Math.max(0.12, Math.min(1.0, alpha));
          ctx.globalAlpha = baseAlpha;

          // Merge colors smoothly to support live theme morphing without reloads!
          const sColor = liveColors[stars.indexOf(s) % liveColors.length] || s.color;

          // FAST & SMOOTH GLOW EFFECT: Draw the core starlight circle
          ctx.fillStyle = sColor;
          ctx.beginPath();
          ctx.arc(proj.px, proj.py, s.size * proj.scale, 0, Math.PI * 2);
          ctx.fill();

          // Additive outer aura glow for the larger stars (completely vector, GPU-accelerated)
          if (s.size > 1.2 && proj.scale > 0.55) {
            ctx.globalAlpha = baseAlpha * 0.22;
            ctx.beginPath();
            ctx.arc(proj.px, proj.py, s.size * proj.scale * 2.8, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.restore();

      // 2. Draw Central Constellation Particles (the name/emoji center)
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.shadowBlur = 0; // Disable slow native blurs
      // Slow beautiful spinning of the centerpiece name/emoji on its axis
      const cSpinAngle = Date.now() * 0.00015;
      const cosC = Math.cos(cSpinAngle);
      const sinC = Math.sin(cSpinAngle);

      for (const c of constParticles) {
        // Rotate target shape coordinates dynamically in 3D space
        const targetX = c.origTx * cosC - c.origTz * sinC;
        const targetZ = c.origTx * sinC + c.origTz * cosC;

        // Move towards target smoothly, scaled by live attraction slider
        const pullFactor = c.speed * constAttractionRef.current;
        c.x += (targetX - c.x) * pullFactor;
        c.y += (c.ty - c.y) * pullFactor;
        c.z += (targetZ - c.z) * pullFactor;

        const proj = project({ x: c.x, y: c.y, z: c.z });
        if (proj.scale > 0) {
          const oscTwinkle = (c.alpha || 0.8) + Math.sin(Date.now() * 0.005 + proj.px) * 0.12;
          const alphaVal = Math.max(0.15, Math.min(1.0, oscTwinkle * Math.min(1.0, proj.scale * 1.5)));
          
          // Merge colors smoothly to support live theme morphing without reloads!
          const cColor = liveColors[constParticles.indexOf(c) % liveColors.length] || c.color;

          // Draw core particle
          ctx.fillStyle = cColor;
          ctx.globalAlpha = alphaVal;
          ctx.beginPath();
          ctx.arc(proj.px, proj.py, c.size * proj.scale, 0, Math.PI * 2);
          ctx.fill();

          // Dynamic stardust outline glow (zero memory friction vs shadowBlur)
          if (proj.scale > 0.5) {
            ctx.globalAlpha = alphaVal * 0.28;
            ctx.beginPath();
            ctx.arc(proj.px, proj.py, c.size * proj.scale * 3.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.restore();

      // 3. Draw Orbiting Labels (Sorted by depth)
      interface RenderableLabel {
        text: string;
        px: number;
        py: number;
        scale: number;
        depth: number;
      }
      const labelQueue: RenderableLabel[] = [];

      for (const l of labels) {
        // Constantly rotate round and round, scaled by live custom speed slider multiplier
        const currentAngle = l.initialAngle + elapsedSeconds * l.speed * orbitSpeedRef.current;
        const lx = Math.cos(currentAngle) * l.radius;
        const lz = Math.sin(currentAngle) * l.radius;
        const ly = l.heightOffset + Math.sin(Date.now() * 0.0016 + currentAngle) * 12; // slow hovering bounce

        const proj = project({ x: lx, y: ly, z: lz });
        if (proj.scale > 0) {
          labelQueue.push({
            text: l.text,
            px: proj.px,
            py: proj.py,
            scale: proj.scale,
            depth: proj.depth,
          });
        }
      }

      // Sort labels ONLY (negligible size of maximum 12-16 items)
      labelQueue.sort((a, b) => b.depth - a.depth);

      ctx.save();
      // standard composite mode to draw labels legibly over stars
      ctx.globalCompositeOperation = "source-over";
      ctx.shadowBlur = 0; // Disable slow native blurs

      for (const item of labelQueue) {
        const activeScale = item.scale;
        const fs = Math.round(activeScale * 14); // Dynamic font size based on 3D scale depth!
        
        if (fs > 3.5) {
          ctx.font = `bold ${fs}px Inter, sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";

          // Premium double outer outline glow for extreme legibility with zero lag
          ctx.lineWidth = 3.5;
          ctx.strokeStyle = liveConfig.secondary;
          ctx.strokeText(item.text, item.px, item.py);

          ctx.lineWidth = 1.25;
          ctx.strokeStyle = liveConfig.primary;
          ctx.strokeText(item.text, item.px, item.py);

          ctx.fillStyle = "#ffffff";
          ctx.fillText(item.text, item.px, item.py);
        }
      }
      ctx.restore();

      animId = requestAnimationFrame(tick);
    };

    tick();

    // Timer countdown
    const countdown = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(countdown);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      cancelAnimationFrame(animId);
      clearInterval(countdown);
      resizeObserver.disconnect();
    };
  }, [settings, words, onComplete, starDensity, selectedTheme, themeConfig]);

  // Spawn dynamic gravity waves pulling/pushing stardust in 3D
  const addGravityWave = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = clientX - rect.left;
    const clickY = clientY - rect.top;

    // Center coordinates relative to standard projection center (centerY is height * 0.42)
    const cx = clickX - rect.width / 2;
    const cy = clickY - rect.height * 0.42;

    gravityWaves.current.push({
      centerX: cx,
      centerY: cy,
      centerZ: (Math.random() - 0.5) * 45,
      radius: 0,
      maxRadius: 275,
      force: 20,
      speed: 7.2,
      color: "#ffffff"
    });

    // Synthesize interactive chime note
    if (isAudioActiveRef.current && synthRef.current) {
      // Y-axis height maps to frequency sweep (higher touch = higher sparkling harmonics)
      const pitchRatio = 0.5 + (1 - Math.min(Math.max((clientY - rect.top) / rect.height, 0), 1)) * 1.1;
      synthRef.current.playChime(pitchRatio);
    }
  };

  // 3D shape constellation generator for dynamic real-time morphing
  const morphToShape = (shapeLabel: string, emojiOrWord: string) => {
    const newPoints: Point3D[] = [];
    const scanCanvas = document.createElement("canvas");
    scanCanvas.width = 180;
    scanCanvas.height = 180;
    const scanCtx = scanCanvas.getContext("2d");

    if (scanCtx) {
      scanCtx.fillStyle = "#000000";
      scanCtx.fillRect(0, 0, 180, 180);
      scanCtx.fillStyle = "#ffffff";
      
      const isEmojiOnly = /\p{Emoji}/u.test(emojiOrWord) && emojiOrWord.length <= 4;
      scanCtx.font = isEmojiOnly 
        ? "bold 75px sans-serif" 
        : emojiOrWord.length > 8 
          ? "bold 24px sans-serif" 
          : "bold 40px sans-serif";

      scanCtx.textBaseline = "middle";
      scanCtx.textAlign = "center";
      scanCtx.fillText(emojiOrWord, 90, 90);

      const imgData = scanCtx.getImageData(0, 0, 180, 180);
      for (let y = 0; y < 180; y += 3) {
        for (let x = 0; x < 180; x += 3) {
          const idx = (y * 180 + x) * 4;
          if (imgData.data[idx] > 35) {
            const cx = (x - 90) * 1.8;
            const cy = (y - 90) * 1.8;
            const distFromCenter = Math.sqrt(cx * cx + cy * cy);
            const cz = Math.sin((1 - Math.min(distFromCenter / 120, 1.0)) * Math.PI) * 22;
            newPoints.push({ x: cx, y: cy, z: cz + (Math.random() - 0.5) * 6 });
          }
        }
      }
    }

    // Mathematical curve templates as fallback
    if (newPoints.length === 0) {
      if (shapeLabel === "Heart ❤️") {
        for (let t = 0; t < Math.PI * 2; t += 0.05) {
          const sx = 16 * Math.pow(Math.sin(t), 3) * 5.2;
          const sy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 5.2;
          for (let d = -12; d <= 12; d += 6) {
            newPoints.push({ x: sx, y: sy, z: d });
          }
        }
      } else {
        // Infinity curve
        for (let t = 0; t < Math.PI * 2; t += 0.04) {
          const scale = 110 / (3 - Math.cos(2 * t));
          const sx = scale * Math.cos(t);
          const sy = scale * Math.sin(2 * t) / 2;
          for (let d = -8; d <= 8; d += 4) {
            newPoints.push({ x: sx, y: sy, z: d });
          }
        }
      }
    }

    setActiveCenterShapeLabel(shapeLabel);
    morphNewTargetsRef.current = newPoints;

    // Trigger sparkly chime
    if (isAudioActiveRef.current && synthRef.current) {
      synthRef.current.playChime(1.4);
    }
  };

  // Handle Drag / Move interaction
  const handlePointerDown = (clientX: number, clientY: number) => {
    isDragging.current = true;
    previousPointerX.current = clientX;
    previousPointerY.current = clientY;
    dragDistTracker.current = 0;

    // Trigger gravity ripples and sounds
    addGravityWave(clientX, clientY);
  };

  const handlePointerMove = (clientX: number, clientY: number) => {
    if (!isDragging.current) return;
    const deltaX = clientX - previousPointerX.current;
    const deltaY = clientY - previousPointerY.current;

    previousPointerX.current = clientX;
    previousPointerY.current = clientY;

    // Direct addition of delta values (sensibly scaled for fluid drag feel)
    spinVelocityY.current = deltaX * 0.004;
    spinVelocityX.current = -deltaY * 0.003;

    // Accumulate gesture distance for sparkling chimes
    const moveDist = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    dragDistTracker.current += moveDist;

    if (dragDistTracker.current > 70) {
      if (isAudioActiveRef.current && synthRef.current) {
        const pitch = 0.65 + (1 - Math.min(Math.max(clientY / window.innerHeight, 0), 1)) * 1.15;
        synthRef.current.playChime(pitch);
      }
      dragDistTracker.current = 0;
    }
  };

  const handlePointerUp = () => {
    isDragging.current = false;
  };

  const backgroundStyle = settings.bgImage?.trim()
    ? {
        backgroundImage: `linear-gradient(to bottom, rgba(5,0,5,0.85), rgba(3,0,4,0.92)), url("${settings.bgImage.trim()}")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : undefined;

  const currentConfig = getThemeColors(currentTheme);

  return (
    <div
      ref={containerRef}
      style={backgroundStyle}
      className="relative w-full h-full overflow-hidden flex flex-col justify-between cursor-grab active:cursor-grabbing select-none touch-none"
      id="galaxy-screen-view"
      onMouseDown={(e: MouseEvent<HTMLDivElement>) => handlePointerDown(e.clientX, e.clientY)}
      onMouseMove={(e: MouseEvent<HTMLDivElement>) => handlePointerMove(e.clientX, e.clientY)}
      onMouseUp={handlePointerUp}
      onMouseLeave={handlePointerUp}
      onTouchStart={(e: TouchEvent<HTMLDivElement>) => {
        if (e.touches[0]) {
          handlePointerDown(e.touches[0].clientX, e.touches[0].clientY);
        }
      }}
      onTouchMove={(e: TouchEvent<HTMLDivElement>) => {
        if (e.touches[0]) {
          handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
        }
      }}
      onTouchEnd={handlePointerUp}
    >
      {/* Background Star Ambient Canvas */}
      <canvas 
        ref={canvasRef} 
        style={{ opacity: settings.bgImage?.trim() ? 0.75 : 1 }}
        className="absolute inset-0 w-full h-full block bg-[#030004]" 
      />

      {/* Custom Theme Indicator */}
      <div className="absolute top-4 left-6 flex items-center gap-1.5 z-20 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/5">
        <span 
          className="w-2.5 h-2.5 rounded-full animate-ping"
          style={{ backgroundColor: currentConfig.primary }}
        />
        <span className="text-[9px] font-mono tracking-widest text-gray-300 uppercase">
          {currentTheme} Space Theme ({starDensity} 3D Stars)
        </span>
      </div>

      {/* Progress Line */}
      <div className="absolute top-0 left-0 w-full h-1.5 bg-pink-950/40 z-20 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r transition-all duration-1000 ease-linear"
          style={{ 
            width: `${(timeLeft / settings.timer) * 100}%`,
            backgroundImage: `linear-gradient(to right, ${currentConfig.primary}, ${currentConfig.secondary}, #ffffff)`
          }}
        />
      </div>

      {/* Interactive Sound Capsule (Top Floating Capsule) */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 select-none">
        <button
          onClick={toggleSound}
          className={`flex items-center gap-2 px-4 py-2 rounded-full border font-bold text-[11px] tracking-wider uppercase transition-all duration-300 cursor-pointer active:scale-95 shadow-lg ${
            isAudioActive
              ? "bg-pink-500/20 text-pink-300 border-pink-500/50 shadow-pink-500/25 animate-pulse"
              : "bg-black/60 text-gray-400 border-white/10 hover:bg-black/80 hover:text-white"
          }`}
        >
          {isAudioActive ? (
            <>
              <Volume2 className="w-3.5 h-3.5 text-pink-400 animate-bounce" />
              <span>SOUNDS: ACTIVE 🎶</span>
            </>
          ) : (
            <>
              <VolumeX className="w-3.5 h-3.5 text-gray-400" />
              <span>SOUNDS: MUTED 🔇</span>
            </>
          )}
        </button>
      </div>

      {/* Timer / Interactive Indicator */}
      <div className="absolute top-4 right-6 flex flex-col items-end gap-1 text-right z-20 select-none">
        <span className="text-pink-400 font-mono text-xs tracking-widest font-black">
          JOURNEY TIME: {timeLeft}s
        </span>
        <span className="text-[8px] text-gray-400 tracking-wide bg-pink-500/15 border border-pink-500/10 px-2 py-0.5 rounded-full animate-pulse font-mono uppercase">
          💡 Click and drag to warp stardust space 🌌
        </span>
      </div>

      {/* Customizer Slider Gear button (Float bottom-right of space view) */}
      <div className="absolute top-18 right-6 z-20 select-none pointer-events-auto">
        <button
          onClick={() => setShowHUD(!showHUD)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-bold text-[10px] tracking-wider uppercase shadow-md transition-all active:scale-95 cursor-pointer backdrop-blur-md ${
            showHUD
              ? "bg-pink-600 border-pink-400 text-white"
              : "bg-black/45 border-white/10 text-pink-300 hover:border-pink-500/40 hover:bg-black/65"
          }`}
          title="মহাজাগতিক প্যানেল"
        >
          <Sliders className="w-3.5 h-3.5 animate-spin-slow" />
          <span>{showHUD ? "CLOSE DECK ✖" : "COSMIC DECK ⚙"}</span>
        </button>
      </div>

      {/* Interactive Glassmorphic Control HUD Panel */}
      <div
        className={`absolute bottom-[108px] left-6 right-6 md:left-[22%] md:right-[22%] z-30 bg-[#070208]/92 backdrop-blur-2xl border border-pink-500/30 rounded-3xl p-4 md:p-5 shadow-[0_0_50px_rgba(255,0,85,0.25)] flex flex-col gap-3.5 transition-all duration-300 ease-out select-none pointer-events-auto ${
          showHUD ? "translate-y-0 opacity-100 visible" : "translate-y-6 opacity-0 invisible"
        }`}
      >
        <div className="flex items-center justify-between border-b border-pink-500/15 pb-2">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-pink-400 animate-spin-slow" />
            <h5 className="font-black text-xs text-rose-300 uppercase tracking-widest">
              Cosmic Command Console 🛰️
            </h5>
          </div>
          <span className="text-[8px] font-mono bg-pink-500/10 px-2 py-0.5 rounded-full border border-pink-500/20 text-pink-300">
            SHAPE: {activeCenterShapeLabel}
          </span>
        </div>

        {/* Morphing Buttons */}
        <div className="flex flex-col gap-1.5">
          <span className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">
            🔮 Morph Centerpiece Constellation (মাঝের তারার শেপ পরিবর্তন):
          </span>
          <div className="grid grid-cols-5 gap-1.5">
            <button
              onClick={() => morphToShape("Heart ❤️", "❤️")}
              className={`py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                activeCenterShapeLabel === "Heart ❤️"
                  ? "bg-pink-500/20 border-pink-500 text-white"
                  : "bg-black/30 border-white/5 text-gray-300 hover:bg-black/50"
              }`}
            >
              Heart ❤️
            </button>
            <button
              onClick={() => morphToShape("Infinity ♾️", "♾️")}
              className={`py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                activeCenterShapeLabel === "Infinity ♾️"
                  ? "bg-purple-500/20 border-purple-500 text-white"
                  : "bg-black/30 border-white/5 text-gray-300 hover:bg-black/50"
              }`}
            >
              Infinity ♾️
            </button>
            <button
              onClick={() => morphToShape("Rose 🌹", "🌹")}
              className={`py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                activeCenterShapeLabel === "Rose 🌹"
                  ? "bg-rose-500/20 border-rose-500 text-white"
                  : "bg-black/30 border-white/5 text-gray-300 hover:bg-black/50"
              }`}
            >
              Rose 🌹
            </button>
            <button
              onClick={() => morphToShape("Star ⭐", "⭐")}
              className={`py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                activeCenterShapeLabel === "Star ⭐"
                  ? "bg-yellow-500/20 border-yellow-500 text-white"
                  : "bg-black/30 border-white/5 text-gray-300 hover:bg-black/50"
              }`}
            >
              Star ⭐
            </button>
            <button
              onClick={() => morphToShape("Original", settings.centerName || "❤️")}
              className={`py-1 rounded-lg text-[9px] font-bold border transition-all truncate cursor-pointer ${
                activeCenterShapeLabel === "Original"
                  ? "bg-cyan-500/20 border-cyan-500 text-white"
                  : "bg-black/30 border-white/5 text-gray-300 hover:bg-black/50"
              }`}
              title="Custom Text"
            >
              Custom 💬
            </button>
          </div>
        </div>

        {/* Sliders Block */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-1">
          {/* Speed slider */}
          <div className="flex flex-col gap-1">
            <div className="flex justify-between items-center text-[9px] tracking-wide font-bold">
              <span className="text-gray-300 uppercase flex items-center gap-1 text-[8px]">
                <Activity className="w-3 h-3 text-pink-400" /> Orbit Speed (ঘূর্ণন গতি)
              </span>
              <span className="text-gray-400 font-mono text-[9px]">{orbitSpeed.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min="0.10"
              max="2.50"
              step="0.05"
              value={orbitSpeed}
              onChange={(e) => setOrbitSpeed(parseFloat(e.target.value))}
              className="w-full accent-pink-500 h-1 bg-white/10 rounded-lg cursor-pointer appearance-none outline-none"
            />
          </div>

          {/* Attraction Force slider */}
          <div className="flex flex-col gap-1">
            <div className="flex justify-between items-center text-[9px] tracking-wide font-bold">
              <span className="text-gray-300 uppercase flex items-center gap-1 text-[8px]">
                <Sparkles className="w-3 h-3 text-pink-400" /> Stardust Attraction (আকর্ষণ)
              </span>
              <span className="text-gray-400 font-mono text-[9px]">{constellationAttraction.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="0.3"
              max="2.2"
              step="0.1"
              value={constellationAttraction}
              onChange={(e) => setConstellationAttraction(parseFloat(e.target.value))}
              className="w-full accent-pink-500 h-1 bg-white/10 rounded-lg cursor-pointer appearance-none outline-none"
            />
          </div>

          {/* Meteor Shower density slider */}
          <div className="flex flex-col gap-1">
            <div className="flex justify-between items-center text-[9px] tracking-wide font-bold">
              <span className="text-gray-300 uppercase flex items-center gap-1 text-[8px]">
                <Zap className="w-3 h-3 text-pink-400" /> Meteor Showers (উল্কাবৃষ্টি)
              </span>
              <span className="text-gray-400 font-mono text-[9px]">{meteorRateMultiplier > 2 ? "HEAVY ⭐" : "COZY ✨"}</span>
            </div>
            <input
              type="range"
              min="0.2"
              max="3.5"
              step="0.1"
              value={meteorRateMultiplier}
              onChange={(e) => setMeteorRateMultiplier(parseFloat(e.target.value))}
              className="w-full accent-pink-500 h-1 bg-white/10 rounded-lg cursor-pointer appearance-none outline-none"
            />
          </div>

          {/* Shockwave Force slider */}
          <div className="flex flex-col gap-1">
            <div className="flex justify-between items-center text-[9px] tracking-wide font-bold">
              <span className="text-gray-300 uppercase flex items-center gap-1 text-[8px]">
                <Activity className="w-3 h-3 text-pink-400" /> Shockwave Intensity (ট্যাপ ধাক্কা)
              </span>
              <span className="text-gray-400 font-mono text-[9px]">{gravStrength.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="0.2"
              max="2.4"
              step="0.1"
              value={gravStrength}
              onChange={(e) => setGravStrength(parseFloat(e.target.value))}
              className="w-full accent-pink-500 h-1 bg-white/10 rounded-lg cursor-pointer appearance-none outline-none"
            />
          </div>
        </div>

        {/* Theme select slider buttons inside panel */}
        <div className="flex items-center gap-2 border-t border-pink-500/10 pt-2.5">
          <span className="text-[9px] text-gray-400 font-bold uppercase whitespace-nowrap">
            🌈 Space Dye (রং বদলান):
          </span>
          <div className="flex gap-1.5 overflow-x-auto py-0.5">
            {[
              { id: "pink", label: "Rose", color: "bg-pink-500" },
              { id: "purple", label: "Stardust", color: "bg-purple-500" },
              { id: "blue", label: "Cyan", color: "bg-cyan-500" },
              { id: "gold", label: "Amber", color: "bg-yellow-500" },
              { id: "emerald", label: "Aurora", color: "bg-emerald-500" }
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setCurrentTheme(t.id);
                  if (isAudioActiveRef.current && synthRef.current) {
                    synthRef.current.playChime(1.15);
                  }
                }}
                className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[9px] font-bold cursor-pointer transition-all ${
                  currentTheme === t.id
                    ? "bg-white/10 border-pink-400 text-white"
                    : "bg-black/20 border-white/5 text-gray-300 hover:border-white/10"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${t.color}`} />
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Background guide details */}
      <div className="absolute top-[32%] left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center z-10 pointer-events-none select-none">
        <p className="text-[8px] font-mono tracking-[6px] text-pink-400/30 uppercase mb-3 animate-[pulse_2.1s_infinite]">
          3D Interactive Constellation Map
        </p>
      </div>

      {/* Footer message hint containing memory slideshow */}
      <div className="w-full z-10 text-center pb-12 pt-4 px-6 bg-gradient-to-t from-[#030004] via-[#030004]/90 to-transparent pointer-events-none flex flex-col items-center gap-2">
        <div className="flex gap-3 items-center justify-center bg-pink-950/20 backdrop-blur-md px-4 py-2 rounded-full border border-pink-500/20 shadow-inner">
          <ImageSlideshow
            mediaString={settings.introMedia}
            className="w-12 h-12 md:w-14 md:h-14 rounded-full border-2 border-pink-500 shadow-[0_0_15px_rgba(255,0,85,0.6)] animate-pulse"
            iconClassName="text-xl pt-1"
          />
          <div className="text-left">
            <p className="text-[9px] text-rose-400 font-mono uppercase tracking-widest">Active Broadcast</p>
            <h4 className="text-sm font-semibold text-white tracking-wide max-w-xs truncate">
              {settings.title}
            </h4>
          </div>
        </div>
      </div>
    </div>
  );
}
