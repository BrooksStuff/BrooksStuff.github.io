// ── cover page image trail ──

(function () {
  const zone = document.getElementById("trail-zone");
  if (!zone) return;
  if (window.matchMedia("(pointer: coarse)").matches) return;

  const pool = [
    "assets/Glimpse/Plan.jpg",
    "assets/Glimpse/ViewingStructure.jpg",
    "assets/Glimpse/Perspective1.jpg",
    "assets/Glimpse/Perspective2.jpg",
    "assets/Glimpse/Perspective3.jpg",
    "assets/Glimpse/SectionA.jpg",
    "assets/Glimpse/SectionB.jpg",
    "assets/Glimpse/SectionC.jpg",
    "assets/Glimpse/ProgramAnalysis.jpg",
    "assets/Glimpse/CirculationStrategy.jpg",
    "assets/Glimpse/PullInward.jpg",
    "assets/Glimpse/KeyViews.jpg",
    "assets/Glimpse/ProtectGround.jpg",
    "assets/Glimpse/StornwaterStrategy.jpg",
  ];

  const images = Array.from({ length: 8 }, () => {
    const img = document.createElement("img");
    img.className = "trail-img";
    img.dataset.status = "inactive";
    img.alt = "";
    zone.appendChild(img);
    return img;
  });

  let globalIndex = 0, last = { x: 0, y: 0 };

  function activate(image, x, y) {
    image.src = pool[Math.floor(Math.random() * pool.length)];
    image.style.left = `${x}px`;
    image.style.top = `${y}px`;
    image.style.zIndex = globalIndex;
    image.dataset.status = "active";
    last = { x, y };
  }

  zone.parentElement.addEventListener("mousemove", (e) => {
    const rect = zone.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (Math.hypot(x - last.x, y - last.y) > zone.clientWidth / 10) {
      const lead = images[globalIndex % images.length];
      const tail = images[(globalIndex - 5) % images.length];

      activate(lead, x, y);
      if (tail) tail.dataset.status = "inactive";

      globalIndex++;
    }
  });
})();


// ── ticker ──

(function () {
  const wrap = document.querySelector(".ticker-wrap");
  if (!wrap) return;

  const track = wrap.querySelector(".ticker-track");
  const filterBtns = wrap.querySelectorAll(".ticker-filters button");
  const originals = Array.from(track.querySelectorAll("a[data-type]"));

  function build(filter) {
    const items = filter === "all" ? originals : originals.filter(a => a.dataset.type === filter);
    if (!items.length) return;

    track.style.animation = "none";
    track.innerHTML = "";
    items.forEach(a => track.appendChild(a.cloneNode(true)));
    void track.offsetWidth; // flush layout to measure

    const setW = track.scrollWidth;
    const copies = Math.max(2, Math.ceil(window.innerWidth * 2 / setW));
    const totalCopies = copies % 2 === 0 ? copies : copies + 1;

    track.innerHTML = "";
    for (let i = 0; i < totalCopies; i++) {
      items.forEach(a => track.appendChild(a.cloneNode(true)));
    }

    void track.offsetWidth;
    const duration = (setW * totalCopies / 2) / 80;
    track.style.animation = `ticker-scroll ${duration}s linear infinite`;
  }

  build("all");

  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(b => b.setAttribute("aria-pressed", "false"));
      btn.setAttribute("aria-pressed", "true");
      build(btn.dataset.type);
    });
  });
})();


// ── project carousel ──

(function () {
  const carousel = document.querySelector(".project-carousel");
  if (!carousel) return;

  const track = carousel.querySelector(".project-slides-track");
  const container = carousel.querySelector(".project-slides");
  const slides = Array.from(track.querySelectorAll("img"));
  const counter = carousel.querySelector(".carousel-counter");
  const caption = carousel.querySelector(".carousel-caption");
  const prevBtn = carousel.querySelector("[data-prev]");
  const nextBtn = carousel.querySelector("[data-next]");
  const pauseBtn = carousel.querySelector("[data-pause]");
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = lightbox && lightbox.querySelector("img");

  let current = 0;
  let paused = false;
  let timer;

  function go(n) {
    const prev = current;
    current = (n + slides.length) % slides.length;
    slides.forEach((img, i) => { img.dataset.status = i === current ? "active" : "inactive"; });
    const img = slides[current];
    const offset = container.scrollLeft + img.getBoundingClientRect().left - container.getBoundingClientRect().left;
    const wraps = Math.abs(current - prev) > 1;
    container.scrollTo({ left: offset, behavior: wraps ? "instant" : "smooth" });
    if (counter) counter.textContent = `${current + 1} / ${slides.length}`;
    if (caption) caption.textContent = slides[current].dataset.caption || slides[current].alt || "";
  }

  function advance() { go(current + 1); }

  function startTimer() {
    clearInterval(timer);
    if (!paused) timer = setInterval(advance, 4000);
  }

  if (prevBtn) prevBtn.addEventListener("click", () => { go(current - 1); startTimer(); });
  if (nextBtn) nextBtn.addEventListener("click", () => { go(current + 1); startTimer(); });

  if (pauseBtn) {
    pauseBtn.addEventListener("click", () => {
      paused = !paused;
      pauseBtn.textContent = paused ? "play" : "pause";
      startTimer();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (!carousel) return;
    if (e.key === "ArrowLeft") { go(current - 1); startTimer(); }
    if (e.key === "ArrowRight") { go(current + 1); startTimer(); }
  });

  // lightbox with pan + zoom
  if (lightbox && lightboxImg) {
    const lightboxBg = document.createElement("div");
    lightboxBg.id = "lightbox-bg";
    lightbox.insertBefore(lightboxBg, lightboxImg);

    let scale = 1, panX = 0, panY = 0;
    let dragging = false, didDrag = false;
    let dragStartX = 0, dragStartY = 0, panStartX = 0, panStartY = 0;
    let lastTouchDist = 0;

    function applyTransform() {
      lightboxImg.style.transform = `translate(${panX}px,${panY}px) scale(${scale})`;
      lightboxBg.style.backgroundPosition = `calc(50% + ${panX * 0.15}px) calc(50% + ${panY * 0.15}px)`;
      lightboxBg.style.backgroundSize = `${20 * scale}px ${20 * scale}px`;
    }

    function resetTransform() {
      scale = 1; panX = 0; panY = 0;
      lightboxImg.style.transform = "";
      lightboxBg.style.backgroundPosition = "";
      lightboxBg.style.backgroundSize = "";
    }

    function zoomAt(cx, cy, factor) {
      const newScale = Math.max(1, Math.min(5, scale * factor));
      if (newScale === scale) return;
      const rect = lightboxImg.getBoundingClientRect();
      const natCx = (rect.left + rect.width / 2) - panX;
      const natCy = (rect.top + rect.height / 2) - panY;
      const sx = cx - natCx, sy = cy - natCy;
      panX = sx - (sx - panX) * newScale / scale;
      panY = sy - (sy - panY) * newScale / scale;
      scale = newScale;
      applyTransform();
    }

    function closeLightbox() {
      lightbox.close();
      resetTransform();
      paused = false;
      startTimer();
      if (pauseBtn) pauseBtn.textContent = "pause";
    }

    slides.forEach((img) => {
      img.addEventListener("click", () => {
        resetTransform();
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
        lightbox.showModal();
        paused = true;
        clearInterval(timer);
        if (pauseBtn) pauseBtn.textContent = "play";
      });
    });

    // wheel zoom toward cursor
    lightbox.addEventListener("wheel", (e) => {
      e.preventDefault();
      zoomAt(e.clientX, e.clientY, e.deltaY < 0 ? 1.15 : 1 / 1.15);
    }, { passive: false });

    // mouse pan
    lightboxImg.addEventListener("mousedown", (e) => {
      dragging = true; didDrag = false;
      dragStartX = e.clientX; dragStartY = e.clientY;
      panStartX = panX; panStartY = panY;
      lightboxImg.style.cursor = "grabbing";
      e.preventDefault();
    });
    window.addEventListener("mousemove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - dragStartX, dy = e.clientY - dragStartY;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) didDrag = true;
      panX = panStartX + dx; panY = panStartY + dy;
      applyTransform();
    });
    window.addEventListener("mouseup", () => {
      if (!dragging) return;
      dragging = false;
      lightboxImg.style.cursor = "grab";
    });

    // touch: pinch zoom + single-finger pan
    lightbox.addEventListener("touchstart", (e) => {
      if (e.touches.length === 2) {
        lastTouchDist = Math.hypot(e.touches[1].clientX - e.touches[0].clientX, e.touches[1].clientY - e.touches[0].clientY);
      } else {
        dragStartX = e.touches[0].clientX; dragStartY = e.touches[0].clientY;
        panStartX = panX; panStartY = panY; didDrag = false;
      }
    }, { passive: true });
    lightbox.addEventListener("touchmove", (e) => {
      e.preventDefault();
      if (e.touches.length === 2) {
        const dist = Math.hypot(e.touches[1].clientX - e.touches[0].clientX, e.touches[1].clientY - e.touches[0].clientY);
        const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
        zoomAt(midX, midY, dist / lastTouchDist);
        lastTouchDist = dist;
      } else {
        const dx = e.touches[0].clientX - dragStartX, dy = e.touches[0].clientY - dragStartY;
        didDrag = true; panX = panStartX + dx; panY = panStartY + dy;
        applyTransform();
      }
    }, { passive: false });
    lightbox.addEventListener("touchend", () => {
      if (scale < 1.05) { scale = 1; panX = 0; panY = 0; applyTransform(); }
    });

    // close: backdrop click always, image click only when not zoomed/dragged
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    lightboxImg.addEventListener("click", () => {
      if (didDrag) { didDrag = false; return; }
      if (scale <= 1) closeLightbox();
    });
  }

  go(0);
  startTimer();
})();


// ── work table sort ──

(function () {
  const table = document.querySelector(".work-table");
  if (!table) return;

  const tbody = table.querySelector("tbody");
  const headers = Array.from(table.querySelectorAll("thead th"));
  let sortCol = 1;   // year by default
  let sortAsc = false; // descending (newest first)

  function cellVal(row, col) {
    return row.cells[col].textContent.trim();
  }

  function applySort(col) {
    if (sortCol === col) {
      sortAsc = !sortAsc;
    } else {
      sortCol = col;
      sortAsc = col !== 1; // year defaults desc, others asc
    }

    Array.from(tbody.querySelectorAll("tr"))
      .sort((a, b) => {
        const av = cellVal(a, col), bv = cellVal(b, col);
        const cmp = col === 1 ? Number(av) - Number(bv) : av.localeCompare(bv);
        return sortAsc ? cmp : -cmp;
      })
      .forEach((row) => tbody.appendChild(row));

    headers.forEach((th, i) => {
      th.removeAttribute("aria-sort");
      if (i === sortCol) th.setAttribute("aria-sort", sortAsc ? "ascending" : "descending");
    });
  }

  headers.forEach((th, i) => {
    if (i === 3) return; // summary not sortable
    th.style.cursor = "pointer";
    th.style.userSelect = "none";
    th.addEventListener("click", () => applySort(i));
  });

  // make entire row clickable
  tbody.addEventListener("click", (e) => {
    const row = e.target.closest("tr");
    if (!row) return;
    const link = row.querySelector("a");
    if (link && !e.target.closest("a")) window.location = link.href;
  });

  applySort(1); // init: year descending
})();
