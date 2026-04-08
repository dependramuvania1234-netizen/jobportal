import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchMyApplications } from '@/store/slices/jobSlice'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { FileText, ExternalLink, ClipboardList } from 'lucide-react'

const statusColors = {
  pending: 'secondary', reviewed: 'outline', shortlisted: 'default',
  accepted: 'default', rejected: 'destructive',
}

const statusDescriptions = {
  pending: 'Your application is under review',
  reviewed: 'Recruiter has seen your application',
  shortlisted: 'You\'ve been shortlisted!',
  accepted: 'Congratulations! You\'ve been accepted!',
  rejected: 'Not selected for this position',
}

export default function MyApplicationsPage() {
  const dispatch = useDispatch()
  const { myApplications, loading } = useSelector(state => state.jobs)

  useEffect(() => { dispatch(fetchMyApplications()) }, [dispatch])

  if (loading) return <LoadingSpinner text="Loading applications..." />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Applications</h1>
        <p className="text-muted-foreground">{myApplications.length} application{myApplications.length !== 1 ? 's' : ''} submitted</p>
      </div>

      {myApplications.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <ClipboardList className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="text-lg">No applications yet</p>
          <p className="text-sm">Browse jobs and apply to track your progress here</p>
        </div>
      ) : (
        <div className="space-y-4">
          {myApplications.map(app => (
            <Card key={app.id}>
              <CardContent className="p-5">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold">{app.job_title}</h3>
                        <p className="text-sm text-muted-foreground">{app.job_company}</p>
                      </div>
                      <Badge variant={statusColors[app.status]} className="capitalize shrink-0">{app.status}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{statusDescriptions[app.status]}</p>

                    {/* Match Score */}
                    <div className="mt-3">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs text-muted-foreground">AI Match Score</span>
                        <span className="text-xs font-semibold text-primary">{app.match_score?.toFixed(1)}%</span>
                      </div>
                      <Progress value={app.match_score || 0} className="h-1.5" />
                    </div>

                    {/* Skills */}
                    {app.extracted_skills?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {app.extracted_skills.slice(0, 6).map(s => (
                          <Badge key={s} variant="secondary" className="text-xs capitalize py-0">{s}</Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 sm:items-end shrink-0">
                    <p className="text-xs text-muted-foreground">Applied {new Date(app.applied_at).toLocaleDateString()}</p>
                    {app.resume_url && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={app.resume_url} target="_blank" rel="noopener noreferrer">
                          <FileText className="h-3.5 w-3.5 mr-1" /> My Resume <ExternalLink className="h-3 w-3 ml-1" />
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
