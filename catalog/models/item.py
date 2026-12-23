from decimal import Decimal

from ckeditor.fields import RichTextField
from django.core.validators import MinValueValidator
from django.db import models
from django.utils.translation import gettext_lazy as _

from .unit import Unit

HOURS_PER_DAY = Decimal("24")


class CatalogItem(models.Model):
    
    class Kind(models.TextChoices):
        CATEGORY = "category", _("Category")
        SERVICE = "service", _("Service")

    class PricingMode(models.TextChoices):
        DAILY = "daily", _("Per day (hourly proration)")
        FIXED = "fixed", _("Fixed price per unit")

    class Currency(models.TextChoices):
        AZN = "AZN", _("Manat (₼)")
        USD = "USD", _("Dollar ($)")
        EUR = "EUR", _("Euro (€)")

    class RentalPeriod(models.TextChoices):
        HOUR = "hour", _("1 hour")
        DAY = "day", _("1 day")
        WEEK = "week", _("1 week")
        MONTH = "month", _("1 month")
        YEAR = "year", _("1 year")

    kind = models.CharField(
        _("kind"), max_length=20, choices=Kind.choices, default=Kind.SERVICE
    )
    parent = models.ForeignKey(
        "self",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="children",
        verbose_name=_("parent"),
    )
    position = models.PositiveIntegerField(_("global position"), default=0, db_index=True)

    name_az = models.CharField(_("name (AZ)"), max_length=255)
    name_en = models.CharField(_("name (EN)"), max_length=255)
    description_az = RichTextField(_("description (AZ)"), blank=True)
    description_en = RichTextField(_("description (EN)"), blank=True)

    icon = models.ImageField(_("icon"), upload_to="catalog/icons/", blank=True, null=True)

    pricing_mode = models.CharField(
        _("pricing mode"),
        max_length=20,
        choices=PricingMode.choices,
        default=PricingMode.FIXED,
    )
    rental_period = models.CharField(
        _("rental period"),
        max_length=10,
        choices=RentalPeriod.choices,
        default=RentalPeriod.DAY,
        help_text=_("Time period the price covers (1 hour / 1 day / 1 week / 1 month / 1 year)."),
    )
    base_price = models.DecimalField(
        _("price for the period"),
        max_digits=12,
        decimal_places=2,
        default=Decimal("0.00"),
        validators=[MinValueValidator(Decimal("0.00"))],
        help_text=_("Price for one rental period above."),
    )
    currency = models.CharField(
        _("currency"),
        max_length=3,
        choices=Currency.choices,
        default=Currency.AZN,
    )
    unit = models.ForeignKey(
        Unit,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="items",
        verbose_name=_("unit"),
    )
    default_factor = models.DecimalField(
        _("default factor"),
        max_digits=6,
        decimal_places=2,
        default=Decimal("1.00"),
        help_text=_("Multiplier applied to base price (manager can override per client)."),
    )

    via_contractor = models.BooleanField(_("via contractor"), default=False)
    contractor_url = models.URLField(_("contractor info URL"), blank=True)

    note = models.TextField(_("internal note"), blank=True,
                            help_text=_("Internal note / remark. Managers only."))

    is_active = models.BooleanField(_("active"), default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        app_label = "catalog"
        ordering = ("position", "id")
        verbose_name = _("catalog item")
        verbose_name_plural = _("catalog items")

    def __str__(self):
        return f"[{self.get_kind_display()}] {self.name_en}"

    @property
    def is_service(self):
        return self.kind == self.Kind.SERVICE


class ItemImage(models.Model):
    """Image for the service pop-up (several per item)."""

    item = models.ForeignKey(
        CatalogItem, on_delete=models.CASCADE, related_name="images"
    )
    image = models.ImageField(_("image"), upload_to="catalog/images/")
    sort_order = models.PositiveIntegerField(_("sort order"), default=0)

    class Meta:
        app_label = "catalog"
        ordering = ("sort_order", "id")

    def __str__(self):
        return f"Image for {self.item_id}"


class ItemLink(models.Model):
    """Link button on a service. Visible to staff only."""

    class LinkType(models.TextChoices):
        BASECAMP = "basecamp", "Basecamp"
        GOOGLE_DOCS = "google_docs", "Google Docs"
        GOOGLE_SHEETS = "google_sheets", "Google Sheets"
        OTHER = "other", _("Other")

    item = models.ForeignKey(
        CatalogItem, on_delete=models.CASCADE, related_name="links"
    )
    link_type = models.CharField(
        _("type"), max_length=20, choices=LinkType.choices, default=LinkType.OTHER
    )
    title = models.CharField(_("button title"), max_length=255)
    url = models.URLField(_("URL"))
    sort_order = models.PositiveIntegerField(_("sort order"), default=0)

    class Meta:
        app_label = "catalog"
        ordering = ("sort_order", "id")

    def __str__(self):
        return f"{self.title} ({self.link_type})"
    
class ItemContractor(models.Model):
    """Service contractor (several per service). Visible to managers only."""

    item = models.ForeignKey(
        CatalogItem, on_delete=models.CASCADE, related_name="contractors"
    )
    name = models.CharField(_("contractor name"), max_length=255)
    url = models.URLField(_("contractor info URL"), blank=True)
    note = models.CharField(_("note"), max_length=500, blank=True)
    sort_order = models.PositiveIntegerField(_("sort order"), default=0)

    class Meta:
        app_label = "catalog"
        ordering = ("sort_order", "id")
        verbose_name = _("contractor")
        verbose_name_plural = _("contractors")

    def __str__(self):
        return f"{self.name} → {self.item_id}"


class ItemSpec(models.Model):
    """Free-form service specification: name (AZ/EN) and value."""

    item = models.ForeignKey(
        CatalogItem, on_delete=models.CASCADE, related_name="specs"
    )
    name_az = models.CharField(_("parameter (AZ)"), max_length=120)
    name_en = models.CharField(_("parameter (EN)"), max_length=120)
    value = models.CharField(_("value"), max_length=255)
    sort_order = models.PositiveIntegerField(_("sort order"), default=0)

    class Meta:
        app_label = "catalog"
        ordering = ("sort_order", "id")
        verbose_name = _("specification")
        verbose_name_plural = _("specifications")

    def __str__(self):
        return f"{self.name_en}: {self.value}"