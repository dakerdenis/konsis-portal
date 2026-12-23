from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.db import models
from django.utils.translation import gettext_lazy as _


class UserManager(BaseUserManager):
    """User manager: sign-in by email instead of username."""

    use_in_migrations = True

    def _create_user(self, email, password, **extra_fields):
        if not email:
            raise ValueError(_("The Email field must be set"))
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_user(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", False)
        extra_fields.setdefault("is_superuser", False)
        return self._create_user(email, password, **extra_fields)

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("role", User.Role.ADMIN)

        if extra_fields.get("is_staff") is not True:
            raise ValueError(_("Superuser must have is_staff=True."))
        if extra_fields.get("is_superuser") is not True:
            raise ValueError(_("Superuser must have is_superuser=True."))

        return self._create_user(email, password, **extra_fields)


class User(AbstractUser):
    """Custom user. Signs in by email; the role decides which dashboard opens."""

    class Role(models.TextChoices):
        ADMIN = "admin", _("Administrator")
        MANAGER = "manager", _("Manager")
        CLIENT = "client", _("Client")

    username = None  # username is removed entirely
    email = models.EmailField(_("email address"), unique=True)
    role = models.CharField(
        _("role"),
        max_length=20,
        choices=Role.choices,
        default=Role.CLIENT,
    )

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []  # email and password are always asked for

    objects = UserManager()

    def __str__(self):
        return f"{self.email} ({self.get_role_display()})"

    @property
    def is_manager(self):
        return self.role == self.Role.MANAGER

    @property
    def is_client(self):
        return self.role == self.Role.CLIENT


class ManagerProfile(models.Model):
    """Extra manager data."""

    user = models.OneToOneField(
        User, on_delete=models.CASCADE, related_name="manager_profile"
    )
    full_name = models.CharField(_("full name"), max_length=255, blank=True)
    phone = models.CharField(_("phone"), max_length=50, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"ManagerProfile: {self.user.email}"


class ClientProfile(models.Model):
    """Extra client data. created_by is the manager who created the client."""

    user = models.OneToOneField(
        User, on_delete=models.CASCADE, related_name="client_profile"
    )
    company_name = models.CharField(_("company name"), max_length=255, blank=True)
    contact_person = models.CharField(_("contact person"), max_length=255, blank=True)
    phone = models.CharField(_("phone"), max_length=50, blank=True)
    access_until = models.DateField(_("access until"), null=True, blank=True)
    is_unlimited = models.BooleanField(_("unlimited access"), default=False)
    created_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_clients",
        limit_choices_to={"role": User.Role.MANAGER},
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"ClientProfile: {self.user.email}"

    @property
    def access_expired(self):
        from django.utils import timezone
        if self.is_unlimited:
            return False
        if self.access_until is None:
            return False
        return self.access_until < timezone.localdate()