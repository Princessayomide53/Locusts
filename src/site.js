(function () {
    // Read Aloud UI Sync (Mute icon + "Stop" text + immediate stop)
    const MUTE_SVG_INNER =
        '<path d="M2 9.99979V13.9998C2 15.9998 3 16.9998 5 16.9998H6.43C6.8 16.9998 7.17 17.1098 7.49 17.2998L10.41 19.1298C12.93 20.7098 15 19.5598 15 16.5898V7.40979C15 4.42979 12.93 3.28979 10.41 4.86979L7.49 6.69979C7.17 6.88979 6.8 6.99979 6.43 6.99979H5C3 6.99979 2 7.99979 2 9.99979Z" stroke="currentColor" stroke-width="1.5"/>' +
        '<path d="M22 13.96L18.04 10" stroke="currentColor" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M21.96 10.04L18 14" stroke="currentColor" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/>';

    function updateReadAloudButtonUI(btn) {
        if (!btn) return;
        const isSpeaking = btn.getAttribute('aria-pressed') === 'true';
        const svg = btn.querySelector('svg');
        const label = btn.querySelector('span');

        if (svg) {
            if (!btn.dataset.idleSvgInner) {
                btn.dataset.idleSvgInner = svg.innerHTML;
            }
            svg.innerHTML = isSpeaking ? MUTE_SVG_INNER : btn.dataset.idleSvgInner;
        }
        if (label) {
            label.textContent = isSpeaking ? 'Stop' : 'Read aloud';
        }
        btn.setAttribute('aria-label', isSpeaking ? 'Stop reading aloud' : 'Read aloud');
    }

    const desktopReadBtn = document.getElementById('read-aloud-btn');
    const mobileReadBtn = document.getElementById('mobile-read-aloud-btn');

    [desktopReadBtn, mobileReadBtn].forEach((btn) => {
        if (!btn) return;
        updateReadAloudButtonUI(btn);
        new MutationObserver(() => updateReadAloudButtonUI(btn)).observe(btn, {
            attributes: true,
            attributeFilter: ['aria-pressed']
        });
    });

    function stopSpeakingImmediately() {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
        if (desktopReadBtn) desktopReadBtn.setAttribute('aria-pressed', 'false');
        if (mobileReadBtn) mobileReadBtn.setAttribute('aria-pressed', 'false');
    }

    window.addEventListener('pagehide', stopSpeakingImmediately);
})();
