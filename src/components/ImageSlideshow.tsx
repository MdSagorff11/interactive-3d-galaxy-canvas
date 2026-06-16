/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";

interface ImageSlideshowProps {
  mediaString: string;
  className?: string;
  iconClassName?: string;
}

export default function ImageSlideshow({ mediaString, className = "", iconClassName = "" }: ImageSlideshowProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Split media by separator ';;;' which denotes multiple custom uploaded photos
  const items = mediaString
    ? mediaString.split(";;;").map((item) => item.trim()).filter(Boolean)
    : ["🤍🐰"];

  useEffect(() => {
    if (items.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length);
    }, 2800); // cycle every 2.8s

    return () => clearInterval(interval);
  }, [items.length]);

  const currentItem = items[currentIndex] || "🤍🐰";

  // Check if string is an image URL or Base64 data
  const isImage =
    currentItem.startsWith("http") ||
    currentItem.startsWith("/") ||
    currentItem.startsWith("data:image");

  if (isImage) {
    return (
      <div className={`relative overflow-hidden flex items-center justify-center transition-all duration-700 ${className}`}>
        {/* Slideshow of images */}
        {items.map((url, idx) => (
          <img
            key={idx}
            src={url}
            alt={`Memory Slide ${idx + 1}`}
            className={`absolute inset-0 w-full h-full object-cover rounded-2xl transition-opacity duration-1000 ${
              idx === currentIndex ? "opacity-100 z-10 scale-100" : "opacity-0 z-0 scale-95"
            }`}
            referrerPolicy="no-referrer"
          />
        ))}
        {/* Helper pagination dots for multiple uploaded images */}
        {items.length > 1 && (
          <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 flex gap-1 z-20 bg-black/40 px-2 py-0.5 rounded-full backdrop-blur-sm">
            {items.map((_, idx) => (
              <span
                key={idx}
                className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                  idx === currentIndex ? "bg-pink-400 w-2.5" : "bg-gray-600"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  // Fallback to emoji rendering
  return (
    <div className={`flex items-center justify-center overflow-hidden h-full ${iconClassName}`}>
      <span className="text-5xl md:text-6xl select-none filter drop-shadow-[0_0_12px_rgba(255,0,85,0.6)] animate-bounce inline-block">
        {currentItem}
      </span>
    </div>
  );
}
