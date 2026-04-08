from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from django.db.models import Q

from .models import StartupIdea, Vote, Comment, Bookmark
from .serializers import StartupIdeaSerializer, CommentSerializer
from accounts.permissions import IsAdmin, IsNotBlocked


class StartupIdeaListCreateView(generics.ListCreateAPIView):
    serializer_class = StartupIdeaSerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [AllowAny()]
        return [IsAuthenticated(), IsNotBlocked()]

    def get_queryset(self):
        qs = StartupIdea.objects.all()
        user = self.request.user

        if not user.is_authenticated or user.role == 'job_seeker':
            qs = qs.filter(status='approved')
        elif user.is_authenticated and user.role == 'recruiter':
            qs = qs.filter(Q(status='approved') | Q(submitter=user))

        search = self.request.query_params.get('search')
        category = self.request.query_params.get('category')
        sort = self.request.query_params.get('sort', 'newest')

        if search:
            qs = qs.filter(Q(title__icontains=search) | Q(problem_statement__icontains=search))
        if category:
            qs = qs.filter(category=category)

        if sort == 'votes':
            qs = qs.order_by('-total_votes')
        elif sort == 'newest':
            qs = qs.order_by('-created_at')
        elif sort == 'oldest':
            qs = qs.order_by('created_at')

        return qs

    def perform_create(self, serializer):
        serializer.save(submitter=self.request.user)


class StartupIdeaDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = StartupIdeaSerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [AllowAny()]
        return [IsAuthenticated(), IsNotBlocked()]

    def get_queryset(self):
        return StartupIdea.objects.all()

    def update(self, request, *args, **kwargs):
        idea = self.get_object()
        if idea.submitter != request.user and request.user.role != 'admin':
            return Response({'error': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        return super().update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        idea = self.get_object()
        if idea.submitter != request.user and request.user.role != 'admin':
            return Response({'error': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        return super().destroy(request, *args, **kwargs)


@api_view(['POST'])
@permission_classes([IsAuthenticated, IsNotBlocked])
def vote_on_idea(request, idea_id):
    try:
        idea = StartupIdea.objects.get(id=idea_id, status='approved')
    except StartupIdea.DoesNotExist:
        return Response({'error': 'Idea not found.'}, status=status.HTTP_404_NOT_FOUND)

    vote_type = request.data.get('vote_type')
    if vote_type not in ['up', 'down']:
        return Response({'error': 'Invalid vote type.'}, status=status.HTTP_400_BAD_REQUEST)

    existing_vote = Vote.objects.filter(idea=idea, user=request.user).first()
    user_vote = existing_vote.vote_type if existing_vote else None
    if existing_vote:
        if existing_vote.vote_type == vote_type:
            # Remove vote (toggle)
            existing_vote.delete()
            message = 'Vote removed.'
            user_vote = None
        else:
            # Change vote
            existing_vote.vote_type = vote_type
            existing_vote.save()
            message = 'Vote updated.'
            user_vote = vote_type
    else:
        Vote.objects.create(idea=idea, user=request.user, vote_type=vote_type)
        message = 'Vote cast.'
        user_vote = vote_type

    idea.refresh_from_db()
    return Response({
        'message': message,
        'upvote_count': idea.upvote_count,
        'downvote_count': idea.downvote_count,
        'total_votes': idea.total_votes,
        'user_vote': user_vote,
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated, IsNotBlocked])
def comment_on_idea(request, idea_id):
    try:
        idea = StartupIdea.objects.get(id=idea_id, status='approved')
    except StartupIdea.DoesNotExist:
        return Response({'error': 'Idea not found.'}, status=status.HTTP_404_NOT_FOUND)

    serializer = CommentSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    comment = serializer.save(idea=idea, user=request.user)
    return Response(CommentSerializer(comment).data, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([AllowAny])
def get_comments(request, idea_id):
    try:
        idea = StartupIdea.objects.get(id=idea_id)
    except StartupIdea.DoesNotExist:
        return Response({'error': 'Idea not found.'}, status=status.HTTP_404_NOT_FOUND)
    comments = idea.comments.all()
    return Response(CommentSerializer(comments, many=True).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated, IsNotBlocked])
def toggle_bookmark(request, idea_id):
    try:
        idea = StartupIdea.objects.get(id=idea_id)
    except StartupIdea.DoesNotExist:
        return Response({'error': 'Idea not found.'}, status=status.HTTP_404_NOT_FOUND)

    bookmark, created = Bookmark.objects.get_or_create(idea=idea, user=request.user)
    if not created:
        bookmark.delete()
        return Response({'message': 'Bookmark removed.', 'is_bookmarked': False})
    return Response({'message': 'Bookmarked.', 'is_bookmarked': True})


@api_view(['POST'])
@permission_classes([IsAuthenticated, IsNotBlocked])
def report_idea(request, idea_id):
    try:
        idea = StartupIdea.objects.get(id=idea_id)
        idea.is_flagged = True
        idea.save()
        return Response({'message': 'Idea reported. Admin will review it.'})
    except StartupIdea.DoesNotExist:
        return Response({'error': 'Idea not found.'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
@permission_classes([IsAuthenticated, IsNotBlocked])
def my_bookmarks(request):
    bookmarks = Bookmark.objects.filter(user=request.user).select_related('idea')
    ideas = [b.idea for b in bookmarks]
    return Response(StartupIdeaSerializer(ideas, many=True, context={'request': request}).data)


# Admin endpoints
class AdminIdeaListView(generics.ListAPIView):
    serializer_class = StartupIdeaSerializer
    permission_classes = [IsAuthenticated, IsAdmin]

    def get_queryset(self):
        qs = StartupIdea.objects.all()
        idea_status = self.request.query_params.get('status')
        flagged = self.request.query_params.get('flagged')
        if idea_status:
            qs = qs.filter(status=idea_status)
        if flagged == 'true':
            qs = qs.filter(is_flagged=True)
        return qs


@api_view(['PATCH'])
@permission_classes([IsAuthenticated, IsAdmin])
def approve_reject_idea(request, idea_id):
    try:
        idea = StartupIdea.objects.get(id=idea_id)
        action = request.data.get('action')
        reason = request.data.get('reason', '')
        if action == 'approve':
            idea.status = 'approved'
        elif action == 'reject':
            idea.status = 'rejected'
            idea.rejection_reason = reason
        elif action == 'remove':
            idea.delete()
            return Response({'message': 'Idea removed.'})
        else:
            return Response({'error': 'Invalid action.'}, status=status.HTTP_400_BAD_REQUEST)
        idea.is_flagged = False
        idea.save()
        return Response(StartupIdeaSerializer(idea, context={'request': request}).data)
    except StartupIdea.DoesNotExist:
        return Response({'error': 'Idea not found.'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
@permission_classes([AllowAny])
def top_voted_ideas(request):
    from django.db.models import Count
    ideas = StartupIdea.objects.filter(status='approved').annotate(
        total_votes_count=Count('votes')
    ).order_by('-total_votes_count')[:10]
    return Response(StartupIdeaSerializer(ideas, many=True, context={'request': request}).data)
