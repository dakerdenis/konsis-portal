from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsManager
from catalog.api.serializers import CatalogTreeSerializer
from catalog.models import CatalogItem


class CatalogTreeView(APIView):
    permission_classes = [IsManager]

    def get(self, request):
        roots = CatalogItem.objects.filter(
            parent__isnull=True
        ).order_by("position", "id")
        data = CatalogTreeSerializer(
            roots, many=True, context={"request": request}
        ).data
        return Response(data)