/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, ChangeEvent } from "react";
import { GalaxySettings } from "../types";
import { 
  Sparkles, 
  Play, 
  Download, 
  Link, 
  Eye, 
  Info, 
  Palette, 
  Image as ImageIcon, 
  Trash2, 
  Upload, 
  Plus, 
  X,
  FileImage
} from "lucide-react";

interface SettingsFormProps {
  settings: GalaxySettings;
  onChange: (newSettings: GalaxySettings) => void;
  onTest: () => void;
  onDownload: () => void;
  onCopyLink: () => void;
  isCopied: boolean;
}

export default function SettingsForm({
  settings,
  onChange,
  onTest,
  onDownload,
  onCopyLink,
  isCopied,
}: SettingsFormProps) {
  const [localSettings, setLocalSettings] = useState<GalaxySettings>(settings);

  // File Upload input references
  const introFileInputRef = useRef<HTMLInputElement>(null);
  const finalFileInputRef = useRef<HTMLInputElement>(null);
  const bgFileInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (key: keyof GalaxySettings, value: string | number) => {
    const updated = { ...localSettings, [key]: value };
    setLocalSettings(updated);
    onChange(updated);
  };

  // Compress single image (primarily for backgrounds)
  const handleSingleImageUpload = (e: ChangeEvent<HTMLInputElement>, key: "bgImage") => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxDim = 500; // Optimal backdrop resolution
        let width = img.width;
        let height = img.height;
        if (width > height) {
          if (width > maxDim) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          }
        } else {
          if (height > maxDim) {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressedBase64 = canvas.toDataURL("image/jpeg", 0.65);
          handleInputChange(key, compressedBase64);
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Compress and support MULTIPLE image uploads together
  const handleMultipleFilesUpload = (e: ChangeEvent<HTMLInputElement>, key: "introMedia" | "finalMedia") => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const fileArray = Array.from(files) as File[];
    let processed = 0;
    const compressedList: string[] = [];

    fileArray.forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const maxDim = 180; // Downsize to compact resolution (180px square limits base64 to under 15KB per image!)
          let width = img.width;
          let height = img.height;
          if (width > height) {
            if (width > maxDim) {
              height = Math.max(1, Math.round((height * maxDim) / width));
              width = maxDim;
            }
          } else {
            if (height > maxDim) {
              width = Math.max(1, Math.round((width * maxDim) / height));
              height = maxDim;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            const compressedBase64 = canvas.toDataURL("image/jpeg", 0.65);
            compressedList.push(compressedBase64);
          }
          processed++;
          if (processed === fileArray.length) {
            // Append newly uploaded images to any existing items
            const existingValue = localSettings[key] || "";
            const existingItems = existingValue.split(";;;").map(i => i.trim()).filter(Boolean);
            
            // Exclude default placeholder emoji if they are uploading custom files
            const cleanExisting = existingItems.filter(i => i !== "🤍🐰" && i !== "🕷️🎀");
            const combined = [...cleanExisting, ...compressedList];
            
            handleInputChange(key, combined.join(";;;"));
          }
        };
        img.onerror = () => {
          processed++;
        };
        img.src = event.target?.result as string;
      };
      reader.onerror = () => {
        processed++;
      };
      reader.readAsDataURL(file);
    });
  };

  // Remove a dynamic image/emoji from the split-separated slideshow list
  const handleRemoveMediaItem = (key: "introMedia" | "finalMedia", indexToRemove: number, fallbackValue: string) => {
    const currentValue = localSettings[key] || "";
    const items = currentValue.split(";;;").map((i) => i.trim()).filter(Boolean);
    const updatedItems = items.filter((_, idx) => idx !== indexToRemove);
    
    if (updatedItems.length === 0) {
      handleInputChange(key, fallbackValue);
    } else {
      handleInputChange(key, updatedItems.join(";;;"));
    }
  };

  // Preconfigured background designs
  const preconfiguredBgImages = [
    { name: "None", url: "" },
    { name: "Cosmic Nebula", url: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?q=80&w=600&auto=format&fit=crop" },
    { name: "Romantic Stars", url: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=600&auto=format&fit=crop" },
    { name: "Purple Space", url: "https://images.unsplash.com/photo-1543722530-d2c3201371e7?q=80&w=600&auto=format&fit=crop" }
  ];

  const themeList = [
    { value: "pink", label: "Pink Rose", colorClass: "bg-pink-500", glowClass: "shadow-pink-500/50" },
    { value: "purple", label: "Stardust Purple", colorClass: "bg-purple-500", glowClass: "shadow-purple-500/50" },
    { value: "blue", label: "Future Cyan", colorClass: "bg-cyan-500", glowClass: "shadow-cyan-500/50" },
    { value: "gold", label: "Solar Amber", colorClass: "bg-yellow-500", glowClass: "shadow-yellow-500/50" },
    { value: "emerald", label: "Aurora Green", colorClass: "bg-emerald-500", glowClass: "shadow-emerald-500/50" },
  ];

  // Helper renderer to display small previews/thumbnails of multiple files
  const renderMultiPreviews = (key: "introMedia" | "finalMedia", fallbackValue: string) => {
    const valString = localSettings[key] || "";
    const items = valString.split(";;;").map(i => i.trim()).filter(Boolean);

    return (
      <div className="flex flex-wrap gap-2 mt-2 p-2 bg-black/40 rounded-xl border border-white/5">
        {items.map((item, idx) => {
          const isImage = item.startsWith("data:image") || item.startsWith("http") || item.startsWith("/");
          return (
            <div 
              key={idx} 
              className="relative w-12 h-12 rounded-lg border border-pink-500/30 flex items-center justify-center bg-black/30 group overflow-visible"
            >
              {isImage ? (
                <img src={item} alt="thumbnail" className="w-full h-full object-cover rounded-lg" />
              ) : (
                <span className="text-xl select-none">{item}</span>
              )}
              {/* Delete tag */}
              <button
                type="button"
                onClick={() => handleRemoveMediaItem(key, idx, fallbackValue)}
                className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-600 rounded-full flex items-center justify-center text-white hover:bg-red-500 transition-all shadow-md cursor-pointer z-10"
                title="রিমুভ করুন"
              >
                <X className="w-2.5 h-2.5" />
              </button>
            </div>
          );
        })}
        {/* Upload quick button in list */}
        <button
          type="button"
          onClick={() => {
            if (key === "introMedia") introFileInputRef.current?.click();
            else if (key === "finalMedia") finalFileInputRef.current?.click();
          }}
          className="w-12 h-12 bg-pink-500/10 hover:bg-pink-500/20 active:scale-95 border-2 border-dashed border-pink-500/30 rounded-lg flex flex-col items-center justify-center text-pink-400 gap-0.5 transition-all cursor-pointer"
          title="আরো ছবি যোগ করুন"
        >
          <Plus className="w-4 h-4" />
          <span className="text-[7px] font-black uppercase tracking-tighter">ADD</span>
        </button>
      </div>
    );
  };

  return (
    <div
      className="w-full max-w-xl bg-[#0e0711]/90 backdrop-blur-xl border border-pink-500/25 rounded-3xl p-5 sm:p-7 shadow-[0_0_55px_rgba(255,0,85,0.2)] flex flex-col gap-5.5 my-8"
      id="settings-container-box"
    >
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-pink-500/10 border border-pink-500/30 text-pink-400 text-xs font-bold tracking-wider uppercase mb-3">
          <Sparkles className="w-3.5 h-3.5 text-pink-400 animate-pulse" />
          3D Interactive Galaxy Studio
        </div>
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight bg-gradient-to-r from-pink-400 via-rose-300 to-purple-400 bg-clip-text text-transparent">
          ✨ আপনার ইচ্ছেমত সাজান
        </h2>
        <p className="text-xs text-gray-400 mt-1">
          একসাথে অনেকগুলো ছবি হাই-স্পিড কম্প্রেশন সহ আপলোড করুন এবং চমৎকার ৩ডি ছায়াপথ তৈরি করুন!
        </p>
      </div>

      {/* Form Fields */}
      <div className="flex flex-col gap-4 overflow-y-auto max-h-[62vh] pr-1.5 scrollbar-thin scrollbar-thumb-pink-600/30 scrollbar-track-transparent">
        
        {/* Title */}
        <div className="flex flex-col gap-1.5 bg-black/15 p-3.5 rounded-2xl border border-white/5">
          <label htmlFor="inpTitle" className="text-xs font-bold text-rose-300 tracking-wide flex justify-between items-center">
            <span>শুরুর বড় নাম (Main Title):</span>
            <span className="text-[10px] text-gray-400 italic">Default: Galaxy Love</span>
          </label>
          <input
            id="inpTitle"
            type="text"
            className="w-full px-3.5 py-2.5 bg-black/45 border border-pink-500/30 rounded-xl text-white text-sm focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500 transition-all placeholder-gray-600"
            value={localSettings.title}
            onChange={(e) => handleInputChange("title", e.target.value)}
            placeholder="যেমন: অনিন্দিতা, Galaxy Love"
          />
        </div>

        {/* Intro Media upload supporting multiple files */}
        <div className="flex flex-col gap-2 bg-black/15 p-3.5 rounded-2xl border border-white/5">
          <div className="text-xs font-bold text-rose-300 tracking-wide flex justify-between items-center">
            <span>১ম স্ক্রিনের ইমোজি বা ছবি অ্যালবাম (একসাথে অনেকগুলো ছবি দিন!):</span>
            <span className="text-[10px] text-gray-400 italic">কম্প্রেশন সহ ক্যারাউজেল তৈরি হবে</span>
          </div>
          
          <input
            id="inpIntroMedia"
            type="text"
            className="w-full px-3.5 py-2 bg-black/45 border border-pink-500/25 rounded-xl text-white text-xs font-mono focus:outline-none focus:border-pink-500 placeholder-gray-600"
            value={localSettings.introMedia}
            onChange={(e) => handleInputChange("introMedia", e.target.value)}
            placeholder="ইমোজি লিখুন বা ছবিগুলির লিংক দিন"
          />

          {/* Picture Previews block */}
          {renderMultiPreviews("introMedia", "🤍🐰")}

          {/* Multiple image upload instruction container */}
          <div className="flex gap-2 items-center justify-between">
            <button
              type="button"
              onClick={() => introFileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-3 py-2 bg-pink-500/10 hover:bg-pink-500/20 text-pink-400 font-bold rounded-xl border border-pink-500/25 text-[10px] transition-all cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              এখানে কয়েকটা ছবি একবারে সিলেক্ট করুন 📸
            </button>
            <span className="text-[9px] text-gray-500 font-mono">JPG / PNG Auto-optimized</span>
          </div>

          <input
            ref={introFileInputRef}
            type="file"
            accept="image/*"
            multiple // Allows selecting multiple image files simultaneously!
            className="hidden"
            onChange={(e) => handleMultipleFilesUpload(e, "introMedia")}
          />
        </div>

        {/* Center Name or Emoji Constellation */}
        <div className="flex flex-col gap-1.5 bg-black/15 p-3.5 rounded-2xl border border-white/5">
          <label htmlFor="inpCenterName" className="text-xs font-bold text-rose-300 tracking-wide flex justify-between items-center">
            <span>তারা দিয়ে তৈরি মাঝখানের অবয়ব (Constellation Shape):</span>
            <span className="text-[10px] text-gray-400 italic">Default: ❤️</span>
          </label>
          <input
            id="inpCenterName"
            type="text"
            className="w-full px-3.5 py-2.5 bg-black/45 border border-pink-500/30 rounded-xl text-white text-sm focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500 transition-all placeholder-gray-600"
            value={localSettings.centerName}
            onChange={(e) => handleInputChange("centerName", e.target.value)}
            placeholder="যেমন: ❤️, LOVE, প্রিয়তমা"
          />
          <p className="text-[10px] text-gray-400 leading-snug">
            💡 মাঝখানে দেওয়া এই পাঠ বা ইমোজি হাজার হাজার ঝিলমিল ঝিলমিল ৩ডি তারার তারামণ্ডল আকারে চমৎকারভাবে জ্বলজ্বল করবে!
          </p>
        </div>

        {/* Orbit Words */}
        <div className="flex flex-col gap-1.5 bg-black/15 p-3.5 rounded-2xl border border-white/5">
          <label htmlFor="inpOrbitText" className="text-xs font-bold text-rose-300 tracking-wide flex justify-between items-center">
            <span>৩ডি কক্ষপথে ঘূর্ণায়মান নামগুচ্ছ ( orbiting phrases - কমা দিয়ে):</span>
            <span className="text-[10px] text-gray-400 italic">হাত দিয়ে ঘুরিয়েও লাড়ানো যাবে!</span>
          </label>
          <input
            id="inpOrbitText"
            type="text"
            className="w-full px-3.5 py-2.5 bg-black/45 border border-pink-500/30 rounded-xl text-white text-sm focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500 transition-all placeholder-gray-600"
            value={localSettings.orbitText}
            onChange={(e) => handleInputChange("orbitText", e.target.value)}
            placeholder="কমা দিয়ে লিখুন যেমন: TE AMO, MY LOVE, FOREVER, অনিন্দিতা, তুমি আমার"
          />
        </div>

        {/* Color Theme Selector */}
        <div className="flex flex-col gap-2.5 bg-black/15 p-3.5 rounded-2xl border border-white/5">
          <div className="text-xs font-bold text-rose-300 tracking-wide flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-pink-400" />
            ছায়াপথ কালার থিম নির্বাচন করুন (Galaxy Color Theme):
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            {themeList.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => handleInputChange("galaxyTheme", t.value)}
                className={`py-2 px-1 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  (localSettings.galaxyTheme || "pink") === t.value
                    ? "bg-pink-950/20 border-pink-500/60 shadow-[0_0_10px_rgba(255,0,85,0.2)]"
                    : "bg-black/35 border-white/5 hover:border-pink-500/20"
                }`}
              >
                <div className={`w-3.5 h-3.5 rounded-full ${t.colorClass} shadow-md ${t.glowClass} animate-pulse`} />
                <span className="text-[10px] font-semibold text-gray-200">{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Background Space Image */}
        <div className="flex flex-col gap-2.5 bg-black/15 p-3.5 rounded-2xl border border-white/5">
          <div className="text-xs font-bold text-rose-300 tracking-wide flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5 text-pink-400" />
              ব্যাকগ্রাউন্ড রোমান্টিক ছবি দিন (Optional background image):
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <input
              id="inpBgImage"
              type="text"
              className="w-full px-3.5 py-2.5 bg-black/45 border border-pink-500/20 rounded-xl text-white text-xs font-mono focus:outline-none focus:border-pink-500 placeholder-gray-600"
              value={localSettings.bgImage || ""}
              onChange={(e) => handleInputChange("bgImage", e.target.value)}
              placeholder="যেকোনো ফটোর লিংক এখানে দিন (URL)"
            />

            {/* Helper upload / presets */}
            <div className="flex flex-wrap gap-2 items-center">
              <button
                type="button"
                onClick={() => bgFileInputRef.current?.click()}
                className="flex items-center gap-1 px-2.5 py-1 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 font-bold rounded-lg border border-purple-500/20 text-[9px] cursor-pointer"
              >
                <Upload className="w-2.5 h-2.5" />
                ছবি আপলোড করুন 📁
              </button>
              
              {preconfiguredBgImages.slice(1).map((bg) => (
                <button
                  key={bg.name}
                  type="button"
                  onClick={() => handleInputChange("bgImage", bg.url)}
                  className={`px-2 py-1 rounded-lg border text-[9px] font-bold transition-all ${
                    localSettings.bgImage === bg.url
                      ? "bg-pink-500/20 border-pink-500 hover:bg-pink-500/25 text-pink-300"
                      : "bg-black/45 border-white/5 hover:border-white/10 text-gray-400"
                  }`}
                >
                  {bg.name} 🌌
                </button>
              ))}

              {localSettings.bgImage && (
                <button
                  type="button"
                  onClick={() => handleInputChange("bgImage", "")}
                  className="px-2 py-1 text-red-400 border border-red-500/20 bg-red-500/10 rounded-lg text-[9px] hover:bg-red-500/20"
                >
                  রিমুভ করুন 🗑️
                </button>
              )}
            </div>

            <input
              ref={bgFileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleSingleImageUpload(e, "bgImage")}
            />
          </div>
        </div>

        {/* Star Density Selection */}
        <div className="flex flex-col gap-2 bg-black/15 p-3.5 rounded-2xl border border-white/5">
          <div className="text-xs font-bold text-rose-300 tracking-wide flex justify-between items-center">
            <span>গ্যালাক্সির তারার ঘনত্ব (Star Density Level):</span>
            <span className="text-[10px] text-gray-400 italic">Default: Super (1200)</span>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {[450, 850, 1200, 1650].map((density) => (
              <button
                key={density}
                type="button"
                onClick={() => handleInputChange("starDensity", density)}
                className={`py-1.5 px-0.5 rounded-xl border text-[10px] font-bold transition-all cursor-pointer ${
                  (localSettings.starDensity || 1200) === density
                    ? "bg-pink-500/20 border-pink-500 text-pink-300 shadow-inner"
                    : "bg-black/35 border-white/5 text-gray-400 hover:text-gray-300"
                }`}
              >
                {density === 450 && "Normal 🌌"}
                {density === 850 && "Cozy Sparkle ✨"}
                {density === 1200 && "Super 👾"}
                {density === 1650 && "Universe 🚀"}
              </button>
            ))}
          </div>
        </div>

        {/* Timer */}
        <div className="flex flex-col gap-1.5 bg-black/15 p-3.5 rounded-2xl border border-white/5">
          <label htmlFor="inpTimer" className="text-xs font-bold text-rose-300 tracking-wide flex justify-between items-center">
            <span>অ্যানিমেশন কতক্ষণ চলবে? (Timer duration - in seconds):</span>
            <span className="text-[10px] text-gray-400 italic">Default: 12</span>
          </label>
          <input
            id="inpTimer"
            type="number"
            min="3"
            max="120"
            className="w-full px-3.5 py-2.5 bg-black/45 border border-pink-500/30 rounded-xl text-white text-sm focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500 transition-all placeholder-gray-600"
            value={localSettings.timer || ""}
            onChange={(e) => handleInputChange("timer", parseInt(e.target.value) || 0)}
            placeholder="কত সেকেন্ড অ্যানিমেশন চলবে (যেমন: 12)"
          />
        </div>

        {/* Final Media with multiple uploads support */}
        <div className="flex flex-col gap-2 bg-black/15 p-3.5 rounded-2xl border border-white/5">
          <div className="text-xs font-bold text-rose-300 tracking-wide flex justify-between items-center">
            <span>শেষ স্ক্রিনের ইমোজি বা ছবি অ্যালবাম (একসাথে অনেকগুলো ছবি দিন!):</span>
            <span className="text-[10px] text-gray-400 italic">শেষ স্ক্রিনে ক্যারাউজেল আকারে দেখাবে</span>
          </div>

          <input
            id="inpFinalMedia"
            type="text"
            className="w-full px-3.5 py-2 bg-black/45 border border-pink-500/25 rounded-xl text-white text-xs font-mono focus:outline-none focus:border-pink-500 placeholder-gray-600"
            value={localSettings.finalMedia}
            onChange={(e) => handleInputChange("finalMedia", e.target.value)}
            placeholder="ইমোজি লিখুন বা ছবির লিংক দিন"
          />

          {/* Picture Previews block */}
          {renderMultiPreviews("finalMedia", "🕷️🎀")}

          <div className="flex gap-2 items-center justify-between">
            <button
              type="button"
              onClick={() => finalFileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-3 py-2 bg-pink-500/10 hover:bg-pink-500/20 text-pink-400 font-bold rounded-xl border border-pink-500/25 text-[10px] transition-all cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              এখানে শেষ স্ক্রিনের ছবিগুলি সিলেক্ট করুন 📸
            </button>
            <span className="text-[9px] text-gray-500 font-mono">JPG / PNG Auto-optimized</span>
          </div>

          <input
            ref={finalFileInputRef}
            type="file"
            accept="image/*"
            multiple // Multiple support
            className="hidden"
            onChange={(e) => handleMultipleFilesUpload(e, "finalMedia")}
          />
        </div>

        {/* Final Heading */}
        <div className="flex flex-col gap-1.5 bg-black/15 p-3.5 rounded-2xl border border-white/5">
          <label htmlFor="inpFinalHeading" className="text-xs font-bold text-rose-300 tracking-wide flex justify-between items-center">
            <span>শেষের অনুভূতি বড় ক্যাপশন (Final Big Heading):</span>
            <span className="text-[10px] text-gray-400 italic">Default: Me Encantas</span>
          </label>
          <input
            id="inpFinalHeading"
            type="text"
            className="w-full px-3.5 py-2.5 bg-black/45 border border-pink-500/30 rounded-xl text-white text-sm focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500 transition-all placeholder-gray-600"
            value={localSettings.finalHeading}
            onChange={(e) => handleInputChange("finalHeading", e.target.value)}
            placeholder="যেমন: Me Encantas, তুমি খুব স্পেশাল!"
          />
        </div>

        {/* Final Caption */}
        <div className="flex flex-col gap-1.5 bg-black/15 p-3.5 rounded-2xl border border-white/5">
          <label htmlFor="inpFinalCaption" className="text-xs font-bold text-rose-300 tracking-wide flex justify-between items-center">
            <span>শেষের লাভ মেসেজ (Final Romantic Love Message):</span>
            <span className="text-[10px] text-gray-400 italic">Default: Si pudiera...</span>
          </label>
          <textarea
            id="inpFinalCaption"
            rows={3}
            className="w-full px-3.5 py-2.5 bg-black/45 border border-pink-500/30 rounded-xl text-white text-sm focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500 transition-all placeholder-gray-600 resize-none"
            value={localSettings.finalCaption}
            onChange={(e) => handleInputChange("finalCaption", e.target.value)}
            placeholder="আপনার প্রিয়জনের জন্য সুন্দর রোমান্টিক মনের কথাগুলো লিখতে পারেন।"
          />
        </div>
      </div>

      {/* Buttons Block */}
      <div className="flex flex-col gap-3 mt-2">
        {/* Test Button */}
        <button
          onClick={onTest}
          id="btn-test-preview"
          className="flex items-center justify-center gap-2 w-full py-3.5 bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white font-bold rounded-2.5xl shadow-[0_0_20px_rgba(220,38,38,0.35)] hover:shadow-[0_0_25px_rgba(220,38,38,0.55)] transform hover:-translate-y-0.5 active:translate-y-0.5 transition-all text-sm group cursor-pointer"
        >
          <Eye className="w-4 h-4 transition-transform group-hover:scale-115" />
          ১. নিজে টেস্ট করুন 👁️🗨️
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* File Download Button */}
          <button
            onClick={onDownload}
            id="btn-download-html"
            className="flex items-center justify-center gap-2 py-3 bg-[#112d26] hover:bg-[#163a31] text-emerald-300 hover:text-emerald-200 border border-emerald-500/30 font-bold rounded-2xl shadow-[0_0_15px_rgba(16,185,129,0.1)] transition-all text-xs group cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 transition-transform group-hover:translate-y-0.5" />
            ২. ফাইল ডাউনলোড করুন 📥
          </button>

          {/* Share Link Button */}
          <button
            onClick={onCopyLink}
            id="btn-copy-link"
            className="flex items-center justify-center gap-2 py-3 bg-[#13283c] hover:bg-[#18344f] text-cyan-300 hover:text-cyan-200 border border-cyan-500/30 font-bold rounded-2xl shadow-[0_0_15px_rgba(6,182,212,0.1)] transition-all text-xs relative overflow-hidden group cursor-pointer"
          >
            <Link className="w-3.5 h-3.5 transition-transform group-hover:rotate-12" />
            <span>
              {isCopied ? "লিংক কপি হয়েছে! 🚀" : "৩. শেয়ারিং লিংক কপি 🔗"}
            </span>
          </button>
        </div>
      </div>

      <div className="flex gap-2 items-start text-[11px] text-gray-500 bg-black/25 p-3 rounded-xl border border-pink-500/10">
        <Info className="w-3.5 h-3.5 text-pink-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          আপনার কাস্টমাইজড লিংকটি প্রিয়জনকে কপি করে পাঠিয়ে দিন, তারা ওপেন করলে সরাসরি শুভেচ্ছা অ্যানিমেশন দেখতে পাবেন। অথবা অফলাইনে ব্যবহারের জন্য সম্পূর্ণ শুভেচ্ছা পত্রটি সিঙ্গেল ফাইল HTML হিসেবে ডাউনলোড করুন।
        </p>
      </div>
    </div>
  );
}
