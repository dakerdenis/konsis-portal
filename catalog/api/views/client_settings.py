from rest_framework import status
from rest_framework.generics import get_object_or_404
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import ClientProfile
from accounts.permissions import IsManager
from catalog.api.serializers import ClientCatalogSettingsSerializer
from catalog.models import CatalogItem, ClientItemVisibility, ClientServicePrice


class ClientCatalogSettingsView(APIView):
    permission_classes = [IsManager]

    def _get_client(self, request, client_id):
        profile = get_object_or_404(
            ClientProfile, pk=client_id, created_by=request.user
        )
        return profile.user

    def get(self, request, client_id):
        client = self._get_client(request, client_id)

        visible_ids = list(
            ClientItemVisibility.objects.filter(client=client).values_list(
                "item_id", flat=True
            )
        )
        services = {
            str(p.item_id): {
                "discount_percent": str(p.discount_percent),
                "quantity": p.quantity,
                "rental_hours": str(p.rental_hours) if p.rental_hours is not None else None,
                "total_price": str(p.total_price()),
            }
            for p in ClientServicePrice.objects.filter(client=client)
        }
        return Response({"visible_item_ids": visible_ids, "services": services})

    def post(self, request, client_id):
        client = self._get_client(request, client_id)

        serializer = ClientCatalogSettingsSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        visible_ids = serializer.validated_data["visible_item_ids"]
        services = serializer.validated_data["services"]

        valid_ids = set(
            CatalogItem.objects.filter(id__in=visible_ids).values_list("id", flat=True)
        )

        ClientItemVisibility.objects.filter(client=client).delete()
        ClientItemVisibility.objects.bulk_create(
            [ClientItemVisibility(client=client, item_id=i) for i in valid_ids]
        )

        service_ids = set(
            CatalogItem.objects.filter(
                id__in=[int(k) for k in services.keys()],
                kind=CatalogItem.Kind.SERVICE,
            ).values_list("id", flat=True)
        )
        ClientServicePrice.objects.filter(client=client).delete()
        ClientServicePrice.objects.bulk_create(
            [
                ClientServicePrice(
                    client=client,
                    item_id=sid,
                    discount_percent=services[str(sid)].get("discount_percent") or 0,
                    quantity=services[str(sid)].get("quantity") or 1,
                    rental_hours=services[str(sid)].get("rental_hours"),
                )
                for sid in service_ids
                if str(sid) in services
            ]
        )

        return Response({"status": "saved"}, status=status.HTTP_200_OK)