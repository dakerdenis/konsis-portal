from decimal import Decimal

from django.core.management.base import BaseCommand

from catalog.models import CatalogItem, Unit


class Command(BaseCommand):
    help = "Seed demo units and catalog tree (idempotent)."

    def add_arguments(self, parser):
        parser.add_argument(
            "--clear",
            action="store_true",
            help="Delete all catalog items before seeding (also removes client visibility/discounts).",
        )

    def handle(self, *args, **options):
        if options.get("clear"):
            deleted, _ = CatalogItem.objects.all().delete()
            self.stdout.write(self.style.WARNING(f"Cleared catalog ({deleted} rows)."))
        self._seed_units()
        self._seed_tree()
        self.stdout.write(self.style.SUCCESS("Catalog seeded."))
        self.stdout.write(f"Units: {Unit.objects.count()}")
        self.stdout.write(f"Catalog items: {CatalogItem.objects.count()}")

    def _seed_units(self):
        units = [
            ("hour", "Saat", "Hour", 1),
            ("day", "Gün", "Day", 2),
            ("week", "Həftə", "Week", 3),
            ("month", "Ay", "Month", 4),
            ("set", "Komplekt", "Set", 5),
            ("piece", "ədəd", "Piece", 6),
        ]
        for code, az, en, order in units:
            Unit.objects.update_or_create(
                code=code,
                defaults={"name_az": az, "name_en": en, "sort_order": order},
            )

    def _cat(self, name_az, name_en, position, parent=None):
        obj, _ = CatalogItem.objects.update_or_create(
            name_en=name_en,
            parent=parent,
            kind=CatalogItem.Kind.CATEGORY,
            defaults={"name_az": name_az, "position": position},
        )
        return obj

    def _svc(self, name_az, name_en, position, parent, price, period="day",
             unit_code="piece", currency="AZN", factor="1.00",
             pricing="fixed", stock=0, desc_az="", desc_en=""):
        unit = Unit.objects.filter(code=unit_code).first()
        valid_periods = {"hour", "day", "week", "month", "year"}
        if period not in valid_periods:
            period = "day"
        obj, _ = CatalogItem.objects.update_or_create(
            name_en=name_en,
            parent=parent,
            kind=CatalogItem.Kind.SERVICE,
            defaults={
                "name_az": name_az,
                "position": position,
                "base_price": Decimal(price),
                "currency": currency,
                "unit": unit,
                "default_factor": Decimal(factor),
                "pricing_mode": pricing,
                "rental_period": period,
                "description_az": f"<p>{desc_az}</p>",
                "description_en": f"<p>{desc_en}</p>",
            },
        )
        return obj

    def _seed_tree(self):
        """Fictional demo data: names, descriptions and prices are placeholders."""
        # (name_az, name_en, price, period, description_az, description_en)
        tree = [
            ("Səs avadanlığı", "Audio", [
                ("Səhnə dinamiki", "Stage speaker", "50.00", "day", "Demo təsvir.", "Speaker for medium halls."),
                ("Simsiz mikrofon", "Wireless microphone", "10.00", "day", "Demo təsvir.", "Handheld microphone."),
                ("Səs mikşeri", "Sound mixer", "40.00", "day", "Demo təsvir.", "16-channel mixer."),
            ]),
            ("Video avadanlığı", "Video", [
                ("LED ekran", "LED screen", "100.00", "day", "Demo təsvir.", "Modular indoor screen."),
                ("Proyektor", "Projector", "30.00", "day", "Demo təsvir.", "Full HD projector."),
            ]),
            ("Tərcümə xidmətləri", "Translation", [
                ("Sinxron tərcümə", "Simultaneous interpreting", "60.00", "hour", "Demo təsvir.", "Two interpreters."),
                ("Tərcümə kabinəsi", "Interpreter booth", "80.00", "day", "Demo təsvir.", "Soundproof booth."),
            ]),
            ("Sərgi stendləri", "Exhibition stands", [
                ("Modul stend", "Modular stand", "200.00", "day", "Demo təsvir.", "Reusable stand, 3 x 3 m."),
            ]),
        ]
        position = 0
        for category_az, category_en, services in tree:
            position += 1
            category = self._cat(category_az, category_en, position)
            for name_az, name_en, price, period, desc_az, desc_en in services:
                position += 1
                self._svc(name_az, name_en, position, category, price, period, desc_az=desc_az, desc_en=desc_en)
