from decimal import ROUND_HALF_UP, Decimal

from django.core.validators import MinValueValidator
from django.db import models
from django.utils.translation import gettext_lazy as _

from .item import HOURS_PER_DAY, CatalogItem

TWO_PLACES = Decimal("0.01")


class ClientServicePrice(models.Model):
    client = models.ForeignKey(
        "accounts.User",
        on_delete=models.CASCADE,
        related_name="service_prices",
        limit_choices_to={"role": "client"},
        verbose_name=_("client"),
    )
    item = models.ForeignKey(
        CatalogItem,
        on_delete=models.CASCADE,
        related_name="client_prices",
        limit_choices_to={"kind": "service"},
        verbose_name=_("service"),
    )
    discount_percent = models.DecimalField(
        _("discount %"),
        max_digits=5,
        decimal_places=2,
        default=Decimal("0.00"),
        validators=[MinValueValidator(Decimal("0.00"))],
    )
    quantity = models.PositiveIntegerField(
        _("quantity"),
        default=1,
        validators=[MinValueValidator(1)],
    )
    rental_hours = models.DecimalField(
        _("rental hours"),
        max_digits=8,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal("0.01"))],
        help_text=_("How many hours the client rents. Empty = one full day (24h)."),
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        app_label = "catalog"
        unique_together = ("client", "item")
        verbose_name = _("client service price")
        verbose_name_plural = _("client service prices")

    def __str__(self):
        return f"{self.client_id} → {self.item_id}"

    # --- pricing engine ---

    @property
    def effective_hours(self):
        """Requested hours; defaults to a full day when not set."""
        if self.rental_hours is not None:
            return self.rental_hours
        return HOURS_PER_DAY

    def unit_price_before_discount(self):
        """Price for one item = base price for the service's rental period."""
        return self.item.base_price

    def unit_price(self):
        """Price for one item, after discount (rounded)."""
        price = self.unit_price_before_discount()
        if self.discount_percent:
            price = price * (Decimal("100") - self.discount_percent) / Decimal("100")
        return price.quantize(TWO_PLACES, rounding=ROUND_HALF_UP)

    def total_price(self):
        """Final price: unit price × quantity (rounded)."""
        total = self.unit_price_before_discount() * Decimal(self.quantity)
        if self.discount_percent:
            total = total * (Decimal("100") - self.discount_percent) / Decimal("100")
        return total.quantize(TWO_PLACES, rounding=ROUND_HALF_UP)

    # kept for backward compatibility with existing code/tests
    def effective_price(self):
        return self.unit_price()