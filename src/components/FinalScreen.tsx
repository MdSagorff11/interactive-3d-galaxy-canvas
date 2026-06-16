/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GalaxySettings } from "../types";
import { RefreshCw, Heart } from "lucide-react";
import ImageSlideshow from "./ImageSlideshow";

interface FinalScreenProps {
  settings: GalaxySettings;
  onReset: () => void;
  isRecipient?: boolean;
}

export default function FinalScreen({ settings, onReset, isRecipient }: FinalScreenProps) {
  return (
    <div
      className="relative flex flex-col justify-center items-center text-center p-6 sm:p-10 w-full max-w-lg min-h-[480px] bg-[#0c0510]/85 backdrop-blur-md border border-pink-500/15 rounded-3xl shadow-[0_0_50px_rgba(255,0,85,0.15)] z-10"
      id="final-message-screen"
    >
      {/* Sparkles details */}
      <div className="absolute top-4 left-4 text-pink-500/30 text-xl font-bold font-mono">✦</div>
      <div className="absolute bottom-4 right-4 text-purple-500/30 text-xl font-bold font-mono">✦</div>

      {/* Heart floating ring in background */}
      <div className="absolute w-56 h-56 rounded-full border border-pink-500/5 animate-[spin_10s_linear_infinite]" />

      {/* Final Media Placeholder */}
      <div className="mb-6 flex items-center justify-center p-2 min-h-[140px]" id="dispFinalMedia">
        <ImageSlideshow
          mediaString={settings.finalMedia}
          className="w-[160px] h-[160px] md:w-[200px] md:h-[200px] rounded-2xl border-4 border-pink-500/30 shadow-[0_0_30px_rgba(255,0,85,0.4)]"
          iconClassName="text-6xl md:text-7xl filter drop-shadow-[0_0_15px_rgba(255,0,85,0.6)] animate-pulse"
        />
      </div>

      {/* Final Big Heading */}
      <h2
        className="text-3xl md:text-4xl font-black text-[#ffb3c6] mb-4 font-serif leading-tight tracking-wide px-4 select-none"
        style={{ textShadow: "0 0 15px #ff0055, 0 0 30px rgba(157,78,221,0.5)" }}
        id="dispFinalHeading"
      >
        {settings.finalHeading || "Me Encantas"}
      </h2>

      {/* Final Caption */}
      <p
        className="text-sm md:text-base text-gray-200 leading-relaxed font-sans max-w-sm px-6 mb-8 select-none whitespace-pre-wrap"
        id="dispFinalCaption"
      >
        {settings.finalCaption || "Si pudiera elegir un lugar seguro, seria a tu lado."}
      </p>

      {/* Reset / Make your own button */}
      <button
        onClick={onReset}
        className="flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-pink-600 via-rose-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-bold rounded-2xl text-xs sm:text-sm tracking-widest shadow-[0_0_20px_rgba(236,72,153,0.3)] transition-all transform hover:scale-103 active:scale-97 group"
      >
        {isRecipient ? (
          <>
            <Heart className="w-4 h-4 fill-current text-white animate-pulse" />
            নিজের একটি গ্যালাক্সি বানান 🔄
          </>
        ) : (
          <>
            <RefreshCw className="w-4 h-4 transition-transform group-hover:rotate-180 duration-500" />
            আবার কাস্টমাইজ করুন 🔄
          </>
        )}
      </button>
    </div>
  );
}
