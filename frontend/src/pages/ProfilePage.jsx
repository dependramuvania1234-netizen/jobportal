import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setUser } from '@/store/slices/authSlice'
import api from '@/services/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { User, Save } from 'lucide-react'
import { toast } from 'sonner'

const roleBadge = { admin: 'destructive', recruiter: 'default', job_seeker: 'secondary' }
const roleLabel = { admin: 'Admin', recruiter: 'Recruiter', job_seeker: 'Job Seeker' }

export default function ProfilePage() {
  const dispatch = useDispatch()
  const { user } = useSelector(state => state.auth)
  const [form, setForm] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
    company_name: user?.company_name || '',
  })
  const [resumeFile, setResumeFile] = useState(null)
  const [loading, setLoading] = useState(false)

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handleSave = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      let payload = form
      if (resumeFile) {
        const fd = new FormData()
        Object.entries(form).forEach(([k,v]) => fd.append(k, v))
        fd.append('resume', resumeFile)
        payload = fd
      }
      const res = await api.patch('/auth/me/', payload, resumeFile ? { headers: { 'Content-Type': 'multipart/form-data' } } : {})
      dispatch(setUser(res.data))
      localStorage.setItem('user', JSON.stringify(res.data))
      toast.success('Profile updated!')
    } catch { toast.error('Update failed') }
    finally { setLoading(false) }
  }

  const initials = `${user?.first_name?.[0] || ''}${user?.last_name?.[0] || ''}` || user?.username?.[0]?.toUpperCase()

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Profile</h1>
        <p className="text-muted-foreground">Manage your account settings</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="text-xl bg-primary text-primary-foreground">{initials}</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle>{user?.first_name} {user?.last_name}</CardTitle>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
              <Badge variant={roleBadge[user?.role]} className="mt-1">{roleLabel[user?.role]}</Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>First Name</Label>
                <Input value={form.first_name} onChange={e => set('first_name', e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Last Name</Label>
                <Input value={form.last_name} onChange={e => set('last_name', e.target.value)} />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Phone</Label>
              <Input placeholder="+1 234 567 8900" value={form.phone} onChange={e => set('phone', e.target.value)} />
            </div>
            {user?.role === 'recruiter' && (
              <div className="space-y-1">
                <Label>Company Name</Label>
                <Input value={form.company_name} onChange={e => set('company_name', e.target.value)} />
              </div>
            )}
            {user?.role === 'job_seeker' && (
              <div className="space-y-1">
                <Label>Resume (PDF)</Label>
                <Input type="file" accept="application/pdf" onChange={e => setResumeFile(e.target.files[0])} />
                {user?.resume_url && (
                  <a href={user.resume_url} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 underline">
                    View current resume
                  </a>
                )}
              </div>
            )}
            <div className="space-y-1">
              <Label>Bio</Label>
              <Textarea placeholder="Tell us about yourself..." value={form.bio} onChange={e => set('bio', e.target.value)} />
            </div>
            <Button type="submit" disabled={loading}>
              <Save className="h-4 w-4 mr-2" />
              {loading ? 'Saving...' : 'Save Changes'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
