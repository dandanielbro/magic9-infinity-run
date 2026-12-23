(function () {
  "use strict";
  const C = window.RUN_CONFIG;
  const demo = !C.API_URL;
  const params = new URLSearchParams(location.search);
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  // 示範模式可用 ?demo=full 預覽額滿畫面
  const demoFull = demo && params.get("demo") === "full";
  if (demoFull) $$('a[href^="register.html"],a[href^="lookup.html"],a[href^="index.html"]').forEach(a => {
    const [p, h] = a.getAttribute("href").split("#");
    a.setAttribute("href", p + "?demo=full" + (h ? "#" + h : ""));
  });
  $$("[data-demo-only]").forEach(e => { e.hidden = !demo; });

  async function call(payload) {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 40000);
    try {
      // text/plain 可避免跨網域預檢，Apps Script 不支援 OPTIONS
      const r = payload
        ? await fetch(C.API_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload), signal: ctl.signal })
        : await fetch(C.API_URL + "?action=status", { signal: ctl.signal });
      return await r.json();
    } finally { clearTimeout(t); }
  }

  /* ---------- 名額與報名按鈕 ---------- */
  const LABEL = { full: ["報名已額滿", "Registration Full"], closed: ["報名已截止", "Registration Closed"], paused: ["報名尚未開放", "Coming Soon"] };

  function applyStatus(s) {
    document.documentElement.dataset.reg = s.state;
    const blocked = LABEL[s.state];
    $$("[data-register]").forEach(a => {
      if (!blocked) return;
      a.removeAttribute("href");
      a.setAttribute("role", "link");
      a.setAttribute("aria-disabled", "true");
      $("b", a).textContent = blocked[0];
      const en = $("small", a); if (en) en.textContent = blocked[1];
    });
    const q = $("[data-quota]");
    if (q && s.capacity) {
      const n = Math.min(s.count, s.capacity);
      $("[data-count]", q).textContent = n;
      $("[data-capacity]", q).textContent = s.capacity;
      $("[data-left]", q).textContent = s.state === "full" ? "名額已滿" : "剩餘 " + (s.capacity - n) + " 名";
      const bar = $("progress", q); bar.max = s.capacity; bar.value = n;
      q.hidden = false;
    }
    const form = $("#register-form");
    if (form && blocked) {
      form.hidden = true;
      const box = $("#register-blocked");
      $("h2", box).textContent = blocked[0];
      box.hidden = false;
    }
    if (s.deadline) startCountdown(s.deadline + "T23:59:59+08:00", "報名截止倒數");
  }

  async function loadStatus() {
    if (demo) {
      const count = demoFull ? C.DEMO_CAPACITY : C.DEMO_COUNT;
      return applyStatus({ state: count >= C.DEMO_CAPACITY ? "full" : "open", count, capacity: C.DEMO_CAPACITY });
    }
    try {
      const s = await call();
      if (s.ok) applyStatus(s);
    } catch (e) { /* 查不到名額時保留按鈕，送出時後台會再檢查一次 */ }
  }

  /* ---------- 倒數 ---------- */
  let timer;
  function startCountdown(iso, title) {
    const box = $("[data-countdown]"); if (!box) return;
    const end = new Date(iso).getTime();
    $("h2", box).textContent = title;
    clearInterval(timer);
    const tick = () => {
      const s = Math.max(0, Math.floor((end - Date.now()) / 1000));
      [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]
        .forEach((v, i) => { $$("b", box)[i].textContent = v; });
      if (!s) clearInterval(timer);
    };
    tick(); timer = setInterval(tick, 1000);
  }
  startCountdown(C.EVENT_DATE + "T00:00:00+08:00", "活動倒數");

  /* ---------- 分享 ---------- */
  const share = $("[data-share]");
  if (share) share.addEventListener("click", async () => {
    const data = { title: document.title, url: location.origin + location.pathname };
    try {
      if (navigator.share) return await navigator.share(data);
      await navigator.clipboard.writeText(data.url);
      $("span", share).textContent = "已複製連結";
      setTimeout(() => { $("span", share).textContent = "分享活動"; }, 2000);
    } catch (e) { /* 使用者取消分享 */ }
  });

  /* ---------- 表單共用 ---------- */
  function busy(form, on, text) {
    const b = $("button[type=submit]", form);
    if (on) { b.dataset.label = b.textContent; b.textContent = text; } else if (b.dataset.label) b.textContent = b.dataset.label;
    b.disabled = on;
  }
  function showError(form, msg) {
    const e = $("[data-error]", form);
    e.textContent = msg; e.hidden = !msg;
    if (msg) e.scrollIntoView({ block: "center" });
  }

  /* ---------- 報名 ---------- */
  const reg = $("#register-form");
  if (reg) {
    const birthday = reg.elements.birthday, guardian = $("#guardian-field");
    const today = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
    birthday.max = today;
    const ageOnRaceDay = d => {
      const [y, m, dd] = d.split("-").map(Number), [Y, M, D] = C.EVENT_DATE.split("-").map(Number);
      return Y - y - (M < m || (M === m && D < dd) ? 1 : 0);
    };
    const syncGuardian = () => {
      const minor = !!birthday.value && ageOnRaceDay(birthday.value) < 18;
      guardian.hidden = !minor;
      reg.elements.guardian.required = minor;
      if (!minor) reg.elements.guardian.value = "";
    };
    birthday.addEventListener("change", syncGuardian);

    reg.addEventListener("submit", async ev => {
      ev.preventDefault();
      showError(reg, "");
      const data = Object.fromEntries(new FormData(reg));
      data.action = "register";
      data.consent = reg.elements.consent.checked;
      busy(reg, true, "送出中，請稍候…");
      let r;
      try {
        r = demo ? { ok: true, id: "示範-0001" } : await call(data);
      } catch (e) {
        r = { ok: false, message: "連線中斷，無法確定是否送出成功。請先查看 Email 有沒有收到報名編號；若沒有再重新送出，系統會擋下重複報名。" };
      }
      busy(reg, false);
      if (!r.ok) {
        if (LABEL[r.code]) return applyStatus({ state: r.code });
        return showError(reg, r.message || "送出失敗，請稍後再試。");
      }
      $("[data-result-id]").textContent = r.id;
      $("[data-result-name]").textContent = data.name;
      reg.hidden = true;
      $("#register-done").hidden = false;
      $("#register-done h2").focus();
      window.scrollTo(0, 0);
      loadStatus();
    });

    // 家人同行：保留聯絡資料，只清空參加者欄位
    $("#register-again").addEventListener("click", () => {
      ["name", "birthday", "guardian", "size"].forEach(n => { reg.elements[n].value = ""; });
      $$("[name=gender]", reg).forEach(r => { r.checked = false; });
      reg.elements.consent.checked = false;
      syncGuardian();
      $("#register-done").hidden = true;
      if (document.documentElement.dataset.reg === "open" || !document.documentElement.dataset.reg) {
        reg.hidden = false; reg.elements.name.focus();
      } else $("#register-blocked").hidden = false;
    });
  }

  /* ---------- 查詢 ---------- */
  const look = $("#lookup-form");
  if (look) look.addEventListener("submit", async ev => {
    ev.preventDefault();
    showError(look, "");
    const out = $("#lookup-result"); out.hidden = true;
    busy(look, true, "查詢中…");
    let r;
    try {
      r = demo ? { ok: true, id: look.elements.id.value, name: "王○明", status: "待確認" }
        : await call({ action: "lookup", id: look.elements.id.value, phone: look.elements.phone.value });
    } catch (e) { r = { ok: false, message: "連線失敗，請稍後再試。" }; }
    busy(look, false);
    if (!r.ok) return showError(look, r.message || "查詢失敗，請稍後再試。");
    $("[data-l-id]").textContent = r.id;
    $("[data-l-name]").textContent = r.name;
    $("[data-l-status]").textContent = r.status;
    out.hidden = false;
  });

  /* ---------- 目前所在段落 ---------- */
  const tabs = $$(".tabs a");
  if (tabs.length && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      tabs.forEach(t => {
        const on = t.hash === "#" + e.target.id;
        if (on) t.setAttribute("aria-current", "true"); else t.removeAttribute("aria-current");
        if (on) t.parentNode.scrollTo({ left: t.offsetLeft - 24, behavior: "smooth" });
      });
    }), { rootMargin: "-25% 0px -65% 0px" });
    $$("main section[id]").forEach(s => io.observe(s));
  }

  loadStatus();
})();
