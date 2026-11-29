(() => {
  const PAGE = document.body.dataset.page || "home";
  const EMAIL = "care@ili-tech.ru";
  const IS_PROD_HOST = location.hostname === "ili-tech.ru";
  const REMOTE_ORIGIN = "https://ili-tech.ru";

  // Centralized pricing config matching ili-tech.ru/shop; ready to be replaced by backend API response.
  const PRICES = {
    kulon: { value: 5750, prefix: "от ", suffix: "" },
    braslet: { value: 5900, prefix: "от ", suffix: "" },
    start: { value: 0, prefix: "", suffix: " / месяц" },
    care: { value: 99, prefix: "от ", suffix: "" },
    family: { value: 199, prefix: "от ", suffix: "" }
  };
  window.ILI_PRICES = PRICES;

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
    { id: "home", label: "Главная", href: "/new-main/" },
    { id: "pendant", label: "Кулон", href: "/new-kulon/" },
    { id: "subscription", label: "Подписки", href: "/new-sub/" },
    { id: "shop", label: "Магазин", href: "/shop/" },
    { id: "info", label: "Информация", href: "/new-info/" }
  ];

  const PAGE_LABELS = {
    home: "Главная",
    pendant: "Кулон",
    subscription: "Подписки",
    info: "Информация"
  };

  const BRAND_HTML = '<span class="brand-mark">И<span class="lambda-hack"><span class="lambda-hack__dom">Л</span></span>И</span>';
  const HEADER_LOGO_HTML = '<img class="site-header__logo-img" src="/new-pages/logo-long.svg" alt="" width="76" height="22">';

  const SOCIAL_ITEMS = [
    { label: "Telegram", href: "https://t.me/ILI_inc", icon: "/new-pages/assets/3201a000d848858c631bac1a.svg" },
    { label: "VKontakte", href: "https://vk.ru/ili_inc", icon: "/new-pages/assets/a6a9ff1107c8f22445c2ed15.svg" },
    { label: "YouTube", href: "https://www.youtube.com/channel/UCBS8NGRHPR6lJLDcqmHNAAA", icon: "/new-pages/assets/49eaf77cd33773faf0e97bf7.svg" },
    { label: "Instagram*", href: "https://www.instagram.com/ili__inc", icon: "/new-pages/assets/851223b87789f22a3ec7f6ae.svg" },
    { label: "TikTok", href: "https://www.tiktok.com/@ili_inc", icon: "/new-pages/assets/3f66eaa4f0432d446064b7f0.svg" }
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
          <a class="site-header__logo" href="/new-main/" aria-label="ИЛИ — Главная">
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
    drawer.setAttribute("aria-label", "Навигация по сайту");
    drawer.innerHTML = `
      <div class="site-drawer__top">
        <a class="site-header__logo" href="/new-main/" aria-label="ИЛИ — Главная">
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
          <a href="${resolveExternal("/new-sub/#plan-care")}">ИЛИ.Забота</a>
          <a href="${resolveExternal("/new-sub/#plan-family")}">ИЛИ.Семья</a>
          <a href="${resolveExternal("/app")}">Приложение ИЛИ</a>
        </nav>
      </div>
      <div class="site-drawer__group">
        <p class="eyebrow site-drawer__label">Покупателям</p>
        <nav class="site-drawer__links" aria-label="Документы и аккаунт">
          <a href="${resolveExternal("/shop/account")}">Личный кабинет</a>
          <a href="${resolveExternal("/shop/cart")}">Корзина</a>
          <a href="${resolveExternal("/UserAgreement.pdf")}">Пользовательское соглашение</a>
          <a href="${resolveExternal("/PrivacyPolicy.pdf")}">Политика конфиденциальности</a>
        </nav>
      </div>
    `;

    const menuBtn = header.querySelector(".site-menu-btn");
    menuBtn.addEventListener("click", () => drawer.showModal());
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

    footer.innerHTML = `
      <div class="wrap">
        <div class="site-footer__grid">
          <section>
            <p class="site-footer__brand"><a href="/new-main/" aria-label="ИЛИ — Главная">${BRAND_HTML}</a></p>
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
              <a href="/new-kulon/">О кулоне</a>
              <a href="/new-sub/">Подписки</a>
              <a href="/new-info/#information-delivery">Доставка и оплата</a>
              <a href="/new-info/#information-returns">Обмен и возврат</a>
              <a href="/new-info/#information-care">Уход за украшениями</a>
            </nav>
          </section>
          <section>
            <p class="eyebrow site-footer__col-title">Помощь</p>
            <nav class="site-footer__links" aria-label="Помощь и документы">
              <div class="site-footer__copy-wrap">
                <button type="button" class="site-footer__copy-btn" title="Скопировать email">${EMAIL}</button>
                <span class="site-footer__copied" role="status" hidden>Скопировано</span>
              </div>
              <a href="${resolveExternal("/app")}">Приложение ИЛИ</a>
              <a href="${resolveExternal("/UserAgreement.pdf")}">Пользовательское соглашение</a>
              <a href="${resolveExternal("/PrivacyPolicy.pdf")}">Политика обработки персональных данных</a>
            </nav>
          </section>
        </div>${socialHtml}
        <div class="site-footer__bottom">
          <span>${BRAND_HTML} © 2026</span>
          <p class="site-footer__disclaimer">*Соцсеть Instagram принадлежит компании Meta Platforms Inc., признанной экстремистской организацией и запрещённой на территории РФ</p>
        </div>
      </div>
    `;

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

  document.addEventListener("DOMContentLoaded", () => {
    const { header, drawer } = buildHeader();
    document.body.prepend(header);
    document.body.append(drawer, buildFooter());
    initHeaderScroll(header, drawer);
    applyPrices();
    initTabs();
    initReveal();
    retargetAllLinks();
  });
})();
