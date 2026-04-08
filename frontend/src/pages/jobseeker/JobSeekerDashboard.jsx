import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchMyApplications, fetchRecommendedJobs } from '@/store/slices/jobSlice'
import StatCard from '@/components/common/StatCard'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import JobCard from '@/components/jobs/JobCard'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Briefcase, ClipboardList, CheckCircle, Clock, Sparkles } from 'lucide-react'

const statusColors = {
  pending: 'secondary', reviewed: 'outline', shortlisted: 'default',
  accepted: 'default', rejected: 'destructive',
}

export default function JobSeekerDashboard() {
  const dispatch = useDispatch()
  const { user } = useSelector(state => state.auth)
  const { myApplications, recommendedJobs, loading } = useSelector(state => state.jobs)

  useEffect(() => {
    dispatch(fetchMyApplications())
    dispatch(fetchRecommendedJobs())
  }, [dispatch])

  const stats = {
    total: myApplications.length,
    pending: myApplications.filter(a => a.status === 'pending').length,
    accepted: myApplications.filter(a => a.status === 'accepted').length,
    rejected: myApplications.filter(a => a.status === 'rejected').length,
  }

  if (loading && myApplications.length === 0) return <LoadingSpinner text="Loading dashboard..." />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Welcome, {user?.first_name || user?.username}! 👋</h1>
        <p className="text-muted-foreground">Track your job applications and discover new opportunities</p>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Applied" value={stats.total} icon={Briefcase} />
        <StatCard title="Pending" value={stats.pending} icon={Clock} color="text-yellow-500" />
        <StatCard title="Accepted" value={stats.accepted} icon={CheckCircle} color="text-green-500" />
        <StatCard title="Applications" value={myApplications.filter(a => a.status === 'shortlisted').length} icon={ClipboardList} color="text-blue-500" description="Shortlisted" />
      </div>

      {/* Recent Applications */}
      {myApplications.length > 0 && (
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Recent Applications</CardTitle>
            <Button variant="outline" size="sm" asChild><Link to="/applications">View All</Link></Button>
          </CardHeader>
          <CardContent className="space-y-2">
            {myApplications.slice(0, 4).map(app => (
              <div key={app.id} className="flex items-center justify-between border rounded-lg p-3">
                <div>
                  <p className="font-medium text-sm">{app.job_title}</p>
                  <p className="text-xs text-muted-foreground">{app.job_company}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">{app.match_score?.toFixed(0)}% match</span>
                  <Badge variant={statusColors[app.status]} className="capitalize text-xs">{app.status}</Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Recommended Jobs */}
      {recommendedJobs.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-semibold">AI Recommended Jobs</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recommendedJobs.slice(0, 6).map(job => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </div>
      )}

      {myApplications.length === 0 && recommendedJobs.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">
          <Briefcase className="h-14 w-14 mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium">Start your job search!</p>
          <p className="text-sm mt-1">Browse and apply for jobs to get personalized recommendations.</p>
          <Button className="mt-4" asChild><Link to="/jobs">Browse Jobs</Link></Button>
        </div>
      )}
    </div>
  )
}
