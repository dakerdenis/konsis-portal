from django.db import models
from django.utils.translation import gettext_lazy as _


class Unit(models.Model):
    """Service unit: hour, day, piece, set. Managed by the admin."""

    code = models.CharField(_("code"), max_length=30, unique=True)
    name_az = models.CharField(_("name (AZ)"), max_length=60)
    name_en = models.CharField(_("name (EN)"), max_length=60)
    sort_order = models.PositiveIntegerField(_("sort order"), default=0)

    class Meta:
        app_label = "catalog"
        ordering = ("sort_order", "id")
        verbose_name = _("unit")
        verbose_name_plural = _("units")

    def __str__(self):
        return self.code