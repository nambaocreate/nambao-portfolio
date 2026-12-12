/* Homepage v2
   1) Introduction: mỗi từ khóa gạch chân ứng với MỘT ảnh trong
      Collection 1 (data-img). Rê vào từ khóa thì thẻ lật (rotateY)
      sang ảnh của từ đó. Nếu thẻ đang hiện đúng ảnh của từ đó (rê lại
      cùng một từ) thì không lật. Mặt đen có logo chỉ có lúc đầu.
   2) Expertise: một thẻ "đang mở" cho cả hàng, đổi bằng JS để chuyển
      từ thẻ này sang thẻ kia liền mạch (thẻ cũ thu lại cùng lúc thẻ mới
      nở ra, đi qua khe giữa 2 thẻ không bị đóng/mở giật). Rời cả hàng
      thì mọi thẻ cùng trở về bằng nhau. Bề rộng chạy bằng flex-grow
      (số, nội suy mượt) thay vì đổi flex-basis. */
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

  /* ---------- Awards (mobile): hàng giữa màn hình đổi màu ----------
     Không có hover nên hàng nằm ở giữa màn hình khi cuộn được tô màu và
     phóng nhẹ (css/home.css .aw-row.is-center). Chỉ ở <= 900px. */
  var awRows = Array.prototype.slice.call(document.querySelectorAll(".aw-row"));
  if (awRows.length) {
    var awMq = window.matchMedia("(max-width: 900px)");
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

    var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (fine) {
      cards.forEach(function (c) {
        c.addEventListener("pointerenter", function () { setActive(c); });
        c.addEventListener("focus", function () { setActive(c); });
      });
      row.addEventListener("pointerleave", function () { setActive(null); });
      row.addEventListener("focusout", function (e) { if (!row.contains(e.relatedTarget)) setActive(null); });
    } else {
      // Cảm ứng: không có hover, nên thẻ nằm giữa màn hình khi cuộn sẽ mở
      // (ảnh trượt ra như hover desktop). Chạm vẫn mở thẻ đó ngay.
      var mq = window.matchMedia("(max-width: 900px)");
      var ticking = false, centers = [];
      // Cache tam the nhu Awards: vong cuon khong doc layout moi frame.
      function measureCenters() {
        centers = cards.map(function (c) {
          var t = 0, el = c;
          while (el) { t += el.offsetTop; el = el.offsetParent; }
          return t + c.offsetHeight / 2;
        });
      }
      function pickCenter() {
        ticking = false;
        if (!mq.matches) return;
        var mid = window.scrollY + window.innerHeight / 2, best = null, bestD = Infinity;
        centers.forEach(function (c, i) {
          var d = Math.abs(c - mid);
          if (d < bestD) { bestD = d; best = cards[i]; }
        });
        // Mở sớm ngay khi thẻ vào tới khoảng 80% chiều cao màn hình
        // (tâm thẻ cách giữa màn hình dưới nửa chiều cao màn hình),
        // như desktop hover tới đâu mở tới đó. Trước đây chờ tâm thẻ
        // vào trong 0.6 lần chiều cao thẻ quanh giữa màn hình nên
        // chữ bắt đầu hiện trễ rõ rệt khi cuộn.
        if (best && bestD > window.innerHeight * 0.5) best = null;
        if (!best || !best.classList.contains("is-active")) setActive(best);
      }
      function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(pickCenter); } }
      function remeasure() { measureCenters(); onScroll(); }
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", remeasure);
      window.addEventListener("load", remeasure);
      if (document.fonts) document.fonts.ready.then(remeasure);
      measureCenters();
      pickCenter();
      cards.forEach(function (c) {
        c.addEventListener("click", function () { setActive(c.classList.contains("is-active") && !mq.matches ? null : c); });
      });
    }
  }
})();
