import logging

from rest_framework import status
from rest_framework.generics import get_object_or_404
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.api.serializers import (
    ClientCreateSerializer,
    ClientDetailSerializer,
    ClientListSerializer,
)
from accounts.models import ClientProfile
from accounts.permissions import IsManager

logger = logging.getLogger(__name__)


class ClientManageView(APIView):
    permission_classes = [IsManager]

    def get(self, request):
        clients = ClientProfile.objects.filter(
            created_by=request.user
        ).order_by("-created_at")
        return Response(ClientListSerializer(clients, many=True).data)

    def post(self, request):
        serializer = ClientCreateSerializer(
            data=request.data, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        logger.info(
            "New client credentials — email: %s | password: %s",
            user.email,
            request.data.get("password"),
        )
        return Response(
            {
                "message": "Client created.",
                "client": {"id": user.id, "email": user.email},
            },
            status=status.HTTP_201_CREATED,
        )


class ClientDetailView(APIView):
    permission_classes = [IsManager]

    def _get_object(self, request, pk):
        return get_object_or_404(
            ClientProfile, pk=pk, created_by=request.user
        )

    def get(self, request, pk):
        client = self._get_object(request, pk)
        return Response(ClientDetailSerializer(client).data)

    def patch(self, request, pk):
        client = self._get_object(request, pk)
        serializer = ClientDetailSerializer(
            client, data=request.data, partial=True
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def delete(self, request, pk):
        client = self._get_object(request, pk)
        client.user.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)