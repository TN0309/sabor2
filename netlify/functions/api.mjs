import { getStore } from "@netlify/blobs";
import defaultRestaurants from "../../restaurants.json";

const store = getStore({ name: "sabor-data", consistency: "strong" });
const RESTAURANTS_KEY = "restaurants";
const RESERVATIONS_KEY = "reservations";
const MENU_FIELDS = ["category", "name", "description", "price"];

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

async function readBody(request) {
  try {
    return await request.json();
  } catch {
    throw new Error("So‘rov ma’lumotlarini o‘qib bo‘lmadi.");
  }
}

async function readRestaurants() {
  const defaults = defaultRestaurants;
  let restaurants = await store.get(RESTAURANTS_KEY, { type: "json", consistency: "strong" });
  if (!Array.isArray(restaurants)) {
    await store.setJSON(RESTAURANTS_KEY, defaults, { onlyIfNew: true });
    restaurants = await store.get(RESTAURANTS_KEY, { type: "json", consistency: "strong" });
  }

  const defaultById = new Map(defaults.map((restaurant) => [restaurant.id, restaurant]));
  let changed = false;
  restaurants = restaurants.map((restaurant) => {
    const seeded = defaultById.get(restaurant.id);
    if (seeded && !Array.isArray(restaurant.menu)) {
      changed = true;
      return { ...restaurant, menu: seeded.menu };
    }
    return restaurant;
  });
  if (changed) await store.setJSON(RESTAURANTS_KEY, restaurants);
  return restaurants;
}

async function readReservations() {
  const reservations = await store.get(RESERVATIONS_KEY, { type: "json", consistency: "strong" });
  return Array.isArray(reservations) ? reservations : [];
}

function normalizeRestaurant(data, id) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Restoran ma’lumotlari noto‘g‘ri.");
  }
  const required = ["name", "neighborhood", "cuisine", "price_text", "cover", "description"];
  if (required.some((field) => !String(data[field] ?? "").trim())) {
    throw new Error("Majburiy maydonlarni to‘ldiring.");
  }

  const priceLevel = Number(data.price_level ?? 2);
  const rating = Number(data.rating ?? 5);
  const reviewCount = Number(data.review_count ?? 0);
  if (![1, 2, 3].includes(priceLevel) || !Number.isFinite(rating) || rating < 0 || rating > 5 || !Number.isInteger(reviewCount) || reviewCount < 0) {
    throw new Error("Narx, reyting yoki izohlar sonini tekshiring.");
  }

  const toList = (value) => Array.isArray(value) ? value : String(value ?? "").split(",");
  let menu = data.menu ?? [];
  if (typeof menu === "string") {
    menu = menu.split(/\r?\n/).filter((line) => line.trim()).map((line) => {
      const parts = line.split("|", 4).map((part) => part.trim());
      if (parts.length !== MENU_FIELDS.length || parts.some((part) => !part)) {
        throw new Error("Menyu qatori: tur | taom | tavsif | narx.");
      }
      return Object.fromEntries(MENU_FIELDS.map((field, index) => [field, parts[index]]));
    });
  }
  if (!Array.isArray(menu) || menu.some((item) => !item || typeof item !== "object" || MENU_FIELDS.some((field) => !String(item[field] ?? "").trim()))) {
    throw new Error("Menyu taomlarining barcha maydonlarini to‘ldiring.");
  }

  return {
    id: id || crypto.randomUUID().replaceAll("-", "").slice(0, 10),
    name: String(data.name).trim(),
    neighborhood: String(data.neighborhood).trim(),
    cuisine: String(data.cuisine).trim(),
    price_level: priceLevel,
    price_text: String(data.price_text).trim(),
    rating,
    review_count: reviewCount,
    tags: toList(data.tags).map((item) => String(item).trim()).filter(Boolean),
    cover: String(data.cover).trim(),
    description: String(data.description).trim(),
    slots: toList(data.slots).map((item) => String(item).trim()).filter(Boolean),
    menu: menu.map((item) => Object.fromEntries(MENU_FIELDS.map((field) => [field, String(item[field]).trim()]))),
  };
}

function apiPath(request) {
  const pathname = new URL(request.url).pathname;
  const functionPrefix = "/.netlify/functions/api";
  const path = pathname.startsWith(functionPrefix) ? pathname.slice(functionPrefix.length) || "/" : pathname;
  return path.startsWith("/api/") ? path : `/api${path === "/" ? "" : path}`;
}

export default async function handler(request) {
  try {
    const path = apiPath(request);
    const method = request.method.toUpperCase();

    if (path === "/api/restaurants" && method === "GET") {
      const url = new URL(request.url);
      const query = (url.searchParams.get("q") || "").trim().toLocaleLowerCase();
      const cuisine = url.searchParams.get("cuisine") || "";
      const neighborhood = url.searchParams.get("neighborhood") || "";
      const maxPrice = url.searchParams.get("max_price") || "";
      let restaurants = await readRestaurants();

      if (query) {
        restaurants = restaurants.filter((restaurant) => {
          const menuText = (restaurant.menu || []).map((item) => `${item.name} ${item.description}`).join(" ");
          return `${restaurant.name} ${restaurant.neighborhood} ${restaurant.cuisine} ${restaurant.description} ${menuText}`.toLocaleLowerCase().includes(query);
        });
      }
      if (cuisine) restaurants = restaurants.filter((restaurant) => restaurant.cuisine === cuisine);
      if (neighborhood) restaurants = restaurants.filter((restaurant) => restaurant.neighborhood === neighborhood);
      if (maxPrice) {
        const priceLimit = Number(maxPrice);
        if (![1, 2, 3].includes(priceLimit)) return jsonResponse({ error: "Narx filtri noto‘g‘ri." }, 400);
        restaurants = restaurants.filter((restaurant) => restaurant.price_level <= priceLimit);
      }
      return jsonResponse({ restaurants, demo: true });
    }

    if (path === "/api/reservations" && method === "POST") {
      const reservation = await readBody(request);
      if (!reservation || ["restaurant_id", "date", "time", "guests", "name", "phone"].some((field) => !String(reservation[field] ?? "").trim())) {
        return jsonResponse({ error: "Barcha maydonlarni to‘ldiring." }, 400);
      }
      const restaurants = await readRestaurants();
      if (!restaurants.some((restaurant) => restaurant.id === reservation.restaurant_id)) {
        return jsonResponse({ error: "Restoran topilmadi." }, 404);
      }
      const guestCount = Number(reservation.guests);
      const bookingDate = new Date(`${reservation.date}T00:00:00Z`);
      if (Number.isNaN(bookingDate.valueOf()) || bookingDate.toISOString().slice(0, 10) !== reservation.date || reservation.date < new Date().toISOString().slice(0, 10) || !Number.isInteger(guestCount) || guestCount < 1 || guestCount > 12) {
        return jsonResponse({ error: "Sana yoki mehmonlar sonini tekshiring." }, 400);
      }
      const reservations = await readReservations();
      const saved = { ...reservation, guests: guestCount, id: `demo-${crypto.randomUUID()}`, status: "pending" };
      await store.setJSON(RESERVATIONS_KEY, [...reservations, saved]);
      return jsonResponse({ reservation: saved, demo: true }, 201);
    }

    if (path === "/api/admin/summary" && method === "GET") {
      const [restaurants, reservations] = await Promise.all([readRestaurants(), readReservations()]);
      return jsonResponse({
        restaurant_count: restaurants.length,
        reservation_count: reservations.length,
        pending_count: reservations.filter((item) => (item.status || "pending") === "pending").length,
        confirmed_count: reservations.filter((item) => (item.status || "pending") === "confirmed").length,
      });
    }

    if (path === "/api/admin/restaurants" && method === "GET") {
      return jsonResponse({ restaurants: await readRestaurants() });
    }

    if (path === "/api/admin/restaurants" && method === "POST") {
      const restaurant = normalizeRestaurant(await readBody(request));
      const restaurants = await readRestaurants();
      restaurants.push(restaurant);
      await store.setJSON(RESTAURANTS_KEY, restaurants);
      return jsonResponse({ restaurant }, 201);
    }

    if (path === "/api/admin/reservations" && method === "GET") {
      const [restaurants, reservations] = await Promise.all([readRestaurants(), readReservations()]);
      const names = new Map(restaurants.map((restaurant) => [restaurant.id, restaurant.name]));
      const result = reservations.map((reservation) => ({
        ...reservation,
        restaurant_name: names.get(reservation.restaurant_id) || "O‘chirilgan restoran",
        status: reservation.status || "pending",
      })).reverse();
      return jsonResponse({ reservations: result });
    }

    const restaurantMatch = path.match(/^\/api\/admin\/restaurants\/([^/]+)$/);
    if (restaurantMatch && method === "PUT") {
      const id = decodeURIComponent(restaurantMatch[1]);
      const restaurants = await readRestaurants();
      if (!restaurants.some((restaurant) => restaurant.id === id)) return jsonResponse({ error: "Restoran topilmadi." }, 404);
      const restaurant = normalizeRestaurant(await readBody(request), id);
      await store.setJSON(RESTAURANTS_KEY, restaurants.map((item) => item.id === id ? restaurant : item));
      return jsonResponse({ restaurant });
    }

    if (restaurantMatch && method === "DELETE") {
      const id = decodeURIComponent(restaurantMatch[1]);
      const restaurants = await readRestaurants();
      const updated = restaurants.filter((restaurant) => restaurant.id !== id);
      if (updated.length === restaurants.length) return jsonResponse({ error: "Restoran topilmadi." }, 404);
      await store.setJSON(RESTAURANTS_KEY, updated);
      return jsonResponse({ deleted: id });
    }

    const reservationMatch = path.match(/^\/api\/admin\/reservations\/([^/]+)$/);
    if (reservationMatch && method === "PATCH") {
      const id = decodeURIComponent(reservationMatch[1]);
      const body = await readBody(request);
      if (!["pending", "confirmed", "cancelled"].includes(body?.status)) {
        return jsonResponse({ error: "Bron holati noto‘g‘ri." }, 400);
      }
      const reservations = await readReservations();
      const index = reservations.findIndex((reservation) => reservation.id === id);
      if (index < 0) return jsonResponse({ error: "Bron topilmadi." }, 404);
      reservations[index] = { ...reservations[index], status: body.status };
      await store.setJSON(RESERVATIONS_KEY, reservations);
      return jsonResponse({ reservation: reservations[index] });
    }

    return jsonResponse({ error: "API yo‘li topilmadi." }, 404);
  } catch (error) {
    console.error("Sabor API error:", error);
    const message = error instanceof Error ? error.message : "Server xatosi.";
    return jsonResponse({ error: message }, 400);
  }
}

export const config = { path: "/api/*" };