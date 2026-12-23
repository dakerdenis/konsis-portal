from rest_framework import serializers

from catalog.models import CatalogItem, ItemContractor, ItemImage, ItemLink, ItemSpec


class ItemContractorSerializer(serializers.ModelSerializer):
    class Meta:
        model = ItemContractor
        fields = ("id", "name", "url", "note", "sort_order")
class ItemSpecSerializer(serializers.ModelSerializer):
    class Meta:
        model = ItemSpec
        fields = ("id", "name_az", "name_en", "value", "sort_order")

class ItemImageSerializer(serializers.ModelSerializer):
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


class ItemLinkSerializer(serializers.ModelSerializer):
    class Meta:
        model = ItemLink
        fields = ("id", "link_type", "title", "url", "sort_order")


class CatalogTreeSerializer(serializers.ModelSerializer):
    unit_code = serializers.CharField(source="unit.code", read_only=True, default=None)
    unit_name_az = serializers.CharField(source="unit.name_az", read_only=True, default=None)
    unit_name_en = serializers.CharField(source="unit.name_en", read_only=True, default=None)
    icon = serializers.SerializerMethodField()
    images = ItemImageSerializer(many=True, read_only=True)
    links = ItemLinkSerializer(many=True, read_only=True)
    contractors = ItemContractorSerializer(many=True, read_only=True)
    specs = ItemSpecSerializer(many=True, read_only=True)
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
            "unit_name_az",
            "unit_name_en",
            "default_factor",
            "via_contractor",
            "contractor_url",
            "note",
            "icon",
            "images",
            "links",
            "contractors",
            "specs",
            "children",
        )

    def get_icon(self, obj):
        request = self.context.get("request")
        if not obj.icon:
            return None
        url = obj.icon.url
        return request.build_absolute_uri(url) if request else url

    def get_children(self, obj):
        qs = obj.children.all().order_by("position", "id")
        return CatalogTreeSerializer(qs, many=True, context=self.context).data