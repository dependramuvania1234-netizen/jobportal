from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

urlpatterns = [
    path('register/', views.RegisterView.as_view(), name='register'),
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),
    path('me/', views.me_view, name='me'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    # Admin
    path('admin/users/', views.AdminUserListView.as_view(), name='admin-users'),
    path('admin/users/<int:user_id>/toggle-block/', views.toggle_block_user, name='toggle-block'),
    path('admin/users/<int:user_id>/delete/', views.delete_user, name='delete-user'),
    path('admin/dashboard/', views.admin_dashboard_stats, name='admin-dashboard'),
]
