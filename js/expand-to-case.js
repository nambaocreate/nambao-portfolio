/* Hiệu ứng mở case study từ trang chủ, cùng kiểu với trang Work
   (js/work-new.js, expandToCaseStudy): ảnh được bấm phóng từ đúng khung
   của nó ra khung hero của trang project, ảnh hero nét crossfade lên khi
   tải xong, chỉ chuyển trang khi cả hiệu ứng xong VÀ ảnh hero đã sẵn,
   nên trang đích trùng khít, không nháy.
   Đích: hero full màn (EGG:01, 100vh cover) thì vw x min(vh, cao ảnh);
   hero thường (height auto) thì đúng tỉ lệ gốc vw x vw*h/w. */
export function expandToCase(opts) {
  const gsap = window.gsap;
  if (!gsap) { location.href = opts.href; return; }
  if (expandToCase.busy) return;
  expandToCase.busy = true;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Trang hero full màn (EGG:01) ẩn thanh cuộn nên hero rộng đúng
  // innerWidth; trang hero thường còn thanh cuộn nên hero = clientWidth.
  const vw = opts.heroFull ? window.innerWidth : (document.documentElement.clientWidth || window.innerWidth);
  const vh = window.innerHeight;
  const hw = opts.heroW || 1920;
  const hh = opts.heroH || 1080;
  const targetH = opts.heroFull ? Math.min(vh, hh) : Math.round(vw * hh / hw);

  const overlay = document.createElement("div");
  overlay.className = "wn-expand";
  overlay.setAttribute("aria-hidden", "true");
  const low = new Image();
  low.alt = "";
  low.src = opts.lowSrc;
  const high = new Image();
  high.alt = "";
  high.className = "wn-expand-hi";
  overlay.appendChild(low);
  overlay.appendChild(high);
  document.body.appendChild(overlay);
  // Thẻ gốc đã nằm phẳng đúng chỗ lớp phủ: ẩn nó đi để chỉ còn một ảnh.
  if (opts.sourceEl) opts.sourceEl.style.visibility = "hidden";
  expandToCase.restore = () => {
    if (opts.sourceEl) opts.sourceEl.style.visibility = "";
    if (typeof opts.onRestore === "function") opts.onRestore();
  };

  const heroShown = new Promise((resolve) => {
    let done = false;
    const fin = () => { if (!done) { done = true; resolve(); } };
    high.onload = () => {
      const d = high.decode ? high.decode() : Promise.resolve();
      d.then(() => gsap.to(high, { opacity: 1, duration: reduce ? 0 : 0.3, ease: "power1.out", onComplete: fin }), fin);
    };
    high.onerror = fin;
    high.src = opts.heroSrc || opts.lowSrc;
    setTimeout(fin, 8000);
  });

  const r = opts.rect || { left: vw / 2 - 200, top: vh / 2 - 150, width: 400, height: 300 };
  gsap.set(overlay, { left: r.left, top: r.top, width: r.width, height: r.height, borderRadius: opts.radius || "6px" });

  const expanded = new Promise((resolve) => {
    // Mặc định như trang Work (0.75s expo.inOut). Trang chủ truyền
    // duration/ease riêng để ảnh bung ra ngay, không đứng ở cỡ nhỏ.
    gsap.to(overlay, { left: 0, top: 0, width: vw, height: targetH, borderRadius: 0,
      duration: reduce ? 0 : (opts.duration || 0.75), ease: opts.ease || "expo.inOut", onComplete: resolve });
  });

  try { sessionStorage.setItem("cs-enter", "1"); } catch (e) {}

  Promise.all([expanded, heroShown]).then(() => {
    requestAnimationFrame(() => requestAnimationFrame(() => { location.href = opts.href; }));
  });
}

// Bấm Back: trang trả về từ bfcache với overlay còn phủ màn hình.
window.addEventListener("pageshow", (e) => {
  if (!e.persisted) return;
  document.querySelectorAll(".wn-expand").forEach((el) => el.remove());
  if (expandToCase.restore) expandToCase.restore();
  expandToCase.busy = false;
});
