import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchJobById, applyToJob } from '@/store/slices/jobSlice'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { MapPin, Clock, DollarSign, Building2, Users, Calendar, ArrowLeft, Send } from 'lucide-react'
import { toast } from 'sonner'

export default function JobDetailPage() {
  const { id } = useParams()
  const dispatch = useDispatch()
  const { currentJob, loading } = useSelector(state => state.jobs)
  const { user, isAuthenticated } = useSelector(state => state.auth)
  const [applyOpen, setApplyOpen] = useState(false)
  const [applyData, setApplyData] = useState({ cover_letter: '', resume: null })
  const [applyLoading, setApplyLoading] = useState(false)

  useEffect(() => { dispatch(fetchJobById(id)) }, [id, dispatch])

  const handleApply = async () => {
    if (!applyData.resume) { toast.error('Please upload your resume'); return }
    setApplyLoading(true)
    const formData = new FormData()
    formData.append('cover_letter', applyData.cover_letter)
    formData.append('resume', applyData.resume)
    const res = await dispatch(applyToJob({ id, formData }))
    setApplyLoading(false)
    if (applyToJob.fulfilled.match(res)) {
      toast.success('Application submitted!')
      setApplyOpen(false)
    } else {
      toast.error(res.payload?.detail || 'Application failed')
    }
  }

  if (loading || !currentJob) return <LoadingSpinner text="Loading job..." />

  const salary = currentJob.salary_min && currentJob.salary_max
    ? `$${Number(currentJob.salary_min).toLocaleString()} – $${Number(currentJob.salary_max).toLocaleString()}`
    : 'Not disclosed'

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Button variant="ghost" asChild className="-ml-2">
        <Link to="/jobs"><ArrowLeft className="h-4 w-4 mr-2" /> Back to Jobs</Link>
      </Button>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div>
              <CardTitle className="text-2xl">{currentJob.title}</CardTitle>
              <div className="flex items-center gap-1 text-muted-foreground mt-1">
                <Building2 className="h-4 w-4" />
                <span>{currentJob.company_name}</span>
              </div>
            </div>
            <Badge className="capitalize">{currentJob.job_type?.replace('_', ' ')}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { icon: MapPin, label: currentJob.location },
              { icon: DollarSign, label: salary },
              { icon: Clock, label: currentJob.experience_years > 0 ? `${currentJob.experience_years}+ yrs` : 'Any experience' },
              { icon: Users, label: `${currentJob.applications_count || 0} applicants` },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Icon className="h-4 w-4 text-primary shrink-0" />
                <span>{label}</span>
              </div>
            ))}
          </div>

          {currentJob.skills?.length > 0 && (
            <div>
              <h3 className="font-semibold text-sm mb-2">Required Skills</h3>
              <div className="flex flex-wrap gap-1.5">
                {currentJob.skills.map(s => (
                  <Badge key={s.id} variant="secondary" className="capitalize">{s.name}</Badge>
                ))}
              </div>
            </div>
          )}

          <Separator />

          <div>
            <h3 className="font-semibold mb-2">Job Description</h3>
            <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">{currentJob.description}</p>
          </div>

          <div className="flex items-center justify-between pt-2">
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              Posted {new Date(currentJob.created_at).toLocaleDateString()}
            </p>
            {isAuthenticated && user?.role === 'job_seeker' && (
              <Button onClick={() => setApplyOpen(true)}>
                <Send className="h-4 w-4 mr-2" /> Apply Now
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={applyOpen} onOpenChange={setApplyOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Apply to: {currentJob.title}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1">
              <Label>Resume (PDF) <span className="text-destructive">*</span></Label>
              <Input type="file" accept=".pdf" onChange={e => setApplyData(p => ({ ...p, resume: e.target.files?.[0] || null }))} />
              <p className="text-xs text-muted-foreground">AI will analyze your resume for match score</p>
            </div>
            <div className="space-y-1">
              <Label>Cover Letter (optional)</Label>
              <Textarea placeholder="Why are you a great fit?" value={applyData.cover_letter} onChange={e => setApplyData(p => ({ ...p, cover_letter: e.target.value }))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setApplyOpen(false)}>Cancel</Button>
            <Button onClick={handleApply} disabled={applyLoading}>
              {applyLoading ? 'Submitting...' : 'Submit Application'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
