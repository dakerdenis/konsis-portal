from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsClient
from catalog.api.serializers.client_tree import ClientCatalogSerializer
from catalog.models import CatalogItem, ClientItemVisibility, ClientServicePrice


class ClientCatalogView(APIView):
    permission_classes = [IsClient]

    def get(self, request):
        client = request.user

        visible_ids = set(
            ClientItemVisibility.objects.filter(client=client).values_list(
                "item_id", flat=True
            )
        )

        # Include ancestor categories of every visible item, so the tree
        # is reachable from the roots even if the manager only ticked
        # nested services without their parent categories.
        all_items = {
            i.id: i for i in CatalogItem.objects.all().only("id", "parent_id")
        }
        expanded = set()
        for vid in visible_ids:
            node = all_items.get(vid)
            while node is not None and node.id not in expanded:
                expanded.add(node.id)
                node = all_items.get(node.parent_id)

        prices = {
            p.item_id: p
            for p in ClientServicePrice.objects.filter(client=client).select_related("item")
        }

        roots = [
            item for item in CatalogItem.objects.filter(
                parent__isnull=True
            ).order_by("position", "id")
            if item.id in expanded
        ]

        data = ClientCatalogSerializer(
            roots,
            many=True,
            context={"request": request, "visible_ids": expanded, "prices": prices},
        ).data
        return Response(data)