// ── filter ──

(function () {
  const btns = document.querySelectorAll("[data-filter]");
  if (!btns.length) return;

  btns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const type = btn.dataset.filter;
      btns.forEach((b) => b.setAttribute("aria-pressed", "false"));
      btn.setAttribute("aria-pressed", "true");
      document.querySelectorAll(".home-carousel-track a").forEach((item) => {
        item.style.display = type === "all" || item.dataset.type === type ? "" : "none";
      });
    });
  });
})();


// ── homepage carousel: sort by year desc, then auto-scroll ──

(function () {
  const track = document.querySelector(".home-carousel-track");
  if (!track) return;

  // sort items by data-year descending before scroll starts
  Array.from(track.querySelectorAll("a[data-year]"))
    .sort((a, b) => Number(b.dataset.year) - Number(a.dataset.year))
    .forEach((el) => track.appendChild(el));

  const container = track.closest(".home-carousel");
  let timer;

  function step() {
    const { scrollLeft, scrollWidth, clientWidth } = container;
    const atEnd = scrollLeft + clientWidth >= scrollWidth - 2;
    container.scrollTo({ left: atEnd ? 0 : scrollLeft + 1, behavior: atEnd ? "instant" : "smooth" });
  }

  function start() { timer = setInterval(step, 30); }
  function stop() { clearInterval(timer); }

  container.addEventListener("mouseenter", stop);
  container.addEventListener("mouseleave", start);
  container.addEventListener("touchstart", stop, { passive: true });

  start();
})();


// ── project carousel ──

(function () {
  const carousel = document.querySelector(".project-carousel");
  if (!carousel) return;

  const track = carousel.querySelector(".project-slides-track");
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
    current = (n + slides.length) % slides.length;
    track.style.transform = `translateX(-${current * 100}%)`;
    if (counter) counter.textContent = `${current + 1} / ${slides.length}`;
    if (caption) caption.textContent = slides[current].dataset.caption || "";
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

  // lightbox
  if (lightbox && lightboxImg) {
    slides.forEach((img) => {
      img.addEventListener("click", () => {
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
        lightbox.showModal();
      });
    });

    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox || e.target === lightboxImg) lightbox.close();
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
