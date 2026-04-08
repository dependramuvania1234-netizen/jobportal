from rest_framework.decorators import api_view, permission_classes, parser_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework import status
import tempfile
import os

from accounts.permissions import IsNotBlocked
from .resume_analyzer import extract_skills_from_resume, extract_skills_from_text
from .job_matcher import calculate_match_score, get_skill_gap


@api_view(['POST'])
@permission_classes([IsAuthenticated, IsNotBlocked])
@parser_classes([MultiPartParser, FormParser])
def analyze_resume(request):
    """Extract skills from uploaded resume PDF."""
    resume_file = request.FILES.get('resume')
    if not resume_file:
        return Response({'error': 'No resume file provided.'}, status=status.HTTP_400_BAD_REQUEST)

    # Save temporarily and analyze
    with tempfile.NamedTemporaryFile(delete=False, suffix='.pdf') as tmp:
        for chunk in resume_file.chunks():
            tmp.write(chunk)
        tmp_path = tmp.name

    try:
        skills = extract_skills_from_resume(tmp_path)
        return Response({'skills': skills, 'skills_count': len(skills)})
    finally:
        os.unlink(tmp_path)


@api_view(['POST'])
@permission_classes([IsAuthenticated, IsNotBlocked])
def idea_insights(request):
    """Generate AI insights for a startup idea."""
    idea_id = request.data.get('idea_id')
    from startups.models import StartupIdea
    try:
        idea = StartupIdea.objects.get(id=idea_id)
    except StartupIdea.DoesNotExist:
        return Response({'error': 'Idea not found.'}, status=status.HTTP_404_NOT_FOUND)

    from .job_matcher import generate_idea_insights
    insights = generate_idea_insights(idea)
    return Response(insights)


@api_view(['POST'])
@permission_classes([IsAuthenticated, IsNotBlocked])
def match_score(request):
    """Calculate match score between skills and a job."""
    from jobs.models import Job
    job_id = request.data.get('job_id')
    resume_skills = request.data.get('skills', [])

    try:
        job = Job.objects.get(id=job_id)
        job_skills = [s.name for s in job.skills.all()]
        score = calculate_match_score(resume_skills, job_skills, job.description)
        gap = get_skill_gap(resume_skills, job_skills)
        return Response({
            'match_score': score,
            'skill_gap': gap,
            'job_skills': job_skills,
            'resume_skills': resume_skills,
        })
    except Job.DoesNotExist:
        return Response({'error': 'Job not found.'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
@permission_classes([IsAuthenticated, IsNotBlocked])
def analyze_text(request):
    """Extract skills from text input."""
    text = request.data.get('text', '')
    skills = extract_skills_from_text(text)
    return Response({'skills': skills})
