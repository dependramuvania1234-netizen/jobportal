from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from django.db.models import Q

from .models import Job, Application, Skill
from .serializers import JobSerializer, ApplicationSerializer, SkillSerializer
from accounts.permissions import IsAdmin, IsRecruiter, IsJobSeeker, IsNotBlocked


class JobListCreateView(generics.ListCreateAPIView):
    serializer_class = JobSerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [AllowAny()]
        return [IsAuthenticated(), IsRecruiter(), IsNotBlocked()]

    def get_queryset(self):
        qs = Job.objects.all()
        user = self.request.user

        # Non-admin/recruiter only see approved jobs
        if not user.is_authenticated or user.role == 'job_seeker':
            qs = qs.filter(status='approved', is_active=True)
        elif user.is_authenticated and user.role == 'recruiter':
            qs = qs.filter(recruiter=user)

        # Filters
        search = self.request.query_params.get('search')
        location = self.request.query_params.get('location')
        job_type = self.request.query_params.get('job_type')
        skill = self.request.query_params.get('skill')
        salary_min = self.request.query_params.get('salary_min')
        salary_max = self.request.query_params.get('salary_max')
        job_status = self.request.query_params.get('status')

        if search:
            qs = qs.filter(Q(title__icontains=search) | Q(description__icontains=search) | Q(company_name__icontains=search))
        if location:
            qs = qs.filter(location__icontains=location)
        if job_type:
            qs = qs.filter(job_type=job_type)
        if skill:
            qs = qs.filter(skills__name__icontains=skill)
        if salary_min:
            qs = qs.filter(salary_min__gte=salary_min)
        if salary_max:
            qs = qs.filter(salary_max__lte=salary_max)
        if job_status and user.is_authenticated and user.role in ['admin', 'recruiter']:
            qs = qs.filter(status=job_status)

        return qs.distinct()

    def perform_create(self, serializer):
        serializer.save(recruiter=self.request.user)


class JobDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = JobSerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [AllowAny()]
        return [IsAuthenticated(), IsNotBlocked()]

    def get_queryset(self):
        return Job.objects.all()

    def update(self, request, *args, **kwargs):
        job = self.get_object()
        if job.recruiter != request.user and request.user.role != 'admin':
            return Response({'error': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        return super().update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        job = self.get_object()
        if job.recruiter != request.user and request.user.role != 'admin':
            return Response({'error': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        return super().destroy(request, *args, **kwargs)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated, IsAdmin, IsNotBlocked])
def approve_reject_job(request, job_id):
    try:
        job = Job.objects.get(id=job_id)
        action = request.data.get('action')  # 'approve' or 'reject'
        reason = request.data.get('reason', '')
        if action == 'approve':
            job.status = 'approved'
        elif action == 'reject':
            job.status = 'rejected'
            job.rejection_reason = reason
        else:
            return Response({'error': 'Invalid action.'}, status=status.HTTP_400_BAD_REQUEST)
        job.save()
        return Response(JobSerializer(job).data)
    except Job.DoesNotExist:
        return Response({'error': 'Job not found.'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
@permission_classes([IsAuthenticated, IsNotBlocked])
def apply_to_job(request, job_id):
    if request.user.role != 'job_seeker':
        return Response({'error': 'Only job seekers can apply.'}, status=status.HTTP_403_FORBIDDEN)
    try:
        job = Job.objects.get(id=job_id, status='approved', is_active=True)
    except Job.DoesNotExist:
        return Response({'error': 'Job not found.'}, status=status.HTTP_404_NOT_FOUND)

    if Application.objects.filter(job=job, applicant=request.user).exists():
        return Response({'error': 'Already applied to this job.'}, status=status.HTTP_400_BAD_REQUEST)

    serializer = ApplicationSerializer(data=request.data, context={'request': request})
    serializer.is_valid(raise_exception=True)
    application = serializer.save(applicant=request.user, job=job)

    # AI: Extract skills and calculate match score
    from ai_features.resume_analyzer import extract_skills_from_resume
    from ai_features.job_matcher import calculate_match_score
    import logging
    logger = logging.getLogger(__name__)
    try:
        extracted_skills = extract_skills_from_resume(application.resume.path)
        job_skill_names = [s.name for s in job.skills.all()]
        match_score = calculate_match_score(extracted_skills, job_skill_names, job.description)
        application.extracted_skills = extracted_skills
        application.match_score = match_score
        application.save()
    except Exception as e:
        logger.warning(f"Resume extraction failed for application {application.id}: {str(e)}")
        application.extracted_skills = []
        application.match_score = 0.0
        application.save()

    return Response(ApplicationSerializer(application, context={'request': request}).data,
                    status=status.HTTP_201_CREATED)


class MyApplicationsView(generics.ListAPIView):
    serializer_class = ApplicationSerializer
    permission_classes = [IsAuthenticated, IsNotBlocked]

    def get_queryset(self):
        return Application.objects.filter(applicant=self.request.user)


class JobApplicantsView(generics.ListAPIView):
    serializer_class = ApplicationSerializer
    permission_classes = [IsAuthenticated, IsNotBlocked]

    def get_queryset(self):
        job_id = self.kwargs['job_id']
        job = Job.objects.get(id=job_id)
        if self.request.user.role == 'admin' or job.recruiter == self.request.user:
            return Application.objects.filter(job_id=job_id).order_by('-match_score')
        return Application.objects.none()


@api_view(['PATCH'])
@permission_classes([IsAuthenticated, IsNotBlocked])
def update_application_status(request, app_id):
    try:
        app = Application.objects.get(id=app_id)
        if app.job.recruiter != request.user and request.user.role != 'admin':
            return Response({'error': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        new_status = request.data.get('status')
        if new_status not in ['pending', 'reviewed', 'shortlisted', 'accepted', 'rejected']:
            return Response({'error': 'Invalid status.'}, status=status.HTTP_400_BAD_REQUEST)
        app.status = new_status
        app.save()
        return Response(ApplicationSerializer(app, context={'request': request}).data)
    except Application.DoesNotExist:
        return Response({'error': 'Application not found.'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
@permission_classes([IsAuthenticated, IsNotBlocked])
def recommended_jobs(request):
    """Recommend jobs based on resume skills from past applications."""
    if request.user.role != 'job_seeker':
        return Response([])
    user_skills = []
    apps = Application.objects.filter(applicant=request.user)
    for app in apps:
        user_skills.extend(app.extracted_skills)
    user_skills = list(set(user_skills))

    # if user hasn't applied anywhere yet but has a resume on profile, try extracting
    if not user_skills and hasattr(request.user, 'resume') and request.user.resume:
        try:
            from ai_features.resume_analyzer import extract_skills_from_resume
            profile_skills = extract_skills_from_resume(request.user.resume.path)
            user_skills = list(set(profile_skills))
        except Exception:
            user_skills = []

    if not user_skills:
        jobs = Job.objects.filter(status='approved', is_active=True).order_by('-created_at')[:10]
    else:
        jobs = Job.objects.filter(
            status='approved', is_active=True,
            skills__name__in=user_skills
        ).distinct().order_by('-created_at')[:10]

    return Response(JobSerializer(jobs, many=True, context={'request': request}).data)


class SkillListView(generics.ListAPIView):
    serializer_class = SkillSerializer
    permission_classes = [AllowAny]
    queryset = Skill.objects.all()


# Admin job list
class AdminJobListView(generics.ListAPIView):
    serializer_class = JobSerializer
    permission_classes = [IsAuthenticated, IsAdmin]

    def get_queryset(self):
        qs = Job.objects.all()
        job_status = self.request.query_params.get('status')
        if job_status:
            qs = qs.filter(status=job_status)
        return qs
