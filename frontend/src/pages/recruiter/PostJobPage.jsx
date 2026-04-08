import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { createJob } from '@/store/slices/jobSlice'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { X, Plus, AlertCircle, Send } from 'lucide-react'
import { toast } from 'sonner'

const JOB_TYPES = [
  { value: 'full_time', label: 'Full Time' },
  { value: 'part_time', label: 'Part Time' },
  { value: 'contract', label: 'Contract' },
  { value: 'internship', label: 'Internship' },
  { value: 'remote', label: 'Remote' },
  { value: 'freelance', label: 'Freelance' },
]

export default function PostJobPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [skillInput, setSkillInput] = useState('')
  const [form, setForm] = useState({
    title: '', company_name: '', description: '', location: '',
    job_type: 'full_time', salary_min: '', salary_max: '',
    experience_years: 0, skill_names: [],
  })

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const addSkill = () => {
    const s = skillInput.trim().toLowerCase()
    if (s && !form.skill_names.includes(s)) {
      set('skill_names', [...form.skill_names, s])
    }
    setSkillInput('')
  }

  const removeSkill = (s) => set('skill_names', form.skill_names.filter(sk => sk !== s))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title || !form.description || !form.location) {
      setError('Please fill all required fields.')
      return
    }
    setLoading(true)
    setError(null)
    const payload = { ...form }
    if (!payload.salary_min) delete payload.salary_min
    if (!payload.salary_max) delete payload.salary_max
    const res = await dispatch(createJob(payload))
    setLoading(false)
    if (createJob.fulfilled.match(res)) {
      toast.success('Job posted! Pending admin approval.')
      navigate('/recruiter/jobs')
    } else {
      setError('Failed to post job. Please try again.')
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Post a New Job</h1>
        <p className="text-muted-foreground">Fill in the details below. Job will be reviewed by admin before going live.</p>
      </div>

      <Card>
        <CardHeader><CardTitle>Job Details</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>Job Title <span className="text-destructive">*</span></Label>
                <Input placeholder="e.g. Senior React Developer" value={form.title} onChange={e => set('title', e.target.value)} required />
              </div>
              <div className="space-y-1">
                <Label>Company Name <span className="text-destructive">*</span></Label>
                <Input placeholder="Your company" value={form.company_name} onChange={e => set('company_name', e.target.value)} required />
              </div>
            </div>

            <div className="space-y-1">
              <Label>Job Description <span className="text-destructive">*</span></Label>
              <Textarea placeholder="Describe the role, responsibilities, and requirements..." value={form.description} onChange={e => set('description', e.target.value)} className="min-h-28" required />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>Location <span className="text-destructive">*</span></Label>
                <Input placeholder="City, Country or Remote" value={form.location} onChange={e => set('location', e.target.value)} required />
              </div>
              <div className="space-y-1">
                <Label>Job Type</Label>
                <Select value={form.job_type} onValueChange={v => set('job_type', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {JOB_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <Label>Min Salary ($)</Label>
                <Input type="number" placeholder="50000" value={form.salary_min} onChange={e => set('salary_min', e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Max Salary ($)</Label>
                <Input type="number" placeholder="100000" value={form.salary_max} onChange={e => set('salary_max', e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Experience (years)</Label>
                <Input type="number" min="0" max="30" value={form.experience_years} onChange={e => set('experience_years', parseInt(e.target.value) || 0)} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Required Skills</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Add a skill (e.g. Python)"
                  value={skillInput}
                  onChange={e => setSkillInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill() } }}
                />
                <Button type="button" variant="outline" onClick={addSkill}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {form.skill_names.map(s => (
                  <Badge key={s} variant="secondary" className="capitalize">
                    {s}
                    <button type="button" onClick={() => removeSkill(s)} className="ml-1 hover:text-destructive">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={loading} className="flex-1">
                <Send className="h-4 w-4 mr-2" />
                {loading ? 'Submitting...' : 'Submit for Review'}
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
