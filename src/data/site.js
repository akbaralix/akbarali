// Sayt bo'ylab ishlatiladigan umumiy ma'lumotlar.
// Havolalar avval har bir sahifada alohida (va bir-biriga zid) yozilgan edi.
export const SITE_URL = "https://akbaralix.vercel.app";
export const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export const SOCIALS = {
  telegram: { label: "Telegram", handle: "@akbaral1", url: "https://t.me/akbaral1" },
  instagram: {
    label: "Instagram",
    handle: "@akbarali.t7",
    url: "https://instagram.com/akbarali.t7",
  },
  github: {
    label: "GitHub",
    handle: "github.com/akbaralix",
    url: "https://github.com/akbaralix",
  },
  linkedin: {
    label: "LinkedIn",
    handle: "in/akbaralix",
    url: "https://linkedin.com/in/akbaralix",
  },
};

export const NAV_LINKS = [
  { to: "/", label: "Bosh sahifa", end: true },
  { to: "/haqimda", label: "Men haqimda" },
  { to: "/loyihalar", label: "Loyihalar" },
  { to: "/blog", label: "Blog" },
  { to: "/aloqa", label: "Aloqa" },
];
