import factory
from django.contrib.auth import get_user_model

from accounts.models import ManagerProfile

User = get_user_model()


class UserFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = User
        skip_postgeneration_save = True

    email = factory.Sequence(lambda n: f"user{n}@example.com")
    role = User.Role.CLIENT
    is_active = True

    @factory.post_generation
    def password(self, create, extracted, **kwargs):
        pwd = extracted or "testpass12345"
        self.set_password(pwd)
        if create:
            self.save()


class ManagerFactory(UserFactory):
    role = User.Role.MANAGER

    @factory.post_generation
    def profile(self, create, extracted, **kwargs):
        if create:
            ManagerProfile.objects.create(user=self, full_name="Test Manager")


class ClientFactory(UserFactory):
    role = User.Role.CLIENT