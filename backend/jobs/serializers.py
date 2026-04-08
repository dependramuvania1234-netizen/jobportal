from rest_framework import serializers
from django.core.validators import FileExtensionValidator
from .models import Job, Application, Skill
from accounts.serializers import UserSerializer


class SkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = ['id', 'name']


class JobSerializer(serializers.ModelSerializer):
    skills = SkillSerializer(many=True, read_only=True)
    skill_names = serializers.ListField(child=serializers.CharField(), write_only=True, required=False)
    recruiter_name = serializers.SerializerMethodField()
    applications_count = serializers.SerializerMethodField()

    class Meta:
        model = Job
        fields = [
            'id', 'title', 'description', 'company_name', 'location',
            'salary_min', 'salary_max', 'job_type', 'skills', 'skill_names',
            'experience_years', 'status', 'rejection_reason', 'is_active',
            'recruiter', 'recruiter_name', 'applications_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'recruiter', 'status', 'created_at', 'updated_at']

    def get_recruiter_name(self, obj):
        return obj.recruiter.get_full_name() or obj.recruiter.username

    def get_applications_count(self, obj):
        return obj.applications.count()

    def create(self, validated_data):
        skill_names = validated_data.pop('skill_names', [])
        job = Job.objects.create(**validated_data)
        for name in skill_names:
            skill, _ = Skill.objects.get_or_create(name=name.strip().lower())
            job.skills.add(skill)
        return job

    def update(self, instance, validated_data):
        skill_names = validated_data.pop('skill_names', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if skill_names is not None:
            instance.skills.clear()
            for name in skill_names:
                skill, _ = Skill.objects.get_or_create(name=name.strip().lower())
                instance.skills.add(skill)
        return instance


class ApplicationSerializer(serializers.ModelSerializer):
    job_title = serializers.CharField(source='job.title', read_only=True)
    job_company = serializers.CharField(source='job.company_name', read_only=True)
    applicant_name = serializers.SerializerMethodField()
    applicant_email = serializers.CharField(source='applicant.email', read_only=True)
    resume_url = serializers.SerializerMethodField()
    resume = serializers.FileField(validators=[FileExtensionValidator(allowed_extensions=['pdf'])])

    class Meta:
        model = Application
        fields = [
            'id', 'job', 'job_title', 'job_company', 'applicant', 'applicant_name',
            'applicant_email', 'resume', 'resume_url', 'cover_letter', 'status',
            'match_score', 'extracted_skills', 'applied_at', 'updated_at'
        ]
        read_only_fields = ['id', 'applicant', 'status', 'match_score', 'extracted_skills', 'applied_at']

    def get_applicant_name(self, obj):
        return obj.applicant.get_full_name() or obj.applicant.username

    def get_resume_url(self, obj):
        request = self.context.get('request')
        if obj.resume and request:
            return request.build_absolute_uri(obj.resume.url)
        return None
