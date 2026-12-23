from rest_framework.permissions import BasePermission


class IsManager(BasePermission):
    """Managers only."""

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_manager
        )


class IsClient(BasePermission):
    """Clients only."""

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_client
        )