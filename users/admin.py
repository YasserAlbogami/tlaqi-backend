from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import TlaqiUser


@admin.register(TlaqiUser)
class TlaqiUserAdmin(UserAdmin):
    list_display = ('tlaqi_id', 'email', 'full_name', 'role', 'is_verified', 'created_at')
    list_filter = ('role', 'is_verified', 'is_active')
    search_fields = ('email', 'full_name', 'tlaqi_id')
    ordering = ('-created_at',)
    readonly_fields = ('tlaqi_id', 'created_at', 'updated_at')

    fieldsets = (
        (None, {'fields': ('tlaqi_id', 'email', 'password')}),
        ('Personal Info', {'fields': ('full_name', 'phone_number', 'avatar', 'bio')}),
        ('Platform Info', {'fields': ('role', 'university', 'city', 'is_verified')}),
        ('Permissions', {'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions')}),
        ('Timestamps', {'fields': ('created_at', 'updated_at')}),
    )

    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'full_name', 'role', 'password1', 'password2'),
        }),
    )
