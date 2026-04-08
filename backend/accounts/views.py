from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes, parser_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import logout

from .models import User
from .serializers import (
    RegisterSerializer, LoginSerializer, UserSerializer,
    UserUpdateSerializer, AdminUserSerializer
)
from .permissions import IsNotBlocked, IsAdmin


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user, context={'request': request}).data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }
        }, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    serializer = LoginSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.validated_data['user']
    refresh = RefreshToken.for_user(user)
    return Response({
        'user': UserSerializer(user, context={'request': request}).data,
        'tokens': {
            'refresh': str(refresh),
            'access': str(refresh.access_token),
        }
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated, IsNotBlocked])
def logout_view(request):
    try:
        refresh_token = request.data.get('refresh')
        if refresh_token:
            token = RefreshToken(refresh_token)
            token.blacklist()
    except Exception:
        pass
    return Response({'message': 'Logged out successfully.'})


from rest_framework.parsers import MultiPartParser, FormParser


@api_view(['GET', 'PUT', 'PATCH'])
@permission_classes([IsAuthenticated, IsNotBlocked])
@parser_classes([MultiPartParser, FormParser])
def me_view(request):
    user = request.user
    if request.method == 'GET':
        return Response(UserSerializer(user, context={'request': request}).data)
    serializer = UserUpdateSerializer(user, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(UserSerializer(user, context={'request': request}).data)


# Admin views
class AdminUserListView(generics.ListAPIView):
    serializer_class = AdminUserSerializer
    permission_classes = [IsAuthenticated, IsAdmin]

    def get_queryset(self):
        qs = User.objects.all()
        role = self.request.query_params.get('role')
        search = self.request.query_params.get('search')
        if role:
            qs = qs.filter(role=role)
        if search:
            qs = qs.filter(username__icontains=search) | qs.filter(email__icontains=search)
        return qs


@api_view(['PATCH'])
@permission_classes([IsAuthenticated, IsAdmin])
def toggle_block_user(request, user_id):
    try:
        user = User.objects.get(id=user_id)
        user.is_blocked = not user.is_blocked
        user.save()
        status_str = 'blocked' if user.is_blocked else 'unblocked'
        return Response({'message': f'User {status_str} successfully.', 'is_blocked': user.is_blocked})
    except User.DoesNotExist:
        return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated, IsAdmin])
def delete_user(request, user_id):
    try:
        user = User.objects.get(id=user_id)
        user.delete()
        return Response({'message': 'User deleted successfully.'})
    except User.DoesNotExist:
        return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdmin])
def admin_dashboard_stats(request):
    from jobs.models import Job, Application, Skill
    from startups.models import StartupIdea

    # base counts
    stats = {
        'total_users': User.objects.count(),
        'total_recruiters': User.objects.filter(role='recruiter').count(),
        'total_job_seekers': User.objects.filter(role='job_seeker').count(),
        'total_jobs': Job.objects.count(),
        'approved_jobs': Job.objects.filter(status='approved').count(),
        'pending_jobs': Job.objects.filter(status='pending').count(),
        'total_applications': Application.objects.count(),
        'total_ideas': StartupIdea.objects.count(),
        'approved_ideas': StartupIdea.objects.filter(status='approved').count(),
        'pending_ideas': StartupIdea.objects.filter(status='pending').count(),
    }

    # monthly activity for last 6 months
    from django.db.models import Count
    from django.db import models
    from django.db.models.functions import TruncMonth
    from django.utils import timezone
    now = timezone.now()
    six_months_ago = now - timezone.timedelta(days=180)

    monthly_jobs = (Job.objects.filter(created_at__gte=six_months_ago)
                    .annotate(month=TruncMonth('created_at'))
                    .values('month')
                    .annotate(count=Count('id'))
                    .order_by('month'))

    monthly_apps = (Application.objects.filter(applied_at__gte=six_months_ago)
                    .annotate(month=TruncMonth('applied_at'))
                    .values('month')
                    .annotate(count=Count('id'))
                    .order_by('month'))

    monthly_ideas = (StartupIdea.objects.filter(created_at__gte=six_months_ago)
                     .annotate(month=TruncMonth('created_at'))
                     .values('month')
                     .annotate(count=Count('id'))
                     .order_by('month'))

    stats['monthly_activity'] = {
        'jobs': list(monthly_jobs),
        'applications': list(monthly_apps),
        'ideas': list(monthly_ideas),
    }

    # skill demand - top 10 skills by number of jobs requiring them
    top_skills = (Skill.objects.annotate(job_count=Count('jobs'))
                  .order_by('-job_count')[:10]
                  .values('name', 'job_count'))
    stats['skill_demand'] = list(top_skills)

    # trending idea categories by vote count
    trending = (
        StartupIdea.objects.filter(status='approved')
        .values('category')
        .annotate(votes=Count('votes'))
        .order_by('-votes')[:5]
    )
    stats['trending_categories'] = list(trending)

    return Response(stats)
