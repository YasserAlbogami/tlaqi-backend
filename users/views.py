from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView, TokenVerifyView
from .serializers import RegisterSerializer, UserSerializer


# POST /api/auth/register/
# Creates a new TlaqiUser account and returns the user profile + JWT tokens.
@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    serializer = RegisterSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()
    return Response(serializer.to_representation(user), status=status.HTTP_201_CREATED)


# POST /api/auth/login/
# Accepts email + password and returns a new access + refresh token pair.
# Provided by simplejwt — must remain class-based.
class LoginView(TokenObtainPairView):
    permission_classes = (AllowAny,)


# GET  /api/auth/me/  — returns the authenticated user's profile.
# PATCH /api/auth/me/ — partially updates the authenticated user's profile.
@api_view(['GET', 'PATCH'])
@permission_classes([IsAuthenticated])
def me(request):
    if request.method == 'GET':
        return Response(UserSerializer(request.user).data)

    serializer = UserSerializer(request.user, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)
