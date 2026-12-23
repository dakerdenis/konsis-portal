from django.contrib.auth import get_user_model
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

User = get_user_model()


class RoleTokenObtainPairSerializer(TokenObtainPairSerializer):
    """JWT sign-in with a role check: a client cannot use the manager form, and vice versa."""

    expected_role = None

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["role"] = user.role
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        if self.expected_role and self.user.role != self.expected_role:
            raise serializers.ValidationError("Invalid credentials for this login.")
        data["role"] = self.user.role
        data["email"] = self.user.email
        return data


class ManagerTokenObtainPairSerializer(RoleTokenObtainPairSerializer):
    expected_role = User.Role.MANAGER

class ClientTokenObtainPairSerializer(RoleTokenObtainPairSerializer):
    expected_role = User.Role.CLIENT

    def validate(self, attrs):
        data = super().validate(attrs)
        profile = getattr(self.user, "client_profile", None)
        if profile and profile.access_expired:
            raise serializers.ValidationError("Access period has expired.")
        return data