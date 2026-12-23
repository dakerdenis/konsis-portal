from django.contrib.auth.forms import UserCreationForm

from accounts.models import User


class UserCreationFormEmail(UserCreationForm):
    """Create a user by email instead of username."""

    class Meta:
        model = User
        fields = ("email", "role")