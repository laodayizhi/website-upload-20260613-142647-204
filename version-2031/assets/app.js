(function () {
    function selectAll(selector, root) {
        return Array.prototype.slice.call((root || document).querySelectorAll(selector));
    }

    function initMenu() {
        var button = document.querySelector('.menu-toggle');
        var menu = document.querySelector('.mobile-menu');
        if (!button || !menu) {
            return;
        }
        button.addEventListener('click', function () {
            var open = menu.classList.toggle('is-open');
            button.setAttribute('aria-expanded', open ? 'true' : 'false');
            document.body.classList.toggle('menu-open', open);
        });
    }

    function initHero() {
        var carousel = document.querySelector('.hero-carousel');
        if (!carousel) {
            return;
        }
        var slides = selectAll('[data-hero-slide]', carousel);
        var dots = selectAll('[data-hero-dot]', carousel);
        var prev = carousel.querySelector('[data-hero-prev]');
        var next = carousel.querySelector('[data-hero-next]');
        var index = 0;
        var timer = null;

        function show(target) {
            if (!slides.length) {
                return;
            }
            index = (target + slides.length) % slides.length;
            slides.forEach(function (slide, slideIndex) {
                slide.classList.toggle('is-active', slideIndex === index);
            });
            dots.forEach(function (dot, dotIndex) {
                dot.classList.toggle('is-active', dotIndex === index);
            });
        }

        function start() {
            stop();
            timer = window.setInterval(function () {
                show(index + 1);
            }, 5200);
        }

        function stop() {
            if (timer) {
                window.clearInterval(timer);
            }
        }

        dots.forEach(function (dot) {
            dot.addEventListener('click', function () {
                show(Number(dot.getAttribute('data-hero-dot')) || 0);
                start();
            });
        });
        if (prev) {
            prev.addEventListener('click', function () {
                show(index - 1);
                start();
            });
        }
        if (next) {
            next.addEventListener('click', function () {
                show(index + 1);
                start();
            });
        }
        carousel.addEventListener('mouseenter', stop);
        carousel.addEventListener('mouseleave', start);
        show(0);
        start();
    }

    function initFilters() {
        var grids = selectAll('[data-filter-grid]');
        grids.forEach(function (grid) {
            var shell = grid.closest('main') || document;
            var keyword = shell.querySelector('[data-filter-keyword]');
            var year = shell.querySelector('[data-filter-year]');
            var type = shell.querySelector('[data-filter-type]');
            var cards = selectAll('.movie-card', grid);

            function apply() {
                var keywordValue = keyword ? keyword.value.trim().toLowerCase() : '';
                var yearValue = year ? year.value : '';
                var typeValue = type ? type.value : '';
                cards.forEach(function (card) {
                    var text = (card.getAttribute('data-search') || '').toLowerCase();
                    var matchKeyword = !keywordValue || text.indexOf(keywordValue) !== -1;
                    var matchYear = !yearValue || card.getAttribute('data-year') === yearValue;
                    var matchType = !typeValue || card.getAttribute('data-type') === typeValue;
                    card.classList.toggle('is-hidden', !(matchKeyword && matchYear && matchType));
                });
            }

            [keyword, year, type].forEach(function (control) {
                if (control) {
                    control.addEventListener('input', apply);
                    control.addEventListener('change', apply);
                }
            });
            apply();
        });
    }

    function movieCard(movie) {
        var tags = (movie.tags || []).slice(0, 4).map(function (tag) {
            return '<span>' + escapeHtml(tag) + '</span>';
        }).join('');
        return '' +
            '<article class="movie-card">' +
                '<a class="poster-link" href="' + escapeAttribute(movie.url) + '" aria-label="观看' + escapeAttribute(movie.title) + '">' +
                    '<img src="' + escapeAttribute(movie.cover) + '" alt="' + escapeAttribute(movie.title) + '" loading="lazy">' +
                    '<span class="poster-play">▶</span>' +
                '</a>' +
                '<div class="card-body">' +
                    '<div class="card-meta">' +
                        '<span>' + escapeHtml(movie.year) + '</span>' +
                        '<span>' + escapeHtml(movie.region) + '</span>' +
                        '<span>' + escapeHtml(movie.type) + '</span>' +
                    '</div>' +
                    '<h2><a href="' + escapeAttribute(movie.url) + '">' + escapeHtml(movie.title) + '</a></h2>' +
                    '<p>' + escapeHtml(movie.one_line) + '</p>' +
                    '<div class="tag-row">' + tags + '</div>' +
                '</div>' +
            '</article>';
    }

    function escapeHtml(value) {
        return String(value || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function escapeAttribute(value) {
        return escapeHtml(value);
    }

    function initSearch() {
        var results = document.getElementById('search-results');
        var status = document.getElementById('search-status');
        var input = document.getElementById('search-input');
        if (!results || !status || !input || !window.MOVIES) {
            return;
        }
        var params = new URLSearchParams(window.location.search);
        var initial = params.get('q') || '';
        input.value = initial;

        function render() {
            var value = input.value.trim().toLowerCase();
            if (!value) {
                results.innerHTML = '';
                status.textContent = '输入关键词开始搜索';
                return;
            }
            var matched = window.MOVIES.filter(function (movie) {
                return [movie.title, movie.region, movie.type, movie.year, movie.genre, (movie.tags || []).join(' '), movie.one_line]
                    .join(' ')
                    .toLowerCase()
                    .indexOf(value) !== -1;
            }).slice(0, 240);
            results.innerHTML = matched.map(movieCard).join('');
            status.textContent = '为你找到 ' + matched.length + ' 条相关内容';
        }

        input.addEventListener('input', render);
        render();
    }

    document.addEventListener('DOMContentLoaded', function () {
        initMenu();
        initHero();
        initFilters();
        initSearch();
    });
})();
