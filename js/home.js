/* Homepage v2
   1) Introduction: mỗi từ khóa gạch chân ứng với MỘT ảnh trong
      Collection 1 (data-img). Rê vào từ khóa thì thẻ lật (rotateY)
      sang ảnh của từ đó. Nếu thẻ đang hiện đúng ảnh của từ đó (rê lại
      cùng một từ) thì không lật. Mặt đen có logo chỉ có lúc đầu.
   2) Expertise: một thẻ "đang mở" cho cả hàng, đổi bằng JS để chuyển
      từ thẻ này sang thẻ kia liền mạch (thẻ cũ thu lại cùng lúc thẻ mới
      nở ra). Desktop (có chuột): hover. Cảm ứng: chỉ cuộn để reveal,
      không click: mobile thẻ gần giữa màn hình thì mở, tablet ngang
      tiến trình cuộn của hàng chọn thẻ theo thứ tự. Bề rộng chạy bằng flex-grow (số, nội suy mượt)
      thay vì đổi flex-basis. */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1) Thẻ lật Introduction ---------- */
  var card = document.querySelector(".intro-card");
  if (card) {
    var inner = card.querySelector(".intro-card-inner");
    var faces = [card.querySelector(".intro-face--a"), card.querySelector(".intro-face--b")];
    var images = [
      "assets/home/about/01.jpg",
      "assets/home/about/02.jpg",
      "assets/home/about/03.jpg",
      "assets/home/about/04.jpg"
    ];
    // Tải + giải mã trước. Chỉ lật khi ảnh đích đã sẵn sàng, nếu không
    // mặt sau lộ nền đen trong lúc ảnh còn đang tải (lỗi "blackout").
    var ready = images.map(function (src) {
      var i = new Image();
      i.decoding = "async";
      i.src = src;
      var p = i.decode ? i.decode() : new Promise(function (res) { i.onload = res; });
      return p.catch(function () {});
    });

    var angle = 0;
    var showing = 0;     // mặt đang hướng ra (0 = a, 1 = b)
    var current = -1;    // ảnh đang hiện (-1 = mặt logo)
    var wanted = -1;     // ảnh muốn hiện gần nhất (rê nhanh qua nhiều từ)

    function doFlip(idx) {
      if (idx === current) return;
      var hidden = faces[1 - showing];
      hidden.innerHTML = "";
      hidden.style.backgroundImage = "url(" + images[idx] + ")";
      // để trình duyệt vẽ ảnh lên mặt úp trước rồi mới bắt đầu xoay
      requestAnimationFrame(function () {
        angle += 180;
        inner.style.transform = "rotateY(" + angle + "deg)";
      });
      showing = 1 - showing;
      current = idx;
    }

    // Đang xoay thì không đổi ảnh mặt úp giữa chừng (sẽ thấy ảnh nhảy);
    // xoay xong mới lật tiếp tới ảnh muốn hiện gần nhất.
    // Dùng hẹn giờ theo thời lượng xoay (0.8s trong css/home.css) thay vì
    // transitionend, để không bao giờ bị kẹt nếu sự kiện không bắn.
    var spinning = false;
    var SPIN_MS = 820;

    function flipTo(idx) {
      if (!images[idx]) return;
      wanted = idx;
      if (idx === current || spinning) return;
      ready[idx].then(function () {
        if (wanted !== idx || spinning || idx === current) return;
        doFlip(idx);
        if (reduce) return;
        spinning = true;
        setTimeout(function () {
          spinning = false;
          if (wanted >= 0 && wanted !== current) flipTo(wanted);
        }, SPIN_MS);
      });
    }

    document.querySelectorAll(".intro-u[data-img]").forEach(function (el) {
      var idx = parseInt(el.getAttribute("data-img"), 10);
      el.addEventListener("mouseenter", function () { flipTo(idx); });
      el.addEventListener("click", function () { flipTo(idx); });
    });
  }

  /* ---------- Bo góc trên section xanh Introduction ----------
     Section chạm hoặc vượt đỉnh viewport thì góc trên vuông hẳn,
     không còn mẩu trắng ở góc khi bấm About trên nav. Cuộn lên,
     mép trên rời đỉnh xuống dưới bao nhiêu thì bán kính tăng dần
     bấy nhiêu, tối đa 28px desktop và 20px mobile, nên bo tròn
     hiện ra mượt thay vì nhảy đột ngột. Vị trí mép trên theo tọa
     độ trang được cache, vòng cuộn chỉ tính với scrollY, không
     đọc layout mỗi frame, và chỉ chạy khi section gần đỉnh. */
  var about = document.querySelector(".about");
  if (about) {
    var aboutTick = false, aboutTop = 0, aboutR = -1, aboutMax = 28;
    function aboutDocTop(el) {
      var t = 0;
      while (el) { t += el.offsetTop; el = el.offsetParent; }
      return t;
    }
    function aboutMeasure() {
      aboutMax = window.innerWidth <= 900 ? 20 : 28;
      // About là phần tử đầu tiên trong main nên mép trên tự nhiên
      // trùng mép trên của main. Khi section đang ghim sticky,
      // offsetTop của nó bị đẩy xuống theo vị trí ghim, lấy giá
      // trị nhỏ hơn trong hai cách đo để không đo thừa.
      var main = about.parentElement;
      aboutTop = Math.min(aboutDocTop(about), aboutDocTop(main));
    }
    function aboutApply() {
      aboutTick = false;
      var top = aboutTop - window.scrollY;
      var r = top <= 0 ? 0 : (top >= aboutMax ? aboutMax : top);
      r = Math.round(r * 10) / 10;
      if (r === aboutR) return;
      aboutR = r;
      about.style.borderTopLeftRadius = r + "px";
      about.style.borderTopRightRadius = r + "px";
    }
    function aboutOnScroll() {
      // Xa đỉnh và bán kính đã ổn định thì bỏ qua, không hẹn frame.
      if (aboutR === aboutMax && window.scrollY < aboutTop - aboutMax) return;
      if (aboutR === 0 && window.scrollY > aboutTop) return;
      if (!aboutTick) { aboutTick = true; requestAnimationFrame(aboutApply); }
    }
    var aboutLastW = window.innerWidth;
    function aboutRemeasure() {
      // Safari cảm ứng hiện ẩn thanh địa chỉ khi cuộn chỉ đổi
      // chiều cao, vị trí section không đổi, bỏ qua để tránh đọc
      // layout thừa. Desktop đổi chiều cao cửa sổ thì hero cao
      // theo nên phải đo lại.
      var coarse = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
      if (coarse && window.innerWidth === aboutLastW) { aboutOnScroll(); return; }
      aboutLastW = window.innerWidth;
      aboutMeasure();
      aboutOnScroll();
    }
    window.addEventListener("scroll", aboutOnScroll, { passive: true });
    window.addEventListener("resize", aboutRemeasure);
    window.addEventListener("load", function () { aboutMeasure(); aboutOnScroll(); });
    if (document.fonts) document.fonts.ready.then(function () { aboutMeasure(); aboutOnScroll(); });
    aboutMeasure();
    aboutApply();
  }

  /* ---------- Awards (mobile + tablet): hàng giữa màn hình đổi màu ----------
     Không có hover nên hàng nằm ở giữa màn hình khi cuộn được tô màu và
     phóng nhẹ (css/home.css .aw-row.is-center). Mobile <= 900px, tablet
     cảm ứng từ 768px, không trần bề rộng để gồm iPad Pro ngang 1366px.
     hover none + pointer coarse + chiều cao >= 600px loại laptop cảm
     ứng có chuột và điện thoại nằm ngang. */
  var awRows = Array.prototype.slice.call(document.querySelectorAll(".aw-row"));
  if (awRows.length) {
    var awMq = window.matchMedia("(max-width: 900px), (min-width: 768px) and (min-height: 600px) and (hover: none) and (pointer: coarse)");
    var awTick = false, awCur = null, awGeom = [];
    // Cache tam va chieu cao tung hang theo toa do trang, do lai khi
    // doi kich thuoc, tai xong trang va font. Vong cuon chi lam phep
    // tinh voi scrollY, khong doc layout moi frame (may yeu de giat).
    function docTop(el) {
      var t = 0;
      while (el) { t += el.offsetTop; el = el.offsetParent; }
      return t;
    }
    function awMeasure() {
      awGeom = awRows.map(function (r) {
        return { c: docTop(r) + r.offsetHeight / 2, h: r.offsetHeight };
      });
    }
    function awPick() {
      awTick = false;
      var best = null;
      if (awMq.matches) {
        var mid = window.scrollY + window.innerHeight / 2, bestD = Infinity, bestH = 0;
        awGeom.forEach(function (g, i) {
          var d = Math.abs(g.c - mid);
          if (d < bestD) { bestD = d; best = awRows[i]; bestH = g.h; }
        });
        // Chỉ tô khi tâm hàng đủ gần giữa màn (trong một chiều cao hàng).
        if (best && bestD > bestH) best = null;
      }
      if (best === awCur) return;
      if (awCur) awCur.classList.remove("is-center");
      if (best) best.classList.add("is-center");
      awCur = best;
    }
    function awOnScroll() { if (!awTick) { awTick = true; requestAnimationFrame(awPick); } }
    function awRemeasure() { awMeasure(); awOnScroll(); }
    window.addEventListener("scroll", awOnScroll, { passive: true });
    window.addEventListener("resize", awRemeasure);
    window.addEventListener("load", awRemeasure);
    if (document.fonts) document.fonts.ready.then(awRemeasure);
    awMeasure();
    awPick();
  }


  /* ---------- Parallax hero + footer (chi trang chu) ----------
     Hero ghim sticky, noi dung hero troi len cham hon toc do cuon
     (desktop 30%, mobile 18%), thu nho rat nhe va mo dan bang lop
     phu mau nen hero de khong dat opacity len vong 3D (tranh lam
     phang preserve-3d). Footer fixed phia sau: noi dung ben trong
     bat dau thap hon vi tri cuoi roi dich len cham hon tam noi
     dung, ve dung cho khi footer lo tron. Chi tinh khi hero hoac
     footer gan viewport, khong doc layout moi frame. */
  if (!reduce) {
    var pxHero = document.querySelector(".hero:not(.cs-hero)");
    var pxWheel = pxHero && pxHero.querySelector(".hero-wheel");
    var pxFooter = document.querySelector(".footer");
    var pxTop = pxFooter && pxFooter.querySelector(".footer-top");
    var pxLogo = pxFooter && pxFooter.querySelector(".footer-logo");
    var pxFade = null;
    if (pxHero && pxWheel) {
      pxFade = document.createElement("div");
      pxFade.setAttribute("aria-hidden", "true");
      pxFade.style.cssText = "position:absolute;inset:0;background:var(--hero-bg);opacity:0;pointer-events:none;z-index:3";
      pxHero.appendChild(pxFade);
      pxWheel.style.willChange = "transform";
    }
    if (pxTop) pxTop.style.willChange = "transform";
    if (pxLogo) pxLogo.style.willChange = "transform";
    var pxTick = false, pxMax = 0, pxVh = window.innerHeight, pxMobile = false;
    var pxHeroDone = false, pxFootDone = false;
    function pxMeasure() {
      pxVh = window.innerHeight;
      pxMobile = window.innerWidth <= 900;
      pxMax = document.documentElement.scrollHeight - pxVh;
    }
    function pxApply() {
      pxTick = false;
      var y = window.scrollY;
      if (pxWheel) {
        if (y < pxVh * 1.05) {
          pxHeroDone = false;
          var p = Math.min(Math.max(y / pxVh, 0), 1);
          var f = pxMobile ? 0.18 : 0.3;
          var ty = -50 - y * f;
          var sc = 1 - (pxMobile ? 0.015 : 0.03) * p;
          pxWheel.style.transform = "translateY(" + ty.toFixed(1) + "px) scale(" + sc.toFixed(4) + ")";
          if (pxFade) pxFade.style.opacity = ((pxMobile ? 0.25 : 0.35) * p).toFixed(3);
        } else if (!pxHeroDone) {
          pxHeroDone = true;
          var f2 = pxMobile ? 0.18 : 0.3;
          pxWheel.style.transform = "translateY(" + (-50 - pxVh * f2).toFixed(1) + "px) scale(" + (pxMobile ? 0.985 : 0.97) + ")";
          if (pxFade) pxFade.style.opacity = pxMobile ? "0.25" : "0.35";
        }
      }
      if (pxTop || pxLogo) {
        if (y > pxMax - pxVh * 1.05) {
          pxFootDone = false;
          var prog = Math.min(Math.max((y - (pxMax - pxVh)) / pxVh, 0), 1);
          var off = (1 - prog) * (pxMobile ? 48 : 90);
          var t = "translateY(" + off.toFixed(1) + "px)";
          if (pxTop) pxTop.style.transform = t;
          if (pxLogo) pxLogo.style.transform = t;
        } else if (!pxFootDone) {
          pxFootDone = true;
          var t0 = "translateY(" + (pxMobile ? 48 : 90) + "px)";
          if (pxTop) pxTop.style.transform = t0;
          if (pxLogo) pxLogo.style.transform = t0;
        }
      }
    }
    function pxOnScroll() {
      var y = window.scrollY;
      if (y >= pxVh * 1.05 && y <= pxMax - pxVh * 1.05 && pxHeroDone && pxFootDone) return;
      if (!pxTick) { pxTick = true; requestAnimationFrame(pxApply); }
    }
    function pxRemeasure() { pxMeasure(); pxHeroDone = false; pxFootDone = false; pxOnScroll(); }
    window.addEventListener("scroll", pxOnScroll, { passive: true });
    window.addEventListener("resize", pxRemeasure);
    window.addEventListener("load", pxRemeasure);
    if (document.fonts) document.fonts.ready.then(pxRemeasure);
    pxMeasure();
    pxApply();
  }

  /* ---------- 2) Expertise ---------- */
  var row = document.querySelector(".exp-row");
  if (row) {
    var cards = Array.prototype.slice.call(row.querySelectorAll(".exp-card"));

    // flex-grow của thẻ mở sao cho bề rộng = 1/4 hàng + bề rộng ảnh:
    // W = T*g/(g+3)  =>  g = 3W/(T-W), với T = hàng trừ 3 khe.
    function measure() {
      var cs = getComputedStyle(row);
      var gap = parseFloat(cs.columnGap || cs.gap) || 0;
      var imgw = cards[0].querySelector(".exp-img").getBoundingClientRect().width;
      var T = row.clientWidth - 3 * gap;
      var W = T / 4 + imgw;
      var g = W < T ? (3 * W) / (T - W) : 3;
      row.style.setProperty("--g-open", g.toFixed(4));
      // Bề rộng chữ của panel lúc thẻ mở xong: thẻ W, panel chừa ảnh
      // (imgw - 10px), trừ padding 2 bên; tối đa 34ch như trước.
      var pad = parseFloat(getComputedStyle(cards[0].querySelector(".exp-panel")).paddingLeft) || 0;
      var probe = document.createElement("span");
      probe.style.cssText = "position:absolute;visibility:hidden;width:34ch";
      cards[0].querySelector(".exp-desc").appendChild(probe); // 34ch theo cỡ chữ description
      var ch34 = probe.getBoundingClientRect().width;
      probe.remove();
      var dw = Math.min(W - (imgw - 10) - 2 * pad, ch34);
      row.style.setProperty("--desc-w", Math.floor(dw) + "px");
    }
    measure();

    // Tách description thành từng dòng (cùng cách js/case-study-page.js).
    var descs = Array.prototype.slice.call(row.querySelectorAll(".exp-desc"));
    function splitDesc(el) {
      var text = el.dataset.src != null ? el.dataset.src : el.textContent.trim();
      el.dataset.src = text;
      el.classList.add("is-split");
      el.innerHTML = text.split(/\s+/).map(function (w) { return '<span class="w">' + w + "</span>"; }).join(" ");
      var lines = [], top = null;
      el.querySelectorAll(".w").forEach(function (w) {
        if (w.offsetTop !== top) { lines.push([]); top = w.offsetTop; }
        lines[lines.length - 1].push(w.textContent);
      });
      el.innerHTML = lines.map(function (l, i) {
        return '<span class="ln"><span style="--i:' + i + '">' + l.join(" ") + "</span></span>";
      }).join("");
    }
    function splitAll() { descs.forEach(splitDesc); }
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(splitAll);
    var lastW = window.innerWidth, splitT;
    window.addEventListener("resize", function () {
      if (window.innerWidth === lastW) return;
      measure();
      clearTimeout(splitT);
      splitT = setTimeout(function () {
        if (window.innerWidth !== lastW) { lastW = window.innerWidth; splitAll(); }
      }, 150);
    });

    function setActive(c) {
      cards.forEach(function (o) { o.classList.toggle("is-active", o === c); });
      row.classList.toggle("has-active", !!c);
    }

    // Tablet cam ung tu 768px, khong tran be rong de gom iPad Pro
    // ngang 1366px: Competencies trigger bang tap, cham the nao mo
    // the do, cuon khong tu doi the. hover none + pointer coarse +
    // chieu cao >= 600px loai laptop cam ung co chuot va dien thoai
    // nam ngang.
    var tabletMq = window.matchMedia("(min-width: 768px) and (min-height: 600px) and (hover: none) and (pointer: coarse)");
    cards.forEach(function (c) {
      c.addEventListener("click", function () { if (tabletMq.matches) setActive(c); });
    });
    // Con lai khong click: chi cuon de reveal (desktop hover o duoi).
    // Mobile the xep doc: the nao gan giua man hinh nhat thi mo, mo som
    // ngay khi the vao toi khoang 80% chieu cao man hinh nhu ban truoc.
    // Desktop 4 the cung mot hang ngang nen khong co the gan giua hon
    // the nao: tien trinh cuon cua hang qua man hinh chon the theo thu
    // tu 1 toi 4, cuon nguoc len thi chay nguoc lai. Tam hang di tu
    // 85% xuong 15% chieu cao man hinh thi di het 4 the.
    var mq = window.matchMedia("(max-width: 900px)");
    var ticking = false, centers = [], rowCenter = 0, rowBottom = 0;
    // Cache tam the va tam hang theo toa do trang nhu Awards: vong
    // cuon chi tinh voi scrollY, khong doc layout moi frame.
    function docTop(el) {
      var t = 0;
      while (el) { t += el.offsetTop; el = el.offsetParent; }
      return t;
    }
    function measureCenters() {
      centers = cards.map(function (c) { return docTop(c) + c.offsetHeight / 2; });
      rowCenter = docTop(row) + row.offsetHeight / 2;
      rowBottom = docTop(row) + row.offsetHeight;
    }
    function pickByScroll() {
      ticking = false;
      if (tabletMq.matches) return; // tablet: chi tap moi doi the
      var vh = window.innerHeight, best = null;
      if (mq.matches) {
        var mid = window.scrollY + vh / 2, bestD = Infinity;
        centers.forEach(function (c, i) {
          var d = Math.abs(c - mid);
          if (d < bestD) { bestD = d; best = cards[i]; }
        });
        if (best && bestD > vh * 0.5) best = null;
      } else {
        var r = (rowCenter - window.scrollY) / vh;
        if (r <= 0.85 && rowBottom > window.scrollY) {
          var idx = Math.floor((0.85 - r) / 0.7 * cards.length);
          if (idx < 0) idx = 0;
          if (idx > cards.length - 1) idx = cards.length - 1;
          best = cards[idx];
        }
      }
      if (!best || !best.classList.contains("is-active")) setActive(best);
    }
    if (tabletMq.addEventListener) {
      tabletMq.addEventListener("change", function () {
        if (!tabletMq.matches) pickByScroll();
      });
    }
    // Máy có chuột (desktop): giữ hover như cũ, rê vào thẻ nào mở thẻ đó,
    // rời cả hàng thì mọi thẻ về bằng nhau. Cuộn-để-mở ở trên chỉ chạy
    // trên cảm ứng (mobile / tablet), không đụng tới desktop.
    var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (fine) {
      cards.forEach(function (c) {
        c.addEventListener("pointerenter", function () { setActive(c); });
        c.addEventListener("focus", function () { setActive(c); });
      });
      row.addEventListener("pointerleave", function () { setActive(null); });
      row.addEventListener("focusout", function (e) { if (!row.contains(e.relatedTarget)) setActive(null); });
      return;
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(pickByScroll); } }
    function remeasure() { measureCenters(); onScroll(); }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", remeasure);
    window.addEventListener("load", remeasure);
    if (document.fonts) document.fonts.ready.then(remeasure);
    measureCenters();
    pickByScroll();
  }
})();
