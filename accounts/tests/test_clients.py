import pytest
from rest_framework.test import APIClient

from accounts.models import ClientProfile
from accounts.tests.factories import ClientFactory, ManagerFactory

pytestmark = pytest.mark.django_db


@pytest.fixture
def api():
    return APIClient()


def test_manager_can_create_client(api):
    manager = ManagerFactory()
    api.force_authenticate(user=manager)
    resp = api.post(
        "/api/manager/clients/",
        {
            "email": "newclient@test.az",
            "password": "client12345",
            "company_name": "Test LLC",
            "is_unlimited": True,
        },
        format="json",
    )
    assert resp.status_code == 201
    profile = ClientProfile.objects.get(user__email="newclient@test.az")
    assert profile.created_by == manager
    assert profile.company_name == "Test LLC"


def test_manager_sees_only_own_clients(api):
    manager_a = ManagerFactory()
    manager_b = ManagerFactory()
    client_of_b = ClientFactory()
    ClientProfile.objects.create(user=client_of_b, created_by=manager_b)

    api.force_authenticate(user=manager_a)
    resp = api.get("/api/manager/clients/")
    assert resp.status_code == 200
    assert resp.data == []


def test_client_cannot_access_manager_endpoint(api):
    client = ClientFactory()
    api.force_authenticate(user=client)
    resp = api.get("/api/manager/clients/")
    assert resp.status_code == 403


def test_duplicate_email_rejected(api):
    manager = ManagerFactory()
    ClientFactory(email="dupe@test.az")
    api.force_authenticate(user=manager)
    resp = api.post(
        "/api/manager/clients/",
        {"email": "dupe@test.az", "password": "client12345"},
        format="json",
    )
    assert resp.status_code == 400
    
    
def test_client_create_requires_access_or_unlimited(api):
    manager = ManagerFactory()
    api.force_authenticate(user=manager)
    resp = api.post(
        "/api/manager/clients/",
        {"email": "noaccess@test.az", "password": "client12345"},
        format="json",
    )
    assert resp.status_code == 400
    assert "access_until" in resp.data


def test_expired_client_cannot_login(api):
    from datetime import date, timedelta

    from accounts.models import ClientProfile

    manager = ManagerFactory()
    client = ClientFactory(email="expired@test.az")
    client.set_password("client12345")
    client.save()
    ClientProfile.objects.create(
        user=client,
        created_by=manager,
        access_until=date.today() - timedelta(days=1),
        is_unlimited=False,
    )
    resp = api.post(
        "/api/auth/client/login/",
        {"email": "expired@test.az", "password": "client12345"},
        format="json",
    )
    assert resp.status_code == 401