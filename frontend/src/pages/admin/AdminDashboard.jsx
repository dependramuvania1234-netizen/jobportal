import { useEffect, useState } from 'react'
import api from '@/services/api'
import StatCard from '@/components/common/StatCard'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Users, Briefcase, FileText, Lightbulb, CheckCircle, Clock, XCircle } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/auth/admin/dashboard/')
      .then(r => setStats(r.data))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner text="Loading dashboard..." />

  const chartData = [
    { name: 'Users', value: stats?.total_users || 0 },
    { name: 'Jobs', value: stats?.total_jobs || 0 },
    { name: 'Applications', value: stats?.total_applications || 0 },
    { name: 'Ideas', value: stats?.total_ideas || 0 },
  ]

  // prepare monthly activity data
  const monthlyData = []
  if (stats?.monthly_activity) {
    const { jobs = [], applications = [], ideas = [] } = stats.monthly_activity
    const months = Array.from(new Set([...jobs, ...applications, ...ideas].map(m => m.month)))
    months.forEach(m => {
      monthlyData.push({
        month: new Date(m).toLocaleDateString('default', { month: 'short', year: 'numeric' }),
        jobs: jobs.find(x => x.month === m)?.count || 0,
        applications: applications.find(x => x.month === m)?.count || 0,
        ideas: ideas.find(x => x.month === m)?.count || 0,
      })
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">Overview of platform activity</p>
      </div>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Users" value={stats?.total_users} icon={Users} color="text-blue-500" />
        <StatCard title="Total Jobs" value={stats?.total_jobs} icon={Briefcase} color="text-green-500" />
        <StatCard title="Applications" value={stats?.total_applications} icon={FileText} color="text-orange-500" />
        <StatCard title="Startup Ideas" value={stats?.total_ideas} icon={Lightbulb} color="text-purple-500" />
      </div>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Jobs by Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {[
              { label: 'Approved', value: stats?.approved_jobs, icon: CheckCircle, color: 'text-green-500' },
              { label: 'Pending', value: stats?.pending_jobs, icon: Clock, color: 'text-yellow-500' },
              { label: 'Rejected', value: (stats?.total_jobs - stats?.approved_jobs - stats?.pending_jobs) || 0, icon: XCircle, color: 'text-red-500' },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon className={`h-4 w-4 ${color}`} />
                  <span className="text-sm">{label}</span>
                </div>
                <Badge variant="secondary">{value || 0}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Ideas by Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {[
              { label: 'Approved', value: stats?.approved_ideas, icon: CheckCircle, color: 'text-green-500' },
              { label: 'Pending', value: stats?.pending_ideas, icon: Clock, color: 'text-yellow-500' },
              { label: 'Rejected', value: (stats?.total_ideas - stats?.approved_ideas - stats?.pending_ideas) || 0, icon: XCircle, color: 'text-red-500' },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon className={`h-4 w-4 ${color}`} />
                  <span className="text-sm">{label}</span>
                </div>
                <Badge variant="secondary">{value || 0}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">User Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {[
              { label: 'Recruiters', value: stats?.total_recruiters },
              { label: 'Job Seekers', value: stats?.total_job_seekers },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between">
                <span className="text-sm">{label}</span>
                <Badge variant="secondary">{value || 0}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Platform Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="name" className="text-xs" />
              <YAxis className="text-xs" />
              <Tooltip />
              <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {monthlyData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Monthly Activity (last 6 months)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="jobs" stroke="#8884d8" />
                <Line type="monotone" dataKey="applications" stroke="#82ca9d" />
                <Line type="monotone" dataKey="ideas" stroke="#ffc658" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {stats?.skill_demand && stats.skill_demand.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Top Skills in Job Postings</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-1">
              {stats.skill_demand.map(s => (
                <li key={s.name} className="flex justify-between">
                  <span className="capitalize">{s.name}</span>
                  <Badge variant="secondary">{s.job_count}</Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {stats?.trending_categories && stats.trending_categories.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Trending Idea Categories</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-1">
              {stats.trending_categories.map(c => (
                <li key={c.category} className="flex justify-between capitalize">
                  <span>{c.category.replace('_', ' ')}</span>
                  <Badge variant="secondary">{c.votes}</Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
