/* Make a whole card open its post, not just the "Read" link.
   Clicks on a real link or button inside the card still do their own thing,
   and selecting text in a card doesn't navigate. */
(function () {
    var SELECTOR = '.writing-card, .blog-card';
    function primaryLink(card) {
        return card.querySelector('h2 a[href], h3 a[href]') || card.querySelector('a[href]');
    }
    document.addEventListener('click', function (e) {
        if (e.defaultPrevented || e.button !== 0) return;
        var card = e.target.closest(SELECTOR);
        if (!card || e.target.closest('a, button, input, select, textarea, summary, label')) return;
        var sel = window.getSelection && window.getSelection();
        if (sel && String(sel).length && card.contains(sel.anchorNode)) return;
        var link = primaryLink(card);
        if (!link) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || link.target === '_blank') window.open(link.href, '_blank', 'noopener');
        else window.location.href = link.href;
    });
    function mark(root) {
        (root || document).querySelectorAll(SELECTOR).forEach(function (card) {
            if (primaryLink(card)) card.classList.add('is-clickable');
        });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { mark(); });
    else mark();
})();
