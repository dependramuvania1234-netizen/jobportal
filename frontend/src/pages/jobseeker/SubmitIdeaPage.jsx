import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { createIdea } from '@/store/slices/startupSlice'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AlertCircle, Lightbulb, Send } from 'lucide-react'
import { toast } from 'sonner'

const CATEGORIES = [
  { value: 'fintech', label: 'FinTech' },
  { value: 'healthtech', label: 'HealthTech' },
  { value: 'edtech', label: 'EdTech' },
  { value: 'ecommerce', label: 'E-Commerce' },
  { value: 'saas', label: 'SaaS' },
  { value: 'ai_ml', label: 'AI/ML' },
  { value: 'social', label: 'Social' },
  { value: 'mobility', label: 'Mobility' },
  { value: 'agriculture', label: 'Agriculture' },
  { value: 'other', label: 'Other' },
]

export default function SubmitIdeaPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [form, setForm] = useState({
    title: '', problem_statement: '', proposed_solution: '',
    target_audience: '', category: 'other',
  })

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title || !form.problem_statement || !form.proposed_solution) {
      setError('Please fill all required fields.')
      return
    }
    setLoading(true)
    setError(null)
    const res = await dispatch(createIdea(form))
    setLoading(false)
    if (createIdea.fulfilled.match(res)) {
      toast.success('Idea submitted! Pending admin approval.')
      navigate('/ideas')
    } else {
      setError('Failed to submit idea. Please try again.')
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Submit a Startup Idea</h1>
        <p className="text-muted-foreground">Share your innovative startup idea with the community. It will be reviewed by admin before going live.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-primary" />
            Idea Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-1">
              <Label>Idea Title <span className="text-destructive">*</span></Label>
              <Input placeholder="e.g. AI-Powered Personal Finance Coach" value={form.title} onChange={e => set('title', e.target.value)} required />
            </div>

            <div className="space-y-1">
              <Label>Problem Statement <span className="text-destructive">*</span></Label>
              <Textarea
                placeholder="What problem does this solve? Be specific about the pain point..."
                value={form.problem_statement}
                onChange={e => set('problem_statement', e.target.value)}
                className="min-h-24"
                required
              />
            </div>

            <div className="space-y-1">
              <Label>Proposed Solution <span className="text-destructive">*</span></Label>
              <Textarea
                placeholder="How does your idea solve the problem? Describe your approach..."
                value={form.proposed_solution}
                onChange={e => set('proposed_solution', e.target.value)}
                className="min-h-24"
                required
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>Target Audience</Label>
                <Input placeholder="e.g. Young professionals aged 22-35" value={form.target_audience} onChange={e => set('target_audience', e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Category</Label>
                <Select value={form.category} onValueChange={v => set('category', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={loading} className="flex-1">
                <Send className="h-4 w-4 mr-2" />
                {loading ? 'Submitting...' : 'Submit Idea'}
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
