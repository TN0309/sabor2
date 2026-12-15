import React, { useEffect, useState } from "https://esm.sh/react@18.3.1";
import { createRoot } from "https://esm.sh/react-dom@18.3.1/client";

const h = React.createElement;
const CUISINES = ["Barchasi", "O‘zbek taomlari", "Zamonaviy o‘zbek", "Italyancha", "O‘rta yer dengizi", "Osiyo taomlari"];
const DISTRICTS = ["Barcha hududlar", "Yunusobod", "Mirzo Ulug‘bek", "Shayxontohur", "Yakkasaroy", "Chilonzor", "Mirobod"];
const THEMES = ["light", "dark", "mint"];
const THEME_LABELS = { light: "Sage", dark: "Tungi", mint: "Yalpiz" };

function nextTheme(theme) {
  return THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
}

function Icon({ name }) {
  const paths = {
    pin: h(React.Fragment, null, h("path", { d: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" }), h("circle", { cx: "12", cy: "10", r: "2.5" })),
    heart: h("path", { d: "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" }),
    search: h(React.Fragment, null, h("circle", { cx: "11", cy: "11", r: "7" }), h("path", { d: "m20 20-4-4" })),
    close: h("path", { d: "m18 6-12 12M6 6l12 12" }),
    moon: h("path", { d: "M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" }),
    sun: h(React.Fragment, null, h("circle", { cx: "12", cy: "12", r: "4" }), h("path", { d: "M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" })),
    palette: h(React.Fragment, null, h("path", { d: "M12 3a9 9 0 1 0 0 18h1.3a1.8 1.8 0 0 0 1.2-3.1 1.7 1.7 0 0 1 1.2-2.9H18a3 3 0 0 0 3-3c0-5-4-9-9-9Z" }), h("circle", { cx: "7.5", cy: "10", r: ".8" }), h("circle", { cx: "11", cy: "7", r: ".8" }), h("circle", { cx: "15", cy: "8", r: ".8" })),
    eye: h(React.Fragment, null, h("path", { d: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" }), h("circle", { cx: "12", cy: "12", r: "3" })),
    eyeOff: h(React.Fragment, null, h("path", { d: "m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" }), h("path", { d: "M9.9 5.2A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a15.7 15.7 0 0 1-3.1 3.8M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10.5 10.5 0 0 0 3.1-.5" })),
    exit: h(React.Fragment, null, h("path", { d: "M10 17l5-5-5-5m5 5H3" }), h("path", { d: "M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" })),
  };
  return h("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, paths[name]);
}

function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);

  function submit(event) {
    event.preventDefault();
    setBusy(true);
    window.setTimeout(() => {
      localStorage.setItem("sabor-demo-session", "active");
      localStorage.setItem("sabor-demo-email", email.trim());
      onLogin();
    }, 650);
  }

  return h("main", { className: "login-screen" },
    h("section", { className: "login-visual", "aria-label": "Sabor restorani" },
      h("img", { className: "login-photo", src: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1600&q=90", alt: "Yorug‘ restoran zalida dasturxonlar", fetchPriority: "high" }),
      h("div", { className: "login-visual-overlay" }),
      h("div", { className: "login-visual-top" }, h("a", { className: "login-brand", href: "/", "aria-label": "Sabor" }, h("span", { className: "brand-mark" }, "s"), h("span", null, "sabor")), h("span", { className: "login-city" }, h(Icon, { name: "pin" }), "TOSHKENT, O‘ZBEKISTON")),
      h("div", { className: "login-story" },
        h("span", { className: "login-overline" }, "YAXSHI JOY. YAXSHI DAVRA."),
        h("h1", null, "Shahar ta’mini,", h("br"), h("em", null, "boshqacha kashf eting.")),
        h("p", null, "Sevimli stolingiz, yangi lazzatlar va esda qoladigan oqshomlar shu yerdan boshlanadi."),
        h("div", { className: "login-social-proof" }, h("span", { className: "proof-stars" }, "★★★★★"), h("span", null, "Toshkentdagi eng yaxshi stollar bir joyda"))
      ),
      h("span", { className: "login-image-credit" }, "TA’M BILAN TANLANGAN JOYLAR")
    ),
    h("section", { className: "login-side" },
      h("div", { className: "login-panel" },
        h("div", { className: "login-mobile-brand" }, h("span", { className: "brand-mark" }, "s"), h("span", null, "sabor")),
        h("span", { className: "login-kicker" }, h("span", { className: "login-kicker-dot" }), "SABOR JAMOASIGA XUSH KELIBSIZ"),
        h("h2", null, "Davom etish uchun kiring"),
        h("p", { className: "login-intro" }, "Hisobingizga kiring va keyingi manzilingizni toping."),
        h("form", { className: "login-form", onSubmit: submit },
          h("label", { className: "login-field" }, h("span", null, "Email manzil"), h("span", { className: "login-input-wrap" }, h("input", { type: "email", name: "email", autoComplete: "email", placeholder: "siz@example.com", value: email, onChange: (event) => setEmail(event.target.value), required: true }))),
          h("label", { className: "login-field" }, h("span", null, "Parol"), h("span", { className: "login-input-wrap password-wrap" }, h("input", { type: showPassword ? "text" : "password", name: "password", autoComplete: "current-password", placeholder: "Kamida 6 ta belgi", minLength: 6, value: password, onChange: (event) => setPassword(event.target.value), required: true }), h("button", { className: "password-toggle", type: "button", onClick: () => setShowPassword((value) => !value), "aria-label": showPassword ? "Parolni yashirish" : "Parolni ko‘rsatish", title: showPassword ? "Parolni yashirish" : "Parolni ko‘rsatish" }, h(Icon, { name: showPassword ? "eyeOff" : "eye" })))),
          h("div", { className: "login-form-meta" }, h("span", { className: "login-demo-label" }, "DEMO KIRISH"), h("span", null, "Email va 6+ belgili parol kiriting")),
          h("button", { className: "login-submit", type: "submit", disabled: busy }, h("span", null, busy ? "Tayyorlanmoqda" : "Kirish"), h("span", { className: "login-submit-arrow", "aria-hidden": "true" }, busy ? "···" : "→"))
        ),
        h("p", { className: "login-demo-notice" }, "Demo rejim: bu sahifa ma’lumotlarni serverda tekshirmaydi."),
        h("div", { className: "login-bottom-line" }, h("span", null, "SABOR"), h("span", null, "OVQATLANISH MADANIYATI, YANGI QIRRADA"))
      )
    )
  );
}

function RestaurantCard({ restaurant, onBook, onMenu, isSaved, onToggleSave, isCompared, onToggleCompare, style }) {
  return h("article", { className: "restaurant-card", style },
    h("div", { className: "card-image-wrap" },
      h("img", { className: "card-image", src: restaurant.cover, alt: restaurant.name, loading: "lazy", onError: (event) => { event.currentTarget.style.visibility = "hidden"; } }),
      h("span", { className: "image-label" }, "Bugun stol bor"),
      h("button", { className: `save-button${isSaved ? " is-saved" : ""}`, type: "button", onClick: () => onToggleSave(restaurant.id), "aria-label": isSaved ? "Saqlanganlardan olib tashlash" : "Sevimlilarga qo‘shish", title: isSaved ? "Saqlanganlardan olib tashlash" : "Sevimlilarga qo‘shish" }, h(Icon, { name: "heart" }))
    ),
    h("div", { className: "card-content" },
      h("div", { className: "card-title-row" }, h("h3", null, restaurant.name), h("span", { className: "rating" }, "★ ", restaurant.rating.toFixed(1))),
      h("p", { className: "card-meta" }, restaurant.cuisine, " · ", restaurant.neighborhood),
      h("p", { className: "card-description" }, restaurant.description),
      h("div", { className: "tag-row" }, restaurant.tags.map((tag) => h("span", { className: "tag", key: tag }, tag))),
      h("div", { className: "card-secondary-actions" },
        h("button", { className: `compare-toggle${isCompared ? " selected" : ""}`, type: "button", "aria-pressed": isCompared, onClick: () => onToggleCompare(restaurant) }, h("span", { className: "compare-check" }, isCompared ? "✓" : "+"), isCompared ? "Tanlandi" : "Taqqoslash"),
        h("button", { className: "menu-open-button", type: "button", onClick: () => onMenu(restaurant) }, "Menyuni ko‘rish →")
      ),
      h("div", { className: "card-bottom" },
        h("span", { className: "price" }, restaurant.price_text),
        h("button", { className: "book-button", type: "button", onClick: () => onBook(restaurant) }, "Stol bron qilish")
      )
    )
  );
}

function BookingModal({ restaurant, onClose, onComplete }) {
  const [form, setForm] = useState({ date: new Date().toISOString().slice(0, 10), time: restaurant.slots[0], guests: "2", name: "", phone: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/reservations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, restaurant_id: restaurant.id }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Bronni yuborib bo‘lmadi.");
      onComplete(restaurant.name);
    } catch (requestError) {
      setError(requestError.message || "Server bilan bog‘lanib bo‘lmadi.");
    } finally {
      setBusy(false);
    }
  }

  return h("div", { className: "modal-backdrop", onMouseDown: (event) => { if (event.target === event.currentTarget) onClose(); } },
    h("section", { className: "booking-modal", role: "dialog", "aria-modal": "true", "aria-labelledby": "booking-title" },
      h("div", { className: "modal-heading" }, h("div", null, h("span", { className: "eyebrow" }, "STOLNI BRON QILISH"), h("h2", { id: "booking-title" }, restaurant.name)), h("button", { className: "icon-button", type: "button", onClick: onClose, "aria-label": "Yopish" }, h(Icon, { name: "close" }))),
      h("p", { className: "modal-subtitle" }, restaurant.neighborhood, " · ", restaurant.cuisine),
      h("form", { onSubmit: submit, className: "booking-form" },
        h("div", { className: "form-grid" },
          h("label", null, "Sana", h("input", { type: "date", min: new Date().toISOString().slice(0, 10), value: form.date, onChange: update("date"), required: true })),
          h("label", null, "Vaqt", h("select", { value: form.time, onChange: update("time") }, restaurant.slots.map((slot) => h("option", { key: slot, value: slot }, slot)))),
          h("label", null, "Mehmonlar", h("select", { value: form.guests, onChange: update("guests") }, Array.from({ length: 12 }, (_, index) => h("option", { key: index + 1, value: String(index + 1) }, `${index + 1} kishi`)))),
          h("label", null, "Ismingiz", h("input", { type: "text", autoComplete: "name", placeholder: "Masalan, Dilnoza", value: form.name, onChange: update("name"), required: true })),
          h("label", { className: "wide-field" }, "Telefon raqamingiz", h("input", { type: "tel", autoComplete: "tel", placeholder: "+998 90 123 45 67", value: form.phone, onChange: update("phone"), required: true }))
        ),
        error && h("p", { className: "form-error", role: "alert" }, error),
        h("p", { className: "demo-note" }, "Demo bron: ma’lumotlaringiz sinov uchun saqlanadi, restoran bilan tasdiqlanmaydi."),
        h("button", { className: "submit-button", type: "submit", disabled: busy }, busy ? "Yuborilmoqda..." : "Bron so‘rovini yuborish")
      )
    )
  );
}

function MenuModal({ restaurant, onClose }) {
  const menu = restaurant.menu || [];
  const categories = ["Barchasi", ...new Set(menu.map((item) => item.category))];
  const [activeCategory, setActiveCategory] = useState("Barchasi");
  const visibleItems = activeCategory === "Barchasi" ? menu : menu.filter((item) => item.category === activeCategory);

  return h("div", { className: "modal-backdrop", onMouseDown: (event) => { if (event.target === event.currentTarget) onClose(); } },
    h("section", { className: "menu-modal", role: "dialog", "aria-modal": "true", "aria-labelledby": "menu-title" },
      h("div", { className: "modal-heading" }, h("div", null, h("span", { className: "eyebrow" }, "RESTORAN MENYUSI"), h("h2", { id: "menu-title" }, restaurant.name)), h("button", { className: "icon-button", type: "button", onClick: onClose, "aria-label": "Yopish" }, h(Icon, { name: "close" }))),
      h("p", { className: "modal-subtitle" }, restaurant.cuisine, " · ", restaurant.neighborhood),
      categories.length > 1 && h("div", { className: "menu-categories", role: "group", "aria-label": "Menyu kategoriyalari" }, categories.map((category) => h("button", { className: `menu-category${activeCategory === category ? " active" : ""}`, type: "button", key: category, onClick: () => setActiveCategory(category) }, category))),
      visibleItems.length ? h("div", { className: "menu-items" }, visibleItems.map((item) => h("article", { className: "menu-item", key: `${item.category}-${item.name}` },
        h("div", { className: "menu-item-topline" }, h("span", { className: "menu-item-category" }, item.category), h("strong", { className: "menu-item-price" }, item.price)),
        h("h3", null, item.name),
        h("p", null, item.description)
      ))) : h("div", { className: "empty-state menu-empty" }, h("h3", null, "Menyu hali kiritilmagan"), h("p", null, "Restoran menyusini admin paneldan qo‘shish mumkin.")),
      h("p", { className: "compare-demo-note" }, "Menyu va narxlar namunaviy, tashrifdan oldin restoran bilan aniqlashtiring.")
    )
  );
}

function CompareModal({ restaurants, onClose, onRemove }) {
  const rows = [
    ["Reyting", (restaurant) => `★ ${restaurant.rating.toFixed(1)} / 5`],
    ["Oshxona", (restaurant) => restaurant.cuisine],
    ["Hudud", (restaurant) => restaurant.neighborhood],
    ["Narx", (restaurant) => restaurant.price_text],
    ["Bo‘sh vaqtlar", (restaurant) => restaurant.slots.join(" · ")],
    ["Xususiyatlar", (restaurant) => restaurant.tags.join(", ")],
  ];

  return h("div", { className: "modal-backdrop", onMouseDown: (event) => { if (event.target === event.currentTarget) onClose(); } },
    h("section", { className: "compare-modal", role: "dialog", "aria-modal": "true", "aria-labelledby": "compare-title" },
      h("div", { className: "modal-heading" }, h("div", null, h("span", { className: "eyebrow" }, "TANLOVNI OSONLASHTIRING"), h("h2", { id: "compare-title" }, "Restoranlarni taqqoslash")), h("button", { className: "icon-button", type: "button", onClick: onClose, "aria-label": "Yopish" }, h(Icon, { name: "close" }))),
      h("p", { className: "modal-subtitle" }, "Muhim tafsilotlarni bir joyda solishtiring."),
      h("div", { className: "compare-table-wrap" },
        h("table", { className: "compare-table" },
          h("thead", null, h("tr", null, h("th", { scope: "col" }, "Mezon"), restaurants.map((restaurant) => h("th", { scope: "col", key: restaurant.id }, h("div", { className: "compare-restaurant-name" }, h("span", null, restaurant.name), h("button", { className: "remove-compare", type: "button", onClick: () => onRemove(restaurant.id), "aria-label": `${restaurant.name}ni taqqoslashdan olib tashlash`, title: "Olib tashlash" }, h(Icon, { name: "close" }))))))),
          h("tbody", null, rows.map(([label, value]) => h("tr", { key: label }, h("th", { scope: "row" }, label), restaurants.map((restaurant) => h("td", { key: restaurant.id }, value(restaurant))))))
        )
      ),
      h("p", { className: "compare-demo-note" }, "Narx va bo‘sh vaqtlar namunaviy ma’lumotlardan olingan."),
      h("button", { className: "submit-button compare-close", type: "button", onClick: onClose }, "Yopish")
    )
  );
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => localStorage.getItem("sabor-demo-session") === "active");
  const [theme, setTheme] = useState(() => localStorage.getItem("sabor-theme") || "light");
  const [restaurants, setRestaurants] = useState([]);
  const [query, setQuery] = useState("");
  const [district, setDistrict] = useState(DISTRICTS[0]);
  const [cuisine, setCuisine] = useState(CUISINES[0]);
  const [maxPrice, setMaxPrice] = useState("3");
  const [sortBy, setSortBy] = useState("recommended");
  const [savedOnly, setSavedOnly] = useState(false);
  const [saved, setSaved] = useState(() => JSON.parse(localStorage.getItem("sabor-saved") || "[]"));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [booking, setBooking] = useState(null);
  const [menuRestaurant, setMenuRestaurant] = useState(null);
  const [compared, setCompared] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [toast, setToast] = useState("");

  async function loadRestaurants() {
    setLoading(true);
    setError("");
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (district !== DISTRICTS[0]) params.set("neighborhood", district);
    if (cuisine !== CUISINES[0]) params.set("cuisine", cuisine);
    if (maxPrice !== "3") params.set("max_price", maxPrice);
    try {
      const response = await fetch(`/api/restaurants?${params}`);
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Restoranlarni yuklab bo‘lmadi.");
      setRestaurants(result.restaurants);
    } catch (requestError) {
      setError(requestError.message || "Server bilan bog‘lanib bo‘lmadi.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadRestaurants(); }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("sabor-theme", theme);
  }, [theme]);
  useEffect(() => { localStorage.setItem("sabor-saved", JSON.stringify(saved)); }, [saved]);

  const visibleRestaurants = savedOnly ? restaurants.filter((restaurant) => saved.includes(restaurant.id)) : restaurants;
  const sortedRestaurants = [...visibleRestaurants].sort((first, second) => {
    if (sortBy === "rating") return second.rating - first.rating;
    if (sortBy === "price-low") return first.price_level - second.price_level;
    if (sortBy === "price-high") return second.price_level - first.price_level;
    return 0;
  });
  function toggleSaved(id) { setSaved((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]); }
  function toggleCompared(restaurant) {
    setCompared((current) => {
      if (current.some((item) => item.id === restaurant.id)) return current.filter((item) => item.id !== restaurant.id);
      if (current.length === 3) {
        setToast("Taqqoslash uchun ko‘pi bilan 3 ta joy tanlanadi.");
        window.setTimeout(() => setToast(""), 3200);
        return current;
      }
      return [...current, restaurant];
    });
  }
  function removeCompared(id) {
    setCompared((current) => current.filter((restaurant) => restaurant.id !== id));
    if (compared.length <= 2) setCompareOpen(false);
  }
  function completeBooking(name) { setBooking(null); setToast(`${name} uchun demo bron so‘rovi saqlandi.`); window.setTimeout(() => setToast(""), 4200); }
  function logout() {
    localStorage.removeItem("sabor-demo-session");
    localStorage.removeItem("sabor-demo-email");
    setIsAuthenticated(false);
  }

  if (!isAuthenticated) return h(LoginScreen, { onLogin: () => setIsAuthenticated(true) });

  return h(React.Fragment, null,
    h("header", { className: "site-header site-enter" },
      h("a", { className: "brand", href: "/", "aria-label": "Sabor bosh sahifa" }, h("span", { className: "brand-mark" }, "s"), h("span", null, "sabor")),
      h("div", { className: "header-location" }, h(Icon, { name: "pin" }), h("span", null, "Toshkent, O‘zbekiston")),
      h("a", { className: "admin-link", href: "/admin" }, "Admin"),
      h("button", { className: "theme-toggle", type: "button", onClick: () => setTheme(nextTheme), "aria-label": `Dizayn: ${THEME_LABELS[theme]}. Keyingisi: ${THEME_LABELS[nextTheme(theme)]}`, title: `Dizayn: ${THEME_LABELS[theme]} → ${THEME_LABELS[nextTheme(theme)]}` }, h(Icon, { name: theme === "light" ? "moon" : theme === "dark" ? "palette" : "sun" })),
      h("button", { className: `saved-toggle${savedOnly ? " active" : ""}`, type: "button", onClick: () => setSavedOnly((value) => !value) }, h(Icon, { name: "heart" }), h("span", null, "Saqlanganlar"), saved.length > 0 && h("span", { className: "saved-count" }, saved.length)),
      h("button", { className: "session-exit", type: "button", onClick: logout, title: "Hisobdan chiqish" }, h(Icon, { name: "exit" }), h("span", null, "Chiqish"))
    ),
    h("main", { className: "page-shell site-enter-delay" },
      h("section", { className: "intro" },
        h("div", { className: "intro-copy" }, h("span", { className: "eyebrow" }, "YAXSHI OVQAT. YAXSHI KECHA."), h("h1", null, "Bugun qayerda ovqatlanamiz?"), h("p", null, "Kayfiyatingizga mos joyni toping, stolni oldindan band qiling.")),
        h("div", { className: "intro-art" }, h("img", { src: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1000&q=85", alt: "Dasturxonga tortilgan rang-barang taomlar" }), h("span", { className: "art-caption" }, "Yangi joylar, tanish lazzatlar"))
      ),
      h("form", { className: "search-panel", onSubmit: (event) => { event.preventDefault(); loadRestaurants(); } },
        h("label", { className: "search-field" }, h(Icon, { name: "search" }), h("span", { className: "sr-only" }, "Restoran yoki taom"), h("input", { type: "search", placeholder: "Restoran, taom yoki hudud", value: query, onChange: (event) => setQuery(event.target.value) })),
        h("label", { className: "select-field" }, h("span", { className: "field-caption" }, "Hudud"), h("select", { value: district, onChange: (event) => setDistrict(event.target.value) }, DISTRICTS.map((item) => h("option", { value: item, key: item }, item)))),
        h("label", { className: "select-field price-select" }, h("span", { className: "field-caption" }, "Narx"), h("select", { value: maxPrice, onChange: (event) => setMaxPrice(event.target.value) }, h("option", { value: "3" }, "Istalgan narx"), h("option", { value: "1" }, "Arzon"), h("option", { value: "2" }, "O‘rtacha"))),
        h("button", { className: "search-button", type: "submit" }, "Joy topish")
      ),
      h("section", { className: "results-section" },
        h("div", { className: "section-heading" }, h("div", null, h("span", { className: "eyebrow" }, "SIZ UCHUN TANLANDI"), h("h2", null, savedOnly ? "Saqlangan joylar" : "Toshkentdagi restoranlar")), h("div", { className: "results-tools" }, h("label", { className: "sort-control" }, h("span", null, "Saralash"), h("select", { value: sortBy, onChange: (event) => setSortBy(event.target.value), "aria-label": "Natijalarni saralash" }, h("option", { value: "recommended" }, "Tavsiya etilgan"), h("option", { value: "rating" }, "Reyting yuqori"), h("option", { value: "price-low" }, "Arzon narx avval"), h("option", { value: "price-high" }, "Yuqori narx avval"))), h("span", { className: "result-count" }, loading ? "Yuklanmoqda" : `${visibleRestaurants.length} ta joy`))),
        h("div", { className: "cuisine-tabs", role: "group", "aria-label": "Oshxona turi" }, CUISINES.map((item) => h("button", { key: item, type: "button", className: `cuisine-chip${cuisine === item ? " selected" : ""}`, onClick: () => { setCuisine(item); window.setTimeout(() => { const params = new URLSearchParams(); if (query.trim()) params.set("q", query.trim()); if (district !== DISTRICTS[0]) params.set("neighborhood", district); if (item !== CUISINES[0]) params.set("cuisine", item); if (maxPrice !== "3") params.set("max_price", maxPrice); setLoading(true); fetch(`/api/restaurants?${params}`).then((response) => response.json()).then((result) => setRestaurants(result.restaurants || [])).catch(() => setError("Restoranlarni yuklab bo‘lmadi.")).finally(() => setLoading(false)); }, 0); } }, item))),
        error ? h("div", { className: "empty-state" }, h("h3", null, "Ulanishda muammo"), h("p", null, error), h("button", { className: "book-button", onClick: loadRestaurants, type: "button" }, "Qayta urinish")) : visibleRestaurants.length === 0 && !loading ? h("div", { className: "empty-state" }, h("span", { className: "empty-mark" }, "0"), h("h3", null, savedOnly ? "Hali saqlangan joy yo‘q" : "Bu filtrda joy topilmadi"), h("p", null, savedOnly ? "Yurak belgisini bosing, yoqqan restoranlaringiz shu yerda ko‘rinadi." : "Boshqa hudud yoki oshxona turini tanlab ko‘ring.")) : h("div", { className: "restaurant-grid" }, sortedRestaurants.map((restaurant, index) => h(RestaurantCard, { key: restaurant.id, restaurant, onBook: setBooking, onMenu: setMenuRestaurant, isSaved: saved.includes(restaurant.id), onToggleSave: toggleSaved, isCompared: compared.some((item) => item.id === restaurant.id), onToggleCompare: toggleCompared, style: { "--card-index": index } }))),
        h("p", { className: "demo-disclaimer" }, "Demo katalog · Narx va bo‘sh vaqtlar namunaviy, bron so‘rovlari restoran bilan tasdiqlanmaydi.")
      )
    ),
    booking && h(BookingModal, { restaurant: booking, onClose: () => setBooking(null), onComplete: completeBooking }),
    menuRestaurant && h(MenuModal, { restaurant: menuRestaurant, onClose: () => setMenuRestaurant(null) }),
    compareOpen && h(CompareModal, { restaurants: compared, onClose: () => setCompareOpen(false), onRemove: removeCompared }),
    compared.length > 0 && h("aside", { className: "compare-dock", "aria-label": "Tanlangan restoranlar" },
      h("div", { className: "compare-dock-copy" }, h("strong", null, `${compared.length}/3 tanlandi`), h("span", null, compared.length < 2 ? "Taqqoslash uchun yana bitta tanlang" : "Tanlanganlarni yonma-yon ko‘ring")),
      h("div", { className: "compare-picks" }, compared.map((restaurant) => h("button", { className: "compare-pick", type: "button", key: restaurant.id, onClick: () => removeCompared(restaurant.id), "aria-label": `${restaurant.name}ni tanlovdan olib tashlash`, title: "Tanlovdan olib tashlash" }, restaurant.name, h("span", null, "×")))),
      h("button", { className: "compare-launch", type: "button", disabled: compared.length < 2, onClick: () => setCompareOpen(true) }, "Taqqoslash")
    ),
    toast && h("div", { className: "toast", role: "status" }, h("span", { className: "toast-check" }, "✓"), toast)
  );
}

createRoot(document.getElementById("root")).render(h(App));