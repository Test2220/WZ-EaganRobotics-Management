// Home page launcher: renders every registered page by category, plus every .pode file on disk.
// Needs nav.js loaded first (it fetches /api/nav and fires 'wznav:ready').
(function () {
    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    function tile(p) {
        var attrs = ' href="' + esc(p.route) + '"';
        if (p.display) attrs += ' target="_blank" rel="noopener"';
        if (p.confirm) attrs += ' data-wz-confirm="' + esc(p.title) + '"';
        if (p.status === 'missing' || p.status === 'disabled') attrs += ' aria-disabled="true"';

        var tag = '';
        if (p.status === 'missing') tag = '<span class="wz-badge wz-bad">view file missing</span>';
        else if (p.status === 'disabled') tag = '<span class="wz-badge wz-off">' + esc(p.reason || 'off') + '</span>';
        else if (p.status === 'empty') tag = '<span class="wz-badge wz-off">empty file</span>';
        else if (p.display) tag = '<span class="wz-badge">opens in new tab</span>';

        return '<a class="wz-tile wz-' + esc(p.status) + '"' + attrs + '>' +
            '<strong>' + esc(p.title) + '</strong>' + tag +
            '<span class="wz-desc">' + esc(p.description) + '</span>' +
            '<code>' + esc(p.route) + '</code></a>';
    }

    function render(nav) {
        var out = '';
        nav.categories.forEach(function (cat) {
            var pages = nav.pages.filter(function (p) { return p.category === cat.id && !p.hidden; });
            if (!pages.length) return;
            out += '<section class="wz-cat"><h2>' + esc(cat.title) + '</h2><div class="wz-grid">' +
                pages.map(tile).join('') + '</div></section>';
        });

        out += '<section class="wz-cat"><h2>All view files <small>(' + nav.files.length + ' .pode files in /views)</small></h2>' +
            '<input id="wz-filter" type="search" placeholder="Filter files..." autocomplete="off" />' +
            '<table class="wz-files"><thead><tr><th>View file</th><th>Direct link</th><th>Nav entry</th></tr></thead><tbody>';
        nav.files.forEach(function (f) {
            out += '<tr data-name="' + esc(f.view.toLowerCase()) + '">' +
                '<td><code>views/' + esc(f.view) + '.pode</code>' + (f.empty ? ' <span class="wz-badge wz-off">empty</span>' : '') + '</td>' +
                '<td><a href="' + esc(f.url) + '">' + esc(f.url) + '</a></td>' +
                '<td>' + (f.registered ? esc(f.title) : '<span class="wz-badge wz-off">not in pages.json</span>') + '</td></tr>';
        });
        out += '</tbody></table></section>';

        var root = document.getElementById('wz-home');
        root.innerHTML = out;

        document.getElementById('wz-filter').addEventListener('input', function () {
            var q = this.value.toLowerCase();
            Array.prototype.forEach.call(root.querySelectorAll('.wz-files tbody tr'), function (tr) {
                tr.style.display = tr.getAttribute('data-name').indexOf(q) === -1 ? 'none' : '';
            });
        });
    }

    if (window.WZNav) render(window.WZNav);
    else document.addEventListener('wznav:ready', function (e) { render(e.detail); });
})();
