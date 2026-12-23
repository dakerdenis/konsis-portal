from decimal import Decimal

import pytest
from rest_framework.test import APIClient

from accounts.models import ClientProfile
from accounts.tests.factories import ClientFactory, ManagerFactory
from catalog.models import CatalogItem, ClientItemVisibility, ClientServicePrice, ItemContractor

pytestmark = pytest.mark.django_db


@pytest.fixture
def api():
    return APIClient()


@pytest.fixture
def service():
    category = CatalogItem.objects.create(kind="category", name_az="Səs", name_en="Audio")
    return CatalogItem.objects.create(
        parent=category,
        name_az="Dinamik",
        name_en="Speaker",
        base_price=Decimal("100.00"),
        note="internal remark",
    )


def flatten(nodes):
    for node in nodes:
        yield node
        yield from flatten(node["children"])


def test_client_sees_only_assigned_services(api, service):
    CatalogItem.objects.create(parent=service.parent, name_az="Gizli", name_en="Hidden")
    client = ClientFactory()
    ClientItemVisibility.objects.create(client=client, item=service)
    api.force_authenticate(user=client)

    resp = api.get("/api/client/catalog/")

    assert resp.status_code == 200
    # the parent category is included so the service can be reached
    assert {n["name_en"] for n in flatten(resp.data)} == {"Audio", "Speaker"}


def test_client_without_assigned_services_gets_empty_catalog(api, service):
    api.force_authenticate(user=ClientFactory())
    assert api.get("/api/client/catalog/").data == []


def test_internal_data_is_not_sent_to_client(api, service):
    ItemContractor.objects.create(item=service, name="Contractor")
    client = ClientFactory()
    ClientItemVisibility.objects.create(client=client, item=service)
    api.force_authenticate(user=client)

    nodes = list(flatten(api.get("/api/client/catalog/").data))

    assert nodes
    for node in nodes:
        assert not {"note", "contractors", "contractor_url", "links"} & set(node)


def test_client_gets_own_price_only(api, service):
    client, other = ClientFactory(), ClientFactory()
    for user, discount in ((client, "10"), (other, "50")):
        ClientItemVisibility.objects.create(client=user, item=service)
        ClientServicePrice.objects.create(client=user, item=service, discount_percent=Decimal(discount))
    api.force_authenticate(user=client)

    nodes = {n["name_en"]: n for n in flatten(api.get("/api/client/catalog/").data)}

    assert nodes["Speaker"]["price"]["total_price"] == "90.00"


@pytest.mark.parametrize(
    ("discount", "quantity", "expected"),
    [("0", 1, "100.00"), ("15", 1, "85.00"), ("0", 3, "300.00"), ("33.33", 2, "133.34")],
)
def test_total_price(service, discount, quantity, expected):
    price = ClientServicePrice(item=service, discount_percent=Decimal(discount), quantity=quantity)
    assert price.total_price() == Decimal(expected)


@pytest.mark.parametrize("url", ["/api/client/catalog/", "/api/manager/catalog/tree/"])
def test_catalog_requires_sign_in(api, url):
    assert api.get(url).status_code in (401, 403)


def test_client_cannot_open_manager_catalog(api):
    api.force_authenticate(user=ClientFactory())
    assert api.get("/api/manager/catalog/tree/").status_code == 403


def test_manager_can_assign_services(api, service):
    manager, client = ManagerFactory(), ClientFactory()
    profile = ClientProfile.objects.create(user=client, created_by=manager, is_unlimited=True)
    api.force_authenticate(user=manager)
    url = f"/api/manager/clients/{profile.pk}/catalog-settings/"

    resp = api.post(
        url,
        {"visible_item_ids": [service.pk], "services": {str(service.pk): {"discount_percent": "20", "quantity": 2}}},
        format="json",
    )

    assert resp.status_code == 200
    assert api.get(url).data["services"][str(service.pk)]["total_price"] == "160.00"


def test_manager_cannot_open_another_managers_client(api):
    profile = ClientProfile.objects.create(user=ClientFactory(), created_by=ManagerFactory(), is_unlimited=True)
    api.force_authenticate(user=ManagerFactory())
    assert api.get(f"/api/manager/clients/{profile.pk}/catalog-settings/").status_code == 404
