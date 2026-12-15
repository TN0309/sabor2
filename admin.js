const content = document.querySelector("#admin-content");
const modalRoot = document.querySelector("#modal-root");
const toastRoot = document.querySelector("#toast-root");
const viewTitles = { overview: "Umumiy ko‘rinish", restaurants: "Restoranlar", reservations: "Bronlar" };
const statusNames = { pending: "Kutilmoqda", confirmed: "Tasdiqlangan", cancelled: "Bekor qilingan" };
const state = { view: "overview", summary: null, restaurants: [], reservations: [] };
const themeOrder = ["light", "dark", "mint"];
const themeNames = { light: "Sage", dark: "Tungi", mint: "Yalpiz" };
const themeIcons = {
  light: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" /></svg>',
  dark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18h1.3a1.8 1.8 0 0 0 1.2-3.1 1.7 1.7 0 0 1 1.2-2.9H18a3 3 0 0 0 3-3c0-5-4-9-9-9Z" /><circle cx="7.5" cy="10" r=".8" /><circle cx="11" cy="7" r=".8" /><circle cx="15" cy="8" r=".8" /></svg>',
  mint: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" /></svg>',
};

function applyTheme(theme) {
  const activeTheme = themeOrder.includes(theme) ? theme : "light";
  const next = themeOrder[(themeOrder.indexOf(activeTheme) + 1) % themeOrder.length];
  document.documentElement.dataset.theme = activeTheme;
  localStorage.setItem("sabor-theme", activeTheme);
  const button = document.querySelector("[data-theme-toggle]");
  if (!button) return;
  button.innerHTML = themeIcons[activeTheme];
  button.setAttribute("aria-label", `Dizayn: ${themeNames[activeTheme]}. Keyingisi: ${themeNames[next]}`);
  button.title = `Dizayn: ${themeNames[activeTheme]} → ${themeNames[next]}`;
}

applyTheme(document.documentElement.dataset.theme || "light");

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[character]);
}

async function request(path, options = {}) {
  const response = await fetch(path, { ...options, headers: { "Content-Type": "application/json", ...options.headers } });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "So‘rovni bajarib bo‘lmadi.");
  return result;
}

async function refreshData() {
  const [summary, restaurants, reservations] = await Promise.all([
    request("/api/admin/summary"),
    request("/api/admin/restaurants"),
    request("/api/admin/reservations"),
  ]);
  state.summary = summary;
  state.restaurants = restaurants.restaurants;
  state.reservations = reservations.reservations;
  render();
}

function pageHeading(kicker, title, description, action = "") {
  return `<div class="page-heading"><div><div class="admin-kicker">${kicker}</div><h1>${title}</h1><p>${description}</p></div>${action}</div>`;
}

function renderOverview() {
  const stats = state.summary || { restaurant_count: 0, reservation_count: 0, pending_count: 0, confirmed_count: 0 };
  const latest = state.reservations.slice(0, 5);
  return `${pageHeading("BUGUNGI HOLAT", "Boshqaruv paneli", "Restoranlar va bronlar holatini bir joydan kuzating.")}
    <section class="stat-grid" aria-label="Asosiy ko‘rsatkichlar">
      <article class="stat-tile"><span class="stat-label">Restoranlar</span><strong>${stats.restaurant_count}</strong><span class="stat-foot">Katalogdagi joylar</span><span class="stat-symbol green-symbol">R</span></article>
      <article class="stat-tile"><span class="stat-label">Jami bronlar</span><strong>${stats.reservation_count}</strong><span class="stat-foot">Barcha so‘rovlar</span><span class="stat-symbol lime-symbol">B</span></article>
      <article class="stat-tile"><span class="stat-label">Kutilayotgan</span><strong>${stats.pending_count}</strong><span class="stat-foot">Javob talab qiladi</span><span class="stat-symbol amber-symbol">…</span></article>
      <article class="stat-tile"><span class="stat-label">Tasdiqlangan</span><strong>${stats.confirmed_count}</strong><span class="stat-foot">Muvaffaqiyatli bronlar</span><span class="stat-symbol coral-symbol">✓</span></article>
    </section>
    <section class="table-section">
      <div class="table-heading"><div><span class="admin-kicker">SO‘NGGI FAOLLIK</span><h2>Yangi bronlar</h2></div><button class="text-action" type="button" data-view="reservations">Barchasini ko‘rish <span aria-hidden="true">→</span></button></div>
      ${reservationTable(latest, 5)}
    </section>
    <p class="admin-note">Demo panel: ma’lumotlar shu kompyuterdagi JSON fayllarda saqlanadi. Kirish himoyasi yoki onlayn sinxronlash ulanmagan.</p>`;
}

function restaurantTable(restaurants) {
  if (!restaurants.length) return `<div class="empty-table"><strong>Hozircha restoran yo‘q</strong><span>Yangi restoran qo‘shib katalogni to‘ldiring.</span></div>`;
  return `<div class="table-scroll"><table class="data-table"><thead><tr><th>Restoran</th><th>Hudud</th><th>Oshxona</th><th>Menyu</th><th>Reyting</th><th>O‘rtacha narx</th><th></th></tr></thead><tbody>${restaurants.map((restaurant) => `<tr>
    <td><div class="restaurant-cell"><img src="${escapeHtml(restaurant.cover)}" alt="" onerror="this.style.display='none'"><span><strong>${escapeHtml(restaurant.name)}</strong><small>${escapeHtml(restaurant.description)}</small></span></div></td>
    <td>${escapeHtml(restaurant.neighborhood)}</td><td>${escapeHtml(restaurant.cuisine)}</td><td>${(restaurant.menu || []).length} ta taom</td><td><span class="rating-cell">★ ${Number(restaurant.rating).toFixed(1)}</span></td><td>${escapeHtml(restaurant.price_text)}</td>
    <td><div class="row-actions"><button class="row-action" type="button" data-action="edit-restaurant" data-id="${escapeHtml(restaurant.id)}">Tahrirlash</button><button class="row-action danger-action" type="button" data-action="delete-restaurant" data-id="${escapeHtml(restaurant.id)}">O‘chirish</button></div></td>
  </tr>`).join("")}</tbody></table></div>`;
}

function reservationTable(reservations, limit = reservations.length) {
  if (!reservations.length) return `<div class="empty-table"><strong>Bronlar hali yo‘q</strong><span>Yangi bron so‘rovlari shu yerda ko‘rinadi.</span></div>`;
  return `<div class="table-scroll"><table class="data-table reservation-table"><thead><tr><th>Mehmon</th><th>Restoran</th><th>Sana va vaqt</th><th>Mehmonlar</th><th>Telefon</th><th>Holat</th></tr></thead><tbody>${reservations.slice(0, limit).map((reservation) => {
    const status = reservation.status || "pending";
    return `<tr><td><strong>${escapeHtml(reservation.name)}</strong></td><td>${escapeHtml(reservation.restaurant_name)}</td><td>${escapeHtml(reservation.date)} <span class="time-cell">${escapeHtml(reservation.time)}</span></td><td>${escapeHtml(reservation.guests)} kishi</td><td>${escapeHtml(reservation.phone)}</td><td><label class="status-select-wrap"><span class="status-dot ${escapeHtml(status)}"></span><select class="status-select ${escapeHtml(status)}" data-reservation-status="${escapeHtml(reservation.id)}" aria-label="${escapeHtml(reservation.name)} bron holati">${Object.entries(statusNames).map(([value, name]) => `<option value="${value}" ${status === value ? "selected" : ""}>${name}</option>`).join("")}</select></label></td></tr>`;
  }).join("")}</tbody></table></div>`;
}

function renderRestaurants() {
  const action = `<button class="primary-action" type="button" data-action="new-restaurant"><span aria-hidden="true">＋</span> Restoran qo‘shish</button>`;
  return `${pageHeading("KATALOG", "Restoranlar", "Katalogdagi joylar ma’lumotlarini yangilang.", action)}
    <section class="table-section"><div class="table-heading"><div><span class="admin-kicker">JAMI ${state.restaurants.length} TA JOY</span><h2>Restoranlar ro‘yxati</h2></div><span class="table-hint">O‘zgarishlar darhol saytda ko‘rinadi</span></div>${restaurantTable(state.restaurants)}</section>`;
}

function renderReservations() {
  return `${pageHeading("BRONLARNI BOSHQARISH", "Bronlar", "Mehmon so‘rovlarini ko‘ring va bron holatini yangilang.")}
    <section class="table-section"><div class="table-heading"><div><span class="admin-kicker">JAMI ${state.reservations.length} TA SO‘ROV</span><h2>Barcha bronlar</h2></div><span class="table-hint">Holatni ro‘yxatdan o‘zgartiring</span></div>${reservationTable(state.reservations)}</section>`;
}

function render() {
  document.querySelectorAll("[data-view]").forEach((button) => button.classList.toggle("active", button.dataset.view === state.view));
  document.querySelector("#breadcrumb-current").textContent = viewTitles[state.view];
  content.innerHTML = state.view === "restaurants" ? renderRestaurants() : state.view === "reservations" ? renderReservations() : renderOverview();
}

function showToast(message, isError = false) {
  toastRoot.innerHTML = `<div class="admin-toast${isError ? " error-toast" : ""}" role="status">${escapeHtml(message)}</div>`;
  window.setTimeout(() => { toastRoot.innerHTML = ""; }, 3500);
}

function field(label, name, value, options = {}) {
  const id = `restaurant-${name}`;
  const className = options.wide ? "form-field wide-form-field" : "form-field";
  const type = options.type || "text";
  const input = options.multiline
    ? `<textarea id="${id}" name="${name}" ${options.required ? "required" : ""} rows="3">${escapeHtml(value)}</textarea>`
    : `<input id="${id}" name="${name}" type="${type}" value="${escapeHtml(value)}" ${options.required ? "required" : ""} ${options.min !== undefined ? `min="${options.min}"` : ""} ${options.max !== undefined ? `max="${options.max}"` : ""} ${options.step ? `step="${options.step}"` : ""}>`;
  return `<label class="${className}" for="${id}"><span>${label}</span>${input}</label>`;
}

function openRestaurantModal(restaurant = null) {
  const current = restaurant || { name: "", neighborhood: "", cuisine: "", price_level: 2, price_text: "", rating: 5, review_count: 0, cover: "", description: "", tags: [], slots: [], menu: [] };
  modalRoot.innerHTML = `<div class="modal-shade" data-close-modal><section class="admin-modal" role="dialog" aria-modal="true" aria-labelledby="restaurant-modal-title">
    <div class="modal-title-row"><div><span class="admin-kicker">KATALOG MA’LUMOTI</span><h2 id="restaurant-modal-title">${restaurant ? "Restoranni tahrirlash" : "Yangi restoran"}</h2></div><button class="close-modal" type="button" data-close-modal aria-label="Yopish">×</button></div>
    <form id="restaurant-form" data-id="${escapeHtml(restaurant?.id || "")}"><div class="form-grid">
      ${field("Restoran nomi", "name", current.name, { required: true })}
      ${field("Hudud", "neighborhood", current.neighborhood, { required: true })}
      ${field("Oshxona turi", "cuisine", current.cuisine, { required: true })}
      <label class="form-field" for="restaurant-price_level"><span>Narx darajasi</span><select id="restaurant-price_level" name="price_level"><option value="1" ${current.price_level === 1 ? "selected" : ""}>Arzon</option><option value="2" ${current.price_level === 2 ? "selected" : ""}>O‘rtacha</option><option value="3" ${current.price_level === 3 ? "selected" : ""}>Yuqori</option></select></label>
      ${field("Narx ko‘rinishi", "price_text", current.price_text, { required: true })}
      ${field("Reyting (0–5)", "rating", current.rating, { type: "number", min: 0, max: 5, step: "0.1", required: true })}
      ${field("Izohlar soni", "review_count", current.review_count, { type: "number", min: 0, required: true })}
      ${field("Muqova rasmi (URL)", "cover", current.cover, { wide: true, required: true })}
      ${field("Qisqa tavsif", "description", current.description, { wide: true, multiline: true, required: true })}
      ${field("Teglar (vergul bilan)", "tags", (current.tags || []).join(", "), { wide: true })}
      ${field("Bron vaqtlari (vergul bilan)", "slots", (current.slots || []).join(", "), { wide: true })}
      ${field("Menyu: tur | taom | tavsif | narx", "menu", (current.menu || []).map((item) => `${item.category} | ${item.name} | ${item.description} | ${item.price}`).join("\n"), { wide: true, multiline: true })}
      <p class="form-help wide-form-field">Har qatorga bitta taom yozing. Masalan: Asosiy taom | Osh | Sabzi va mayiz bilan | 70 000 so‘m</p>
    </div><div class="modal-actions"><button class="secondary-action" type="button" data-close-modal>Bekor qilish</button><button class="primary-action" type="submit">${restaurant ? "O‘zgarishlarni saqlash" : "Restoranni qo‘shish"}</button></div></form>
  </section></div>`;
}

document.addEventListener("click", async (event) => {
  const themeToggle = event.target.closest("[data-theme-toggle]");
  if (themeToggle) {
    const currentTheme = document.documentElement.dataset.theme || "light";
    applyTheme(themeOrder[(themeOrder.indexOf(currentTheme) + 1) % themeOrder.length]);
    return;
  }
  const viewButton = event.target.closest("[data-view]");
  if (viewButton) {
    state.view = viewButton.dataset.view;
    render();
    return;
  }
  const actionButton = event.target.closest("[data-action]");
  if (actionButton?.dataset.action === "new-restaurant") return openRestaurantModal();
  if (actionButton?.dataset.action === "edit-restaurant") {
    return openRestaurantModal(state.restaurants.find((restaurant) => restaurant.id === actionButton.dataset.id));
  }
  if (actionButton?.dataset.action === "delete-restaurant") {
    const restaurant = state.restaurants.find((item) => item.id === actionButton.dataset.id);
    if (!restaurant || !window.confirm(`${restaurant.name} restoranini o‘chirmoqchimisiz?`)) return;
    try {
      await request(`/api/admin/restaurants/${encodeURIComponent(restaurant.id)}`, { method: "DELETE" });
      await refreshData();
      showToast("Restoran katalogdan o‘chirildi.");
    } catch (error) { showToast(error.message, true); }
  }
  if (event.target.matches("[data-close-modal]")) modalRoot.innerHTML = "";
});

document.addEventListener("submit", async (event) => {
  if (event.target.id !== "restaurant-form") return;
  event.preventDefault();
  const form = new FormData(event.target);
  const payload = Object.fromEntries(form.entries());
  payload.price_level = Number(payload.price_level);
  payload.rating = Number(payload.rating);
  payload.review_count = Number(payload.review_count);
  const restaurantId = event.target.dataset.id;
  const path = restaurantId ? `/api/admin/restaurants/${encodeURIComponent(restaurantId)}` : "/api/admin/restaurants";
  try {
    await request(path, { method: restaurantId ? "PUT" : "POST", body: JSON.stringify(payload) });
    modalRoot.innerHTML = "";
    await refreshData();
    showToast(restaurantId ? "Restoran ma’lumotlari yangilandi." : "Yangi restoran qo‘shildi.");
  } catch (error) { showToast(error.message, true); }
});

document.addEventListener("change", async (event) => {
  const statusSelect = event.target.closest("[data-reservation-status]");
  if (!statusSelect) return;
  try {
    await request(`/api/admin/reservations/${encodeURIComponent(statusSelect.dataset.reservationStatus)}`, { method: "PATCH", body: JSON.stringify({ status: statusSelect.value }) });
    await refreshData();
    showToast("Bron holati yangilandi.");
  } catch (error) { showToast(error.message, true); }
});

refreshData().catch((error) => {
  content.innerHTML = `<section class="load-error"><strong>Admin panel yuklanmadi</strong><span>${escapeHtml(error.message)}</span><button class="secondary-action" type="button" onclick="location.reload()">Qayta urinish</button></section>`;
});