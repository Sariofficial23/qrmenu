(function () {
  const S = window.SITE || {};
  const T = window.I18N;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  let lang = "uz";
  try { const v = localStorage.getItem("umra-lang"); if (v === "ru" || v === "uz") lang = v; } catch (e) {}
  const t = (k) => String(T[lang][k] ?? T.uz[k] ?? "").replace(/\{n\}/g, S.firms);

  const analytics = window.UmraAnalytics;

  // Контакты
  const tel = "tel:" + String(S.phone).replace(/[^\d+]/g, "");
  $$("[data-phone]").forEach((e) => (e.textContent = S.phone));
  $$("[data-phone-link]").forEach((e) => (e.href = tel));
  $$("[data-phone2]").forEach((e) => (e.textContent = S.phone2 || ""));
  $$("[data-phone-link2]").forEach((e) => { if (S.phone2) e.href = "tel:" + String(S.phone2).replace(/[^\d+]/g, ""); else e.hidden = true; });
  $$("[data-tg-link]").forEach((e) => { if (S.telegram) e.href = "https://t.me/" + S.telegram; else e.hidden = true; });
  $$("[data-tg-handle]").forEach((e) => (e.textContent = "@" + S.telegram));
  $$("[data-ig-link]").forEach((e) => { if (S.instagram) e.href = "https://instagram.com/" + S.instagram; else e.hidden = true; });
  $$("[data-ig-handle]").forEach((e) => (e.textContent = "@" + S.instagram));
  $("#year").textContent = new Date().getFullYear();

  function applyLang(next) {
    lang = next;
    try { localStorage.setItem("umra-lang", lang); } catch (e) {}
    document.documentElement.lang = lang;
    document.title = t("meta.title");
    $('meta[name="description"]').content = t("meta.desc");
    $$("[data-t]").forEach((e) => (e.innerHTML = t(e.dataset.t)));
    $$("[data-tp]").forEach((e) => (e.placeholder = t(e.dataset.tp)));
    $$("[data-city]").forEach((e) => (e.textContent = (S.city && S.city[lang]) || ""));
    $$("[data-lang]").forEach((b) => { b.classList.toggle("on", b.dataset.lang === lang); b.setAttribute("aria-pressed", b.dataset.lang === lang); });
  }
  $$("[data-lang]").forEach((b) => b.addEventListener("click", () => applyLang(b.dataset.lang)));
  applyLang(lang);

  // Анимация логотипа: проигрывается один раз и останавливается на последнем кадре
  const intro = $("#intro");
  if (intro) intro.addEventListener("ended", () => { intro.pause(); });

  // Шапка и нижняя панель
  const nav = $("#nav"), mbar = $("#mbar"), leadSec = $("#lead");
  const onScroll = () => {
    nav.classList.toggle("is-scrolled", scrollY > 10);
    mbar.classList.toggle("show", scrollY > 500 && leadSec.getBoundingClientRect().top > innerHeight * 0.6);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach((el, i) => { el.style.transitionDelay = (el.closest(".hero") ? i * 80 : 0) + "ms"; io.observe(el); });

  // «Batafsil» выбирает тариф в форме
  $$("[data-pick]").forEach((a) => a.addEventListener("click", () => {
    const r = $(`input[name="tariff"][value="${a.dataset.pick}"]`); if (r) r.checked = true;
  }));

  // Модальное окно с деталями тарифа
  const modal = $("#modal");
  const openDetail = (key) => {
    $$(".modal__panel").forEach((p) => p.classList.toggle("on", p.dataset.detail === key));
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  };
  const closeModal = () => { modal.hidden = true; document.body.style.overflow = ""; };
  $$("[data-detail-open]").forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    const r = $(`input[name="tariff"][value="${a.dataset.detailOpen}"]`); if (r) r.checked = true;
    openDetail(a.dataset.detailOpen);
  }));
  if (modal) {
    modal.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeModal(); });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) closeModal(); });
  }

  // Форма
  const form = $("#form"), note = $("#formNote"), phoneField = form.phone.closest(".field");
  form.phone.addEventListener("input", () => phoneField.classList.remove("is-bad"));
  const setNote = (cls, key) => { note.className = "form__note " + cls; note.removeAttribute("data-t"); note.textContent = t(key); };
  const TARIFF = { eco: "Эконом", std: "Стандарт", prem: "Премиум", unk: "Не знает" };

  let busy = false, submitted = false, requestId;
  try { requestId = sessionStorage.getItem('umra-request-id'); } catch (_) {}
  const newId = () => { requestId = crypto.randomUUID(); try { sessionStorage.setItem('umra-request-id', requestId); } catch (_) {} };
  if (!requestId) newId();
  form.addEventListener('input', () => { if (!busy) { newId(); submitted = false; } });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (busy || submitted) return;
    const d = Object.fromEntries(new FormData(form));
    if ((d.phone || "").replace(/\D/g, "").length < 9) { phoneField.classList.add("is-bad"); setNote("err", "f.bad"); form.phone.focus(); return; }
    busy = true;
    const context = analytics?.context() || {consent: false};
    const btn = form.querySelector("button[type=submit]"); btn.disabled = true; setNote("", "f.sending");
    let timer;
    try {
      const ctrl = new AbortController(); timer = setTimeout(() => ctrl.abort(), 60000);
      const res = await fetch(S.leadApi, {
        method: "POST", headers: { "Content-Type": "application/json" }, signal: ctrl.signal,
        body: JSON.stringify({ request_id: requestId, analytics: context, site: "umra", name: d.name, phone: d.phone, tariff: TARIFF[d.tariff] || "—", lang, website: d.website }),
      });
      clearTimeout(timer);
      const result = await res.json();
      if (!res.ok || result.ok !== true || result.saved !== true || !/^[0-9a-f-]{36}$/.test(result.event_id || '')) throw new Error('not_saved');
      submitted = true;
      form.reset(); form.querySelector('input[value="std"]').checked = true;
      analytics?.lead(result, context.consent);
      setNote("ok", "f.ok");
    } catch (err) {
      setNote("err", "f.fail");
      const a = document.createElement("a"); a.href = tel; a.textContent = S.phone; note.append(a);
    } finally { clearTimeout(timer); busy = false; btn.disabled = false; }
  });
})();
