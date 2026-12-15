/* Thẻ "Other projects" ở trang project: bấm vào thì ảnh phóng ra đúng khung
   hero của trang đích rồi mới chuyển trang (cùng hiệu ứng với trang chủ). */
import { expandToCase } from "./expand-to-case.js";

const dir = "/assets/case-study/";
const HERO = {
  "/work/egg-01": { src: dir + "egg-01/01-hero.jpg", w: 1920, h: 1860, full: true },
  "/work/rmit25": { src: dir + "rmit25/01-hero.jpg", w: 1920, h: 1080 },
  "/work/viet-co-truyen": { src: dir + "viet-co-truyen/00-hero-hd.jpg", w: 3840, h: 2050 },
  "/work/tadatelier": { src: dir + "tad/01-hero.jpg", w: 2560, h: 1631 },
  "/work/vibe": { src: dir + "vibe/00-hero-stage-hd.jpg", w: 3680, h: 2070 },
  "/work/tuoi-hong-28": { src: dir + "tuoi-hong-28/01-hero.jpg", w: 1920, h: 1280 },
  "/work/vore": { src: dir + "vore/01-hero.jpg", w: 2560, h: 1440 }
};

const cards = document.querySelectorAll(".others a.card");
if (cards.length) {
  const gsapReady = window.gsap ? Promise.resolve() : new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js";
    s.onload = s.onerror = resolve;
    document.head.appendChild(s);
  });

  cards.forEach((card) => {
    const href = card.getAttribute("href");
    const hero = HERO[href];
    const img = card.querySelector("img");
    if (!hero || !img) return;
    // Tải trước ảnh hero khi rê chuột, để lúc phóng không bị chờ.
    card.addEventListener("pointerenter", () => { new Image().src = hero.src; }, { once: true });
    card.addEventListener("click", (e) => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      gsapReady.then(() => {
        const box = card.querySelector(".media") || img;
        const cursor = document.querySelector(".cursor");
        if (cursor) cursor.style.opacity = "0";
        expandToCase({
          href,
          rect: box.getBoundingClientRect(),
          radius: getComputedStyle(box).borderRadius,
          lowSrc: img.currentSrc || img.src,
          heroSrc: hero.src,
          heroW: hero.w,
          heroH: hero.h,
          heroFull: !!hero.full,
          sourceEl: box,
          onRestore: () => { if (cursor) cursor.style.opacity = ""; }
        });
      });
    });
  });
}
