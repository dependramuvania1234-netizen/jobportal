import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ThumbsUp, ThumbsDown, Bookmark, MessageSquare, Flag, Eye } from 'lucide-react'
import { voteOnIdea, toggleBookmark } from '@/store/slices/startupSlice'
import api from '@/services/api'
import { toast } from 'sonner'

const categoryColors = {
  fintech: 'default', healthtech: 'secondary', edtech: 'outline',
  ecommerce: 'default', saas: 'secondary', ai_ml: 'destructive',
  social: 'outline', mobility: 'default', agriculture: 'secondary', other: 'outline',
}

export default function IdeaCard({ idea, showStatus = false }) {
  const dispatch = useDispatch()
  const { isAuthenticated } = useSelector(state => state.auth)

  const handleVote = (type) => {
    if (!isAuthenticated) { toast.error('Please login to vote'); return }
    dispatch(voteOnIdea({ id: idea.id, vote_type: type }))
  }

  const handleBookmark = () => {
    if (!isAuthenticated) { toast.error('Please login to bookmark'); return }
    dispatch(toggleBookmark(idea.id))
  }

  const handleReport = async () => {
    if (!isAuthenticated) { toast.error('Please login to report'); return }
    try {
      await api.post(`/startups/${idea.id}/report/`)
      toast.success('Idea reported to admin')
    } catch { toast.error('Failed to report') }
  }

  return (
    <Card className="hover:shadow-md transition-shadow flex flex-col">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base leading-tight flex-1">
            <Link to={`/ideas/${idea.id}`} className="hover:text-primary transition-colors line-clamp-2">
              {idea.title}
            </Link>
          </CardTitle>
          <div className="flex flex-col gap-1 items-end shrink-0">
            <Badge variant={categoryColors[idea.category] || 'outline'} className="capitalize text-xs">
              {idea.category?.replace('_', '/')}
            </Badge>
            {showStatus && (
              <Badge variant={idea.status === 'approved' ? 'default' : idea.status === 'rejected' ? 'destructive' : 'secondary'} className="capitalize text-xs">
                {idea.status}
              </Badge>
            )}
          </div>
        </div>
        <p className="text-xs text-muted-foreground">by {idea.submitter_name}</p>
      </CardHeader>

      <CardContent className="flex-1 pb-3">
        <p className="text-sm text-muted-foreground line-clamp-3 mb-3">{idea.problem_statement}</p>
        <div className="text-xs text-muted-foreground">
          <span className="font-medium">Target: </span>{idea.target_audience}
        </div>
      </CardContent>

      <CardFooter className="pt-0 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <Button
            variant={idea.user_vote === 'up' ? 'default' : 'outline'}
            size="sm" className="h-8 px-2"
            onClick={() => handleVote('up')}
          >
            <ThumbsUp className="h-3.5 w-3.5 mr-1" />
            <span className="text-xs">{idea.upvote_count || 0}</span>
          </Button>
          <Button
            variant={idea.user_vote === 'down' ? 'destructive' : 'outline'}
            size="sm" className="h-8 px-2"
            onClick={() => handleVote('down')}
          >
            <ThumbsDown className="h-3.5 w-3.5 mr-1" />
            <span className="text-xs">{idea.downvote_count || 0}</span>
          </Button>
        </div>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" className="h-8 px-2" asChild>
            <Link to={`/ideas/${idea.id}`}>
              <MessageSquare className="h-3.5 w-3.5 mr-1" />
              <span className="text-xs">{idea.comments_count || 0}</span>
            </Link>
          </Button>
          <Button
            variant={idea.is_bookmarked ? 'default' : 'ghost'}
            size="sm" className="h-8 w-8 p-0"
            onClick={handleBookmark}
          >
            <Bookmark className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground" onClick={handleReport}>
            <Flag className="h-3.5 w-3.5" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  )
}
