import json
import uuid
from datetime import date
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse


BASE_DIR = Path(__file__).resolve().parent
RESERVATIONS_FILE = BASE_DIR / "reservations.json"
RESTAURANTS_FILE = BASE_DIR / "restaurants.json"

DEFAULT_RESTAURANTS = [
    {
        "id": "mavsum",
        "name": "Mavsum",
        "neighborhood": "Yunusobod",
        "cuisine": "Zamonaviy o‘zbek",
        "price_level": 2,
        "price_text": "120 000 so‘mdan",
        "rating": 4.9,
        "review_count": 284,
        "tags": ["Ochiq ayvon", "Oilaviy"],
        "cover": "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1100&q=85",
        "description": "Mahalliy masalliqlar va tanish ta’mlarga zamonaviy nigoh.",
        "slots": ["19:00", "19:30", "20:00", "20:30"],
        "menu": [
            {"category": "Gazak", "name": "Qarsildoq qovoq", "description": "Qatiqli ko‘kat sousi va qovurilgan urug‘lar bilan.", "price": "42 000 so‘m"},
            {"category": "Asosiy taom", "name": "Qovoqli manti", "description": "Yupqa xamir, sariyog‘ va yalpizli qatiq.", "price": "68 000 so‘m"},
            {"category": "Asosiy taom", "name": "Ko‘mirda pishgan qo‘y go‘shti", "description": "Sabzavotlar va tutatqi piyoz bilan.", "price": "129 000 so‘m"},
            {"category": "Shirinlik", "name": "Asalli chak-chak", "description": "Yong‘oq va qaymoqli muzqaymoq bilan.", "price": "38 000 so‘m"},
        ],
    },
    {
        "id": "sabo",
        "name": "Sabo Garden",
        "neighborhood": "Mirzo Ulug‘bek",
        "cuisine": "O‘rta yer dengizi",
        "price_level": 3,
        "price_text": "180 000 so‘mdan",
        "rating": 4.8,
        "review_count": 196,
        "tags": ["Bog‘", "Sokin muhit"],
        "cover": "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1100&q=85",
        "description": "Bog‘ ichidagi yorug‘ makon, mavsumiy menyu va uzun kechki ovqatlar.",
        "slots": ["18:30", "19:00", "20:00", "21:00"],
        "menu": [
            {"category": "Gazak", "name": "Burrata va shaftoli", "description": "Rayhon, zaytun moyi va yangi uzilgan shaftoli.", "price": "86 000 so‘m"},
            {"category": "Asosiy taom", "name": "Limonli dengiz bassi", "description": "Ko‘katli kuskus va kapers sousi bilan.", "price": "168 000 so‘m"},
            {"category": "Asosiy taom", "name": "Tovuq souvlaki", "description": "Pita noni, tzatziki va grilda pishgan sabzavotlar.", "price": "112 000 so‘m"},
            {"category": "Shirinlik", "name": "Pista panna cotta", "description": "Malina va sitrus po‘stlog‘i bilan.", "price": "54 000 so‘m"},
        ],
    },
    {
        "id": "tandir",
        "name": "Tandir & Co",
        "neighborhood": "Shayxontohur",
        "cuisine": "O‘zbek taomlari",
        "price_level": 1,
        "price_text": "85 000 so‘mdan",
        "rating": 4.7,
        "review_count": 352,
        "tags": ["Tandir", "Tezkor xizmat"],
        "cover": "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1100&q=85",
        "description": "Tandir noni, sekin pishgan go‘sht va samimiy mahalla muhiti.",
        "slots": ["18:00", "18:30", "19:30", "20:00"],
        "menu": [
            {"category": "Gazak", "name": "Achchiq-chuchuk", "description": "Piyoz va ko‘katli yangi pomidor salati.", "price": "24 000 so‘m"},
            {"category": "Asosiy taom", "name": "Tandir qo‘y go‘shti", "description": "Past haroratda pishgan go‘sht va piyozli qayla.", "price": "118 000 so‘m"},
            {"category": "Asosiy taom", "name": "Qozon kabob", "description": "Kartoshka va ziravorli qo‘y go‘shti.", "price": "96 000 so‘m"},
            {"category": "Non", "name": "Tandir non", "description": "Yangi yopilgan, kunjut va sedana sepilgan.", "price": "12 000 so‘m"},
        ],
    },
    {
        "id": "osteria",
        "name": "Osteria Verde",
        "neighborhood": "Yakkasaroy",
        "cuisine": "Italyancha",
        "price_level": 3,
        "price_text": "210 000 so‘mdan",
        "rating": 4.9,
        "review_count": 143,
        "tags": ["Uy pastasi", "Uchrashuv uchun"],
        "cover": "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1100&q=85",
        "description": "Qo‘lda yoyilgan pasta, kichik vino ro‘yxati va iliq xizmat.",
        "slots": ["19:00", "19:30", "20:30", "21:00"],
        "menu": [
            {"category": "Antipasti", "name": "Burrata e pomodoro", "description": "Burrata, rang-barang pomidor va rayhon.", "price": "92 000 so‘m"},
            {"category": "Pasta", "name": "Tagliatelle al ragù", "description": "Uy pastasi, sekin pishgan mol go‘shti sousi.", "price": "128 000 so‘m"},
            {"category": "Pasta", "name": "Ravioli di ricotta", "description": "Rikotta, ismaloq va jigarrang sariyog‘.", "price": "116 000 so‘m"},
            {"category": "Shirinlik", "name": "Tiramisu Verde", "description": "Espresso, mascarpone va kakao.", "price": "49 000 so‘m"},
        ],
    },
    {
        "id": "choyxona",
        "name": "Choyxona 21",
        "neighborhood": "Chilonzor",
        "cuisine": "O‘zbek taomlari",
        "price_level": 1,
        "price_text": "70 000 so‘mdan",
        "rating": 4.6,
        "review_count": 418,
        "tags": ["Jonli musiqa", "Katta dasturxon"],
        "cover": "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1100&q=85",
        "description": "Do‘stlar davrasi uchun keng dasturxon va klassik taomlar.",
        "slots": ["18:30", "19:00", "19:30", "20:30"],
        "menu": [
            {"category": "Salat", "name": "Toshkent salati", "description": "Mol go‘shti, rediska va yengil qaymoqli sous.", "price": "39 000 so‘m"},
            {"category": "Asosiy taom", "name": "To‘y oshi", "description": "Zirvak, mayiz va bedana tuxumi bilan.", "price": "76 000 so‘m"},
            {"category": "Asosiy taom", "name": "Norin", "description": "Qo‘lda kesilgan xamir va ot go‘shti qazi.", "price": "68 000 so‘m"},
            {"category": "Shirinlik", "name": "Qaymoqli patir", "description": "Tandirda pishgan patir va yangi qaymoq.", "price": "32 000 so‘m"},
        ],
    },
    {
        "id": "citrus",
        "name": "Citrus Table",
        "neighborhood": "Mirobod",
        "cuisine": "Osiyo taomlari",
        "price_level": 2,
        "price_text": "140 000 so‘mdan",
        "rating": 4.8,
        "review_count": 227,
        "tags": ["Vegetarian tanlov", "Teras"],
        "cover": "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1100&q=85",
        "description": "Yengil osiyo taomlari, tiniq lazzatlar va shahar manzarali teras.",
        "slots": ["18:00", "19:00", "20:00", "20:30"],
        "menu": [
            {"category": "Gazak", "name": "Edamame va chili", "description": "Dengiz tuzi va sitrus po‘stlog‘i bilan.", "price": "36 000 so‘m"},
            {"category": "Ramen", "name": "Miso ramen", "description": "Miso bulyoni, yumshoq tuxum va shiitake.", "price": "94 000 so‘m"},
            {"category": "Asosiy taom", "name": "Teriyaki losos", "description": "Guruch, bodring va uy teriyaki sousi.", "price": "142 000 so‘m"},
            {"category": "Shirinlik", "name": "Matcha mochi", "description": "Yumshoq guruch xamiri va matcha kremi.", "price": "44 000 so‘m"},
        ],
    },
]


def load_json_list(path, fallback):
    if not path.exists():
        return [dict(item) for item in fallback]
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        return data if isinstance(data, list) else [dict(item) for item in fallback]
    except (OSError, json.JSONDecodeError):
        return [dict(item) for item in fallback]


def save_json_list(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


class AppHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def send_json(self, payload, status=200):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def read_json_body(self):
        length = int(self.headers.get("Content-Length", "0"))
        return json.loads(self.rfile.read(length))

    def restaurants(self):
        restaurants = load_json_list(RESTAURANTS_FILE, DEFAULT_RESTAURANTS)
        defaults = {restaurant["id"]: restaurant for restaurant in DEFAULT_RESTAURANTS}
        changed = False
        for restaurant in restaurants:
            default = defaults.get(restaurant.get("id"))
            if default and "menu" not in restaurant:
                restaurant["menu"] = default["menu"]
                changed = True
        if changed and RESTAURANTS_FILE.exists():
            save_json_list(RESTAURANTS_FILE, restaurants)
        return restaurants

    def reservations(self):
        return load_json_list(RESERVATIONS_FILE, [])

    def write_reservations(self, reservations):
        save_json_list(RESERVATIONS_FILE, reservations)

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path in ("/admin", "/admin/"):
            self.path = "/admin.html"
            return super().do_GET()
        if parsed.path == "/api/restaurants":
            params = parse_qs(parsed.query)
            query = params.get("q", [""])[0].strip().casefold()
            cuisine = params.get("cuisine", [""])[0]
            neighborhood = params.get("neighborhood", [""])[0]
            max_price = params.get("max_price", [""])[0]
            restaurants = self.restaurants()

            if query:
                restaurants = [
                    restaurant for restaurant in restaurants
                    if query in " ".join((restaurant["name"], restaurant["neighborhood"], restaurant["cuisine"], restaurant["description"])).casefold()
                ]
            if cuisine:
                restaurants = [restaurant for restaurant in restaurants if restaurant["cuisine"] == cuisine]
            if neighborhood:
                restaurants = [restaurant for restaurant in restaurants if restaurant["neighborhood"] == neighborhood]
            if max_price:
                try:
                    price_limit = int(max_price)
                    restaurants = [restaurant for restaurant in restaurants if restaurant["price_level"] <= price_limit]
                except ValueError:
                    return self.send_json({"error": "Narx filtri noto‘g‘ri."}, 400)
            return self.send_json({"restaurants": restaurants, "demo": True})

        if parsed.path == "/api/admin/summary":
            reservations = self.reservations()
            return self.send_json({
                "restaurant_count": len(self.restaurants()),
                "reservation_count": len(reservations),
                "pending_count": sum(item.get("status", "pending") == "pending" for item in reservations),
                "confirmed_count": sum(item.get("status", "pending") == "confirmed" for item in reservations),
            })

        if parsed.path == "/api/admin/restaurants":
            return self.send_json({"restaurants": self.restaurants()})

        if parsed.path == "/api/admin/reservations":
            names = {item["id"]: item["name"] for item in self.restaurants()}
            reservations = self.reservations()
            for reservation in reservations:
                reservation["restaurant_name"] = names.get(reservation.get("restaurant_id"), "O‘chirilgan restoran")
                reservation.setdefault("status", "pending")
            return self.send_json({"reservations": list(reversed(reservations))})

        return super().do_GET()

    def normalize_restaurant(self, data, restaurant_id=None):
        required = ("name", "neighborhood", "cuisine", "price_text", "cover", "description")
        if any(not str(data.get(field, "")).strip() for field in required):
            raise ValueError("Majburiy maydonlarni to‘ldiring.")
        try:
            price_level = int(data.get("price_level", 2))
            rating = float(data.get("rating", 5))
            review_count = int(data.get("review_count", 0))
            if price_level not in (1, 2, 3) or not 0 <= rating <= 5 or review_count < 0:
                raise ValueError
        except (TypeError, ValueError):
            raise ValueError("Narx, reyting yoki izohlar sonini tekshiring.") from None

        tags = data.get("tags", [])
        slots = data.get("slots", [])
        menu = data.get("menu", [])
        if isinstance(tags, str):
            tags = tags.split(",")
        if isinstance(slots, str):
            slots = slots.split(",")
        if isinstance(menu, str):
            menu_items = []
            for line in menu.splitlines():
                if not line.strip():
                    continue
                parts = [part.strip() for part in line.split("|", 3)]
                if len(parts) != 4 or any(not part for part in parts):
                    raise ValueError("Menyu qatori: tur | taom | tavsif | narx.")
                menu_items.append(dict(zip(("category", "name", "description", "price"), parts)))
            menu = menu_items
        if not isinstance(menu, list) or any(not isinstance(item, dict) or any(not str(item.get(key, "")).strip() for key in ("category", "name", "description", "price")) for item in menu):
            raise ValueError("Menyu taomlarining barcha maydonlarini to‘ldiring.")
        return {
            "id": restaurant_id or uuid.uuid4().hex[:10],
            "name": str(data["name"]).strip(),
            "neighborhood": str(data["neighborhood"]).strip(),
            "cuisine": str(data["cuisine"]).strip(),
            "price_level": price_level,
            "price_text": str(data["price_text"]).strip(),
            "rating": rating,
            "review_count": review_count,
            "tags": [str(item).strip() for item in tags if str(item).strip()],
            "cover": str(data["cover"]).strip(),
            "description": str(data["description"]).strip(),
            "slots": [str(item).strip() for item in slots if str(item).strip()],
            "menu": [{key: str(item[key]).strip() for key in ("category", "name", "description", "price")} for item in menu],
        }

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/reservations":
            try:
                reservation = self.read_json_body()
            except (ValueError, json.JSONDecodeError):
                return self.send_json({"error": "Bron ma’lumotlarini o‘qib bo‘lmadi."}, 400)

            required = ("restaurant_id", "date", "time", "guests", "name", "phone")
            if any(not str(reservation.get(field, "")).strip() for field in required):
                return self.send_json({"error": "Barcha maydonlarni to‘ldiring."}, 400)
            if reservation["restaurant_id"] not in {item["id"] for item in self.restaurants()}:
                return self.send_json({"error": "Restoran topilmadi."}, 404)
            try:
                reservation_date = date.fromisoformat(reservation["date"])
                guest_count = int(reservation["guests"])
                if reservation_date < date.today() or not 1 <= guest_count <= 12:
                    raise ValueError
            except ValueError:
                return self.send_json({"error": "Sana yoki mehmonlar sonini tekshiring."}, 400)

            saved = self.reservations()
            reservation["id"] = f"demo-{len(saved) + 1}"
            reservation["status"] = "pending"
            saved.append(reservation)
            self.write_reservations(saved)
            return self.send_json({"reservation": reservation, "demo": True}, 201)

        if parsed.path == "/api/admin/restaurants":
            try:
                restaurant = self.normalize_restaurant(self.read_json_body())
            except (ValueError, json.JSONDecodeError) as error:
                return self.send_json({"error": str(error) or "Ma’lumotlarni o‘qib bo‘lmadi."}, 400)
            restaurants = self.restaurants()
            restaurants.append(restaurant)
            save_json_list(RESTAURANTS_FILE, restaurants)
            return self.send_json({"restaurant": restaurant}, 201)

        return self.send_json({"error": "Yo‘l topilmadi."}, 404)

    def do_PUT(self):
        parts = urlparse(self.path).path.strip("/").split("/")
        if len(parts) != 4 or parts[:3] != ["api", "admin", "restaurants"]:
            return self.send_json({"error": "Yo‘l topilmadi."}, 404)
        try:
            updated = self.normalize_restaurant(self.read_json_body(), parts[3])
        except (ValueError, json.JSONDecodeError) as error:
            return self.send_json({"error": str(error) or "Ma’lumotlarni o‘qib bo‘lmadi."}, 400)
        restaurants = self.restaurants()
        if not any(item["id"] == parts[3] for item in restaurants):
            return self.send_json({"error": "Restoran topilmadi."}, 404)
        restaurants = [updated if item["id"] == parts[3] else item for item in restaurants]
        save_json_list(RESTAURANTS_FILE, restaurants)
        return self.send_json({"restaurant": updated})

    def do_DELETE(self):
        parts = urlparse(self.path).path.strip("/").split("/")
        if len(parts) != 4 or parts[:3] != ["api", "admin", "restaurants"]:
            return self.send_json({"error": "Yo‘l topilmadi."}, 404)
        restaurants = self.restaurants()
        updated = [item for item in restaurants if item["id"] != parts[3]]
        if len(updated) == len(restaurants):
            return self.send_json({"error": "Restoran topilmadi."}, 404)
        save_json_list(RESTAURANTS_FILE, updated)
        return self.send_json({"deleted": parts[3]})

    def do_PATCH(self):
        parts = urlparse(self.path).path.strip("/").split("/")
        if len(parts) != 4 or parts[:3] != ["api", "admin", "reservations"]:
            return self.send_json({"error": "Yo‘l topilmadi."}, 404)
        try:
            status = self.read_json_body().get("status")
        except (ValueError, json.JSONDecodeError):
            return self.send_json({"error": "Ma’lumotlarni o‘qib bo‘lmadi."}, 400)
        if status not in ("pending", "confirmed", "cancelled"):
            return self.send_json({"error": "Bron holati noto‘g‘ri."}, 400)
        reservations = self.reservations()
        reservation = next((item for item in reservations if item.get("id") == parts[3]), None)
        if reservation is None:
            return self.send_json({"error": "Bron topilmadi."}, 404)
        reservation["status"] = status
        self.write_reservations(reservations)
        return self.send_json({"reservation": reservation})


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", 8000), AppHandler)
    print("Sabor ishga tushdi: http://127.0.0.1:8000")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer to‘xtatildi.")
        server.server_close()