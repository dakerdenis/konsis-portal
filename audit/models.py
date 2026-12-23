from django.db import models
from django.utils.translation import gettext_lazy as _


class LoginAttempt(models.Model):
    """Log of every sign-in attempt, successful or failed."""

    email = models.EmailField(_("email"), db_index=True)
    role = models.CharField(_("attempted role"), max_length=20, blank=True)
    ip_address = models.GenericIPAddressField(_("IP address"), null=True, blank=True)
    user_agent = models.CharField(_("user agent"), max_length=512, blank=True)
    successful = models.BooleanField(_("successful"), default=False)
    created_at = models.DateTimeField(_("time"), auto_now_add=True, db_index=True)

    class Meta:
        ordering = ("-created_at",)
        verbose_name = _("login attempt")
        verbose_name_plural = _("login attempts")

    def __str__(self):
        status = "OK" if self.successful else "FAIL"
        return f"[{status}] {self.email} @ {self.ip_address} ({self.created_at})"