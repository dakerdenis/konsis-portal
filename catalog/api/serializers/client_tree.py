from rest_framework import serializers

from catalog.models import CatalogItem, ItemImage, ItemSpec


class ClientSpecSerializer(serializers.ModelSerializer):
    class Meta:
        model = ItemSpec
        fields = ("id", "name_az", "name_en", "value", "sort_order")


class ClientImageSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    class Meta:
        model = ItemImage
        fields = ("id", "image", "sort_order")

    def get_image(self, obj):
        request = self.context.get("request")
        if not obj.image:
            return None
        url = obj.image.url
        return request.build_absolute_uri(url) if request else url


class ClientCatalogSerializer(serializers.ModelSerializer):
    unit_code = serializers.CharField(source="unit.code", read_only=True, default=None)
    icon = serializers.SerializerMethodField()
    images = ClientImageSerializer(many=True, read_only=True)
    specs = ClientSpecSerializer(many=True, read_only=True)
    price = serializers.SerializerMethodField()
    children = serializers.SerializerMethodField()

    class Meta:
        model = CatalogItem
        fields = (
            "id",
            "kind",
            "position",
            "name_az",
            "name_en",
            "description_az",
            "description_en",
            "base_price",
            "currency",
            "pricing_mode",
            "rental_period",
            "unit_code",
            "icon",
            "images",
            "specs",
            "price",
            "children",
        )

    def get_icon(self, obj):
        request = self.context.get("request")
        if not obj.icon:
            return None
        url = obj.icon.url
        return request.build_absolute_uri(url) if request else url

    def get_price(self, obj):
        """Personalized price block for services, or None for categories."""
        if obj.kind != CatalogItem.Kind.SERVICE:
            return None
        prices = self.context.get("prices", {})
        csp = prices.get(obj.id)
        if not csp:
            return {
                "quantity": 1,
                "rental_hours": None,
                "discount_percent": "0.00",
                "total_price": str(obj.base_price),
            }
        return {
            "quantity": csp.quantity,
            "rental_hours": str(csp.rental_hours) if csp.rental_hours is not None else None,
            "discount_percent": str(csp.discount_percent),
            "total_price": str(csp.total_price()),
        }

    def get_children(self, obj):
        visible = self.context.get("visible_ids", set())
        qs = [c for c in obj.children.all().order_by("position", "id") if c.id in visible]
        return ClientCatalogSerializer(qs, many=True, context=self.context).data