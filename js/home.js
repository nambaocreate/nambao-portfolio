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
    images.forEach(function (src) { var i = new Image(); i.src = src; });

    var angle = 0;
    var showing = 0;     // mặt đang hướng ra (0 = a, 1 = b)
    var current = -1;    // ảnh đang hiện (-1 = mặt logo)

    function flipTo(idx) {
      if (idx === current || !images[idx]) return;
      var hidden = faces[1 - showing];
      hidden.innerHTML = "";
      hidden.style.backgroundImage = "url(" + images[idx] + ")";
      angle += 180;
      inner.style.transform = "rotateY(" + angle + "deg)";
      showing = 1 - showing;
      current = idx;
    }

    document.querySelectorAll(".intro-u[data-img]").forEach(function (el) {
      var idx = parseInt(el.getAttribute("data-img"), 10);
      el.addEventListener("mouseenter", function () { flipTo(idx); });
      el.addEventListener("click", function () { flipTo(idx); });
    });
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
