from django.urls import path
from . import views

urlpatterns = [
    path('', views.JobListCreateView.as_view(), name='job-list-create'),
    path('<int:pk>/', views.JobDetailView.as_view(), name='job-detail'),
    path('<int:job_id>/apply/', views.apply_to_job, name='apply-job'),
    path('<int:job_id>/applicants/', views.JobApplicantsView.as_view(), name='job-applicants'),
    path('applications/mine/', views.MyApplicationsView.as_view(), name='my-applications'),
    path('applications/<int:app_id>/status/', views.update_application_status, name='update-app-status'),
    path('recommended/', views.recommended_jobs, name='recommended-jobs'),
    path('skills/', views.SkillListView.as_view(), name='skill-list'),
    # Admin
    path('admin/all/', views.AdminJobListView.as_view(), name='admin-job-list'),
    path('admin/<int:job_id>/review/', views.approve_reject_job, name='approve-reject-job'),
]
