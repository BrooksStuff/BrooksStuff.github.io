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


// ── homepage carousel: auto-scroll, pause on hover ──

(function () {
  const track = document.querySelector(".home-carousel-track");
  if (!track) return;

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
