from django.contrib.auth.base_user import BaseUserManager


class TlaqiUserManager(BaseUserManager):
    def _generate_tlaqi_id(self):
        from users.models import TlaqiUser
        count = TlaqiUser.objects.count() + 1
        return f"TLQ-{count:06d}"

    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("Email is required")
        email = self.normalize_email(email)
        extra_fields.setdefault('tlaqi_id', self._generate_tlaqi_id())
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True)
        extra_fields.setdefault('role', 'admin')
        return self.create_user(email, password, **extra_fields)
