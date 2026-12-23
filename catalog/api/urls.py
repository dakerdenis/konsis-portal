from django.urls import path

from catalog.api.views import (
    CatalogTreeView,
    ClientCatalogSettingsView,
    ClientCatalogView,
)

urlpatterns = [
    path("manager/catalog/tree/", CatalogTreeView.as_view(), name="catalog-tree"),
    path(
        "manager/clients/<int:client_id>/catalog-settings/",
        ClientCatalogSettingsView.as_view(),
        name="client-catalog-settings",
    ),
    path("client/catalog/", ClientCatalogView.as_view(), name="client-catalog"),
]