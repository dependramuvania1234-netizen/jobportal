from django.urls import path
from . import views

urlpatterns = [
    path('analyze-resume/', views.analyze_resume, name='analyze-resume'),
    path('match-score/', views.match_score, name='match-score'),
    path('analyze-text/', views.analyze_text, name='analyze-text'),
    path('idea-insights/', views.idea_insights, name='idea-insights'),
]
