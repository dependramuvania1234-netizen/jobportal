from django.db import models
from accounts.models import User


class StartupIdea(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]
    CATEGORY_CHOICES = [
        ('fintech', 'FinTech'),
        ('healthtech', 'HealthTech'),
        ('edtech', 'EdTech'),
        ('ecommerce', 'E-Commerce'),
        ('saas', 'SaaS'),
        ('ai_ml', 'AI/ML'),
        ('social', 'Social'),
        ('mobility', 'Mobility'),
        ('agriculture', 'Agriculture'),
        ('other', 'Other'),
    ]

    submitter = models.ForeignKey(User, on_delete=models.CASCADE, related_name='ideas')
    title = models.CharField(max_length=200)
    problem_statement = models.TextField()
    proposed_solution = models.TextField()
    target_audience = models.CharField(max_length=300)
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, default='other')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    rejection_reason = models.TextField(blank=True)
    is_flagged = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title

    @property
    def upvote_count(self):
        return self.votes.filter(vote_type='up').count()

    @property
    def downvote_count(self):
        return self.votes.filter(vote_type='down').count()

    @property
    def total_votes(self):
        return self.upvote_count - self.downvote_count

    class Meta:
        ordering = ['-created_at']


class Vote(models.Model):
    VOTE_CHOICES = [('up', 'Upvote'), ('down', 'Downvote')]

    idea = models.ForeignKey(StartupIdea, on_delete=models.CASCADE, related_name='votes')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='votes')
    vote_type = models.CharField(max_length=10, choices=VOTE_CHOICES)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['idea', 'user']

    def __str__(self):
        return f"{self.user.username} {self.vote_type}d {self.idea.title}"


class Comment(models.Model):
    idea = models.ForeignKey(StartupIdea, on_delete=models.CASCADE, related_name='comments')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='comments')
    text = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} on {self.idea.title}"

    class Meta:
        ordering = ['-created_at']


class Bookmark(models.Model):
    idea = models.ForeignKey(StartupIdea, on_delete=models.CASCADE, related_name='bookmarks')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='bookmarks')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['idea', 'user']
