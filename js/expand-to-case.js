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
  // Mọi trang đều có thanh cuộn như nhau, nên hero trang project rộng
  // innerWidth trừ bề rộng thanh cuộn. Đo bằng div tạm thay vì lấy
  // clientWidth trang hiện tại, để vẫn đúng khi trang nguồn không cuộn.
  // Lệch vài px là crossfade chuyển trang lộ ra thành nháy.
  const vw = expandToCase.pageWidth();
  const vh = window.innerHeight;
  const hw = opts.heroW || 1920;
  const hh = opts.heroH || 1080;
  // Không làm tròn: hero height:auto ra số lẻ (vd 543.46), lệch 1px cũng thấy.
  // ≤800px hero full (EGG:01) về height:auto (egg-01.css), nên đích theo tỉ lệ ảnh
  const targetH = (opts.heroFull && vw > 800) ? Math.min(vh, hh) : vw * hh / hw;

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
  const r0 = parseFloat(opts.radius) || 6;
  const dur = reduce ? 0 : (opts.duration || 0.75);
  const ease = opts.ease || "expo.inOut";

  // opts.pose (trang chủ): thẻ đang nghiêng trong vòng 3D. Lớp phủ bắt đầu
  // ở khung "phẳng" của thẻ nhưng xoay sẵn đúng góc hiện tại quanh tâm vòng
  // (cùng phối cảnh), nên trông y hệt thẻ; rồi MỘT chuyển động vừa xoay về
  // 0 vừa phóng ra hero. Tâm xoay giữ cố định trên màn hình (tính lại theo
  // khung mỗi khung hình), nên đường đi liền mạch.
  const pose = opts.pose;
  overlay.style.transformStyle = "flat";
  const s = { l: r.left, t: r.top, w: r.width, h: r.height, br: r0, p: 1 };
  function apply() {
    overlay.style.left = s.l + "px";
    overlay.style.top = s.t + "px";
    overlay.style.width = s.w + "px";
    overlay.style.height = s.h + "px";
    overlay.style.borderRadius = s.br + "px";
    if (pose) {
      overlay.style.transformOrigin = (pose.cx - s.l) + "px " + (pose.cy - s.t) + "px";
      overlay.style.transform = s.p > 0.0005
        ? "perspective(" + pose.perspective + "px) rotateX(" + pose.rx * s.p + "deg) rotateY(" + pose.ry * s.p +
          "deg) rotateZ(" + pose.rz * s.p + "deg) rotateY(" + pose.rel * s.p + "deg)"
        : "none";
    }
  }
  apply();

  const expanded = new Promise((resolve) => {
    gsap.to(s, { l: 0, t: 0, w: vw, h: targetH, br: 0, p: 0, duration: dur, ease: ease,
      onUpdate: apply, onComplete: () => { apply(); resolve(); } });
  });

  try { sessionStorage.setItem("cs-enter", "1"); } catch (e) {}

  Promise.all([expanded, heroShown]).then(() => {
    requestAnimationFrame(() => requestAnimationFrame(() => { location.href = opts.href; }));
  });
}

// Bề rộng nội dung của một trang có thanh cuộn: innerWidth trừ thanh cuộn
// (0 với thanh cuộn overlay trên Mac/mobile). Dùng chung với js/work-new.js.
expandToCase.pageWidth = window.pageWidthWithScrollbar = function () {
  const d = document.createElement("div");
  d.style.cssText = "position:absolute;top:-9999px;left:0;width:100px;height:100px;overflow:scroll;visibility:hidden";
  const c = d.appendChild(document.createElement("div")); // đo số lẻ, clientWidth làm tròn
  document.body.appendChild(d);
  const sb = 100 - c.getBoundingClientRect().width;
  d.remove();
  return window.innerWidth - sb;
};

// Bấm Back: trang trả về từ bfcache với overlay còn phủ màn hình.
window.addEventListener("pageshow", (e) => {
  if (!e.persisted) return;
  document.querySelectorAll(".wn-expand").forEach((el) => el.remove());
  if (expandToCase.restore) expandToCase.restore();
  expandToCase.busy = false;
});
