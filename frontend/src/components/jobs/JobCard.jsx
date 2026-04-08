import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { MapPin, Clock, DollarSign, Users, Building2, Calendar } from 'lucide-react'

const jobTypeColors = {
  full_time: 'default',
  part_time: 'secondary',
  contract: 'outline',
  internship: 'secondary',
  remote: 'default',
  freelance: 'outline',
}

const jobTypeLabels = {
  full_time: 'Full Time',
  part_time: 'Part Time',
  contract: 'Contract',
  internship: 'Internship',
  remote: 'Remote',
  freelance: 'Freelance',
}

const statusColors = {
  approved: 'default',
  pending: 'secondary',
  rejected: 'destructive',
}

export default function JobCard({ job, showStatus = false, onApply }) {
  const salary = job.salary_min && job.salary_max
    ? `$${Number(job.salary_min).toLocaleString()} – $${Number(job.salary_max).toLocaleString()}`
    : job.salary_min
    ? `From $${Number(job.salary_min).toLocaleString()}`
    : 'Salary not disclosed'

  const daysAgo = Math.floor((Date.now() - new Date(job.created_at)) / 86400000)

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-base leading-tight">
              <Link to={`/jobs/${job.id}`} className="hover:text-primary transition-colors line-clamp-1">
                {job.title}
              </Link>
            </CardTitle>
            <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
              <Building2 className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{job.company_name}</span>
            </div>
          </div>
          <div className="flex flex-col gap-1 items-end shrink-0">
            <Badge variant={jobTypeColors[job.job_type]}>
              {jobTypeLabels[job.job_type]}
            </Badge>
            {showStatus && (
              <Badge variant={statusColors[job.status]} className="capitalize">
                {job.status}
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="pb-3">
        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-primary" />
            <span className="truncate">{job.location}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <DollarSign className="h-3.5 w-3.5 text-primary" />
            <span className="truncate">{salary}</span>
          </div>
          {job.experience_years > 0 && (
            <div className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-primary" />
              <span>{job.experience_years}+ years</span>
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-primary" />
            <span>{daysAgo === 0 ? 'Today' : `${daysAgo}d ago`}</span>
          </div>
        </div>

        {job.skills?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {job.skills.slice(0, 5).map(skill => (
              <Badge key={skill.id} variant="secondary" className="text-xs py-0 capitalize">
                {skill.name}
              </Badge>
            ))}
            {job.skills.length > 5 && (
              <Badge variant="outline" className="text-xs py-0">
                +{job.skills.length - 5} more
              </Badge>
            )}
          </div>
        )}
      </CardContent>

      <CardFooter className="flex items-center justify-between pt-0">
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Users className="h-3 w-3" />
          <span>{job.applications_count || 0} applicants</span>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link to={`/jobs/${job.id}`}>View</Link>
          </Button>
          {onApply && (
            <Button size="sm" onClick={() => onApply(job)}>Apply</Button>
          )}
        </div>
      </CardFooter>
    </Card>
  )
}
