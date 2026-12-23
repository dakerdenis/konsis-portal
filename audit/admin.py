from django.contrib import admin

from .models import LoginAttempt


@admin.register(LoginAttempt)
class LoginAttemptAdmin(admin.ModelAdmin):
    list_display = ("email", "role", "ip_address", "successful", "created_at")
    list_filter = ("successful", "role", "created_at")
    search_fields = ("email", "ip_address")
    readonly_fields = ("email", "role", "ip_address", "user_agent", "successful", "created_at")
    date_hierarchy = "created_at"

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False