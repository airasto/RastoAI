/* =========================================================
   gate.js – spoločná logika pre stránky článkov
   ⚙️ KONFIGURÁCIA – vyplň rovnaké hodnoty ako v index.html
   ========================================================= */
const CONFIG = {
    EMAILJS_PUBLIC_KEY: "eNtSPPDobXrfI3feo",        // EmailJS → Account → Public Key
    EMAILJS_SERVICE_ID: "service_ceutwej",        // EmailJS → Email Services
    EMAILJS_TEMPLATE_NOTIFY: "template_zeubrt4", // notifikácia pre teba (rovnaká šablóna ako na hlavnej stránke)
    NOTIFY_EMAIL: "rasto.kozlik.ai@gmail.com"
};

/* ===== Dark mode toggle ===== */
(function () {
    function toggleTheme() {
        const isDark = document.documentElement.classList.toggle('dark');
        try { localStorage.setItem('rk-theme', isDark ? 'dark' : 'light'); } catch (e) {}
    }
    document.querySelectorAll('[data-theme-toggle]').forEach(b => b.addEventListener('click', toggleTheme));
})();

/* ===== Rok vo footeri ===== */
document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());

/* ===== Lišta priebehu čítania ===== */
(function () {
    const bar = document.createElement('div');
    bar.setAttribute('aria-hidden', 'true');
    bar.style.cssText = 'position:fixed;top:0;left:0;height:3px;background:#E60000;width:0;z-index:60;transition:width .1s linear;';
    document.body.appendChild(bar);
    function update() {
        const h = document.documentElement;
        const max = h.scrollHeight - h.clientHeight;
        bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
})();

/* =========================================================
   E-MAIL GATE
   Prvá časť článku je viditeľná, zvyšok je rozmazaný.
   Správa sa rovnako ako formulár na prompty (site.js): článok sa
   odomkne, až keď sa e-mail naozaj odošle Rasťovi. Pri chybe ostane
   zamknutý a čitateľ uvidí hlášku. Odomknutie platí pre všetky
   články (localStorage).
   ========================================================= */
(function () {
    const KEY = 'rk-clanky-odomknute';
    const gateWrap = document.getElementById('gate-wrap');
    const gated = document.getElementById('gated');
    const overlay = document.getElementById('gate-overlay');
    if (!gateWrap || !gated || !overlay) return;

    function unlock() {
        gated.classList.remove('gated-locked');
        overlay.classList.add('hidden');
    }

    try { if (localStorage.getItem(KEY) === '1') { unlock(); return; } } catch (e) {}

    const form = document.getElementById('gate-form');
    const statusEl = document.getElementById('gate-status');
    const emailEl = document.getElementById('gate-email');
    const consentEl = document.getElementById('gate-consent');
    const btn = document.getElementById('gate-submit');

    function showStatus(msg, ok) {
        statusEl.textContent = msg;
        statusEl.className = 'mt-4 text-center text-sm font-semibold rounded-xl px-4 py-3 ' +
            (ok ? 'bg-green-100 dark:bg-green-950/50 text-green-700 dark:text-green-400'
                : 'bg-[#FFF5F5] dark:bg-[#E60000]/10 text-[#AA0000] dark:text-[#FF4D4D]');
    }

    const configured = CONFIG.EMAILJS_PUBLIC_KEY && !CONFIG.EMAILJS_PUBLIC_KEY.startsWith('TVOJ_');
    if (configured && window.emailjs) emailjs.init({ publicKey: CONFIG.EMAILJS_PUBLIC_KEY });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = emailEl.value.trim();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { showStatus('Zadajte platnú e-mailovú adresu.', false); return; }
        if (!consentEl.checked) { showStatus('Pre odomknutie článku je potrebný súhlas so spracovaním e-mailu.', false); return; }

        btn.disabled = true;
        showStatus('Odosielam…', true);

        try {
            if (!configured || !window.emailjs) throw new Error('EmailJS nie je dostupný');
            const h1 = document.querySelector('h1');
            await emailjs.send(CONFIG.EMAILJS_SERVICE_ID, CONFIG.EMAILJS_TEMPLATE_NOTIFY, {
                user_email: email,
                to_email: CONFIG.NOTIFY_EMAIL,
                message: 'Odomknutie článku: ' + (h1 ? h1.textContent.trim() : document.title),
                page_url: window.location.href,
                date: new Date().toLocaleString('sk-SK')
            });
        } catch (err) {
            console.error('EmailJS error:', err);
            showStatus('Niečo sa pokazilo. Skúste to znova, alebo mi napíšte na ' + CONFIG.NOTIFY_EMAIL, false);
            btn.disabled = false;
            return;
        }

        try { localStorage.setItem(KEY, '1'); } catch (e2) {}
        unlock();
    });
})();
