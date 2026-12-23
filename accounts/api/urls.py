from django.urls import path

from accounts.api.views import (
    ClientDetailView,
    ClientLoginView,
    ClientManageView,
    CookieTokenRefreshView,
    LogoutView,
    ManagerLoginView,
    MeView,
)

urlpatterns = [
    path("auth/manager/login/", ManagerLoginView.as_view(), name="manager-login"),
    path("auth/client/login/", ClientLoginView.as_view(), name="client-login"),
    path("auth/token/refresh/", CookieTokenRefreshView.as_view(), name="token-refresh"),
    path("auth/logout/", LogoutView.as_view(), name="logout"),
    path("auth/me/", MeView.as_view(), name="me"),
    path("manager/clients/", ClientManageView.as_view(), name="manager-clients"),
    path("manager/clients/<int:pk>/", ClientDetailView.as_view(), name="manager-client-detail"),
]