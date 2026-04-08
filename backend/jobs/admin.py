from django.contrib import admin
from .models import Job, Application, Skill


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    list_display = ['title', 'company_name', 'recruiter', 'status', 'job_type', 'created_at']
    list_filter = ['status', 'job_type']
    search_fields = ['title', 'company_name']


@admin.register(Application)
class ApplicationAdmin(admin.ModelAdmin):
    list_display = ['applicant', 'job', 'status', 'match_score', 'applied_at']
    list_filter = ['status']


@admin.register(Skill)
class SkillAdmin(admin.ModelAdmin):
    list_display = ['name']
