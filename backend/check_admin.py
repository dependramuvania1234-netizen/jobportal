#!/usr/bin/env python
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.contrib.auth import get_user_model

User = get_user_model()
admin_users = User.objects.filter(is_superuser=True)
print("Superusers in database:")
for user in admin_users:
    print(f"  - {user.username}: superuser={user.is_superuser}, staff={user.is_staff}, role={user.role}")
print(f"Total superusers: {admin_users.count()}")

# Check mohit specifically
try:
    mohit = User.objects.get(username='mohit')
    print(f"\nMohit details:")
    print(f"  - Superuser: {mohit.is_superuser}")
    print(f"  - Staff: {mohit.is_staff}")
    print(f"  - Active: {mohit.is_active}")
    print(f"  - Role: {mohit.role}")
except User.DoesNotExist:
    print("\nMohit user not found")
