(() => {
  /* === TEMPORARY: Accent & Family color tester helpers (remove after design sign-off) === */
  const ACCENT_STORAGE_KEY = "ili_test_accent";
  const ACCENT_CARE_KEY = "ili_test_accent_care";
  const FAMILY_STORAGE_KEY = "ili_test_family";
  const DEFAULT_ACCENT = "#f6520f";
  const DEFAULT_FAMILY = "#c2f446";
  const ACCENT_PRESETS = [
    { name: "Оранжевый", hex: "#f6520f" },
    { name: "Лайм", hex: "#c2f446" },
    { name: "Синий", hex: "#255899" },
    { name: "Изумрудный", hex: "#15803d" },
    { name: "Фиолетовый", hex: "#6d28d9" },
    { name: "Графит", hex: "#1d1d1f" }
  ];
  const FAMILY_PRESETS = [
    { name: "Лайм", hex: "#c2f446" },
    { name: "Яркий лайм", hex: "#b8f035" },
    { name: "Насыщенный лайм", hex: "#97d700" },
    { name: "Тёмно-синий", hex: "#152236" },
    { name: "Изумрудный", hex: "#15803d" },
    { name: "Фиолетовый", hex: "#6d28d9" }
  ];

  function normalizeHex(raw) {
    if (typeof raw !== "string") return null;
    const clean = raw.trim().replace(/^#/, "");
    if (/^[0-9a-fA-F]{3}$/.test(clean)) {
      return "#" + clean.split("").map((c) => c + c).join("").toLowerCase();
    }
    if (/^[0-9a-fA-F]{6}$/.test(clean)) {
      return "#" + clean.toLowerCase();
    }
    return null;
  }

  function hexToRgb(hex) {
    const val = parseInt(hex.slice(1), 16);
    return [(val >> 16) & 255, (val >> 8) & 255, val & 255];
  }

  function mixHex(hex, targetRgb, amount) {
    const [r, g, b] = hexToRgb(hex);
    const nr = Math.round(r + (targetRgb[0] - r) * amount);
    const ng = Math.round(g + (targetRgb[1] - g) * amount);
    const nb = Math.round(b + (targetRgb[2] - b) * amount);
    return "#" + [nr, ng, nb].map((v) => v.toString(16).padStart(2, "0")).join("");
  }

  function relativeLuminance(hex) {
    const [r, g, b] = hexToRgb(hex).map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function isLightHex(hex) {
    return relativeLuminance(hex) > 0.42;
  }

  function applyTestAccent(hex, syncCare) {
    const rootStyle = document.documentElement.style;
    const careVars = [
      "--tier-care",
      "--tier-care-soft",
      "--accent-glow",
      "--accent-border",
      "--accent-border-soft",
      "--accent-shadow",
      "--accent-tint",
      "--accent-pill-bg",
      "--accent-pill-ink"
    ];
    const valid = normalizeHex(hex);
    if (!valid || valid === DEFAULT_ACCENT) {
      ["--accent", "--accent-hover", "--accent-soft", "--accent-ink", ...careVars].forEach((prop) =>
        rootStyle.removeProperty(prop)
      );
      if (valid && syncCare === false) {
        rootStyle.setProperty("--tier-care", DEFAULT_ACCENT);
        rootStyle.setProperty("--tier-care-soft", "rgba(246, 82, 15, 0.12)");
      }
      return DEFAULT_ACCENT;
    }

    const [r, g, b] = hexToRgb(valid);
    rootStyle.setProperty("--accent", valid);
    rootStyle.setProperty("--accent-hover", mixHex(valid, [0, 0, 0], 0.12));
    rootStyle.setProperty("--accent-soft", `rgba(${r}, ${g}, ${b}, 0.12)`);
    rootStyle.setProperty("--accent-ink", isLightHex(valid) ? "#111113" : "#ffffff");

    if (syncCare) {
      rootStyle.setProperty("--tier-care", valid);
      rootStyle.setProperty("--tier-care-soft", `rgba(${r}, ${g}, ${b}, 0.12)`);
      rootStyle.setProperty("--accent-glow", `rgba(${r}, ${g}, ${b}, 0.22)`);
      rootStyle.setProperty("--accent-border", `rgba(${r}, ${g}, ${b}, 0.42)`);
      rootStyle.setProperty("--accent-border-soft", `rgba(${r}, ${g}, ${b}, 0.32)`);
      rootStyle.setProperty("--accent-shadow", `rgba(${r}, ${g}, ${b}, 0.16)`);
      rootStyle.setProperty("--accent-tint", `rgba(${r}, ${g}, ${b}, 0.04)`);
      rootStyle.setProperty("--accent-pill-bg", `rgba(${r}, ${g}, ${b}, 0.2)`);
      rootStyle.setProperty("--accent-pill-ink", mixHex(valid, [255, 255, 255], 0.36));
    } else {
      careVars.forEach((prop) => rootStyle.removeProperty(prop));
      rootStyle.setProperty("--tier-care", DEFAULT_ACCENT);
      rootStyle.setProperty("--tier-care-soft", "rgba(246, 82, 15, 0.12)");
    }
    return valid;
  }

  const FAMILY_CSS_VARS = [
    "--tier-family",
    "--tier-family-soft",
    "--tier-family-bg",
    "--tier-family-ink",
    "--tier-family-muted",
    "--tier-family-badge-bg",
    "--tier-family-divider",
    "--tier-family-card-border",
    "--tier-family-shadow",
    "--tier-family-cta-bg",
    "--tier-family-cta-hover",
    "--tier-family-cta-ink",
    "--tier-family-light",
    "--tier-family-light-soft",
    "--tier-family-border",
    "--tier-family-tint"
  ];

  function applyTestFamily(hex) {
    const rootStyle = document.documentElement.style;
    const valid = normalizeHex(hex);
    if (!valid || valid === DEFAULT_FAMILY) {
      FAMILY_CSS_VARS.forEach((prop) => rootStyle.removeProperty(prop));
      return DEFAULT_FAMILY;
    }

    const [r, g, b] = hexToRgb(valid);
    const lum = relativeLuminance(valid);
    const lightBg = lum > 0.36;
    const surfaceText = lum > 0.18 ? mixHex(valid, [0, 0, 0], Math.min(0.72, 0.35 + lum * 0.45)) : valid;
    const darkPillText = lum < 0.22 ? mixHex(valid, [255, 255, 255], 0.46) : valid;

    rootStyle.setProperty("--tier-family-bg", valid);
    rootStyle.setProperty("--tier-family", surfaceText);
    rootStyle.setProperty("--tier-family-soft", `rgba(${r}, ${g}, ${b}, ${lightBg ? "0.26" : "0.14"})`);
    rootStyle.setProperty("--tier-family-ink", lightBg ? "#111113" : "#ffffff");
    rootStyle.setProperty("--tier-family-muted", lightBg ? "rgba(17, 17, 19, 0.78)" : "rgba(255, 255, 255, 0.78)");
    rootStyle.setProperty("--tier-family-badge-bg", lightBg ? "rgba(17, 17, 19, 0.1)" : "rgba(255, 255, 255, 0.14)");
    rootStyle.setProperty("--tier-family-divider", lightBg ? "rgba(17, 17, 19, 0.14)" : "rgba(255, 255, 255, 0.16)");
    rootStyle.setProperty("--tier-family-card-border", lightBg ? "rgba(17, 17, 19, 0.08)" : "rgba(255, 255, 255, 0.14)");
    rootStyle.setProperty("--tier-family-shadow", `rgba(${r}, ${g}, ${b}, ${lightBg ? "0.36" : "0.28"})`);
    rootStyle.setProperty("--tier-family-cta-bg", lightBg ? "#111113" : "#ffffff");
    rootStyle.setProperty("--tier-family-cta-hover", lightBg ? "#27272a" : "#f5f5f7");
    rootStyle.setProperty("--tier-family-cta-ink", lightBg ? "#ffffff" : "#111113");
    rootStyle.setProperty("--tier-family-light", darkPillText);
    rootStyle.setProperty("--tier-family-light-soft", `rgba(${r}, ${g}, ${b}, 0.2)`);
    rootStyle.setProperty("--tier-family-border", `rgba(${r}, ${g}, ${b}, ${lightBg ? "0.58" : "0.36"})`);
    rootStyle.setProperty("--tier-family-tint", mixHex(valid, [255, 255, 255], lightBg ? 0.9 : 0.94));
    return valid;
  }

  function applySavedTestAccent() {
    try {
      const savedAccent = localStorage.getItem(ACCENT_STORAGE_KEY);
      const syncCare = localStorage.getItem(ACCENT_CARE_KEY) !== "0";
      if (savedAccent) applyTestAccent(savedAccent, syncCare);
      const savedFamily = localStorage.getItem(FAMILY_STORAGE_KEY);
      if (savedFamily) applyTestFamily(savedFamily);
    } catch {
      // ignore storage errors
    }
  }

  function initAccentTester() {
    let currentHex = DEFAULT_ACCENT;
    let currentFamilyHex = DEFAULT_FAMILY;
    let syncCare = true;
    try {
      const saved = normalizeHex(localStorage.getItem(ACCENT_STORAGE_KEY));
      if (saved) currentHex = saved;
      const savedFamily = normalizeHex(localStorage.getItem(FAMILY_STORAGE_KEY));
      if (savedFamily) currentFamilyHex = savedFamily;
      syncCare = localStorage.getItem(ACCENT_CARE_KEY) !== "0";
    } catch {
      // ignore storage errors
    }

    const renderSwatches = (presets, group) =>
      presets
        .map(
          (p) =>
            `<button type="button" class="accent-tester__swatch" data-group="${group}" data-hex="${p.hex}" title="${p.name} (${p.hex})" aria-label="${p.name} ${p.hex}" style="background:${p.hex}"></button>`
        )
        .join("");

    const wrap = document.createElement("aside");
    wrap.className = "accent-tester";
    wrap.setAttribute("aria-label", "Тестовый выбор цветов");
    wrap.innerHTML = `
      <div class="accent-tester__panel" hidden>
        <div class="accent-tester__head">
          <span class="accent-tester__title">Тест цветов</span>
          <button type="button" class="accent-tester__close" aria-label="Закрыть панель">×</button>
        </div>
        <div class="accent-tester__subhead">
          <span class="accent-tester__subtitle">Основной акцент</span>
          <button type="button" class="accent-tester__mini-reset" data-reset="accent">К ${DEFAULT_ACCENT}</button>
        </div>
        <div class="accent-tester__swatches">${renderSwatches(ACCENT_PRESETS, "accent")}</div>
        <div class="accent-tester__custom">
          <input type="color" class="accent-tester__color-input" data-group="accent" aria-label="Выбрать произвольный акцентный цвет" value="${currentHex}">
          <input type="text" class="accent-tester__hex-input" data-group="accent" maxlength="7" aria-label="HEX код акцентного цвета" value="${currentHex}" spellcheck="false">
        </div>
        <label class="accent-tester__sync">
          <input type="checkbox" class="accent-tester__sync-input"${syncCare ? " checked" : ""}>
          <span>Применять к «ИЛИ Забота»</span>
        </label>
        <div class="accent-tester__section">
          <div class="accent-tester__subhead">
            <span class="accent-tester__subtitle">ИЛИ Семья</span>
            <button type="button" class="accent-tester__mini-reset" data-reset="family">К ${DEFAULT_FAMILY}</button>
          </div>
          <div class="accent-tester__swatches">${renderSwatches(FAMILY_PRESETS, "family")}</div>
          <div class="accent-tester__custom">
            <input type="color" class="accent-tester__color-input" data-group="family" aria-label="Выбрать произвольный цвет ИЛИ Семья" value="${currentFamilyHex}">
            <input type="text" class="accent-tester__hex-input" data-group="family" maxlength="7" aria-label="HEX код цвета ИЛИ Семья" value="${currentFamilyHex}" spellcheck="false">
          </div>
        </div>
        <button type="button" class="accent-tester__reset">Сбросить всё</button>
      </div>
      <button type="button" class="accent-tester__toggle" aria-expanded="false">
        <span class="accent-tester__dot" aria-hidden="true"></span>
        <span class="accent-tester__dot accent-tester__dot--family" aria-hidden="true"></span>
        <span>Цвета</span>
        <span class="accent-tester__hex-badge">${currentHex}</span>
      </button>
    `;
    document.body.append(wrap);

    const toggle = wrap.querySelector(".accent-tester__toggle");
    const panel = wrap.querySelector(".accent-tester__panel");
    const closeBtn = wrap.querySelector(".accent-tester__close");
    const badge = wrap.querySelector(".accent-tester__hex-badge");
    const syncInput = wrap.querySelector(".accent-tester__sync-input");
    const resetAllBtn = wrap.querySelector(".accent-tester__reset");
    const resetAccentBtn = wrap.querySelector('[data-reset="accent"]');
    const resetFamilyBtn = wrap.querySelector('[data-reset="family"]');

    function bindGroup({ group, defaultHex, storageKey, applyFn, onChange }) {
      const colorInput = wrap.querySelector(`.accent-tester__color-input[data-group="${group}"]`);
      const hexInput = wrap.querySelector(`.accent-tester__hex-input[data-group="${group}"]`);
      const swatches = [...wrap.querySelectorAll(`.accent-tester__swatch[data-group="${group}"]`)];
      let value = defaultHex;

      function syncUI(hex) {
        value = hex;
        colorInput.value = hex;
        hexInput.value = hex;
        for (const sw of swatches) {
          sw.classList.toggle("is-active", sw.dataset.hex === hex);
        }
        onChange?.(hex);
      }

      function setValue(rawHex) {
        const next = applyFn(rawHex);
        syncUI(next);
        try {
          if (next === defaultHex) {
            localStorage.removeItem(storageKey);
          } else {
            localStorage.setItem(storageKey, next);
          }
        } catch {
          // ignore storage errors
        }
      }

      swatches.forEach((sw) => sw.addEventListener("click", () => setValue(sw.dataset.hex)));
      colorInput.addEventListener("input", () => setValue(colorInput.value));
      hexInput.addEventListener("input", () => {
        const parsed = normalizeHex(hexInput.value);
        if (parsed) setValue(parsed);
      });
      hexInput.addEventListener("blur", () => {
        hexInput.value = value;
      });

      return { syncUI, setValue, getValue: () => value };
    }

    const accentGroup = bindGroup({
      group: "accent",
      defaultHex: DEFAULT_ACCENT,
      storageKey: ACCENT_STORAGE_KEY,
      applyFn: (hex) => applyTestAccent(hex, syncCare),
      onChange: (hex) => {
        currentHex = hex;
        badge.textContent = PAGE === "subscription" ? `${hex} · ${currentFamilyHex}` : hex;
      }
    });

    const familyGroup = bindGroup({
      group: "family",
      defaultHex: DEFAULT_FAMILY,
      storageKey: FAMILY_STORAGE_KEY,
      applyFn: (hex) => applyTestFamily(hex),
      onChange: (hex) => {
        currentFamilyHex = hex;
        if (PAGE === "subscription") {
          badge.textContent = `${currentHex} · ${hex}`;
        }
      }
    });

    function setOpen(open) {
      panel.hidden = !open;
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    }

    accentGroup.syncUI(applyTestAccent(currentHex, syncCare));
    familyGroup.syncUI(applyTestFamily(currentFamilyHex));

    toggle.addEventListener("click", () => setOpen(panel.hidden));
    closeBtn.addEventListener("click", () => setOpen(false));
    syncInput.addEventListener("change", () => {
      syncCare = syncInput.checked;
      try {
        localStorage.setItem(ACCENT_CARE_KEY, syncCare ? "1" : "0");
      } catch {
        // ignore storage errors
      }
      applyTestAccent(accentGroup.getValue(), syncCare);
    });
    resetAccentBtn.addEventListener("click", () => {
      syncCare = true;
      syncInput.checked = true;
      try {
        localStorage.removeItem(ACCENT_CARE_KEY);
      } catch {
        // ignore storage errors
      }
      accentGroup.setValue(DEFAULT_ACCENT);
    });
    resetFamilyBtn.addEventListener("click", () => {
      familyGroup.setValue(DEFAULT_FAMILY);
    });
    resetAllBtn.addEventListener("click", () => {
      syncCare = true;
      syncInput.checked = true;
      try {
        localStorage.removeItem(ACCENT_CARE_KEY);
      } catch {
        // ignore storage errors
      }
      accentGroup.setValue(DEFAULT_ACCENT);
      familyGroup.setValue(DEFAULT_FAMILY);
    });
    document.addEventListener("click", (event) => {
      if (!panel.hidden && !wrap.contains(event.target)) setOpen(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !panel.hidden) setOpen(false);
    });
  }

  applySavedTestAccent();
  /* === END TEMPORARY: Accent & Family color tester === */

  const PAGE = document.body.dataset.page || "home";
  const EMAIL = "care@ili-tech.ru";
  const IS_PROD_HOST = location.hostname === "ili-tech.ru";
  const REMOTE_ORIGIN = "https://ili-tech.ru";

  // Centralized pricing config matching ili-tech.ru/shop; ready to be replaced by backend API response.
  const PRICES = {
    kulon: { value: 5750, prefix: "от ", suffix: "" },
    braslet: { value: 5900, prefix: "от ", suffix: "" },
    start: { value: 0, prefix: "", suffix: "" },
    care: { value: 99, prefix: "от ", suffix: "" },
    family: { value: 199, prefix: "от ", suffix: "" }
  };
  window.ILI_PRICES = PRICES;

  const LEGAL_DOCS_VERSION = "2026-12-15";
  const LEGAL_DOC_LIST = [
    { key: "userAgreement", label: "Пользовательское соглашение", href: "/UserAgreement.pdf" },
    { key: "privacyPolicy", label: "Политика обработки персональных данных", href: "/PrivacyPolicy.pdf" },
    { key: "publicOffer", label: "Публичная оферта", href: "/PublicOffer.pdf" },
    { key: "personalDataConsent", label: "Согласие на обработку ПДн", href: "/PersonalDataConsent.pdf" },
    { key: "dataProcessingAssignment", label: "Поручение на обработку ПДн", href: "/DataProcessingAssignment.pdf" },
    { key: "legalRepresentativeConsent", label: "Согласие законного представителя", href: "/LegalRepresentativeConsent.pdf" },
    { key: "cookieNotice", label: "Уведомление о cookies", href: "/CookieNotice.pdf" },
    { key: "marketingConsent", label: "Согласие на получение рассылок", href: "/MarketingConsent.pdf" }
  ];

  const COOKIE_CONSENT_KEY = "ili_cookie_consent_v2";
  const LEGACY_CONSENT_KEY = "ili_cookie_consent";
  const YM_COUNTER_ID = 109169017;
  const YM_SCRIPT_URL = `https://mc.yandex.ru/metrika/tag.js?id=${YM_COUNTER_ID}`;
  const COOKIE_CONSENT_CHANGED_EVENT = "ili:cookie-consent-changed";
  const OPEN_COOKIE_SETTINGS_EVENT = "ili:open-cookie-settings";

  function getCookieConsent() {
    try {
      const raw = window.localStorage.getItem(COOKIE_CONSENT_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.necessary !== true || typeof parsed.analytics !== "boolean") {
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  }

  function hasAnalyticsConsent() {
    return getCookieConsent()?.analytics === true;
  }

  function expireCookie(name, domain) {
    const domainPart = domain ? `; domain=${domain}` : "";
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domainPart}`;
  }

  function clearAnalyticsCookiesAndStorage() {
    try {
      window[`disable_ym_${YM_COUNTER_ID}`] = true;
    } catch {
      // ignore
    }

    try {
      window.sessionStorage.removeItem("visit_session_id");
      window.sessionStorage.removeItem("visit_tracked");
      for (let i = window.sessionStorage.length - 1; i >= 0; i -= 1) {
        const key = window.sessionStorage.key(i);
        if (key && key.startsWith("_ym")) window.sessionStorage.removeItem(key);
      }
    } catch {
      // ignore
    }

    try {
      for (let i = window.localStorage.length - 1; i >= 0; i -= 1) {
        const key = window.localStorage.key(i);
        if (key && (key.startsWith("_ym") || key === LEGACY_CONSENT_KEY)) {
          window.localStorage.removeItem(key);
        }
      }
    } catch {
      // ignore
    }

    try {
      const host = window.location.hostname || "";
      const parts = host.split(".").filter(Boolean);
      const domains = [undefined, host];
      if (parts.length >= 2) {
        domains.push("." + parts.slice(-2).join("."));
        domains.push(parts.slice(-2).join("."));
      }
      const cookieNames = document.cookie
        .split(";")
        .map((item) => item.split("=")[0].trim())
        .filter((name) => name && (name.startsWith("_ym") || name === "gdpr" || name === "yandexuid"));
      cookieNames.forEach((name) => {
        domains.forEach((domain) => expireCookie(name, domain));
      });
    } catch {
      // ignore
    }
  }

  function ensureYandexMetrika() {
    if (!hasAnalyticsConsent()) return;

    try {
      window[`disable_ym_${YM_COUNTER_ID}`] = false;
    } catch {
      // ignore
    }

    if (window.__iliYmInitialized) return;

    try {
      window.ym =
        window.ym ||
        function ymQueue() {
          (window.ym.a = window.ym.a || []).push(arguments);
        };
      window.ym.l = Number(new Date());

      let alreadyLoaded = false;
      for (let i = 0; i < document.scripts.length; i += 1) {
        if (document.scripts[i].src === YM_SCRIPT_URL) {
          alreadyLoaded = true;
          break;
        }
      }

      if (!alreadyLoaded) {
        const script = document.createElement("script");
        const firstScript = document.getElementsByTagName("script")[0];
        script.async = true;
        script.src = YM_SCRIPT_URL;
        if (firstScript?.parentNode) {
          firstScript.parentNode.insertBefore(script, firstScript);
        } else {
          document.head.appendChild(script);
        }
      }

      window.ym(YM_COUNTER_ID, "init", {
        ssr: true,
        webvisor: true,
        clickmap: true,
        ecommerce: "dataLayer",
        referrer: document.referrer,
        url: window.location.href,
        accurateTrackBounce: true,
        trackLinks: true
      });
      window.__iliYmInitialized = true;
    } catch {
      // ignore analytics init errors
    }
  }

  function setCookieConsent(analytics) {
    const next = {
      necessary: true,
      analytics: Boolean(analytics),
      version: LEGAL_DOCS_VERSION,
      ts: new Date().toISOString()
    };

    try {
      window.localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(next));
      window.localStorage.removeItem(LEGACY_CONSENT_KEY);
    } catch {
      // ignore storage errors
    }

    if (next.analytics) {
      ensureYandexMetrika();
    } else {
      clearAnalyticsCookiesAndStorage();
    }

    window.dispatchEvent(new CustomEvent(COOKIE_CONSENT_CHANGED_EVENT, { detail: next }));
    return next;
  }

  function openCookieSettings() {
    window.dispatchEvent(new CustomEvent(OPEN_COOKIE_SETTINGS_EVENT));
  }

  function runIfAnalyticsConsented(callback) {
    if (!hasAnalyticsConsent() || typeof callback !== "function") return false;
    callback();
    return true;
  }

  window.ILI_ANALYTICS_CONSENT = {
    getCookieConsent,
    hasAnalyticsConsent,
    setCookieConsent,
    openCookieSettings,
    ensureYandexMetrika,
    clearAnalyticsCookiesAndStorage,
    runIfAnalyticsConsented
  };

  function formatPrice(key) {
    const item = PRICES[key];
    if (!item) return "";
    const formatted = new Intl.NumberFormat("ru-RU").format(item.value) + "\u00a0₽";
    return (item.prefix || "") + formatted + (item.suffix || "");
  }

  function resolveExternal(path) {
    if (IS_PROD_HOST || /^https?:\/\//.test(path) || path.startsWith("mailto:")) {
      return path;
    }
    if (path === "/shop" || path.startsWith("/shop/") || path === "/app" || path.endsWith(".pdf")) {
      return REMOTE_ORIGIN + path;
    }
    return path;
  }

  const NAV_ITEMS = [
    { id: "home", label: "Главная", href: "/main/" },
    { id: "pendant", label: "Кулон", href: "/kulon/" },
    { id: "subscription", label: "Подписки", href: "/sub/" },
    { id: "shop", label: "Магазин", href: "/shop/" },
    { id: "info", label: "Информация", href: "/info/" }
  ];

  const PAGE_LABELS = {
    home: "Главная",
    pendant: "Кулон",
    subscription: "Подписки",
    info: "Информация"
  };

  const FOOTER_LOGO_HTML = '<img class="site-footer__logo-img" src="/site-pages/logo-long.svg" alt="ИЛИ" width="76" height="22">';
  const FOOTER_BOTTOM_LOGO_HTML = '<img class="site-footer__bottom-logo" src="/site-pages/logo-long.svg" alt="ИЛИ" width="48" height="14">';
  const HEADER_LOGO_HTML = '<img class="site-header__logo-img" src="/site-pages/logo-long.svg" alt="ИЛИ" width="76" height="22">';

  const SOCIAL_ITEMS = [
    { label: "Telegram", href: "https://t.me/ILI_inc", icon: "/site-pages/assets/3201a000d848858c631bac1a.svg" },
    { label: "VKontakte", href: "https://vk.ru/ili_inc", icon: "/site-pages/assets/a6a9ff1107c8f22445c2ed15.svg" },
    { label: "YouTube", href: "https://www.youtube.com/channel/UCBS8NGRHPR6lJLDcqmHNAAA", icon: "/site-pages/assets/49eaf77cd33773faf0e97bf7.svg" },
    { label: "Instagram*", href: "https://www.instagram.com/ili__inc", icon: "/site-pages/assets/851223b87789f22a3ec7f6ae.svg" },
    { label: "TikTok", href: "https://www.tiktok.com/@ili_inc", icon: "/site-pages/assets/3f66eaa4f0432d446064b7f0.svg" }
  ];

  function buildHeader() {
    const header = document.createElement("header");
    header.className = "site-header";
    const currentLabel = PAGE_LABELS[PAGE] || "";

    const navHtml = NAV_ITEMS.map((item) => {
      const current = item.id === PAGE ? ' aria-current="page"' : "";
      return `<a href="${resolveExternal(item.href)}"${current}>${item.label}</a>`;
    }).join("");

    header.innerHTML = `
      <a class="skip" href="#main-content">Перейти к содержанию</a>
      <div class="site-header__inner">
        <div class="site-header__left">
          <button type="button" class="site-menu-btn" aria-haspopup="dialog" aria-controls="site-drawer" aria-label="Открыть меню">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true">
              <line x1="4" y1="7" x2="20" y2="7"></line>
              <line x1="4" y1="12" x2="20" y2="12"></line>
              <line x1="4" y1="17" x2="20" y2="17"></line>
            </svg>
          </button>
          <a class="site-header__logo" href="/main/" aria-label="ИЛИ — Главная">
            ${HEADER_LOGO_HTML}
            ${currentLabel ? `<span class="site-header__sub">${currentLabel}</span>` : ""}
          </a>
        </div>
        <nav class="site-nav" aria-label="Разделы сайта">${navHtml}</nav>
        <div class="site-header__actions">
          <a class="icon-btn" href="${resolveExternal("/shop/account")}" aria-label="Личный кабинет" title="Личный кабинет">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </a>
          <a class="icon-btn" href="${resolveExternal("/shop/cart")}" aria-label="Корзина" title="Корзина">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"></path>
              <path d="M3 6h18"></path>
              <path d="M16 10a4 4 0 0 1-8 0"></path>
            </svg>
          </a>
        </div>
      </div>
    `;

    const drawer = document.createElement("dialog");
    drawer.id = "site-drawer";
    drawer.className = "site-drawer";
    drawer.tabIndex = -1;
    drawer.setAttribute("autofocus", "");
    drawer.setAttribute("aria-label", "Навигация по сайту");
    drawer.innerHTML = `
      <div class="site-drawer__top">
        <a class="site-header__logo" href="/main/" aria-label="ИЛИ — Главная">
          ${HEADER_LOGO_HTML}
          ${currentLabel ? `<span class="site-header__sub">${currentLabel}</span>` : ""}
        </a>
        <form method="dialog">
          <button class="site-drawer__close" type="submit" aria-label="Закрыть меню">×</button>
        </form>
      </div>
      <div class="site-drawer__group">
        <p class="eyebrow site-drawer__label">Разделы</p>
        <nav class="site-drawer__links" aria-label="Основные разделы">${navHtml}</nav>
      </div>
      <div class="site-drawer__group">
        <p class="eyebrow site-drawer__label">Каталог</p>
        <nav class="site-drawer__links" aria-label="Каталог магазина">
          <a href="${resolveExternal("/shop/product/kulon-ili")}">Кулон ИЛИ</a>
          <a href="${resolveExternal("/shop/product/braslet-ili")}">Браслет ИЛИ</a>
          <a href="${resolveExternal("/shop/product/brelok")}">Брелок ИЛИ</a>
          <a href="${resolveExternal("/sub/#plan-care")}">ИЛИ Забота</a>
          <a href="${resolveExternal("/sub/#plan-family")}">ИЛИ Семья</a>
          <a href="${resolveExternal("/app")}">Приложение ИЛИ</a>
        </nav>
      </div>
      <div class="site-drawer__group">
        <p class="eyebrow site-drawer__label">Покупателям</p>
        <nav class="site-drawer__links" aria-label="Документы и аккаунт">
          <a href="${resolveExternal("/shop/account")}">Личный кабинет</a>
          <a href="${resolveExternal("/shop/cart")}">Корзина</a>
          <a href="${resolveExternal("/UserAgreement.pdf")}" target="_blank" rel="noopener noreferrer">Пользовательское соглашение</a>
          <a href="${resolveExternal("/PrivacyPolicy.pdf")}" target="_blank" rel="noopener noreferrer">Политика обработки персональных данных</a>
          <a href="${resolveExternal("/PublicOffer.pdf")}" target="_blank" rel="noopener noreferrer">Публичная оферта</a>
          <a href="/info/#information-docs">Все документы</a>
        </nav>
      </div>
    `;

    const menuBtn = header.querySelector(".site-menu-btn");
    let lastMenuPointerAt = 0;
    menuBtn.addEventListener("pointerdown", () => {
      lastMenuPointerAt = Date.now();
    });
    menuBtn.addEventListener("click", (event) => {
      const byPointer =
        event.detail > 0 ||
        (typeof event.pointerType === "string" && event.pointerType !== "") ||
        Date.now() - lastMenuPointerAt < 1000;
      drawer.classList.toggle("is-pointer-open", Boolean(byPointer));
      drawer.showModal();
      drawer.focus({ preventScroll: true });
      if (byPointer && document.activeElement && document.activeElement !== drawer && drawer.contains(document.activeElement)) {
        document.activeElement.blur();
      }
    });
    drawer.addEventListener("keydown", (event) => {
      if (event.key === "Tab") {
        drawer.classList.remove("is-pointer-open");
      }
    });
    drawer.addEventListener("close", () => {
      const wasPointer = drawer.classList.contains("is-pointer-open");
      drawer.classList.remove("is-pointer-open");
      if (wasPointer && document.activeElement === menuBtn) {
        menuBtn.blur();
      }
    });
    drawer.addEventListener("click", (event) => {
      const box = drawer.getBoundingClientRect();
      if (event.target.closest("a") || (event.target === drawer && event.clientX >= box.right)) {
        drawer.close();
      }
    });
    window.addEventListener("pagehide", () => {
      if (drawer.open) drawer.close();
    });

    return { header, drawer };
  }

  function buildFooter() {
    const footer = document.createElement("footer");
    footer.className = "site-footer";
    const socialHtml = PAGE === "home" ? "" : `
        <div class="site-footer__social">
          <span class="site-footer__social-label">Мы в соцсетях</span>
          <nav class="site-footer__social-links" aria-label="Социальные сети ИЛИ">
            ${SOCIAL_ITEMS.map((item) => `
              <a class="site-footer__social-link" href="${item.href}" target="_blank" rel="noopener noreferrer">
                <img src="${item.icon}" alt="" width="16" height="16">
                <span>${item.label}</span>
              </a>
            `).join("")}
          </nav>
        </div>`;

    const docsHtml = LEGAL_DOC_LIST.map(
      (doc) => `<a href="${resolveExternal(doc.href)}" target="_blank" rel="noopener noreferrer">${doc.label}</a>`
    ).join("");

    footer.innerHTML = `
      <div class="wrap">
        <div class="site-footer__grid">
          <section>
            <p class="site-footer__brand"><a href="/main/" aria-label="ИЛИ — Главная">${FOOTER_LOGO_HTML}</a></p>
            <p class="site-footer__about">Украшения со скрытой кнопкой SOS и приложением для семьи</p>
          </section>
          <section>
            <p class="eyebrow site-footer__col-title">Магазин</p>
            <nav class="site-footer__links" aria-label="Магазин">
              <a href="${resolveExternal("/shop/")}">Каталог</a>
              <a href="${resolveExternal("/shop/product/kulon-ili")}">Кулон ИЛИ</a>
              <a href="${resolveExternal("/shop/product/braslet-ili")}">Браслет ИЛИ</a>
              <a href="${resolveExternal("/shop/product/brelok")}">Брелок ИЛИ</a>
              <a href="${resolveExternal("/shop/cart")}">Корзина</a>
              <a href="${resolveExternal("/shop/account")}">Личный кабинет</a>
            </nav>
          </section>
          <section>
            <p class="eyebrow site-footer__col-title">Клиентам</p>
            <nav class="site-footer__links" aria-label="Клиентам">
              <a href="/kulon/">О кулоне</a>
              <a href="/sub/">Подписки</a>
              <a href="/info/#information-delivery">Доставка и оплата</a>
              <a href="/info/#information-returns">Обмен и возврат</a>
              <a href="/info/#information-care">Уход за украшениями</a>
            </nav>
          </section>
          <section>
            <p class="eyebrow site-footer__col-title">Помощь</p>
            <nav class="site-footer__links" aria-label="Помощь">
              <div class="site-footer__copy-wrap">
                <button type="button" class="site-footer__copy-btn" title="Скопировать email">${EMAIL}</button>
                <span class="site-footer__copied" role="status" hidden>Скопировано</span>
              </div>
              <a href="${resolveExternal("/app")}">Приложение ИЛИ</a>
            </nav>
          </section>
          <section>
            <p class="eyebrow site-footer__col-title">Документы</p>
            <nav class="site-footer__links site-footer__links--docs" aria-label="Правовые документы">
              ${docsHtml}
              <button type="button" class="site-footer__cookie-btn">Настройки cookies</button>
            </nav>
          </section>
        </div>${socialHtml}
        <div class="site-footer__bottom">
          <span class="site-footer__copy">${FOOTER_BOTTOM_LOGO_HTML}<span>© 2026</span></span>
          <p class="site-footer__disclaimer">*Соцсеть Instagram принадлежит компании Meta Platforms Inc., признанной экстремистской организацией и запрещённой на территории РФ</p>
        </div>
      </div>
    `;

    const cookieBtn = footer.querySelector(".site-footer__cookie-btn");
    cookieBtn.addEventListener("click", () => openCookieSettings());

    const copyBtn = footer.querySelector(".site-footer__copy-btn");
    const status = footer.querySelector(".site-footer__copied");
    copyBtn.addEventListener("click", () => {
      const done = () => {
        status.hidden = false;
        window.clearTimeout(copyBtn._timer);
        copyBtn._timer = window.setTimeout(() => { status.hidden = true; }, 2000);
      };
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(EMAIL).then(done).catch(() => {});
      } else {
        const area = document.createElement("textarea");
        area.value = EMAIL;
        area.readOnly = true;
        area.style.cssText = "position:fixed;opacity:0;";
        document.body.append(area);
        area.select();
        document.execCommand("copy");
        area.remove();
        done();
      }
    });

    return footer;
  }

  function applyPrices() {
    for (const node of document.querySelectorAll("[data-price]")) {
      const key = node.getAttribute("data-price");
      const text = formatPrice(key);
      if (text) node.textContent = text;
    }
  }

  function initTabs() {
    for (const root of document.querySelectorAll("[data-tabs]")) {
      const tabs = [...root.querySelectorAll('[role="tab"][data-tab]')];
      const panels = [...root.querySelectorAll('[role="tabpanel"][data-panel]')];
      if (!tabs.length || !panels.length) continue;

      function activate(id, focusTab) {
        for (const tab of tabs) {
          const active = tab.dataset.tab === id;
          tab.setAttribute("aria-selected", active ? "true" : "false");
          tab.tabIndex = active ? 0 : -1;
          if (active && focusTab) tab.focus();
        }
        for (const panel of panels) {
          panel.hidden = panel.dataset.panel !== id;
        }
      }

      for (const tab of tabs) {
        tab.addEventListener("click", () => activate(tab.dataset.tab, false));
        tab.addEventListener("keydown", (event) => {
          const index = tabs.indexOf(tab);
          let nextIndex = -1;
          if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
          else if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
          else if (event.key === "Home") nextIndex = 0;
          else if (event.key === "End") nextIndex = tabs.length - 1;
          if (nextIndex >= 0) {
            event.preventDefault();
            activate(tabs[nextIndex].dataset.tab, true);
          }
        });
      }

      const initial = tabs.find((tab) => tab.getAttribute("aria-selected") === "true") || tabs[0];
      activate(initial.dataset.tab, false);
    }
  }

  function initReveal() {
    const targets = [...document.querySelectorAll(".reveal")];
    if (!targets.length || !("IntersectionObserver" in window)) return;
    document.documentElement.classList.add("js-reveal-ready");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    for (const el of targets) {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) {
        el.classList.add("is-visible");
      } else {
        observer.observe(el);
      }
    }
  }

  function retargetAllLinks() {
    if (IS_PROD_HOST) return;
    for (const anchor of document.querySelectorAll("a[href]")) {
      const raw = anchor.getAttribute("href");
      if (!raw || raw.startsWith("#")) continue;
      const next = resolveExternal(raw);
      if (next !== raw) anchor.setAttribute("href", next);
    }
  }

  function initHeaderScroll(header, drawer) {
    let lastY = Math.max(0, window.scrollY);
    let hidden = false;
    let ticking = false;

    function update() {
      ticking = false;
      const y = Math.max(0, window.scrollY);
      const delta = y - lastY;
      if (drawer.open || y <= 16) {
        hidden = false;
      } else if (delta > 6 && y > header.offsetHeight) {
        hidden = true;
      } else if (delta < -6) {
        hidden = false;
      }
      header.classList.toggle("is-hidden", hidden);
      lastY = y;
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
  }

  function initCookieNotice() {
    const notice = document.createElement("aside");
    notice.className = "cookie-notice";
    notice.setAttribute("role", "region");
    notice.setAttribute("aria-label", "Настройки cookies");
    notice.hidden = true;
    notice.innerHTML = `
      <div class="cookie-notice__card">
        <button type="button" class="cookie-notice__close" aria-label="Закрыть настройки cookies" hidden>×</button>
        <p class="cookie-notice__text">
          Используем технические cookies для работы сайта и корзины, а с вашего согласия — аналитику (Яндекс.Метрика, Вебвизор) по поручению Оператора.
          <a href="${resolveExternal("/CookieNotice.pdf")}" target="_blank" rel="noopener noreferrer">Уведомление о cookies</a>
          <span aria-hidden="true"> · </span>
          <a href="${resolveExternal("/DataProcessingAssignment.pdf")}" target="_blank" rel="noopener noreferrer">Поручение на обработку ПДн</a>
          <span class="cookie-notice__status" hidden></span>
        </p>
        <div class="cookie-notice__actions">
          <button type="button" class="cookie-notice__btn cookie-notice__btn--secondary" data-consent="necessary">Только необходимые</button>
          <button type="button" class="cookie-notice__btn cookie-notice__btn--primary" data-consent="analytics">Принять аналитику</button>
        </div>
      </div>
    `;
    document.body.append(notice);

    const closeBtn = notice.querySelector(".cookie-notice__close");
    const textEl = notice.querySelector(".cookie-notice__text");
    const statusEl = notice.querySelector(".cookie-notice__status");
    const necessaryBtn = notice.querySelector('[data-consent="necessary"]');
    const analyticsBtn = notice.querySelector('[data-consent="analytics"]');

    function updateHeightVar() {
      const visible = !notice.hidden;
      document.body.classList.toggle("has-cookie-notice", visible);
      if (visible) {
        const h = Math.ceil(notice.getBoundingClientRect().height);
        document.documentElement.style.setProperty("--cookie-notice-h", `${h}px`);
      } else {
        document.documentElement.style.removeProperty("--cookie-notice-h");
      }
    }

    function setVisible(visible) {
      notice.hidden = !visible;
      updateHeightVar();
    }

    function sync(consent, forceOpen) {
      const current = consent === undefined ? getCookieConsent() : consent;
      const hasChoice = Boolean(current);
      const analyticsEnabled = current?.analytics === true;

      closeBtn.hidden = !hasChoice;
      textEl.classList.toggle("has-close", hasChoice);
      if (hasChoice) {
        statusEl.hidden = false;
        statusEl.textContent = analyticsEnabled
          ? "Сейчас выбрано: «Принять аналитику»."
          : "Сейчас выбрано: «Только необходимые».";
      } else {
        statusEl.hidden = true;
        statusEl.textContent = "";
      }

      if (!hasChoice) {
        try {
          window[`disable_ym_${YM_COUNTER_ID}`] = true;
        } catch {
          // ignore
        }
        setVisible(true);
      } else {
        if (analyticsEnabled) {
          ensureYandexMetrika();
        } else {
          clearAnalyticsCookiesAndStorage();
        }
        setVisible(Boolean(forceOpen));
      }
    }

    necessaryBtn.addEventListener("click", () => {
      setCookieConsent(false);
      setVisible(false);
    });

    analyticsBtn.addEventListener("click", () => {
      setCookieConsent(true);
      setVisible(false);
    });

    closeBtn.addEventListener("click", () => {
      setVisible(false);
    });

    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, () => {
      sync(getCookieConsent(), true);
    });

    window.addEventListener(COOKIE_CONSENT_CHANGED_EVENT, (event) => {
      sync(event?.detail ?? getCookieConsent(), false);
    });

    window.addEventListener("storage", (event) => {
      if (event.key === COOKIE_CONSENT_KEY) {
        sync(getCookieConsent(), false);
      }
    });

    window.addEventListener("resize", () => {
      if (!notice.hidden) updateHeightVar();
    });

    sync(getCookieConsent(), false);
  }

  document.addEventListener("DOMContentLoaded", () => {
    const { header, drawer } = buildHeader();
    document.body.prepend(header);
    document.body.append(drawer, buildFooter());
    initHeaderScroll(header, drawer);
    applyPrices();
    initTabs();
    initReveal();
    retargetAllLinks();
    initAccentTester();
    initCookieNotice();
  });
})();
