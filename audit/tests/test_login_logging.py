import pytest
from rest_framework.test import APIClient

from accounts.tests.factories import ManagerFactory
from audit.models import LoginAttempt

pytestmark = pytest.mark.django_db


@pytest.fixture
def api():
    return APIClient()


def test_successful_login_is_logged(api):
    ManagerFactory(email="manager@example.com", password="manager12345")
    api.post(
        "/api/auth/manager/login/",
        {"email": "manager@example.com", "password": "manager12345"},
        format="json",
    )
    attempt = LoginAttempt.objects.get(email="manager@example.com")
    assert attempt.successful is True
    assert attempt.role == "manager"


def test_failed_login_is_logged(api):
    ManagerFactory(email="manager@example.com", password="manager12345")
    api.post(
        "/api/auth/manager/login/",
        {"email": "manager@example.com", "password": "wrongpass"},
        format="json",
    )
    attempt = LoginAttempt.objects.get(email="manager@example.com")
    assert attempt.successful is False


def test_login_attempt_records_nonexistent_email(api):
    api.post(
        "/api/auth/client/login/",
        {"email": "ghost@nowhere.az", "password": "whatever12345"},
        format="json",
    )
    assert LoginAttempt.objects.filter(email="ghost@nowhere.az", successful=False).exists()