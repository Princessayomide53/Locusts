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

    // Cookie Policy & Privacy Policy Consent Pop-up (matches LOTUS Bank Manage Cookie Consent design)
    (function initCookieConsent() {
        const STORAGE_KEY = 'lotus_cookie_consent';

        function getSavedConsent() {
            try {
                const raw = localStorage.getItem(STORAGE_KEY);
                if (!raw) return null;
                const parsed = JSON.parse(raw);
                if (parsed && (parsed.status === 'accepted' || parsed.status === 'declined' || parsed.status === 'custom')) {
                    return parsed;
                }
                return null;
            } catch (e) {
                return null;
            }
        }

        function saveConsent(payload) {
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify({
                    ...payload,
                    updatedAt: new Date().toISOString()
                }));
            } catch (e) { }
        }

        if (getSavedConsent()) return;

        const overlay = document.createElement('div');
        overlay.id = 'lotus-cookie-banner';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-labelledby', 'lotus-cookie-title');
        overlay.className = 'fixed inset-0 z-50 flex items-end justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs overflow-y-auto';

        const modalCard = document.createElement('div');
        modalCard.className = 'w-full max-w-[1340px] max-h-[calc(100dvh-2rem)] overflow-y-auto bg-white dark:bg-slate-900 rounded-[20px] sm:rounded-[24px] shadow-[0_24px_64px_rgba(15,23,42,0.28)] ring-1 ring-slate-200/80 dark:ring-slate-800 px-5 py-6 sm:px-8 sm:py-7 font-manrope';

        modalCard.innerHTML = `
            <div class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 lg:gap-10">
                <div class="flex-1 min-w-0 max-w-[640px]">
                    <div class="flex items-center gap-2.5 mb-2">
                        <svg class="w-5 h-5 shrink-0" viewBox="0 0 30 30" fill="none" aria-hidden="true">
                            <path d="M3.74696 8.38177L2.74852 8.61146C2.74852 8.61146 1.36337 10.749 1.06102 13.0224C0.871178 14.4497 0.864147 16.313 0.995397 17.2411C1.12899 18.1693 1.60712 20.1451 2.35946 21.5372C3.08368 22.8779 3.78915 23.4052 4.56024 23.8716C4.89071 24.0708 5.18602 24.7529 5.70165 25.0833C6.18446 25.3927 6.82196 25.4536 6.82196 25.4536C6.82196 25.4536 8.58446 28.2216 12.3977 28.7021C16.872 29.2646 19.061 27.2443 19.061 27.2443C19.061 27.2443 20.8516 27.2396 22.5415 26.5154C24.4376 25.7021 25.4501 24.0099 25.4501 24.0099C25.4501 24.0099 27.8243 21.9661 28.5766 19.5193C29.1813 17.5552 29.1977 13.8216 28.7337 12.0638C28.2696 10.306 27.372 8.81771 26.6595 7.8638C26.0923 7.10443 19.7595 3.7388 18.9954 3.4388C18.2337 3.14115 11.1391 2.67709 10.8743 2.8763C10.6095 3.07787 3.74696 8.38177 3.74696 8.38177Z" fill="#AC5811" />
                            <path d="M6.21856 4.6292C4.56621 5.97452 3.71075 6.67764 2.85293 8.36045C1.99512 10.0433 2.27168 12.2769 2.42637 13.1019C2.57871 13.9269 2.85528 15.5183 3.00762 16.3128C3.15996 17.1097 3.56543 18.9987 4.68809 20.1683C6.26075 21.8065 7.68575 22.3714 7.68575 22.3714C7.68575 22.3714 8.84122 24.162 11.6326 25.1862C15.3029 26.5315 16.9553 24.5745 18.3615 24.0542C19.7678 23.5339 21.4506 23.5034 22.8897 22.4933C24.3264 21.4831 25.9178 20.2597 26.9584 17.6909C27.999 15.1222 27.7834 13.9901 27.8139 13.348C27.8443 12.7058 27.7529 9.6167 26.56 7.72061C25.367 5.82452 23.9326 4.68545 23.3795 4.32452C22.1561 3.52998 17.7873 1.6292 16.6881 1.41592C15.5865 1.20264 11.6584 1.53545 10.0998 2.17764C8.54121 2.81983 6.21856 4.6292 6.21856 4.6292Z" fill="#F29F58" />
                            <path d="M9.71865 7.08477C9.71865 7.08477 7.5085 7.0707 7.54834 7.29102C7.59053 7.51133 7.78272 8.23789 8.35928 8.26602C8.93584 8.29414 9.67881 8.34805 10.0351 8.23789C10.3913 8.12773 11.3804 7.33086 11.3804 6.97461C11.3804 6.61836 10.9819 6.0957 10.9819 6.0957L9.71865 7.08477ZM12.8757 11.1371C12.8757 11.1371 12.8499 11.1535 12.8124 11.184C12.7022 11.2754 12.4913 11.4887 12.5733 11.7277C12.6835 12.0441 13.328 12.6348 13.9608 12.6348C14.5937 12.6348 14.9358 12.0441 15.046 11.6598C15.1562 11.2754 15.0999 11.041 15.0999 11.041L12.8757 11.1371ZM7.94678 12.9371C7.94678 12.9371 7.5624 13.0754 7.57647 13.3215C7.59053 13.5676 7.68662 14.0223 8.18115 14.5027C8.68037 14.9879 9.40459 15.1215 10.0632 14.9434C10.7218 14.7652 11.2022 14.2707 11.1483 13.6121C11.0944 12.9535 10.4616 12.4449 10.4616 12.4449L7.94678 12.9371ZM5.10381 16.577C5.10381 16.577 4.69131 16.673 4.7335 16.9473C4.77568 17.2215 5.24209 18.0863 5.98272 17.9902C6.72334 17.8941 7.89287 17.0434 7.89287 16.7129C7.89287 16.3824 7.30225 15.9441 7.30225 15.9441L5.10381 16.577ZM10.1569 20.0105C10.1569 20.0105 10.0046 20.8965 11.1999 21.2199C13.1921 21.7566 13.3983 20.5473 13.3983 20.5473L10.1569 20.0105ZM17.9827 20.4207C17.9827 20.4207 17.4483 20.9551 18.0554 21.3746C18.6624 21.7941 19.3538 21.9371 20.0054 21.8645C20.6569 21.7918 21.1022 21.2715 21.1022 21.2715L17.9827 20.4207ZM22.9702 14.4863C22.9702 14.4863 21.9624 14.9949 22.7429 15.8738C23.3358 16.5441 24.6929 16.4082 25.2483 16.0309C25.6116 15.7848 25.7194 15.3488 25.5835 15.1285C25.4452 14.9082 22.9702 14.4863 22.9702 14.4863ZM19.0702 8.66445C19.0702 8.66445 19.0163 9.81523 20.5679 9.77773C22.7382 9.72383 22.464 8.37617 22.464 8.37617L19.0702 8.66445Z" fill="#593329" />
                        </svg>
                        <h2 id="lotus-cookie-title" class="font-manrope font-bold text-[18px] sm:text-[20px] lg:text-[22px] text-[#0F172A] dark:text-white leading-snug">
                            Manage Cookie Consent
                        </h2>
                    </div>
                    <p class="font-manrope text-[13px] sm:text-[13.5px] lg:text-[14.5px] leading-[1.6] text-[#64748B] dark:text-slate-300">
                        We use cookies to enhance your browsing experience, improve website functionality and performance, and help us continually improve our services. By selecting &ldquo;<span class="text-[#20D5D5] font-medium">Accept All</span>,&rdquo; you consent to the use of cookies on your device. For more information, please see our
                        <a href="https://www.lotusbank.com/cookie-policy" target="_blank" rel="noopener noreferrer"
                            class="text-[#20D5D5] hover:underline font-medium rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00CFD1]">Cookie Policy.</a>
                    </p>

                    <fieldset id="lotus-cookie-prefs" class="hidden mt-5 flex flex-col gap-3 max-w-[460px]">
                        <legend class="sr-only">Cookie categories</legend>
                        <div class="flex items-center justify-between gap-4 rounded-[10px] bg-[#F5F6FF] dark:bg-slate-800/80 px-4 py-3 min-h-[48px]">
                            <span class="font-manrope font-semibold text-[13.5px] text-[#17183F] dark:text-slate-100">
                                Necessary Cookies
                            </span>
                            <span class="inline-flex items-center gap-2 shrink-0">
                                <span class="font-manrope font-semibold text-[13px] text-[#1E0089] dark:text-[#20D5D5]">
                                    Always Active
                                </span>
                                <svg class="w-[20px] h-[20px] text-[#1E0089] dark:text-[#20D5D5] shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                    <circle cx="12" cy="12" r="9.25" stroke="currentColor" stroke-width="1.6" />
                                    <path d="M8.5 12.3L10.8 14.6L15.6 9.8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
                                </svg>
                            </span>
                        </div>
                        <label for="cookie-functionality-toggle" class="flex items-center justify-between gap-4 rounded-[10px] bg-[#F5F6FF] dark:bg-slate-800/80 px-4 py-3 min-h-[48px] cursor-pointer">
                            <span class="font-manrope font-semibold text-[13.5px] text-[#17183F] dark:text-slate-100">
                                Functionality Cookies
                            </span>
                            <span class="relative inline-flex items-center shrink-0">
                                <input type="checkbox" id="cookie-functionality-toggle" role="switch" checked aria-label="Functionality Cookies" class="sr-only peer">
                                <span aria-hidden="true" class="w-11 h-6 rounded-full bg-slate-300 dark:bg-slate-600 peer-checked:bg-[#1E0089] dark:peer-checked:bg-[#20D5D5] transition-colors duration-150 ease-out"></span>
                                <span aria-hidden="true" class="pointer-events-none absolute left-0.5 top-0.5 w-5 h-5 rounded-full bg-white shadow-xs transition-transform duration-150 ease-out peer-checked:translate-x-5"></span>
                            </span>
                        </label>
                    </fieldset>
                </div>

                <div class="w-full lg:w-[340px] xl:w-[360px] shrink-0 flex flex-col gap-3" role="group" aria-label="Cookie consent actions">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <button type="button" id="lotus-cookie-accept"
                            class="min-h-[44px] px-5 rounded-full bg-[#00CFD1] hover:bg-[#00B8BA] text-white font-manrope font-bold text-[12px] tracking-[0.04em] uppercase transition-[background-color,scale] duration-150 ease-out motion-safe:active:scale-[0.97] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00CFD1]">
                            ACCEPT ALL
                        </button>
                        <button type="button" id="lotus-cookie-decline"
                            class="min-h-[44px] px-5 rounded-full bg-white dark:bg-transparent border border-[#E03137] hover:bg-rose-50 dark:hover:bg-rose-950/40 text-[#E03137] dark:text-[#F87171] font-figtree font-bold text-[12px] tracking-[0.04em] uppercase transition-[background-color,scale] duration-150 ease-out motion-safe:active:scale-[0.97] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EF4444]">
                            DENY
                        </button>
                    </div>
                    <button type="button" id="lotus-cookie-manage" aria-expanded="false"
                        class="w-full min-h-[44px] px-5 rounded-full bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-[#111827] dark:text-white font-figtree font-bold text-[12px] tracking-[0.04em] uppercase transition-[background-color,scale] duration-150 ease-out motion-safe:active:scale-[0.97] shadow-[0_1px_2px_rgba(15,23,42,0.03)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E0089]">
                        VIEW PREFERENCES
                    </button>
                    <button type="button" id="lotus-cookie-save"
                        class="hidden w-full min-h-[44px] px-5 rounded-full bg-[#1E0089] hover:bg-[#16006B] text-white font-manrope font-bold text-[12px] tracking-[0.04em] uppercase transition-[background-color,scale] duration-150 ease-out motion-safe:active:scale-[0.97] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E0089]">
                        SAVE PREFERENCES
                    </button>
                </div>
            </div>
        `;

        overlay.appendChild(modalCard);
        document.body.appendChild(overlay);
        document.documentElement.classList.add('overflow-hidden');

        const prefsBox = overlay.querySelector('#lotus-cookie-prefs');
        const manageBtn = overlay.querySelector('#lotus-cookie-manage');
        const saveBtn = overlay.querySelector('#lotus-cookie-save');
        const acceptBtn = overlay.querySelector('#lotus-cookie-accept');
        const declineBtn = overlay.querySelector('#lotus-cookie-decline');

        function closeBanner() {
            document.documentElement.classList.remove('overflow-hidden');
            overlay.remove();
        }

        if (manageBtn && prefsBox && saveBtn) {
            manageBtn.addEventListener('click', () => {
                prefsBox.classList.remove('hidden');
                manageBtn.classList.add('hidden');
                manageBtn.setAttribute('aria-expanded', 'true');
                saveBtn.classList.remove('hidden');
            });
        }

        if (acceptBtn) {
            acceptBtn.addEventListener('click', () => {
                saveConsent({ status: 'accepted', essential: true, functional: true });
                closeBanner();
            });
            acceptBtn.focus();
        }

        if (declineBtn) {
            declineBtn.addEventListener('click', () => {
                saveConsent({ status: 'declined', essential: true, functional: false });
                closeBanner();
            });
        }

        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
                const functional = Boolean(overlay.querySelector('#cookie-functionality-toggle')?.checked);
                saveConsent({ status: 'custom', essential: true, functional });
                closeBanner();
            });
        }
    })();
})();
