from django.contrib import admin

from accounts.models import ClientProfile, ManagerProfile


@admin.register(ManagerProfile)
class ManagerProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "full_name", "phone", "created_at")
    search_fields = ("user__email", "full_name")


@admin.register(ClientProfile)
class ClientProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "company_name", "contact_person", "created_by",
                    "access_until", "is_unlimited", "access_expired", "created_at")
    list_filter = ("created_by", "is_unlimited")
    search_fields = ("user__email", "company_name")
    autocomplete_fields = ("user", "created_by")

    @admin.display(boolean=True, description="Expired")
    def access_expired(self, obj):
        return obj.access_expired