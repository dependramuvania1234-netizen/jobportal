import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import api from '@/services/api'
import StatCard from '@/components/common/StatCard'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Briefcase, FileText, Clock, CheckCircle, PlusCircle } from 'lucide-react'

export default function RecruiterDashboard() {
  const { user } = useSelector(state => state.auth)
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/jobs/').then(r => setJobs(r.data.results || r.data)).finally(() => setLoading(false))
  }, [])

  const stats = {
    total: jobs.length,
    approved: jobs.filter(j => j.status === 'approved').length,
    pending: jobs.filter(j => j.status === 'pending').length,
    rejected: jobs.filter(j => j.status === 'rejected').length,
  }

  if (loading) return <LoadingSpinner text="Loading..." />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Welcome, {user?.first_name || user?.username}!</h1>
          <p className="text-muted-foreground">{user?.company_name || 'Recruiter Portal'}</p>
        </div>
        <Button asChild>
          <Link to="/recruiter/post-job"><PlusCircle className="h-4 w-4 mr-2" /> Post a Job</Link>
        </Button>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Jobs" value={stats.total} icon={Briefcase} />
        <StatCard title="Approved" value={stats.approved} icon={CheckCircle} color="text-green-500" />
        <StatCard title="Pending Review" value={stats.pending} icon={Clock} color="text-yellow-500" />
        <StatCard title="Rejected" value={stats.rejected} icon={FileText} color="text-red-500" />
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Recent Job Postings</CardTitle>
          <Button variant="outline" size="sm" asChild><Link to="/recruiter/jobs">View All</Link></Button>
        </CardHeader>
        <CardContent>
          {jobs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Briefcase className="h-10 w-10 mx-auto mb-2 opacity-30" />
              <p>No jobs posted yet</p>
              <Button className="mt-3" asChild><Link to="/recruiter/post-job">Post Your First Job</Link></Button>
            </div>
          ) : (
            <div className="space-y-3">
              {jobs.slice(0, 5).map(job => (
                <div key={job.id} className="flex items-center justify-between border rounded-lg p-3">
                  <div>
                    <p className="font-medium text-sm">{job.title}</p>
                    <p className="text-xs text-muted-foreground">{job.location} · {job.applications_count || 0} applicants</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={job.status === 'approved' ? 'default' : job.status === 'rejected' ? 'destructive' : 'secondary'} className="capitalize">
                      {job.status}
                    </Badge>
                    <Button variant="outline" size="sm" asChild>
                      <Link to={`/recruiter/jobs/${job.id}/applicants`}>Applicants</Link>
                    </Button>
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
