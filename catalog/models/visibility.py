from django.db import models
from django.utils.translation import gettext_lazy as _

from .item import CatalogItem


class ClientItemVisibility(models.Model):
    client = models.ForeignKey(
        "accounts.User",
        on_delete=models.CASCADE,
        related_name="visible_items",
        limit_choices_to={"role": "client"},
        verbose_name=_("client"),
    )
    item = models.ForeignKey(
        CatalogItem,
        on_delete=models.CASCADE,
        related_name="client_visibility",
        verbose_name=_("item"),
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        app_label = "catalog"
        unique_together = ("client", "item")
        verbose_name = _("client item visibility")
        verbose_name_plural = _("client item visibility")

    def __str__(self):
        return f"{self.client_id} sees {self.item_id}"