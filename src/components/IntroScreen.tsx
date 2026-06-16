/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GalaxySettings } from "../types";
import { Play } from "lucide-react";
import ImageSlideshow from "./ImageSlideshow";

interface IntroScreenProps {
  settings: GalaxySettings;
  onStart: () => void;
  isRecipient?: boolean;
}

export default function IntroScreen({ settings, onStart, isRecipient }: IntroScreenProps) {
  return (
    <div
      className="relative flex flex-col justify-center items-center text-center p-6 w-full max-w-lg min-h-[480px] bg-[#0c0510]/80 backdrop-blur-md border border-pink-500/10 rounded-3xl shadow-[0_0_40px_rgba(255,0,85,0.1)] z-10"
      id="intro-card-screen"
    >
      {/* Decorative stars backdrop */}
      <div className="absolute inset-0 overflow-hidden rounded-3xl opacity-35 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-1 h-1 bg-white rounded-full animate-ping" style={{ animationDuration: "3s" }} />
        <div className="absolute top-2/3 right-1/3 w-1.5 h-1.5 bg-pink-400 rounded-full animate-ping" style={{ animationDuration: "2.5s" }} />
        <div className="absolute top-1/3 right-1/4 w-1 h-1 bg-purple-400 rounded-full animate-ping" style={{ animationDuration: "4s" }} />
      </div>

      {/* Recipient badge */}
      {isRecipient && (
        <div className="px-3.5 py-1 rounded-full bg-pink-500/20 border border-pink-500/40 text-pink-300 text-[10px] font-bold tracking-widest uppercase mb-6 animate-pulse select-none">
          ✨ A Special Gift For You ✨
        </div>
      )}

      {/* Title */}
      <h1
        className="text-4xl md:text-5xl font-extrabold tracking-tight text-[#ffb3c6] mb-8 font-serif select-none"
        style={{ textShadow: "0 0 20px #ff0055, 0 0 40px rgba(255,0,85,0.2)" }}
        id="dispTitle"
      >
        {settings.title || "Galaxy Love"}
      </h1>

      {/* Intro Media Placeholder */}
      <div className="mb-8 flex items-center justify-center p-4 min-h-[140px]" id="dispIntroMedia">
        <ImageSlideshow
          mediaString={settings.introMedia}
          className="w-[160px] h-[160px] md:w-[200px] md:h-[200px] rounded-2xl border-4 border-pink-500/30 shadow-[0_0_30px_rgba(255,0,85,0.4)]"
          iconClassName="text-6xl md:text-7xl filter drop-shadow-[0_0_15px_rgba(255,0,85,0.6)] animate-bounce"
        />
      </div>

      {/* Sub-label */}
      <p className="tracking-[4px] text-xs font-mono text-pink-400/85 mb-8 uppercase select-none">
        ✦ SPACE & BEYOND ✦
      </p>

      {/* Iniciar Button */}
      <button
        onClick={onStart}
        className="flex items-center gap-2 px-10 py-4 bg-gradient-to-r from-[#d90429] to-[#ef233c] hover:from-[#ef233c] hover:to-[#ff0055] text-white font-bold rounded-full text-base tracking-widest shadow-[0_0_20px_#d90429] hover:shadow-[0_0_30px_#ef233c] transform hover:scale-105 active:scale-95 transition-all outline-none"
      >
        <Play className="w-4 h-4 fill-current text-white" />
        INICIAR
      </button>
    </div>
  );
}
