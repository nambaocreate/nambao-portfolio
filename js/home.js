/* Homepage v2: thẻ lật ở Introduction + chạm mở thẻ Expertise trên cảm ứng.
   Thẻ lật: mỗi lần rê vào chữ (đoạn văn hoặc chữ gạch chân) thì lật
   180° quanh trục dọc. Trước khi lật, mặt đang úp được gán ảnh kế tiếp
   trong Collection 1, nên mỗi lần lật là một ảnh mới. Mặt đen có logo
   chỉ xuất hiện lúc chưa lật lần nào: sau lần lật đầu, mặt đó cũng
   được thay bằng ảnh và không quay lại nữa. */
(function () {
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
    images.forEach(function (src) { var i = new Image(); i.src = src; }); // tải trước, lật không bị trống

    var angle = 0;       // tổng góc đã xoay
    var showing = 0;     // mặt đang hướng ra: 0 = a, 1 = b
    var next = 0;        // ảnh kế tiếp
    var busy = false;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function setImage(face) {
      face.innerHTML = "";
      face.style.backgroundImage = "url(" + images[next] + ")";
      next = (next + 1) % images.length;
    }

    function flip() {
      if (busy) return;
      busy = true;
      var hidden = faces[1 - showing];
      setImage(hidden);
      angle += 180;
      inner.style.transform = "rotateY(" + angle + "deg)";
      showing = 1 - showing;
      setTimeout(function () { busy = false; }, reduce ? 0 : 820);
    }

    var triggers = document.querySelectorAll(".intro-body p, .intro-u");
    triggers.forEach(function (el) { el.addEventListener("mouseenter", flip); });
    card.addEventListener("click", flip);
    document.querySelector(".intro-body") && document.querySelector(".intro-body").addEventListener("click", flip);
  }

  /* Expertise trên cảm ứng: chạm một thẻ để mở, chạm lại để đóng. */
  if (window.matchMedia("(hover: none)").matches) {
    var cards = document.querySelectorAll(".exp-card");
    cards.forEach(function (c) {
      c.addEventListener("click", function () {
        var open = c.classList.contains("is-open");
        cards.forEach(function (o) { o.classList.remove("is-open"); });
        if (!open) c.classList.add("is-open");
      });
    });
  }
})();
