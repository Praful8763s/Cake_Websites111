from django.contrib.auth.hashers import make_password
from django.core.management.base import BaseCommand

from shop.models import Cake, CustomerAccount

SEED_CAKES = [
    ("belgian-chocolate-truffle", "Noir Belgian Chocolate Truffle", "70% Valrhona ganache, dark cocoa sponge & edible gold leaf", "Signature Layer", 44, 4.9, 284, "Same-Day (3 hrs)", "/assets/cakes/chocolate-truffle.jpg", True, "Bestseller"),
    ("madagascar-strawberry-chantilly", "Madagascar Vanilla Berry Chantilly", "Whipped vanilla bean cream, macerated strawberries & sponge", "Signature Layer", 42, 4.9, 219, "Same-Day (3 hrs)", "/assets/cakes/strawberry-chantilly.jpg", True, "Chef Pick"),
    ("sicilian-pistachio-rose", "Sicilian Pistachio & Raspberry Rose", "Roasted Bronte pistachio crumb, tart raspberry compote & rose", "Signature Layer", 48, 4.8, 162, "Same-Day (4 hrs)", "/assets/cakes/pistachio-rose.jpg", True, "Signature"),
    ("espresso-basque-cheesecake", "Burnt Basque Espresso Cheesecake", "Caramelized crust, molten custard center & espresso drizzle", "Cheesecakes & Entremets", 46, 4.9, 198, "Same-Day (2 hrs)", "/assets/cakes/basque-cheesecake.jpg", False, "House Favorite"),
    ("crimson-red-velvet-fig", "Crimson Red Velvet & Mascarpone", "Cocoa-kissed velvet crumb, whipped cream cheese & fresh figs", "Signature Layer", 43, 4.8, 175, "Same-Day (3 hrs)", "/assets/cakes/red-velvet.jpg", False, ""),
    ("salted-caramel-hazelnut-praline", "Salted Caramel Hazelnut Praline", "Piedmont hazelnut crunch, amber sea-salt caramel & spun sugar", "Celebration & Tiered", 52, 4.9, 141, "4 hrs Advance", "/assets/cakes/caramel-praline.jpg", False, "Showstopper"),
    ("lemon-elderflower-tier", "Meyer Lemon & Elderflower Crown", "Two-tier celebration cake with candied citrus & Swiss meringue", "Celebration & Tiered", 68, 5.0, 94, "6 hrs Advance", "/assets/cakes/lemon-wedding.jpg", False, "Wedding & Events"),
    ("alphonso-mango-passionfruit", "Alphonso Mango & Passionfruit Mousse", "Tropical mirror-glaze entremet with passionfruit jelly core", "Cheesecakes & Entremets", 45, 4.8, 130, "Same-Day (3 hrs)", "/assets/cakes/mango-passionfruit.jpg", False, "Seasonal"),
    ("uji-matcha-yuzu-entremet", "Kyoto Uji Matcha & Yuzu Entremet", "Ceremonial matcha mousse, zesty yuzu crémeux & white chocolate", "Cheesecakes & Entremets", 49, 4.9, 112, "Same-Day (4 hrs)", "/assets/cakes/matcha-yuzu.jpg", False, ""),
    ("dark-cacao-vegan-torte", "Dark Cacao & Berry Vegan Torte", "100% plant-based fudgy chocolate torte with organic berries", "Eggless & Plant-Based", 44, 4.9, 158, "Same-Day (3 hrs)", "/assets/cakes/vegan-berry-torte.jpg", False, "100% Vegan & Eggless"),
]


class Command(BaseCommand):
    help = "Seed SQLite database with Apurva Cake Shop cakes and owner profile."

    def handle(self, *args, **options):
        for slug, name, subtitle, category, price, rating, reviews, prep, img, featured, badge in SEED_CAKES:
            Cake.objects.update_or_create(
                slug=slug,
                defaults={
                    "name": name,
                    "subtitle": subtitle,
                    "category": category,
                    "base_price": price,
                    "rating": rating,
                    "review_count": reviews,
                    "prep_time": prep,
                    "image": img,
                    "description": subtitle,
                    "featured": featured,
                    "badge": badge,
                },
            )

        CustomerAccount.objects.get_or_create(
            email="apurva@gmail.com",
            defaults={
                "full_name": "Apurva Patil",
                "phone": "9302232222",
                "password_hash": make_password("cake1234"),
                "address": "Housing Board Colony",
                "city": "Pithampur",
                "postal_code": "454775",
                "points": 340,
            },
        )
        self.stdout.write(self.style.SUCCESS("Seeded 10 cakes and Apurva Patil account into db.sqlite3!"))
