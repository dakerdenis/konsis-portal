from django.contrib import admin

from catalog.models import ClientServicePrice


@admin.register(ClientServicePrice)
class ClientServicePriceAdmin(admin.ModelAdmin):
    list_display = ("client", "item", "quantity", "rental_hours",
                    "discount_percent", "total_display", "updated_at")
    list_filter = ("client",)
    search_fields = ("client__email", "item__name_en")
    autocomplete_fields = ("client", "item")

    @admin.display(description="Total")
    def total_display(self, obj):
        return obj.total_price()