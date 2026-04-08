import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchIdeaById, voteOnIdea, toggleBookmark, addComment, fetchComments } from '@/store/slices/startupSlice'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { ThumbsUp, ThumbsDown, Bookmark, Flag, ArrowLeft, MessageSquare, Send } from 'lucide-react'
import api from '@/services/api'
import { toast } from 'sonner'

export default function IdeaDetailPage() {
  const { id } = useParams()
  const dispatch = useDispatch()
  const { currentIdea, comments, loading, insights } = useSelector(state => state.startups)
  const { isAuthenticated } = useSelector(state => state.auth)
  const [commentText, setCommentText] = useState('')
  const [submittingComment, setSubmittingComment] = useState(false)

  useEffect(() => {
    dispatch(fetchIdeaById(id))
    dispatch(fetchComments(id))
    dispatch(fetchIdeaInsights(id))
  }, [id, dispatch])

  const handleVote = (type) => {
    if (!isAuthenticated) { toast.error('Please login to vote'); return }
    dispatch(voteOnIdea({ id, vote_type: type }))
  }

  const handleBookmark = () => {
    if (!isAuthenticated) { toast.error('Please login'); return }
    dispatch(toggleBookmark(id))
  }

  const handleComment = async () => {
    if (!commentText.trim()) return
    setSubmittingComment(true)
    const res = await dispatch(addComment({ id, text: commentText }))
    setSubmittingComment(false)
    if (addComment.fulfilled.match(res)) {
      setCommentText('')
      toast.success('Comment added')
    }
  }

  const handleReport = async () => {
    try {
      await api.post(`/startups/${id}/report/`)
      toast.success('Idea reported to admin')
    } catch { toast.error('Failed to report') }
  }

  if (loading || !currentIdea) return <LoadingSpinner text="Loading idea..." />

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Button variant="ghost" asChild className="-ml-2">
        <Link to="/ideas"><ArrowLeft className="h-4 w-4 mr-2" /> Back to Ideas</Link>
      </Button>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <Badge variant="outline" className="capitalize mb-2">{currentIdea.category?.replace('_', '/')}</Badge>
              <CardTitle className="text-2xl">{currentIdea.title}</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">by {currentIdea.submitter_name}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-2">Problem Statement</h3>
            <p className="text-sm leading-relaxed">{currentIdea.problem_statement}</p>
          </div>
          <Separator />
          <div>
            <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-2">Proposed Solution</h3>
            <p className="text-sm leading-relaxed">{currentIdea.proposed_solution}</p>
          </div>
          <Separator />
          <div>
            <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-2">Target Audience</h3>
            <p className="text-sm">{currentIdea.target_audience || '—'}</p>
          </div>

          {/* Voting */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-2">
              <Button
                variant={currentIdea.user_vote === 'up' ? 'default' : 'outline'}
                onClick={() => handleVote('up')}
              >
                <ThumbsUp className="h-4 w-4 mr-2" /> {currentIdea.upvote_count || 0}
              </Button>
              <Button
                variant={currentIdea.user_vote === 'down' ? 'destructive' : 'outline'}
                onClick={() => handleVote('down')}
              >
                <ThumbsDown className="h-4 w-4 mr-2" /> {currentIdea.downvote_count || 0}
              </Button>
              <span className="text-sm text-muted-foreground ml-2">
                Net: <strong>{currentIdea.total_votes || 0}</strong>
              </span>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant={currentIdea.is_bookmarked ? 'default' : 'outline'}
                size="icon"
                onClick={handleBookmark}
              >
                <Bookmark className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" onClick={handleReport}>
                <Flag className="h-4 w-4 text-muted-foreground" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI Insights */}
      {insights && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">AI Insights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p><strong>Summary:</strong> {insights.summary}</p>
            <p><strong>Strengths:</strong> {insights.strengths.join(', ')}</p>
            <p><strong>Weaknesses:</strong> {insights.weaknesses.join(', ')}</p>
            <p><strong>Market Potential Score:</strong> {insights.market_potential_score}%</p>
          </CardContent>
        </Card>
      )}

      {/* Comments */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Comments ({comments.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {isAuthenticated && (
            <div className="flex gap-3">
              <Textarea
                placeholder="Share your thoughts..."
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
                className="min-h-16"
              />
              <Button onClick={handleComment} disabled={submittingComment || !commentText.trim()} size="icon" className="shrink-0 h-10 w-10 self-end">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          )}

          {comments.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No comments yet. Be the first!</p>
          ) : (
            <div className="space-y-3">
              {comments.map(c => (
                <div key={c.id} className="flex gap-3">
                  <Avatar className="h-8 w-8 shrink-0">
                    <AvatarFallback className="text-xs">{c.author_name?.[0]?.toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{c.author_name}</span>
                      <span className="text-xs text-muted-foreground">{new Date(c.created_at).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-0.5">{c.text}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
