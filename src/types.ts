/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface GalaxySettings {
  title: string;
  introMedia: string; // emojis or image URL
  centerName: string; // word or emoji
  orbitText: string;  // comma-separated words
  timer: number;       // seconds
  finalMedia: string; // emojis or image URL
  finalHeading: string;
  finalCaption: string;
  galaxyTheme?: string; // "pink" | "purple" | "blue" | "gold" | "emerald"
  bgImage?: string;     // optional romantic background image URL
  starDensity?: number; // 400 | 800 | 1200 | 1600
}

export const DEFAULT_SETTINGS: GalaxySettings = {
  title: "Galaxy Love",
  introMedia: "🤍🐰",
  centerName: "❤️",
  orbitText: "AMOR ETERNO, TE AMO, INFINITO, FOREVER, MY HOPE, VALENTINE",
  timer: 12,
  finalMedia: "🕷️🎀",
  finalHeading: "Me Encantas",
  finalCaption: "Si pudiera elegir un lugar seguro, seria a tu lado.",
  galaxyTheme: "pink",
  bgImage: "",
  starDensity: 1200,
};
