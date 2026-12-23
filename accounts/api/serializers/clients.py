from django.contrib.auth import get_user_model
from rest_framework import serializers

from accounts.models import ClientProfile

User = get_user_model()


class ClientCreateSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)
    company_name = serializers.CharField(required=False, allow_blank=True)
    contact_person = serializers.CharField(required=False, allow_blank=True)
    phone = serializers.CharField(required=False, allow_blank=True)
    access_until = serializers.DateField(required=False, allow_null=True)
    is_unlimited = serializers.BooleanField(required=False, default=False)

    def validate(self, attrs):
        if not attrs.get("is_unlimited") and not attrs.get("access_until"):
            raise serializers.ValidationError(
                {"access_until": "Set an end date or mark access as unlimited."}
            )
        return attrs

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("User with this email already exists.")
        return value.lower()

    def create(self, validated_data):
        manager = self.context["request"].user
        user = User.objects.create_user(
            email=validated_data["email"],
            password=validated_data["password"],
            role=User.Role.CLIENT,
            is_active=True,
        )
        ClientProfile.objects.create(
            user=user,
            company_name=validated_data.get("company_name", ""),
            contact_person=validated_data.get("contact_person", ""),
            phone=validated_data.get("phone", ""),
            access_until=validated_data.get("access_until"),
            is_unlimited=validated_data.get("is_unlimited", False),
            created_by=manager,
        )
        return user


class ClientListSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(source="user.email", read_only=True)
    is_active = serializers.BooleanField(source="user.is_active", read_only=True)

    access_expired = serializers.BooleanField(read_only=True)

    class Meta:
        model = ClientProfile
        fields = (
            "id",
            "email",
            "company_name",
            "contact_person",
            "phone",
            "is_active",
            "access_until",
            "is_unlimited",
            "access_expired",
            "created_at",
        )


class ClientDetailSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(source="user.email", read_only=True)
    is_active = serializers.BooleanField(source="user.is_active")

    access_expired = serializers.BooleanField(read_only=True)

    class Meta:
        model = ClientProfile
        fields = (
            "id",
            "email",
            "company_name",
            "contact_person",
            "phone",
            "is_active",
            "access_until",
            "is_unlimited",
            "access_expired",
            "created_at",
        )

    def update(self, instance, validated_data):
        user_data = validated_data.pop("user", {})
        if "is_active" in user_data:
            instance.user.is_active = user_data["is_active"]
            instance.user.save(update_fields=["is_active"])

        for field in ("company_name", "contact_person", "phone",
                      "access_until", "is_unlimited"):
            if field in validated_data:
                setattr(instance, field, validated_data[field])
        instance.save()
        return instance