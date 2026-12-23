from rest_framework import serializers


class ServiceSettingSerializer(serializers.Serializer):
    discount_percent = serializers.DecimalField(
        max_digits=5, decimal_places=2, required=False, default=0
    )
    quantity = serializers.IntegerField(min_value=1, required=False, default=1)
    rental_hours = serializers.DecimalField(
        max_digits=8, decimal_places=2, required=False, allow_null=True, default=None
    )


class ClientCatalogSettingsSerializer(serializers.Serializer):
    visible_item_ids = serializers.ListField(
        child=serializers.IntegerField(), allow_empty=True
    )
    services = serializers.DictField(
        child=ServiceSettingSerializer(), allow_empty=True
    )