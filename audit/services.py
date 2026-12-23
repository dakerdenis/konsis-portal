from .models import LoginAttempt


def get_client_ip(request):
    """Return the client IP, taking proxies into account (X-Forwarded-For)."""
    xff = request.META.get("HTTP_X_FORWARDED_FOR")
    if xff:
        return xff.split(",")[0].strip()
    return request.META.get("REMOTE_ADDR")


def log_login_attempt(request, email, role, successful):
    """Save a sign-in attempt to the database."""
    LoginAttempt.objects.create(
        email=email or "",
        role=role or "",
        ip_address=get_client_ip(request),
        user_agent=request.META.get("HTTP_USER_AGENT", "")[:512],
        successful=successful,
    )