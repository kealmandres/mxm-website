// Site-wide touches, loaded on every page.

// The footer year follows the calendar, so it never needs updating by hand.
document.querySelectorAll('.footer-year').forEach(el => { el.textContent = new Date().getFullYear(); });

// A paragraph or list item never ends on a single word: its last two words are joined with a
// non-breaking space, so they wrap together. Where the pair is too long for its box the join is
// undone, so text never spills out. Re-checked whenever the box changes size (a rotated phone,
// a pop-up or FAQ answer opening).
(() => {
    const NBSP = ' ';
    // The text node holding the space before the element's last word, and the pattern that finds it
    function lastSpace(el) {
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        const nodes = [];
        while (walker.nextNode()) nodes.push(walker.currentNode);
        let wordSeen = false;
        for (const node of nodes.reverse()) {
            const pattern = wordSeen ? /\s+(?=\S*$)/ : /\s+(?=\S+\s*$)/;
            if (pattern.test(node.data)) return { node, pattern };
            if (/\S/.test(node.data)) wordSeen = true;
        }
        return null;
    }
    const joins = new Map(); // element -> { node, loose, joined }
    const observer = new ResizeObserver(entries => {
        for (const { target: el } of entries) {
            const j = joins.get(el);
            j.node.data = j.joined;
            if (el.scrollWidth > el.clientWidth) j.node.data = j.loose;
        }
    });
    function joinIn(root) {
        root.querySelectorAll('p, li, blockquote').forEach(el => {
            if (joins.has(el) || el.querySelector('p, li, div, ul, ol')) return; // inner blocks are handled on their own
            const found = lastSpace(el);
            if (!found) return;
            const loose = found.node.data;
            joins.set(el, { node: found.node, loose, joined: loose.replace(found.pattern, NBSP) });
            observer.observe(el);
        });
    }
    joinIn(document);
    // Text added after the page loads (testimonials, chat replies) gets the same treatment
    new MutationObserver(records => {
        for (const r of records) for (const n of r.addedNodes) if (n.nodeType === 1) joinIn(n.parentNode ?? n);
    }).observe(document.body, { childList: true, subtree: true });
})();
