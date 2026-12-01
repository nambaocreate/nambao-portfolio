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

  /* ---------- Awards: cột đơn vị rộng đúng bằng dòng dài nhất ---------- */
  var awList = document.querySelector(".aw-list");
  if (awList) {
    // Mỗi hàng là một grid riêng, nên đo dòng dài nhất của cột kết quả và
    // cột đơn vị rồi dùng chung, để các cột thẳng hàng từ trên xuống.
    // Đo bề rộng THẬT của chữ (Range), không dùng scrollWidth: ô trong grid
    // có bề rộng = cột (đã rộng sẵn) nên scrollWidth trả về cột chứ không
    // phải chữ, làm cột phình to và dư khoảng trống ở lề phải.
    var range = document.createRange();
    var widest = function (sel) {
      var w = 0;
      awList.querySelectorAll(sel).forEach(function (o) {
        range.selectNodeContents(o);
        w = Math.max(w, range.getBoundingClientRect().width);
      });
      return Math.ceil(w + 1);
    };
    var measureOrg = function () {
      var org = widest(".aw-org"), res = widest(".aw-result"), cat = widest(".aw-cat");
      if (org > 1) awList.style.setProperty("--org-w", org + "px");
      if (res > 1) awList.style.setProperty("--res-w", res + "px");
      if (cat > 1) awList.style.setProperty("--cat-w", cat + "px");
    };
    measureOrg();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureOrg);
    window.addEventListener("resize", measureOrg);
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
    }
    measure();
    window.addEventListener("resize", measure);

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
      cards.forEach(function (c) {
        c.addEventListener("click", function () { setActive(c.classList.contains("is-active") ? null : c); });
      });
    }
  }
})();
