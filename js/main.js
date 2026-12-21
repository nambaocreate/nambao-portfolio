// Nam Bao Portfolio — v15
// 1. Chữ cuộn từng ký tự khi hover (nav, tên dự án và tag
//    trên trang Work), theo nav của brandonyasin.com và
//    motion gốc noho.ink (xem trực tiếp, không copy code):
//    mỗi ký tự cuộn 0,3 giây, KHÔNG stagger, mọi chữ
//    cuộn CÙNG LÚC như một khối (delay 0ms cho mọi ký
//    tự). Đã bỏ ở các hàng Awards trên homepage và mọi
//    chỗ khác.
// 2. Mọi element hiện dần khi cuộn vào khung nhìn.
// 3. Con trỏ tròn "Read" trên thẻ Press, "Open" trên ảnh
//    trang Work.
// 4. Press chồng ngang từng card khi ghim, đúng kiểu Noho
//    Stories (wrapper ngoài cao 300vh, section trong
//    sticky 100svh, lúc đầu cuộn lên bình thường, tới khi
//    ghim thì card sau trượt sang trái đè lên card trước,
//    để lại dải mép, lần lượt từng card một, gap 0, tất cả
//    card có mặt từ trạng thái ban đầu, không hiện dần
//    từng cái).
// 5. Vòng ảnh 3D ở hero là code Claude v2 (heroWheel.js +
//    hero-wheel.css, layout 'blades'): mỗi ảnh là một cánh
//    quạt đứng tỏa ra từ trục đứng như cửa xoay, ảnh đứng
//    thẳng chứ KHÔNG nằm phẳng, vòng tự quay liên tục
//    (16 độ/giây). Rê chuột làm cả cụm nghiêng theo con
//    trỏ kiểu lò xo (có quán tính, hơi vượt rồi bật lại).
//    Chỉ nghiêng về phía trước (trục X, tilt.x -14 và
//    pointerTilt.x 14) và xoay ngang (trục Y,
//    pointerTilt.y 24); trục Z luôn bằng 0 (tilt.z 0,
//    pointerTilt.z 0, sway 0 trong dòng khởi tạo ở
//    index.html) nên cụm không còn nghiêng trái. Kéo
//    bằng chuột: nhấn giữ chuột trái và kéo ngang để xoay
//    vòng, thả ra có trớn (quán tính cộng vào boost rồi
//    chậm dần); trong lúc kéo vòng tạm dừng quay tự động
//    và caption không hiện. Mỗi card có 2 mặt: mặt sau
//    là bản sao của ảnh
//    xoay 180 độ nên nhìn từ phía sau ảnh vẫn đúng chiều,
//    không bị lật gương. Hover vào card: card nhấc lên,
//    trượt ra xa trục, có bóng đổ, các card khác mờ đi,
//    vòng quay chậm lại, bên trái hero hiện category +
//    tên work, bên phải hiện tagline, chữ trượt lên từ
//    dưới và chạy theo độ cao của card; trên mobile chạm
//    vào card để hiện tên và tagline ở đáy hero, chạm lần
//    nữa để ẩn. Cuộn chuột hoặc vuốt làm vòng quay nhanh
//    hơn rồi chậm dần về tốc độ gốc (listener passive nên
//    KHÔNG chặn cuộn, trang cuộn xuống About bình thường);
//    vào trang các ảnh bung ra theo thứ tự ngẫu nhiên.
//    Khởi tạo trong index.html (script module gọi
//    initHeroWheel), không còn logic wheel nào trong file
//    này.
// 6. Nav chữ đen cho mọi section: đã bỏ hẳn mix-blend-mode
//    difference và logic JS thêm class .nav-on-hero theo
//    scrollY (v10); nav luôn chữ đen trên mọi nền.
// 7. Nav mới (Figma node 1732:432): logo "nambao" chữ Sarina
//    trái, cục tròn cam phải xoay chậm 20 giây/vòng, hover
//    thì sao xoay nhanh 1 vòng (0,8 giây) rồi về tốc độ chậm
//    và reveal menu pill (CONTACT xanh lá, WORK / ABOUT /
//    PLAYGROUND vàng); bấm CONTACT thì mở card contact
//    (overlay tối, card xanh lá, tilt theo chuột, bấm email
//    thì copy, logo nền tảng mở tab mới, bấm vùng trống thì
//    lật mặt, đóng bằng nền tối / cục tròn / Esc).
// Tôn trọng prefers-reduced-motion và thiết bị cảm ứng.

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover)").matches;

  /* ---------- 1. Chữ cuộn từng ký tự (cùng lúc) ---------- */
  document.querySelectorAll("[data-roll]").forEach(function (el) {
    var text = el.textContent;
    el.textContent = "";
    var buildCopy = function (hidden) {
      var copy = document.createElement("span");
      copy.className = "roll-copy";
      if (hidden) copy.setAttribute("aria-hidden", "true");
      Array.from(text).forEach(function (ch) {
        var letter = document.createElement("span");
        letter.className = "roll-letter";
        letter.textContent = ch === " " ? " " : ch;
        copy.appendChild(letter);
      });
      return copy;
    };
    el.appendChild(buildCopy(false));
    el.appendChild(buildCopy(true));
  });



  /* ---------- 2. Hiện dần khi cuộn ---------- */
  var revealEls = Array.from(document.querySelectorAll(".reveal, .reveal--fade, .reveal-clip, .footer-draw"))
    .filter(function (el) { return !el.closest(".footer"); });

  // Stagger tự động: các con trong [data-stagger] lệch nhau 90ms.
  document.querySelectorAll("[data-stagger]").forEach(function (group) {
    Array.from(group.children).forEach(function (child, i) {
      if (!child.style.getPropertyValue("--d")) {
        child.style.setProperty("--d", i * 90 + "ms");
      }
    });
  });

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach(function (el) { observer.observe(el); });
  }

  /* ---------- 3. Con trỏ "Read" / "Open" ---------- */
  var cursor = document.querySelector(".cursor");
  if (cursor && finePointer && !reduceMotion) {
    var tx = -100, ty = -100, cx = -100, cy = -100, shown = false, raf = null;

    var place = function () {
      cx += (tx - cx) * 0.14;
      cy += (ty - cy) * 0.14;
      cursor.style.transform = "translate(" + cx + "px, " + cy + "px) translate(-50%, -50%)";
      if (Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1) {
        raf = requestAnimationFrame(place);
      } else {
        raf = null;
      }
    };

    document.addEventListener("mousemove", function (e) {
      tx = e.clientX;
      ty = e.clientY;
      if (!shown) {
        shown = true;
        cx = tx;
        cy = ty;
        cursor.classList.add("is-on");
      }
      if (!raf) raf = requestAnimationFrame(place);
    });

    document.addEventListener("mouseleave", function () {
      shown = false;
      cursor.classList.remove("is-on");
    });

    // Thẻ Press thì đĩa hiện chữ Read.
    document.querySelectorAll(".press-card").forEach(function (card) {
      card.addEventListener("mouseenter", function () { cursor.classList.add("cursor--read"); });
      card.addEventListener("mouseleave", function () { cursor.classList.remove("cursor--read"); });
    });

    // Ảnh trên trang Work thì đĩa hiện chữ Open. Chỉ hover
    // đúng vào ảnh mới hiện, hover tên hay tag thì không.
    // (work.js vẽ card trước main.js nên .work-media đã có.)
    document.querySelectorAll(".work-media").forEach(function (media) {
      media.addEventListener("mouseenter", function () { cursor.classList.add("cursor--open"); });
      media.addEventListener("mouseleave", function () { cursor.classList.remove("cursor--open"); });
    });

    // Mục Playground ở nav và footer chưa có trang thật: hover
    // vào thì đĩa hiện chữ "coming soon", đúng motif đĩa ở
    // trang Work (đĩa đen 140px, chữ 8px, theo chuột). Chỉ
    // Playground mới có, Work / About / Contact không có.
    // Bấm vào Playground không đi đâu cả, đoạn chặn click ở
    // ngay dưới khối con trỏ này.
    // Hang Awards co link: dia mui ten cheo mo tab moi nhu Agency Works.
    document.querySelectorAll("a.aw-card").forEach(function (row) {
      row.addEventListener("mouseenter", function () { cursor.classList.add("cursor--newtab"); });
      row.addEventListener("mouseleave", function () { cursor.classList.remove("cursor--newtab"); });
    });

    document.querySelectorAll('.nav-pill--playground, .footer-links a[href="/playground"]').forEach(function (link) {
      link.addEventListener("mouseenter", function () { cursor.classList.add("cursor--soon"); });
      link.addEventListener("mouseleave", function () { cursor.classList.remove("cursor--soon"); });
    });

    // Phần tử có data-cursor="x" thì đĩa hiện nhãn x (vd. "home"
    // ở link Back to home trang 404). Cần span data-cursor-label="x"
    // trong .cursor và rule .cursor--x trong CSS.
    document.querySelectorAll("[data-cursor]").forEach(function (el) {
      var cls = "cursor--" + el.getAttribute("data-cursor");
      el.addEventListener("mouseenter", function () { cursor.classList.add(cls); });
      el.addEventListener("mouseleave", function () { cursor.classList.remove(cls); });
    });
  }

  // Playground chưa có trang thật nên chưa bấm vào được, ở cả
  // nav lẫn footer. Khi nào thiết kế xong trang Playground
  // thì bỏ đoạn này và đĩa "coming soon" ở trên.
  document.querySelectorAll('.nav-pill--playground, .footer-links a[href="/playground"]').forEach(function (link) {
    link.setAttribute("aria-disabled", "true");
    link.addEventListener("click", function (e) { e.preventDefault(); });
  });

  /* ---------- 4. Press chồng ngang từng card khi ghim ---------- */
  var pressWrap = document.querySelector(".press-wrap");
  var press = document.querySelector(".press");
  var pressRow = document.querySelector(".press-row");
  var pressCards = pressRow ? Array.from(pressRow.querySelectorAll(".press-card")) : [];
  var pressGeom = null; // { thresholds[], maxT }
  var pressTicking = false;
  var pressCleared = false;

  // Đo hình học một lần (và mỗi lần đổi kích thước), không đo
  // trong từng khung cuộn để tránh layout thrashing.
  // Dải mép: 4 dải (card 1-4) + card áp cuối lộ 2 dải + card cuối
  // đủ rộng = 6 dải + cardW = chiều rộng khả dụng (W - 2*margin).
  // Ở viewport 1920, lề 40, card 520 thì dải mép = 220px, các
  // mép trái dừng ở x=40, 260, 480, 700, 920, card cuối ở
  // x=1360 (mép phải x=1880, cách mép phải viewport 40px).
  function measurePress() {
    pressGeom = null;
    if (!pressWrap || !press || !pressRow || pressCards.length < 2) return;
    var cardW = pressCards[0].offsetWidth;
    var width = press.clientWidth;
    var margin = parseFloat(window.getComputedStyle(pressRow).paddingLeft) || 0;
    if (!cardW || !width) return;
    var n = pressCards.length;
    var strip = (width - 2 * margin - cardW) / n;
    if (strip <= 0) return;
    var thresholds = pressCards.map(function (card, i) {
      var initialLeft = margin + i * cardW;
      var finalLeft = (i < n - 1) ? margin + i * strip : width - margin - cardW;
      return initialLeft - finalLeft;
    });
    pressGeom = { thresholds: thresholds, maxT: thresholds[n - 1] };
    // Quãng cuộn khi ghim = quãng thẻ trượt ngang (tối thiểu 800px),
    // không phụ thuộc chiều cao màn (css/home.css .press-wrap).
    pressWrap.style.setProperty("--press-pin", Math.max(800, Math.round(pressGeom.maxT)) + "px");
  }

  function updatePress() {
    pressTicking = false;
    if (!pressWrap || !pressRow || !pressCards.length) return;
    if (reduceMotion || window.innerWidth <= 900) {
      // Mobile khong chay hieu ung nay: chi xoa transform mot lan,
      // khong ghi style moi frame cuon (gay paint thua tren may yeu).
      if (!pressCleared) {
        pressCleared = true;
        pressCards.forEach(function (card) { card.style.transform = ""; });
      }
      return;
    }
    pressCleared = false;
    if (!pressGeom) measurePress();
    if (!pressGeom) return;
    // Tiến độ đo qua wrapper ngoài: 0 khi wrapper vừa chạm đỉnh
    // viewport (section trong bắt đầu ghim), 1 khi chồng thẻ xong
    // và main bắt đầu cuộn lên lộ footer curtain phía sau.
    // Lúc section trong đang trượt
    // lên đè Awards thì tiến độ vẫn là 0 nên card chưa chồng.
    var total = pressWrap.offsetHeight - window.innerHeight;
    if (total <= 0) return;
    var rect = pressWrap.getBoundingClientRect();
    var progress = Math.min(Math.max(-rect.top / total, 0), 1);
    // Chia tiến độ cuộn thành 5 đoạn bằng nhau, mỗi đoạn là một
    // lần đè (card 2 đè card 1, rồi card 3 đè card 2...). Mỗi đoạn
    // kết thúc đúng khi card đang đè tới vị trí dừng của nó.
    var n = pressCards.length;
    var seg = progress * (n - 1);
    var k = Math.min(Math.floor(seg), n - 2);
    var local = seg - k;
    var th = pressGeom.thresholds;
    var totalShift = th[k] + local * (th[k + 1] - th[k]);
    // Mỗi card trượt tối đa tới ngưỡng của nó rồi dừng; các card
    // chưa tới lượt vẫn trượt cùng nhau để hàng không bị hở,
    // card bị che đứng yên, card đang đè trượt lên nó.
    pressCards.forEach(function (card, i) {
      var shift = Math.min(totalShift, th[i]);
      card.style.transform = shift > 0
        ? "translate3d(" + (-shift).toFixed(1) + "px, 0, 0)"
        : "";
    });
  }

  function requestPress() {
    if (!pressTicking) {
      pressTicking = true;
      requestAnimationFrame(updatePress);
    }
  }

  if (pressWrap && pressRow && pressCards.length) {
    measurePress();
    window.addEventListener("scroll", requestPress, { passive: true });
    window.addEventListener("resize", function () { measurePress(); requestPress(); });
    updatePress();
  }

  /* ---------- Cuộn mượt tới anchor ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
      var id = link.getAttribute("href");
      if (id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      event.preventDefault();
      if (target.classList.contains("footer")) {
        // Footer co dinh phia sau: cuon xuong cuoi trang de lo het.
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: reduceMotion ? "auto" : "smooth" });
      } else {
        target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
      }
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    });
  });

  /* ---------- 5. Nav mới: cục cam, menu, card contact ---------- */
  var navBall = document.getElementById("nav-ball");
  var navBallStar = document.getElementById("nav-ball-star");
  var navWrap = document.getElementById("nav-menu-wrap");
  var contactBtn = document.getElementById("nav-contact-btn");
  var overlay = document.getElementById("contact-overlay");
  var cardTilt = document.getElementById("contact-card-tilt");
  var cardFlip = document.getElementById("contact-card-flip");
  var emailBtn = document.getElementById("contact-email");
  var copiedBadge = document.getElementById("contact-copied");

  // Hover vào cục cam: dấu sao xoay nhanh 1 vòng (0,8 giây) rồi
  // về tốc độ chậm. Chỉ bật khi chưa xoay để không khởi động
  // lại giữa chừng gây giật góc (sao là con của lớp xoay chậm
  // nên vòng nhanh cộng dồn lên vòng chậm, xong 360 độ thì về
  // đúng góc cũ). Giảm chuyển động thì không xoay.
  if (navBall && navBallStar && !reduceMotion) {
    navBall.addEventListener("mouseenter", function () {
      if (!navBallStar.classList.contains("is-spinning")) {
        navBallStar.classList.add("is-spinning");
      }
    });
    navBallStar.addEventListener("animationend", function () {
      navBallStar.classList.remove("is-spinning");
    });
  }

  var contactOpen = false;
  var copiedTimer = null;

  function openContact() {
    if (!overlay || contactOpen) return;
    contactOpen = true;
    overlay.classList.add("is-open");
    overlay.setAttribute("aria-hidden", "false");
    document.body.classList.add("contact-open");
    if (contactBtn) contactBtn.setAttribute("aria-expanded", "true");
    if (emailBtn) emailBtn.focus({ preventScroll: true });
  }

  function closeContact(returnFocus) {
    if (!overlay || !contactOpen) return;
    contactOpen = false;
    overlay.classList.remove("is-open");
    overlay.setAttribute("aria-hidden", "true");
    document.body.classList.remove("contact-open");
    if (contactBtn) contactBtn.setAttribute("aria-expanded", "false");
    if (returnFocus && contactBtn) contactBtn.focus({ preventScroll: true });
  }

  function closeMenu() {
    if (!navWrap || !navBall) return;
    navWrap.classList.remove("is-menu-open");
    navBall.setAttribute("aria-expanded", "false");
  }

  if (contactBtn) {
    contactBtn.addEventListener("click", function () { openContact(); });
  }

  if (overlay) {
    // Bấm vào nền tối (không phải card) thì đóng.
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) closeContact(true);
    });
  }

  if (navBall) {
    navBall.addEventListener("click", function () {
      // Card đang mở thì bấm cục tròn để đóng.
      if (contactOpen) { closeContact(true); return; }
      // Còn không thì bấm để ghim/mở menu (cho cảm ứng và bàn
      // phím; chuột thì hover đã reveal, bấm thêm để ghim lại).
      if (navWrap) {
        var open = navWrap.classList.toggle("is-menu-open");
        navBall.setAttribute("aria-expanded", open ? "true" : "false");
        // Bấm lần 2 thì menu thu về ngay. Trên điện thoại trình duyệt
        // giữ trạng thái :hover sau khi chạm, nên nếu chỉ gỡ ghim thì
        // menu vẫn mở theo :hover. is-menu-closed tắt luật :hover cho
        // tới khi con trỏ/ngón tay rời vùng menu.
        navWrap.classList.toggle("is-menu-closed", !open);
      }
    });
    if (navWrap) {
      navWrap.addEventListener("mouseleave", function () {
        navWrap.classList.remove("is-menu-closed");
      });
    }
  }

  // Bấm một mục menu (Work / About / Playground) thì đóng card
  // (nếu đang mở) và gỡ ghim menu rồi mới chuyển trang.
  document.querySelectorAll(".nav-menu a").forEach(function (link) {
    link.addEventListener("click", function () { closeContact(false); closeMenu(); });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (contactOpen) { closeContact(true); return; }
    closeMenu();
  });

  /* ---------- 5b. Copy email: card contact và footer ---------- */
  // Fallback đồng bộ cho Safari cũ và ngữ cảnh không có Clipboard API.
  // iOS cần focus rồi setSelectionRange rõ ràng, chỉ select() là chưa đủ.
  // Trả về true chỉ khi trình duyệt xác nhận lệnh copy đã chạy.
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "0";
    ta.style.left = "0";
    ta.style.opacity = "0";
    ta.style.fontSize = "16px"; // tránh iOS tự zoom khi focus
    document.body.appendChild(ta);
    var ok = false;
    try {
      ta.focus({ preventScroll: true });
      ta.select();
      ta.setSelectionRange(0, text.length);
      ok = document.execCommand("copy");
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  // Copy thật rồi mới báo thành công: ưu tiên Clipboard API, lỗi thì
  // fallback textarea. Callback nhận true khi copy được, false khi cả
  // hai đường đều thất bại.
  function copyText(text, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () { done(true); },
        function () { done(fallbackCopy(text)); }
      );
    } else {
      done(fallbackCopy(text));
    }
  }

  if (emailBtn && copiedBadge) {
    emailBtn.addEventListener("click", function (e) {
      e.stopPropagation(); // bấm email thì copy, không lật card
      copyText("hi@nambaodesign.com", function (ok) {
        if (!ok) return;
        copiedBadge.classList.add("is-show");
        clearTimeout(copiedTimer);
        copiedTimer = setTimeout(function () { copiedBadge.classList.remove("is-show"); }, 1600);
      });
    });
  }

  // Email ở footer: bấm là copy, email giữ nguyên, nhãn COPIED kèm
  // dấu tick hiện bên phải email như card contact trong 1,8 giây rồi
  // ẩn. Chỉ hiện khi copy thành công. Copy thất bại hẳn thì mở
  // mailto như cũ. Giữ phím bổ trợ thì để trình duyệt xử lý link
  // như bình thường.
  document.querySelectorAll(".footer-email").forEach(function (link) {
    var timer = null;
    // Bọc email trong một hàng riêng để nhãn COPIED neo bên phải
    // email bằng absolute, không đẩy layout và không bị overflow
    // hidden của hiệu ứng roll cắt mất.
    var row = document.createElement("span");
    row.className = "footer-email-row";
    link.parentNode.insertBefore(row, link);
    row.appendChild(link);
    var badge = document.createElement("span");
    badge.className = "footer-copied";
    badge.setAttribute("role", "status");
    badge.innerHTML = "COPIED <svg class=\"footer-copied-tick\" viewBox=\"0 0 12 12\" width=\"11\" height=\"11\" aria-hidden=\"true\"><path d=\"M2 6.5 4.8 9.3 10 3\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>";
    row.appendChild(badge);
    link.setAttribute("aria-label", "Copy email hi@nambaodesign.com");
    link.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      copyText("hi@nambaodesign.com", function (ok) {
        if (!ok) {
          window.location.href = link.href;
          return;
        }
        badge.classList.add("is-show");
        link.setAttribute("aria-label", "Copied hi@nambaodesign.com");
        clearTimeout(timer);
        timer = setTimeout(function () {
          badge.classList.remove("is-show");
          link.setAttribute("aria-label", "Copy email hi@nambaodesign.com");
        }, 1800);
      });
    });
  });

  if (cardFlip) {
    // Bấm vùng trống của card thì lật mặt; bấm email hoặc logo
    // nền tảng (nằm trong a / button) thì không lật.
    cardFlip.addEventListener("click", function (e) {
      if (e.target.closest("a, button")) return;
      cardFlip.classList.toggle("is-flipped");
    });
  }

  // Nghiêng card theo chuột, giống card trang Work
  // (perspective 900, tối đa 10 độ, về lại mượt khi rời chuột).
  /* Hero sticky nam sau main suot trang: cuon qua khoi hero thi an
     han khoi nay de Safari iOS khong phai composite lop 3D toan man
     hinh moi frame cuon o cac muc duoi (Awards, Press). Layout giu
     nguyen vi chi doi visibility. */
  // Chi hero trang chu: header trang du an cung co class "hero" (.cs-hero)
  // va chua nav co dinh, an no thi mat luon nav khi cuon xuong.
  var heroEl = document.querySelector(".hero:not(.cs-hero)");
  if (heroEl) {
    var heroTicking = false, heroHidden = false;
    var updateHeroLayer = function () {
      heroTicking = false;
      var hide = window.scrollY > window.innerHeight * 1.2;
      if (hide !== heroHidden) {
        heroHidden = hide;
        heroEl.style.visibility = hide ? "hidden" : "";
      }
    };
    window.addEventListener("scroll", function () {
      if (!heroTicking) { heroTicking = true; requestAnimationFrame(updateHeroLayer); }
    }, { passive: true });
    updateHeroLayer();
  }

  /* ---------- Hero "Scroll down": ẩn lúc đầu, hiện sau 5s; cuộn
     xuống thì fade mất, cuộn về đầu trang (sau 5s) thì hiện lại. ---------- */
  var heroScroll = document.querySelector(".hero-scroll");
  if (heroScroll) {
    var heroScrollTicking = false;
    var heroScrollShown = false; /* đã qua 5s */
    var heroScrollHidden = true; /* bắt đầu ẩn */
    var updateHeroScroll = function () {
      heroScrollTicking = false;
      var show = heroScrollShown && window.scrollY <= 10;
      var hide = !show;
      if (hide !== heroScrollHidden) {
        heroScrollHidden = hide;
        heroScroll.classList.toggle("is-hidden", hide);
        heroScroll.classList.toggle("is-visible", show);
      }
    };
    var requestHeroScroll = function () {
      if (!heroScrollTicking) {
        heroScrollTicking = true;
        requestAnimationFrame(updateHeroScroll);
      }
    };
    window.addEventListener("scroll", requestHeroScroll, { passive: true });
    setTimeout(function () {
      heroScrollShown = true;
      requestHeroScroll();
    }, 5000);
    updateHeroScroll();
  }

  if (cardTilt && finePointer && !reduceMotion) {
    cardTilt.addEventListener("mousemove", function (e) {
      var r = cardTilt.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      cardTilt.style.transition = "transform .12s ease-out";
      cardTilt.style.transform = "rotateX(" + (-py * 10).toFixed(2) + "deg) rotateY(" + (px * 10).toFixed(2) + "deg)";
    });
    cardTilt.addEventListener("mouseleave", function () {
      cardTilt.style.transition = "transform .6s cubic-bezier(0.65, 0, 0.35, 1)";
      cardTilt.style.transform = "";
    });
  }

  /* ---------- Nav logo: inner glow theo con tro nhu footer ---------- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll(".nav-logo").forEach(function (logo) {
      var svg = logo.querySelector(".nav-logo-svg");
      if (!svg || logo.querySelector(".nav-logo-glow")) return;
      var glow = svg.cloneNode(true);
      glow.classList.add("nav-logo-glow");
      glow.setAttribute("aria-hidden", "true");
      logo.appendChild(glow);
      ["pointermove", "pointerenter"].forEach(function (ev) {
        logo.addEventListener(ev, function (e) {
          if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
          var r = logo.getBoundingClientRect();
          logo.style.setProperty("--mx", (e.clientX - r.left) + "px");
          logo.style.setProperty("--my", (e.clientY - r.top) + "px");
        });
      });
    });
  }

  /* ---------- Footer logo: vet sang cam theo con tro ---------- */
  var footerLogo = document.querySelector(".footer-logo");
  var footerSvg = footerLogo && footerLogo.querySelector(".footer-logo-svg");
  if (footerLogo && footerSvg && finePointer && !reduceMotion) {
    var glow = footerSvg.cloneNode(true);
    glow.classList.add("footer-logo-glow");
    glow.setAttribute("aria-hidden", "true");
    var defs = glow.querySelector("defs");
    if (defs) defs.remove();
    glow.querySelectorAll("[mask]").forEach(function (n) { n.removeAttribute("mask"); });
    footerLogo.appendChild(glow);

    // Chi cho hover khi logo da ve xong: logo co hieu ung ve (.footer-draw)
    // thi doi toi khi net cuoi cung ve xong (delay + thoi gian dai nhat cua
    // cac .fl-stroke) moi them .is-drawn; CSS chi bat vet cam khi co class.
    if (!footerLogo.classList.contains("footer-draw")) {
      footerLogo.classList.add("is-drawn");
    } else {
      var secs = function (v) { return v.split(",").map(function (x) { x = x.trim(); return x.slice(-2) === "ms" ? parseFloat(x) / 1000 : parseFloat(x); }); };
      var armDrawn = function () {
        var end = 0;
        footerSvg.querySelectorAll(".fl-stroke").forEach(function (st) {
          var cs = getComputedStyle(st), d = secs(cs.transitionDelay), t = secs(cs.transitionDuration);
          t.forEach(function (dur, i) { end = Math.max(end, (d[i % d.length] || 0) + dur); });
        });
        setTimeout(function () { footerLogo.classList.add("is-drawn"); }, end * 1000);
      };
      if (footerLogo.classList.contains("is-visible")) armDrawn();
      else {
        var drawObs = new MutationObserver(function () {
          if (footerLogo.classList.contains("is-visible")) { drawObs.disconnect(); armDrawn(); }
        });
        drawObs.observe(footerLogo, { attributes: true, attributeFilter: ["class"] });
      }
    }
    ["pointermove", "pointerenter"].forEach(function (ev) { footerLogo.addEventListener(ev, function (e) {
      var r = footerLogo.getBoundingClientRect();
      footerLogo.style.setProperty("--mx", (e.clientX - r.left) + "px");
      footerLogo.style.setProperty("--my", (e.clientY - r.top) + "px");
    }); });
  }

  /* ---------- Nav: chu MENU canh cuc tron khi dong ---------- */
  var navWrap = document.querySelector(".nav-menu-wrap");
  var navBall = navWrap && navWrap.querySelector(".nav-ball");
  if (navWrap && navBall && !navWrap.querySelector(".nav-menu-label")) {
    var menuLabel = document.createElement("span");
    menuLabel.className = "nav-menu-label";
    var menuLabelInner = document.createElement("span");
    menuLabelInner.className = "nav-menu-label-inner";
    menuLabelInner.textContent = "Menu";
    menuLabel.appendChild(menuLabelInner);
    menuLabel.setAttribute("aria-hidden", "true");
    navWrap.insertBefore(menuLabel, navBall);
  }

  /* ---------- Mobile: cuon xuong an nav, cuon len hien lai ----------
     Chi <= 900px va chi khi nav dang position: fixed (trang chu, Work).
     Desktop giu nav luon hien (logo chi truot mat khi toi footer, xem
     duoi). Khong an khi menu hoac Contact dang mo. */
  var mobNav = document.querySelector(".nav");
  var mobMq = window.matchMedia("(max-width: 900px)");
  if (mobNav) {
    var lastY = window.scrollY, navTick = false;
    var updateNavHide = function () {
      navTick = false;
      var y = Math.max(window.scrollY, 0);
      var hide = false;
      if (mobMq.matches && getComputedStyle(mobNav).position === "fixed" &&
          !document.body.classList.contains("contact-open") &&
          !(navWrap && navWrap.classList.contains("is-menu-open"))) {
        if (y > 60 && y > lastY + 4) hide = true;
        else if (y < lastY - 4 || y <= 60) hide = false;
        else hide = mobNav.classList.contains("nav--hidden");
      }
      mobNav.classList.toggle("nav--hidden", hide);
      if (Math.abs(y - lastY) > 4) lastY = y;
    };
    window.addEventListener("scroll", function () {
      if (!navTick) { navTick = true; requestAnimationFrame(updateNavHide); }
    }, { passive: true });
  }

  /* ---------- Footer curtain: logo nav bien mat, reveal footer ----------
     Footer co dinh sau noi dung nen IntersectionObserver luon thay no
     trong viewport. Do tien do lo footer theo cuon: 0 khi tam noi
     dung con che kin, 1 o cuoi trang. Logo lon ve khi lo duoc mot
     phan, hang link reveal khi lo qua nua, logo nav truot mat khi
     footer lo gan het (nhu moc -88% cu). */
  var siteFooter = document.querySelector(".footer");
  if (siteFooter) {
    var footerTicking = false;
    var updateFooterReveal = function () {
      footerTicking = false;
      var vh = window.innerHeight;
      var max = document.documentElement.scrollHeight - vh;
      var progress = Math.min(Math.max((window.scrollY - (max - vh)) / vh, 0), 1);
      document.body.classList.toggle("footer-inview", progress > 0.88);
      if (progress > 0.15) {
        siteFooter.querySelectorAll(".footer-draw").forEach(function (el) { el.classList.add("is-visible"); });
      }
      if (progress > 0.55 || reduceMotion) {
        siteFooter.querySelectorAll(".reveal, .reveal--fade").forEach(function (el) { el.classList.add("is-visible"); });
      }
    };
    var requestFooterReveal = function () {
      if (!footerTicking) { footerTicking = true; requestAnimationFrame(updateFooterReveal); }
    };
    window.addEventListener("scroll", requestFooterReveal, { passive: true });
    window.addEventListener("resize", requestFooterReveal);
    updateFooterReveal();
  }


  /* ---------- Parallax footer + hero project + bo goc section trang ----------
     Footer (moi trang co footer): fixed phia sau tam noi dung, noi
     dung ben trong bat dau thap hon vi tri cuoi 90px desktop, 48px
     mobile, dich len cham hon tam noi dung, ve dung cho khi footer
     lo tron o cuoi trang.
     Hero project (.cs-hero): anh hero troi cham hon toc do cuon,
     bu lai 30% desktop, 18% mobile va mo dan nhe. Khong thu nho
     anh, anh giu nguyen kich thuoc phu kin be ngang khung nen
     khong lo vien trang hai ben o bat ky vi tri cuon nao. Luc moi
     vao trang khong dat transform nao de transition phong tu the
     Work thanh hero van khit crop, parallax chi bat dau khi cuon.
     Section trang (.wrap) truot len de hero, bo tron hai goc tren
     28px desktop, 20px mobile nhu section xanh trang chu; mep tren
     cham hoac vuot dinh man hinh thi vuong han, cuon nguoc len mep
     roi dinh thi bo dan tro lai.
     Chi tinh khi hero hoac footer gan viewport, vi tri cache theo
     toa do trang, vong cuon chi tinh voi scrollY qua rAF. */
  if (!reduceMotion) {
    var ftTop = siteFooter && siteFooter.querySelector(".footer-top");
    var ftLogo = siteFooter && siteFooter.querySelector(".footer-logo");
    var csMedia = document.querySelector(".cs-hero .media--hero");
    var csWrap = csMedia && document.querySelector(".cs-page .wrap");
    if (ftTop) ftTop.style.willChange = "transform";
    if (ftLogo) ftLogo.style.willChange = "transform";
    if (csMedia) csMedia.style.willChange = "transform, opacity";
    var pxTick2 = false, pxMax2 = 0, pxVh2 = window.innerHeight;
    var pxMobile2 = false, csHeroH = 0, csWrapTop = 0, csR = -1;
    var ftDone = false, csDone = false;
    function pxDocTop(el) {
      var t = 0;
      while (el) { t += el.offsetTop; el = el.offsetParent; }
      return t;
    }
    function pxMeasure2() {
      pxVh2 = window.innerHeight;
      pxMobile2 = window.innerWidth <= 900;
      pxMax2 = document.documentElement.scrollHeight - pxVh2;
      if (csMedia) csHeroH = csMedia.offsetHeight;
      if (csWrap) csWrapTop = pxDocTop(csWrap);
    }
    function pxApply2() {
      pxTick2 = false;
      var y = window.scrollY;
      if (csMedia && csHeroH > 0) {
        if (y < csHeroH * 1.05) {
          csDone = false;
          if (y <= 0) {
            csMedia.style.transform = "";
            csMedia.style.opacity = "";
          } else {
            var p = Math.min(y / csHeroH, 1);
            var f = pxMobile2 ? 0.18 : 0.3;
            csMedia.style.transform = "translateY(" + (y * f).toFixed(1) + "px)";
            csMedia.style.opacity = (1 - (pxMobile2 ? 0.25 : 0.35) * p).toFixed(3);
          }
        } else if (!csDone) {
          csDone = true;
          var f2 = pxMobile2 ? 0.18 : 0.3;
          csMedia.style.transform = "translateY(" + (csHeroH * f2).toFixed(1) + "px)";
          csMedia.style.opacity = pxMobile2 ? "0.75" : "0.65";
        }
        if (csWrap) {
          var top = csWrapTop - y;
          var rMax = pxMobile2 ? 20 : 28;
          var r = top <= 0 ? 0 : (top >= rMax ? rMax : top);
          r = Math.round(r * 10) / 10;
          if (r !== csR) {
            csR = r;
            csWrap.style.borderTopLeftRadius = r + "px";
            csWrap.style.borderTopRightRadius = r + "px";
          }
        }
      }
      if (ftTop || ftLogo) {
        if (y > pxMax2 - pxVh2 * 1.05) {
          ftDone = false;
          var prog = Math.min(Math.max((y - (pxMax2 - pxVh2)) / pxVh2, 0), 1);
          var off = (1 - prog) * (pxMobile2 ? 48 : 90);
          var t = "translateY(" + off.toFixed(1) + "px)";
          if (ftTop) ftTop.style.transform = t;
          if (ftLogo) ftLogo.style.transform = t;
        } else if (!ftDone) {
          ftDone = true;
          var t0 = "translateY(" + (pxMobile2 ? 48 : 90) + "px)";
          if (ftTop) ftTop.style.transform = t0;
          if (ftLogo) ftLogo.style.transform = t0;
        }
      }
    }
    function pxOnScroll2() {
      var y = window.scrollY;
      var heroIdle = !csMedia || (csDone && y >= csHeroH * 1.05);
      var footIdle = !(ftTop || ftLogo) || (ftDone && y <= pxMax2 - pxVh2 * 1.05);
      if (heroIdle && footIdle) return;
      if (!pxTick2) { pxTick2 = true; requestAnimationFrame(pxApply2); }
    }
    function pxRemeasure2() { pxMeasure2(); ftDone = false; csDone = false; csR = -1; pxOnScroll2(); }
    window.addEventListener("scroll", pxOnScroll2, { passive: true });
    window.addEventListener("resize", pxRemeasure2);
    window.addEventListener("load", pxRemeasure2);
    if (document.fonts) document.fonts.ready.then(pxRemeasure2);
    pxMeasure2();
    pxApply2();
  }

  /* ---------- Screensaver idle: de yen 30 giay ----------
     Man hinh chuyen den, cuc cam tren nav rot xuong roi nay
     quanh bon canh kieu DVD ngay xua, moi lan cham canh doi
     mau trong palette cua web. Bat ky tuong tac nao cung thoat
     ngay va tra trang ve dung vi tri cuon cu. Tab an thi khong
     vao idle. Section dang hien ma co video, hoac video nguoi
     dung tu bam phat dang chay, thi khong dem idle de khong
     cat ngang luc dang xem. Roi section do hoac video dung
     thi dem lai 30 giay tu dau. prefers-reduced-motion thi
     khong chay han. */
  if (!reduceMotion) {
    /* ?saver trong URL: vao screensaver sau 1 giay (de xem thu). */
    var IDLE_MS = /[?&]saver\b/.test(location.search) ? 1000 : 30000;
    var rootStyle = getComputedStyle(document.documentElement);
    var palette = ["--orange", "--green", "--nav-lime", "--card-tan", "--cream", "--hero-bg"]
      .map(function (v) { return rootStyle.getPropertyValue(v).trim(); })
      .filter(Boolean)
      .concat(["#d15e15", "#0f89fc", "#8c3800"]); /* footer, Press xanh duong, glow logo */
    var saver = document.createElement("div");
    saver.className = "idle-saver";
    saver.setAttribute("aria-hidden", "true");
    var idleBall = document.createElement("div");
    idleBall.className = "idle-ball";
    var idleStar = document.createElement("span");
    idleStar.className = "idle-ball-star";
    idleBall.appendChild(idleStar);
    saver.appendChild(idleBall);
    document.body.appendChild(saver);

    var idleTimer = null;
    var saverOn = false;
    var saverLeaving = false;
    var rafId = null;
    var savedScrollY = 0;
    var bx = 0, by = 0, vx = 0, vy = 0, ballSize = 64, colorIdx = 0;
    var targetSize = 64, growT = 1, startSize = 40;
    var angle = 0, omega = 0; /* goc xoay va toc do xoay rad/giay */
    var lastTs = 0;
    var apexY = 0, speedX = 300;
    var FALL_S = 1.0; /* thoi gian roi tu dinh xuong san (giay) */

    var starFor = function (hex) {
      var n = parseInt(hex.replace("#", ""), 16);
      var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
      var lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      return lum < 0.32 ? "#e4dacd" : "#000";
    };
    var applyColor = function () {
      idleBall.style.background = palette[colorIdx % palette.length];
      idleStar.style.background = starFor(palette[colorIdx % palette.length]);
    };
    var nextColor = function () {
      colorIdx = (colorIdx + 1) % palette.length;
      applyColor();
    };
    var placeBall = function () {
      idleBall.style.width = ballSize + "px";
      idleBall.style.height = ballSize + "px";
      idleBall.style.transform = "translate(" + bx + "px," + by + "px) rotate(" + angle + "deg)";
    };

    var step = function (ts) {
      if (!saverOn) return;
      var dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      /* Phong to lien mach tu dung kich thuoc cuc nav len kich
         thuoc screensaver trong 0,85 giay dau, giu tam yen de
         nhin nhu mot cuc duy nhat bien hinh, khong fade. */
      if (growT < 1) {
        growT = Math.min(1, growT + dt / 0.85);
        var ease = 1 - Math.pow(1 - growT, 3);
        var newSize = startSize + (targetSize - startSize) * ease;
        bx -= (newSize - ballSize) / 2;
        by -= (newSize - ballSize) / 2;
        ballSize = newSize;
      }
      var maxX = window.innerWidth - ballSize;
      var maxY = window.innerHeight - ballSize;
      var radius = ballSize / 2;

      /* Vat ly that, khong luc ao: chi co trong luc. Bong nay dan
         hoi tren mat tron (khong ma sat), giong bong nay tren kinh:
         - Cham san/tran: chi doi chieu van toc doc. Nang luong giu
           nguyen nen lan nao cung nay len dung do cao luc tha
           (dinh = vi tri cuc nav), phu ca chieu cao man hinh.
         - Cham tuong: chi doi chieu van toc ngang. Khong ma sat nen
           do lon van toc ngang khong bao gio doi -> khong the nay
           thang dung mot cho.
         - Spin: o moi lan cham, ma sat lam bong xoay dung chieu lan
           tren mat do (gioi han bong loi nang, quan tinh quay rat
           nho nen ma sat doi spin ma gan nhu khong doi van toc).
           Bay giua khong trung thi spin giu nguyen.
         - Dinh quy dao nam tren tran mot chut nen nhip nao cung
           cham tran roi doi xuong.
         Khong gio, khong random, khong bom nang luong. */
      var g = 2 * Math.max(maxY - apexY, 1) / (FALL_S * FALL_S);
      by += vy * dt + 0.5 * g * dt * dt; /* nghiem chinh xac cua chuyen dong deu gia toc */
      vy += g * dt;
      bx += vx * dt;
      angle = (angle + omega * dt * 180 / Math.PI) % 360;

      if (by >= maxY && vy > 0) {
        by = maxY;
        /* Van toc cham san dung bang van toc roi tu dinh (bao toan
           nang luong), tinh lai moi lan de sai so so hoc khong cong
           don lam bong nay cao dan hay thap dan. */
        vy = -Math.sqrt(2 * g * Math.max(maxY - apexY, 1));
        omega = vx / radius; /* lan tren san: sang phai = kim dong ho */
        nextColor();
      }
      if (by <= 0 && vy < 0) { by = 0; vy = -vy; omega = -vx / radius; nextColor(); }
      if (bx <= 0 && vx < 0) { bx = 0; vx = speedX; omega = vy / radius; nextColor(); }
      if (bx >= maxX && vx > 0) { bx = maxX; vx = -speedX; omega = -vy / radius; nextColor(); }
      omega = Math.max(-14, Math.min(omega, 14));
      bx = Math.max(0, Math.min(bx, maxX));
      by = Math.max(0, Math.min(by, maxY));
      placeBall();
      rafId = requestAnimationFrame(step);
    };

    /* Khoa idle khi dang o section co video. Video tu phat
       trang tri (mp4 autoplay, Vimeo autoplay) chi khoa khi
       section cua no dang trong khung nhin, vi no chay ke ca
       khi da cuon qua. Video nguoi dung tu bam phat, video
       fullscreen va picture-in-picture thi khoa trong luc
       dang phat du section da cuon khoi khung nhin. */
    var visibleVideoSections = new Set();
    var playingVideos = new Set();
    var videoSaverBlocked = function () {
      if (visibleVideoSections.size > 0 || playingVideos.size > 0) return true;
      var fs = document.fullscreenElement;
      return !!(fs && (fs.tagName === "VIDEO" || fs.tagName === "IFRAME"));
    };
    var refreshVideoSaverGuard = function () {
      if (videoSaverBlocked()) {
        if (idleTimer) clearTimeout(idleTimer);
        idleTimer = null;
        if (saverOn) exitSaver();
      } else if (!document.hidden && !saverOn) {
        armIdle();
      }
    };
    var setupVideoSaverGuard = function () {
      var media = Array.prototype.slice.call(document.querySelectorAll(
        "video, iframe[src*='player.vimeo.com'], iframe[src*='youtube.com/embed'], iframe[src*='youtube-nocookie.com/embed']"
      ));
      if (!media.length) return;

      var sections = [];
      media.forEach(function (el) {
        var section = el.closest("section") || el.closest("figure") || el;
        if (sections.indexOf(section) === -1) sections.push(section);
      });
      if ("IntersectionObserver" in window) {
        var sectionObserver = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) visibleVideoSections.add(entry.target);
            else visibleVideoSections.delete(entry.target);
          });
          refreshVideoSaverGuard();
        }, { threshold: 0 });
        sections.forEach(function (section) { sectionObserver.observe(section); });
      } else {
        var checkSections = function () {
          sections.forEach(function (section) {
            var rect = section.getBoundingClientRect();
            if (rect.bottom > 0 && rect.top < window.innerHeight) visibleVideoSections.add(section);
            else visibleVideoSections.delete(section);
          });
          refreshVideoSaverGuard();
        };
        window.addEventListener("scroll", checkSections, { passive: true });
        window.addEventListener("resize", checkSections);
        checkSections();
      }

      media.forEach(function (el) {
        if (el.tagName !== "VIDEO") return;
        var markPlaying = function () {
          if (!el.autoplay || document.pictureInPictureElement === el ||
              document.fullscreenElement === el) playingVideos.add(el);
          refreshVideoSaverGuard();
        };
        var markStopped = function () {
          playingVideos.delete(el);
          refreshVideoSaverGuard();
        };
        el.addEventListener("play", markPlaying);
        el.addEventListener("playing", markPlaying);
        el.addEventListener("pause", markStopped);
        el.addEventListener("ended", markStopped);
        el.addEventListener("enterpictureinpicture", markPlaying);
        el.addEventListener("leavepictureinpicture", function () {
          if (el.autoplay) playingVideos.delete(el);
          refreshVideoSaverGuard();
        });
        if (!el.paused && !el.ended) markPlaying();
      });

      /* Vimeo khong tu phat: nghe su kien play, pause qua
         postMessage cua player. Iframe Vimeo can api=1 trong
         src de nhan lenh dang ky su kien. */
      var vimeoFrames = media.filter(function (el) {
        return el.tagName === "IFRAME" &&
          (el.getAttribute("src") || "").indexOf("player.vimeo.com") !== -1;
      });
      if (vimeoFrames.length) {
        window.addEventListener("message", function (e) {
          if (e.origin !== "https://player.vimeo.com") return;
          var frame = null;
          vimeoFrames.forEach(function (el) {
            if (el.contentWindow === e.source) frame = el;
          });
          if (!frame) return;
          var data = e.data;
          if (typeof data === "string") {
            try { data = JSON.parse(data); } catch (err) { return; }
          }
          if (!data || !data.event) return;
          if (data.event === "ready") {
            ["play", "pause", "ended"].forEach(function (name) {
              frame.contentWindow.postMessage(JSON.stringify({
                method: "addEventListener", value: name
              }), "https://player.vimeo.com");
            });
          } else if (data.event === "play") {
            var src = frame.getAttribute("src") || "";
            if (!/[?&]autoplay=1\b/.test(src) || document.fullscreenElement === frame) {
              playingVideos.add(frame);
            }
            refreshVideoSaverGuard();
          } else if (data.event === "pause" || data.event === "ended") {
            playingVideos.delete(frame);
            refreshVideoSaverGuard();
          }
        });
      }
      document.addEventListener("fullscreenchange", refreshVideoSaverGuard);
    };

    var enterSaver = function () {
      if (saverOn || document.hidden || videoSaverBlocked()) return;
      saverOn = true;
      saverLeaving = false;
      savedScrollY = window.scrollY;
      targetSize = Math.max(56, Math.min(window.innerWidth * 0.06, 84));
      var navBallEl = document.querySelector(".nav-ball");
      if (navBallEl) {
        var rect = navBallEl.getBoundingClientRect();
        startSize = rect.width;
        ballSize = startSize;
        bx = rect.left;
        by = rect.top;
        /* Lay dung goc xoay hien tai cua sao tren nav de cuc
           screensaver tiep quan khong nhay goc. */
        var rotEl = navBallEl.querySelector(".nav-ball-rot");
        angle = 0;
        if (rotEl) {
          var m = getComputedStyle(rotEl).transform;
          if (m && m !== "none") {
            var parts = m.match(/matrix\(([^)]+)\)/);
            if (parts) {
              var vals = parts[1].split(",").map(parseFloat);
              angle = Math.atan2(vals[1], vals[0]) * 180 / Math.PI;
            }
          }
        }
      } else {
        startSize = 40;
        ballSize = startSize;
        bx = window.innerWidth - ballSize - 40;
        by = 20;
        angle = 0;
      }
      growT = 0;
      /* Dieu kien ban dau (khong phai luc): cuc nav duoc tha ra voi
         mot cu hat nhe vao giua man hinh. Dinh quy dao = vi tri tha.
         Toc do ngang theo be rong man hinh, giu nguyen suot luc chay. */
      /* Dinh ao tren tran 10% chieu cao: bong duoc nem xuong voi van
         toc dung bang roi tu dinh do, nen nhip nao cung cham tran. */
      apexY = -0.1 * window.innerHeight;
      speedX = Math.max(150, Math.min(window.innerWidth * 0.28, 480));
      vx = (bx + ballSize / 2 > window.innerWidth / 2 ? -1 : 1) * speedX;
      var g0 = 2 * (window.innerHeight - targetSize - apexY) / (FALL_S * FALL_S);
      vy = Math.sqrt(2 * g0 * Math.max(by - apexY, 1));
      omega = 4.5; /* tiep spin cua cuc nav (kim dong ho) */
      colorIdx = 0;
      applyColor();
      placeBall();
      document.body.classList.add("idle-on");
      document.documentElement.style.overflow = "hidden";
      saver.classList.remove("is-leaving");
      saver.classList.add("is-on");
      lastTs = performance.now();
      rafId = requestAnimationFrame(step);
    };

    var exitSaver = function () {
      if (!saverOn || saverLeaving) return;
      saverOn = false;
      saverLeaving = true;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
      saver.classList.remove("is-on");
      saver.classList.add("is-leaving");
      document.body.classList.remove("idle-on");
      document.documentElement.style.overflow = "";
      window.scrollTo({ top: savedScrollY, behavior: "instant" });
      setTimeout(function () { saverLeaving = false; }, 400);
    };

    var armIdle = function () {
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = null;
      if (document.hidden || videoSaverBlocked()) return;
      idleTimer = setTimeout(enterSaver, IDLE_MS);
    };
    var lastArm = 0;
    var onActivity = function (e) {
      if (saverOn) {
        if (e.type === "keydown" || e.type === "wheel" || e.type === "touchmove") { e.preventDefault(); e.stopPropagation(); }
        exitSaver();
        armIdle();
        return;
      }
      var now = Date.now();
      if (e.type === "pointermove" && now - lastArm < 1000) return;
      lastArm = now;
      armIdle();
    };
    ["pointermove", "pointerdown", "keydown", "touchstart"].forEach(function (t) {
      window.addEventListener(t, onActivity, { passive: true, capture: true });
    });
    window.addEventListener("wheel", onActivity, { passive: false, capture: true });
    window.addEventListener("touchmove", onActivity, { passive: false, capture: true });
    window.addEventListener("scroll", function () {
      if (!saverOn) armIdle();
    }, { passive: true });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        if (idleTimer) clearTimeout(idleTimer);
        exitSaver();
      } else {
        armIdle();
      }
    });
    window.addEventListener("resize", function () {
      if (!saverOn) return;
      bx = Math.max(0, Math.min(bx, window.innerWidth - ballSize));
      by = Math.max(0, Math.min(by, window.innerHeight - ballSize));
      placeBall();
    });
    setupVideoSaverGuard();
    armIdle();
  }
})();
