(function () {
  function ready(fn) {
    if (document.readyState !== "loading") {
      fn();
    } else {
      document.addEventListener("DOMContentLoaded", fn);
    }
  }

  ready(function () {
    var toggle = document.querySelector("[data-mobile-toggle]");
    var mobileNav = document.querySelector("[data-mobile-nav]");
    if (toggle && mobileNav) {
      toggle.addEventListener("click", function () {
        mobileNav.classList.toggle("is-open");
      });
    }

    var slides = Array.prototype.slice.call(document.querySelectorAll(".hero-slide"));
    var dots = Array.prototype.slice.call(document.querySelectorAll(".hero-dot"));
    var prev = document.querySelector("[data-hero-prev]");
    var next = document.querySelector("[data-hero-next]");
    var current = 0;
    var timer = null;

    function showSlide(index) {
      if (!slides.length) {
        return;
      }
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle("is-active", i === current);
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle("is-active", i === current);
      });
    }

    function startHero() {
      if (timer) {
        clearInterval(timer);
      }
      if (slides.length > 1) {
        timer = setInterval(function () {
          showSlide(current + 1);
        }, 5600);
      }
    }

    if (slides.length) {
      showSlide(0);
      startHero();
      dots.forEach(function (dot, i) {
        dot.addEventListener("click", function () {
          showSlide(i);
          startHero();
        });
      });
      if (prev) {
        prev.addEventListener("click", function () {
          showSlide(current - 1);
          startHero();
        });
      }
      if (next) {
        next.addEventListener("click", function () {
          showSlide(current + 1);
          startHero();
        });
      }
    }

    var filterInput = document.querySelector("[data-filter-input]");
    var filterType = document.querySelector("[data-filter-type]");
    var filterRegion = document.querySelector("[data-filter-region]");
    var filterYear = document.querySelector("[data-filter-year]");
    var cards = Array.prototype.slice.call(document.querySelectorAll(".movie-card, .small-card"));
    var emptyTip = document.querySelector("[data-empty-tip]");

    function normalize(value) {
      return String(value || "").trim().toLowerCase();
    }

    function applyFilters() {
      if (!cards.length) {
        return;
      }
      var query = normalize(filterInput && filterInput.value);
      var type = normalize(filterType && filterType.value);
      var region = normalize(filterRegion && filterRegion.value);
      var year = normalize(filterYear && filterYear.value);
      var shown = 0;

      cards.forEach(function (card) {
        var haystack = normalize([
          card.getAttribute("data-title"),
          card.getAttribute("data-tags"),
          card.getAttribute("data-region"),
          card.getAttribute("data-type"),
          card.getAttribute("data-year")
        ].join(" "));
        var ok = true;
        if (query && haystack.indexOf(query) === -1) {
          ok = false;
        }
        if (type && normalize(card.getAttribute("data-type")) !== type) {
          ok = false;
        }
        if (region && normalize(card.getAttribute("data-region")) !== region) {
          ok = false;
        }
        if (year && normalize(card.getAttribute("data-year")) !== year) {
          ok = false;
        }
        card.style.display = ok ? "" : "none";
        if (ok) {
          shown += 1;
        }
      });

      if (emptyTip) {
        emptyTip.classList.toggle("is-visible", shown === 0);
      }
    }

    [filterInput, filterType, filterRegion, filterYear].forEach(function (control) {
      if (control) {
        control.addEventListener("input", applyFilters);
        control.addEventListener("change", applyFilters);
      }
    });

    function loadHlsLibrary() {
      return new Promise(function (resolve, reject) {
        if (window.Hls) {
          resolve(window.Hls);
          return;
        }
        var script = document.createElement("script");
        script.src = "https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js";
        script.async = true;
        script.onload = function () {
          resolve(window.Hls);
        };
        script.onerror = reject;
        document.head.appendChild(script);
      });
    }

    function bindPlayer(box) {
      var video = box.querySelector("[data-player]");
      var cover = box.querySelector("[data-player-cover]");
      var button = box.querySelector("[data-play-button]");
      var error = box.querySelector("[data-player-error]");
      var stream = box.getAttribute("data-stream");
      var started = false;
      var hlsInstance = null;

      function showError() {
        if (error) {
          error.textContent = "播放暂时无法加载，请稍后重试";
          error.classList.add("is-visible");
        }
      }

      function begin() {
        if (!video || !stream) {
          showError();
          return;
        }
        if (cover) {
          cover.classList.add("is-hidden");
        }
        if (started) {
          video.play().catch(function () {});
          return;
        }
        started = true;

        if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = stream;
          video.play().catch(showError);
          return;
        }

        loadHlsLibrary().then(function (Hls) {
          if (Hls && Hls.isSupported()) {
            hlsInstance = new Hls({ enableWorker: true, lowLatencyMode: true });
            hlsInstance.loadSource(stream);
            hlsInstance.attachMedia(video);
            hlsInstance.on(Hls.Events.MANIFEST_PARSED, function () {
              video.play().catch(showError);
            });
            hlsInstance.on(Hls.Events.ERROR, function (_, data) {
              if (data && data.fatal) {
                showError();
                if (hlsInstance) {
                  hlsInstance.destroy();
                  hlsInstance = null;
                }
              }
            });
          } else {
            video.src = stream;
            video.play().catch(showError);
          }
        }).catch(function () {
          video.src = stream;
          video.play().catch(showError);
        });
      }

      if (cover) {
        cover.addEventListener("click", begin);
      }
      if (button) {
        button.addEventListener("click", function (event) {
          event.preventDefault();
          begin();
        });
      }
      if (video) {
        video.addEventListener("click", function () {
          if (!started) {
            begin();
          }
        });
      }
    }

    Array.prototype.slice.call(document.querySelectorAll("[data-player-box]")).forEach(bindPlayer);
  });
})();
