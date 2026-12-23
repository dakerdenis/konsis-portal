from django.contrib import admin

from catalog.models import Unit


@admin.register(Unit)
class UnitAdmin(admin.ModelAdmin):
    list_display = ("code", "name_az", "name_en", "sort_order")
    ordering = ("sort_order",)
    search_fields = ("code", "name_az", "name_en")