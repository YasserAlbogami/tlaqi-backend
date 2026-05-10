from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth.password_validation import validate_password
from .models import TlaqiUser


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = TlaqiUser
        fields = (
            'id', 'tlaqi_id', 'email', 'full_name', 'phone_number',
            'role', 'university', 'city', 'bio', 'avatar',
            'is_verified', 'created_at',
        )
        read_only_fields = ('id', 'tlaqi_id', 'is_verified', 'created_at')


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])

    class Meta:
        model = TlaqiUser
        fields = ('email', 'password', 'full_name', 'phone_number', 'role', 'university', 'city')

    def create(self, validated_data):
        return TlaqiUser.objects.create_user(**validated_data)

    def to_representation(self, instance):
        tokens = RefreshToken.for_user(instance)
        return {
            'user': UserSerializer(instance).data,
            'access': str(tokens.access_token),
            'refresh': str(tokens),
        }
