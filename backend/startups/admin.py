from django.contrib import admin
from .models import StartupIdea, Vote, Comment, Bookmark


@admin.register(StartupIdea)
class StartupIdeaAdmin(admin.ModelAdmin):
    list_display = ['title', 'submitter', 'category', 'status', 'is_flagged', 'created_at']
    list_filter = ['status', 'category', 'is_flagged']
    search_fields = ['title', 'problem_statement']


@admin.register(Vote)
class VoteAdmin(admin.ModelAdmin):
    list_display = ['user', 'idea', 'vote_type', 'created_at']


@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display = ['user', 'idea', 'created_at']


@admin.register(Bookmark)
class BookmarkAdmin(admin.ModelAdmin):
    list_display = ['user', 'idea', 'created_at']
