from django.contrib import admin

from catalog.models import CatalogItem, ItemContractor, ItemImage, ItemLink, ItemSpec


class ItemImageInline(admin.TabularInline):
    model = ItemImage
    extra = 1


class ItemLinkInline(admin.TabularInline):
    model = ItemLink
    extra = 1


class ItemContractorInline(admin.TabularInline):
    model = ItemContractor
    extra = 1
class ItemSpecInline(admin.TabularInline):
    model = ItemSpec
    extra = 1

@admin.register(CatalogItem)
class CatalogItemAdmin(admin.ModelAdmin):
    class Media:
        css = {"all": ("catalog/admin_ckeditor.css",)}

    list_display = (
        "position",
        "name_en",
        "kind",
        "parent",
        "base_price",
        "currency",
        "rental_period",
        "unit",
        "is_active",
    )
    list_display_links = ("name_en",)
    list_filter = ("kind", "is_active", "unit")
    search_fields = ("name_az", "name_en")
    list_editable = ("position", "is_active")
    autocomplete_fields = ("parent", "unit")
    inlines = (ItemSpecInline, ItemImageInline, ItemLinkInline, ItemContractorInline)
    fieldsets = (
        (None, {
            "fields": ("kind", "parent", "position", "is_active"),
        }),
        ("Names", {
            "fields": ("name_az", "name_en", "description_az", "description_en"),
        }),
        ("Media", {
            "fields": ("icon",),
        }),
        ("Pricing", {
            "fields": ("base_price", "currency", "rental_period", "unit", "default_factor"),
        }),
        ("Note", {
            "fields": ("note",),
        }),
    )