from django.urls import path
from . import views

urlpatterns = [
    path('', views.StartupIdeaListCreateView.as_view(), name='idea-list-create'),
    path('<int:pk>/', views.StartupIdeaDetailView.as_view(), name='idea-detail'),
    path('<int:idea_id>/vote/', views.vote_on_idea, name='vote-idea'),
    path('<int:idea_id>/comments/', views.get_comments, name='get-comments'),
    path('<int:idea_id>/comment/', views.comment_on_idea, name='comment-idea'),
    path('<int:idea_id>/bookmark/', views.toggle_bookmark, name='bookmark-idea'),
    path('<int:idea_id>/report/', views.report_idea, name='report-idea'),
    path('bookmarks/', views.my_bookmarks, name='my-bookmarks'),
    path('top/', views.top_voted_ideas, name='top-ideas'),
    # Admin
    path('admin/all/', views.AdminIdeaListView.as_view(), name='admin-idea-list'),
    path('admin/<int:idea_id>/review/', views.approve_reject_idea, name='approve-reject-idea'),
]
