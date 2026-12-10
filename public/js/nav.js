// WZ navigation bar. Add to any operator view:
//   <script src="/js/nav.js"></script>
// Reads /api/nav and draws a top bar with one dropdown per category.
// Skipped on broadcast pages (display: true in pages.json), inside iframes, or with ?nonav in the URL.
(function () {
    if (window.top !== window.self) return;
    if (/[?&]nonav\b/i.test(location.search)) return;

    var css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = '/styles/nav.css';
    document.head.appendChild(css);

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }
    function norm(p) { return (p || '').replace(/\/+$/, '').toLowerCase() || '/'; }

    var here = norm(location.pathname);

    function isCurrent(page) {
        return norm(page.route) === here || (page.view && norm('/view/' + page.view) === here);
    }

    function linkAttrs(page) {
        var a = ' href="' + esc(page.route) + '"';
        if (page.display) a += ' target="_blank" rel="noopener"';
        if (page.confirm) a += ' data-wz-confirm="' + esc(page.title) + '"';
        if (page.status === 'missing' || page.status === 'disabled') a += ' aria-disabled="true"';
        return a;
    }

    function badge(page) {
        if (page.status === 'missing') return '<span class="wz-badge wz-bad">missing</span>';
        if (page.status === 'disabled') return '<span class="wz-badge wz-off">off</span>';
        if (page.status === 'empty') return '<span class="wz-badge wz-off">empty</span>';
        if (page.display) return '<span class="wz-badge">display</span>';
        return '';
    }

    function build(nav) {
        var current = nav.pages.filter(isCurrent)[0];
        if (current && current.display) return;   // never overlay broadcast screens

        var html = '<a class="wz-brand" href="/">WZ Arena</a><div class="wz-menus">';
        nav.categories.forEach(function (cat) {
            var pages = nav.pages.filter(function (p) { return p.category === cat.id && !p.hidden; });
            if (!pages.length) return;
            var active = pages.some(isCurrent) ? ' wz-active' : '';
            html += '<details class="wz-menu' + active + '"><summary>' + esc(cat.title) + '</summary><div class="wz-drop">';
            pages.forEach(function (p) {
                html += '<a class="wz-item wz-' + esc(p.status) + (isCurrent(p) ? ' wz-current' : '') + '"' + linkAttrs(p) +
                    ' title="' + esc(p.reason || p.description) + '">' + esc(p.title) + badge(p) + '</a>';
            });
            html += '</div></details>';
        });
        html += '</div>';
        if (current) html += '<span class="wz-here">' + esc(current.title) + '</span>';

        var bar = document.createElement('nav');
        bar.id = 'wz-nav';
        bar.innerHTML = html;
        document.body.insertBefore(bar, document.body.firstChild);
        document.body.classList.add('wz-has-nav');

        // one dropdown open at a time, close on outside click
        var menus = bar.querySelectorAll('details');
        Array.prototype.forEach.call(menus, function (d) {
            d.addEventListener('toggle', function () {
                if (!d.open) return;
                Array.prototype.forEach.call(menus, function (o) { if (o !== d) o.open = false; });
            });
        });
        document.addEventListener('click', function (e) {
            if (!bar.contains(e.target)) Array.prototype.forEach.call(menus, function (o) { o.open = false; });
        });
    }

    // confirm prompt for server actions (works for the bar and the home page)
    document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[data-wz-confirm], a[aria-disabled="true"]');
        if (!a) return;
        if (a.getAttribute('aria-disabled') === 'true') { e.preventDefault(); return; }
        if (!window.confirm('Run "' + a.getAttribute('data-wz-confirm') + '" on the server?')) e.preventDefault();
    });

    function start() {
        fetch('/api/nav', { cache: 'no-store' })
            .then(function (r) { return r.json(); })
            .then(function (nav) {
                window.WZNav = nav;
                build(nav);
                document.dispatchEvent(new CustomEvent('wznav:ready', { detail: nav }));
            })
            .catch(function (err) { console.warn('WZ nav unavailable', err); });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
})();
