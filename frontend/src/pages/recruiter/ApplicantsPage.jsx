import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchJobApplicants } from '@/store/slices/jobSlice'
import api from '@/services/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { FileText, User, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'

const STATUS_OPTIONS = ['pending', 'reviewed', 'shortlisted', 'accepted', 'rejected']
const statusColors = {
  pending: 'secondary', reviewed: 'outline', shortlisted: 'default',
  accepted: 'default', rejected: 'destructive',
}

export default function ApplicantsPage() {
  const { jobId } = useParams()
  const dispatch = useDispatch()
  const { applicants, loading } = useSelector(state => state.jobs)

  useEffect(() => { dispatch(fetchJobApplicants(jobId)) }, [jobId, dispatch])

  const handleStatusChange = async (appId, newStatus) => {
    try {
      await api.patch(`/jobs/applications/${appId}/status/`, { status: newStatus })
      dispatch(fetchJobApplicants(jobId))
      toast.success('Status updated')
    } catch { toast.error('Update failed') }
  }

  if (loading) return <LoadingSpinner text="Loading applicants..." />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Job Applicants</h1>
        <p className="text-muted-foreground">{applicants.length} total applicant{applicants.length !== 1 ? 's' : ''} · sorted by AI match score</p>
      </div>

      {applicants.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <User className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>No applicants yet for this job.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {applicants.map((app, idx) => (
            <Card key={app.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                      #{idx + 1}
                    </div>
                    <div>
                      <CardTitle className="text-base">{app.applicant_name}</CardTitle>
                      <p className="text-sm text-muted-foreground">{app.applicant_email}</p>
                    </div>
                  </div>
                  <Badge variant={statusColors[app.status]} className="capitalize shrink-0">{app.status}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* AI Match Score */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">AI Match Score</span>
                    <span className="text-sm font-bold text-primary">{app.match_score?.toFixed(1)}%</span>
                  </div>
                  <Progress value={app.match_score || 0} className="h-2" />
                </div>

                {/* Extracted Skills */}
                {app.extracted_skills?.length > 0 && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1.5">Skills from Resume</p>
                    <div className="flex flex-wrap gap-1.5">
                      {app.extracted_skills.map(s => (
                        <Badge key={s} variant="secondary" className="text-xs capitalize">{s}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Cover Letter */}
                {app.cover_letter && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Cover Letter</p>
                    <p className="text-sm text-muted-foreground line-clamp-2 bg-muted p-2 rounded">{app.cover_letter}</p>
                  </div>
                )}

                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    {app.resume_url && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={app.resume_url} target="_blank" rel="noopener noreferrer">
                          <FileText className="h-3.5 w-3.5 mr-1" /> Resume <ExternalLink className="h-3 w-3 ml-1" />
                        </a>
                      </Button>
                    )}
                    <span className="text-xs text-muted-foreground">Applied {new Date(app.applied_at).toLocaleDateString()}</span>
                  </div>
                  <Select value={app.status} onValueChange={v => handleStatusChange(app.id, v)}>
                    <SelectTrigger className="w-36 h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map(s => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
