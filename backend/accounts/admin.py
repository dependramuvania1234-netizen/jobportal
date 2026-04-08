from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = ['username', 'email', 'role', 'is_blocked', 'created_at']
    list_filter = ['role', 'is_blocked', 'is_active']
    
    def get_fieldsets(self, request, obj=None):
        fieldsets = super().get_fieldsets(request, obj)
        fieldsets = list(fieldsets)
        fieldsets.append(('Additional Info', {'fields': ('role', 'phone', 'bio', 'profile_pic', 'company_name', 'is_blocked')}))
        return tuple(fieldsets)
