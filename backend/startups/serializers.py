from rest_framework import serializers
from .models import StartupIdea, Vote, Comment, Bookmark


class CommentSerializer(serializers.ModelSerializer):
    author_name = serializers.SerializerMethodField()

    class Meta:
        model = Comment
        fields = ['id', 'user', 'author_name', 'text', 'created_at']
        read_only_fields = ['id', 'user', 'created_at']

    def get_author_name(self, obj):
        return obj.user.get_full_name() or obj.user.username


class StartupIdeaSerializer(serializers.ModelSerializer):
    submitter_name = serializers.SerializerMethodField()
    upvote_count = serializers.ReadOnlyField()
    downvote_count = serializers.ReadOnlyField()
    total_votes = serializers.ReadOnlyField()
    user_vote = serializers.SerializerMethodField()
    is_bookmarked = serializers.SerializerMethodField()
    comments_count = serializers.SerializerMethodField()

    class Meta:
        model = StartupIdea
        fields = [
            'id', 'title', 'problem_statement', 'proposed_solution', 'target_audience',
            'category', 'status', 'rejection_reason', 'is_flagged',
            'submitter', 'submitter_name', 'upvote_count', 'downvote_count', 'total_votes',
            'user_vote', 'is_bookmarked', 'comments_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'submitter', 'status', 'is_flagged', 'created_at', 'updated_at']

    def get_submitter_name(self, obj):
        return obj.submitter.get_full_name() or obj.submitter.username

    def get_user_vote(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            vote = obj.votes.filter(user=request.user).first()
            return vote.vote_type if vote else None
        return None

    def get_is_bookmarked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.bookmarks.filter(user=request.user).exists()
        return False

    def get_comments_count(self, obj):
        return obj.comments.count()


class VoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vote
        fields = ['id', 'vote_type', 'created_at']
