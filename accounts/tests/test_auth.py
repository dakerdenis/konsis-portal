import pytest
from django.conf import settings
from rest_framework.test import APIClient

from accounts.tests.factories import ClientFactory, ManagerFactory

pytestmark = pytest.mark.django_db


@pytest.fixture
def api():
    return APIClient()


def test_manager_can_login_sets_cookies(api):
    ManagerFactory(email="manager@example.com", password="manager12345")
    resp = api.post(
        "/api/auth/manager/login/",
        {"email": "manager@example.com", "password": "manager12345"},
        format="json",
    )
    assert resp.status_code == 200
    assert resp.data["role"] == "manager"
    assert settings.JWT_ACCESS_COOKIE in resp.cookies
    assert settings.JWT_REFRESH_COOKIE in resp.cookies
    # the cookie must be httpOnly
    assert resp.cookies[settings.JWT_ACCESS_COOKIE]["httponly"] is True


def test_client_cannot_login_through_manager_endpoint(api):
    ClientFactory(email="client@example.com", password="client12345")
    resp = api.post(
        "/api/auth/manager/login/",
        {"email": "client@example.com", "password": "client12345"},
        format="json",
    )
    assert resp.status_code == 401
    assert settings.JWT_ACCESS_COOKIE not in resp.cookies


def test_client_can_login_through_client_endpoint(api):
    ClientFactory(email="client@example.com", password="client12345")
    resp = api.post(
        "/api/auth/client/login/",
        {"email": "client@example.com", "password": "client12345"},
        format="json",
    )
    assert resp.status_code == 200
    assert resp.data["role"] == "client"


def test_wrong_password_returns_401(api):
    ManagerFactory(email="manager@example.com", password="manager12345")
    resp = api.post(
        "/api/auth/manager/login/",
        {"email": "manager@example.com", "password": "wrongpass"},
        format="json",
    )
    assert resp.status_code == 401


def test_me_returns_current_user(api):
    manager = ManagerFactory(email="m@example.com", password="manager12345")
    api.force_authenticate(user=manager)
    resp = api.get("/api/auth/me/")
    assert resp.status_code == 200
    assert resp.data["email"] == "m@example.com"
    assert resp.data["role"] == "manager"