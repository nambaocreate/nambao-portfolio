// Case study page — JS dùng chung cho các trang case study mới
// (Việt Cổ Truyện, VIBE, Tad.atelier...), tách ra từ EGG:01
// (js/egg-01.js) để motion và component nhất quán với trang
// EGG:01 đã hoàn thành: Lenis smooth scroll, tách chữ theo
// dòng + reveal theo data-reveal, slider strip, lightbox,
// nav trắng/đen theo vị trí cuộn.
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Lenis smooth scroll ---------- */
  var lenis = null;
  if (!reduceMotion && window.Lenis) {
    lenis = new Lenis({ lerp: 0.09 });
    window.__csLenis = lenis;
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }

  /* ---------- Claude: tách chữ theo dòng + reveal ---------- */
  document.documentElement.classList.add("js");

  var splitLines = function (el) {
    var text = el.dataset.src != null ? el.dataset.src : el.textContent.trim();
    el.dataset.src = text;
    el.innerHTML = text.split(/\s+/).map(function (w) {
      return '<span class="w">' + w + "</span>";
    }).join(" ");
    var lines = [];
    var top = null;
    el.querySelectorAll(".w").forEach(function (w) {
      if (w.offsetTop !== top) { lines.push([]); top = w.offsetTop; }
      lines[lines.length - 1].push(w.textContent);
    });
    el.innerHTML = lines.map(function (l, i) {
      return '<span class="ln"><span style="--i:' + i + '">' + l.join(" ") + "</span></span>";
    }).join("");
  };

  var texts = Array.prototype.slice.call(document.querySelectorAll('[data-reveal="text"]'));
  var run = function () { texts.forEach(splitLines); };

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
    run();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -12% 0px" });
    document.querySelectorAll("[data-reveal]").forEach(function (el) { io.observe(el); });

    var w = window.innerWidth, t;
    window.addEventListener("resize", function () {
      clearTimeout(t);
      t = setTimeout(function () { if (window.innerWidth !== w) { w = window.innerWidth; run(); } }, 200);
    });
  });

  /* ---------- Site: nav trắng trên hero, đen khi cuộn qua hero ----------
     Như js/case-study.js (navMode). Nav cố định trên cùng (xem
     css/case-study.css .cs-hero .nav). Đáy hero vừa qua đáy nav
     (70px) thì nav đen, còn không thì nav trắng. */
  (function navMode() {
    var navEl = document.querySelector(".cs-nav");
    var hero = document.getElementById("cs-hero");
    if (!navEl || !hero) return;
    var ticking = false;
    function update() {
      ticking = false;
      var past = hero.getBoundingClientRect().bottom <= 70;
      navEl.classList.toggle("cs-nav--dark", past);
    }
    function onScroll() {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
  })();

  /* ---------- Site: slider strip (mục 01 Visual language) ----------
     Claude để strip là layout tĩnh (3 ảnh xếp ngang, overflow hidden)
     nên bấm Previous/Next hay kéo đều không làm gì. Thêm slider:
     bấm Previous/Next hoặc kéo ngang để trượt, counter 1/3 cập nhật
     theo vị trí. Kéo thì không mở lightbox (phân biệt click và drag). */
  (function stripSlider() {
    var strips = document.querySelectorAll(".cs-page .strip");
    if (!strips.length) return;
    strips.forEach(function (strip) {
      var clip = strip.querySelector(".flow--clip");
      var track = strip.querySelector(".flow");
      var items = Array.prototype.slice.call(track.querySelectorAll(".media"));
      if (!clip || !track || items.length < 2) return;
      var cap = strip.querySelector(".strip__cap");
      var countEl = cap ? cap.querySelector("span:first-child") : null;
      var navEl = cap ? cap.querySelector("span:last-child") : null;
      var total = items.length;
      var index = 0;
      var dragging = false;
      var dragMoved = false;
      var startX = 0, startTx = 0, curTx = 0;

      // Tách "Previous / Next" thành hai nút bấm riêng.
      var prevBtn = null, nextBtn = null;
      if (navEl) {
        navEl.innerHTML = '<span class="strip__prev">Previous</span> / <span class="strip__next">Next</span>';
        prevBtn = navEl.querySelector(".strip__prev");
        nextBtn = navEl.querySelector(".strip__next");
      }

      // Quãng trượt tối đa: bề rộng nội dung tràn của track trừ đi khung
      // nhìn thấy. Dùng scrollWidth nên đúng cả khi ảnh xếp theo lưới
      // 1840 (desktop) lẫn cột ngang 80% (mobile), và ảnh cuối dừng
      // đúng mép phải khung, không bị crop.
      function maxScroll() {
        var sw = track.scrollWidth - clip.clientWidth;
        var maxRight = 0;
        items.forEach(function (m) {
          var cs = getComputedStyle(m);
          var x = parseFloat(cs.getPropertyValue("--x")) || 0;
          var w = parseFloat(cs.getPropertyValue("--w")) || 0;
          if (x + w > maxRight) maxRight = x + w;
        });
        var geo = Math.max(0, maxRight - 1840) / 1840 * clip.clientWidth;
        return Math.max(0, sw, geo);
      }
      // Mỗi lần bấm qua đúng một ảnh: các điểm dừng là mép trái của
      // từng ảnh (ảnh có thể khác bề ngang), không vượt quá quãng trượt
      // tối đa. Ảnh cuối đã nằm trong khung thì gộp thành điểm dừng cuối.
      function stops() {
        var max = maxScroll();
        var base = track.getBoundingClientRect().left;
        var out = [];
        items.forEach(function (m) {
          var off = Math.min(m.getBoundingClientRect().left - base, max);
          if (!out.length || off - out[out.length - 1] > 1) out.push(off);
        });
        if (max - out[out.length - 1] > 1) out.push(max);
        return out;
      }
      function txFor(i) { var st = stops(); return -st[Math.min(i, st.length - 1)]; }
      function render(animate) {
        total = stops().length;
        if (index > total - 1) index = total - 1;
        curTx = txFor(index);
        track.style.transition = animate === false ? "none" : "";
        track.style.transform = "translateX(" + curTx + "px)";
        if (countEl) countEl.textContent = (index + 1) + " / " + total;
        if (prevBtn) prevBtn.classList.toggle("is-off", index <= 0);
        if (nextBtn) nextBtn.classList.toggle("is-off", index >= total - 1);
        updateArrow();
      }
      function goTo(i) {
        index = Math.max(0, Math.min(total - 1, i));
        render(true);
      }
      if (prevBtn) prevBtn.addEventListener("click", function () { goTo(index - 1); });
      if (nextBtn) nextBtn.addEventListener("click", function () { goTo(index + 1); });

      // Mũi tên sang phải ở nửa phải khung: dùng chung con trỏ của site
      // (đĩa 120px), hiện mũi tên thay cho chữ "View" để chỉ còn một
      // con trỏ duy nhất. Bấm thì qua từng ảnh một. Chỉ có trên
      // chuột (fine pointer); cảm ứng vẫn kéo hoặc bấm Previous/Next.
      var cursorEl = document.querySelector(".cursor");
      var arrowNext = false, arrowPrev = false;
      var overImg = false;
      items.forEach(function (m) {
        var im = m.querySelector("img");
        if (!im) return;
        im.addEventListener("mouseenter", function () { overImg = true; updateArrow(); });
        im.addEventListener("mouseleave", function () { overImg = false; updateArrow(); });
      });
      function isInNextZone(e) {
        var r = clip.getBoundingClientRect();
        return e.clientX > r.left + r.width * 0.65 &&
          e.clientY >= r.top && e.clientY <= r.bottom;
      }
      function isInPrevZone(e) {
        var r = clip.getBoundingClientRect();
        return e.clientX < r.left + r.width * 0.35 &&
          e.clientY >= r.top && e.clientY <= r.bottom;
      }
      function updateArrow() {
        if (!cursorEl || !finePointer) return;
        var showNext = arrowNext && index < total - 1 && !dragging;
        var showPrev = arrowPrev && index > 0 && !dragging;
        cursorEl.classList.remove("cursor--next", "cursor--prev");
        if (showNext) {
          cursorEl.classList.remove("cursor--view");
          cursorEl.classList.add("cursor--next");
        } else if (showPrev) {
          cursorEl.classList.remove("cursor--view");
          cursorEl.classList.add("cursor--prev");
        } else if (overImg) {
          cursorEl.classList.add("cursor--view");
        }
      }
      if (finePointer && cursorEl) {
        clip.addEventListener("mousemove", function (e) {
          arrowNext = isInNextZone(e);
          arrowPrev = isInPrevZone(e);
          updateArrow();
        });
        clip.addEventListener("mouseleave", function () {
          arrowNext = false;
          arrowPrev = false;
          updateArrow();
        });
        // Bấm nửa phải thì qua ảnh kế, bấm nửa trái thì về ảnh trước, không mở lightbox. Nghe ở capture để chặn
        // trước handler mở lightbox trên ảnh.
        clip.addEventListener("click", function (e) {
          if (dragMoved) return;
          if (isInNextZone(e) && index < total - 1) {
            e.stopPropagation();
            e.preventDefault();
            goTo(index + 1);
          } else if (isInPrevZone(e) && index > 0) {
            e.stopPropagation();
            e.preventDefault();
            goTo(index - 1);
          }
        }, true);
      }

      // Kéo ngang (chuột + cảm ứng). Trong lúc kéo thì dừng Lenis để
      // trang không cuộn theo, và không mở lightbox khi thả chuột.
      // Nghe cả pointer events và mouse events cùng lúc, không chặn
      // lẫn nhau: trình duyệt giả lập có khi chỉ phát một loại.
      clip.style.touchAction = "pan-y";
      clip.style.cursor = "grab";
      function dragStart(x) {
        dragging = true; dragMoved = false;
        startX = x; startTx = curTx;
        track.style.transition = "none";
        updateArrow();
        if (window.__csLenis) window.__csLenis.stop();
      }
      function dragMove(x) {
        if (!dragging) return;
        var dx = x - startX;
        if (Math.abs(dx) > 4) dragMoved = true;
        var next = startTx + dx;
        var max = maxScroll();
        if (next > 0) next = next * 0.3;
        if (next < -max) next = -max + (next + max) * 0.3;
        curTx = next;
        track.style.transform = "translateX(" + next + "px)";
      }
      function dragEnd() {
        if (!dragging) return;
        dragging = false;
        if (window.__csLenis) window.__csLenis.start();
        updateArrow();
        if (dragMoved) {
          var st = stops(), best = 0;
          st.forEach(function (v, i) { if (Math.abs(v + curTx) < Math.abs(st[best] + curTx)) best = i; });
          goTo(best);
          // Chặn click mở lightbox ngay sau khi kéo xong.
          var block = function (ev) { ev.stopPropagation(); ev.preventDefault(); };
          clip.addEventListener("click", block, true);
          setTimeout(function () { clip.removeEventListener("click", block, true); }, 60);
        } else {
          render(true);
        }
      }
      clip.addEventListener("pointerdown", function (e) { dragStart(e.clientX); });
      clip.addEventListener("mousedown", function (e) {
        dragStart(e.clientX);
        e.preventDefault();
      });
      // Move/up nghe ở window (không dùng setPointerCapture): dù con trỏ
      // đi đâu thì window vẫn bắt được, kể cả khi trình duyệt giả lập
      // không phát pointer events đúng chuẩn.
      window.addEventListener("pointermove", function (e) { dragMove(e.clientX); });
      window.addEventListener("pointerup", dragEnd);
      window.addEventListener("pointercancel", dragEnd);
      window.addEventListener("mousemove", function (e) { dragMove(e.clientX); });
      window.addEventListener("mouseup", dragEnd);
      // Chặn kéo ảnh gốc của trình duyệt (native image drag) trên strip.
      items.forEach(function (m) {
        var im = m.querySelector("img");
        if (im) im.addEventListener("dragstart", function (e) { e.preventDefault(); });
      });

      window.addEventListener("resize", function () { render(false); });
      render(false);
    });
  })();

  /* ---------- Site: lightbox xem ảnh lớn ----------
     Bấm bất kỳ ảnh nào trong trang (hero + mọi ảnh nội dung) thì mở
     pop up xem ảnh đó ở độ phân giải đầy đủ. Không tính ảnh ở mục
     Other projects: đó là link sang dự án khác, bấm vào vẫn chuyển
     trang như cũ. Tái dùng đúng lightbox của site (xem
     js/case-study.js): nền tối 0.94, ảnh object-fit contain, nút
     Close, mũi tên hai bên, số thứ tự, caption. */
  (function lightbox() {
    var imgs = Array.prototype.slice.call(
      document.querySelectorAll(".cs-hero-img, .cs-page .media img")
    ).filter(function (img) { return !img.closest(".others a"); });
    if (!imgs.length) return;
    var total = imgs.length;

    function captionOf(img) {
      var fig = img.closest("figure");
      var cap = fig ? fig.querySelector("figcaption") : null;
      if (cap && cap.textContent) return cap.textContent;
      return img.alt || "";
    }

    var box = document.createElement("div");
    box.className = "cs-lightbox";
    box.setAttribute("hidden", "");
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Xem ảnh lớn");
    box.innerHTML =
      '<div class="cs-lightbox-frame"><img alt=""></div>' +
      '<button type="button" class="cs-lightbox-close">Close</button>' +
      '<button type="button" class="cs-lightbox-prev" aria-label="Ảnh trước">‹</button>' +
      '<button type="button" class="cs-lightbox-next" aria-label="Ảnh sau">›</button>' +
      '<p class="cs-lightbox-cap"></p>' +
      '<p class="cs-lightbox-count"></p>';
    document.body.appendChild(box);

    var lbImg = box.querySelector(".cs-lightbox-frame img");
    var lbCap = box.querySelector(".cs-lightbox-cap");
    var lbCount = box.querySelector(".cs-lightbox-count");
    var lbClose = box.querySelector(".cs-lightbox-close");
    var lbPrev = box.querySelector(".cs-lightbox-prev");
    var lbNext = box.querySelector(".cs-lightbox-next");

    var current = 0;
    var isOpen = false;
    var lastFocus = null;
    var hideTimer = null;
    var prevBodyOverflow = "";

    function preload(i) {
      var pre = new Image();
      pre.src = imgs[(i + total) % total].src;
    }

    function show(i) {
      current = (i + total) % total;
      var img = imgs[current];
      lbImg.src = img.src;
      lbImg.alt = img.alt || "";
      lbImg.width = img.width;
      lbImg.height = img.height;
      lbCap.textContent = captionOf(img);
      lbCount.textContent = (current + 1) + " / " + total;
      preload(current + 1);
      preload(current - 1);
    }

    function open(i) {
      if (isOpen) { show(i); return; }
      isOpen = true;
      lastFocus = document.activeElement;
      show(i);
      if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
      box.hidden = false;
      prevBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      if (window.__csLenis) window.__csLenis.stop();
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { box.classList.add("is-open"); });
      });
      lbClose.focus();
    }

    function close(instant) {
      if (!isOpen) return;
      isOpen = false;
      box.classList.remove("is-open");
      document.body.style.overflow = prevBodyOverflow;
      if (window.__csLenis) window.__csLenis.start();
      if (lastFocus && lastFocus.focus) lastFocus.focus();
      if (instant || reduceMotion) {
        box.hidden = true;
      } else {
        hideTimer = setTimeout(function () { box.hidden = true; }, 320);
      }
    }

    imgs.forEach(function (img, i) {
      img.addEventListener("click", function () { open(i); });
    });
    lbClose.addEventListener("click", function () { close(); });
    lbPrev.addEventListener("click", function (e) { e.stopPropagation(); show(current - 1); });
    lbNext.addEventListener("click", function (e) { e.stopPropagation(); show(current + 1); });
    box.addEventListener("click", function (e) {
      if (e.target === box || e.target === lbImg) close();
    });
    document.addEventListener("keydown", function (e) {
      if (!isOpen) return;
      if (e.key === "Escape") { e.preventDefault(); close(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); show(current - 1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); show(current + 1); }
    });
    window.addEventListener("pagehide", function () { close(true); });

    // Hover ảnh thì con trỏ hiện đĩa đen chữ View, cùng hệ con trỏ
    // Read/Open/coming soon của site (xem js/main.js).
    if (finePointer && !reduceMotion) {
      var cursorEl = document.querySelector(".cursor");
      if (cursorEl) {
        imgs.forEach(function (img) {
          img.addEventListener("mouseenter", function () { cursorEl.classList.add("cursor--view"); });
          img.addEventListener("mouseleave", function () { cursorEl.classList.remove("cursor--view"); });
        });
      }
    }
  })();
  // Hover card Other Projects thì con trỏ hiện đĩa đen chữ Open,
  // cùng hệ con trỏ của trang Work và Next Project (xem js/main.js
  // và js/case-study.js). Chỉ trên thiết bị có chuột và không
  // giảm chuyển động. Toàn bộ card (ảnh, tên, tag) đều hiện Open.
  (function othersCursor() {
    if (!finePointer || reduceMotion) return;
    var cursorEl = document.querySelector(".cursor");
    if (!cursorEl) return;
    document.querySelectorAll(".others .card").forEach(function (card) {
      card.addEventListener("mouseenter", function () { cursorEl.classList.add("cursor--open"); });
      card.addEventListener("mouseleave", function () { cursorEl.classList.remove("cursor--open"); });
    });
  })();

})();
