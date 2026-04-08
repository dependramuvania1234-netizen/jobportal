import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { registerUser, clearError } from '@/store/slices/authSlice'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Briefcase, User, Building2, AlertCircle, Eye, EyeOff } from 'lucide-react'
import { toast } from 'sonner'

export default function RegisterPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading, error } = useSelector(state => state.auth)
  const [showPass, setShowPass] = useState(false)
  const [form, setForm] = useState({
    username: '', email: '', password: '', password2: '',
    first_name: '', last_name: '', role: 'job_seeker', phone: '', company_name: '',
  })

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handleSubmit = async (e) => {
    console.log('register submit triggered')
    e.preventDefault()
    dispatch(clearError())
    if (form.password !== form.password2) { toast.error('Passwords do not match'); return }
    const res = await dispatch(registerUser(form))
    if (registerUser.fulfilled.match(res)) {
      toast.success('Account created successfully!')
      navigate(res.payload.role === 'recruiter' ? '/recruiter' : '/dashboard', { replace: true })
    }
  }

  const errFields = error && typeof error === 'object' ? Object.entries(error) : []

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-muted/30 to-background p-4">
      <div className="w-full max-w-lg">
        <div className="flex justify-center mb-8">
          <div className="flex items-center gap-2">
            <Briefcase className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold">JobHub</span>
          </div>
        </div>

        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Create Account</CardTitle>
            <CardDescription>Join our platform to find jobs or hire talent</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {errFields.length > 0 && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    {errFields.map(([k, v]) => <div key={k}><strong className="capitalize">{k}:</strong> {Array.isArray(v) ? v[0] : v}</div>)}
                  </AlertDescription>
                </Alert>
              )}

              {/* Role Selection */}
              <div className="space-y-2">
                <Label>I am a</Label>
                <RadioGroup value={form.role} onValueChange={v => set('role', v)} className="grid grid-cols-2 gap-3">
                  {[
                    { value: 'job_seeker', label: 'Job Seeker', icon: User },
                    { value: 'recruiter', label: 'Recruiter', icon: Building2 },
                  ].map(({ value, label, icon: Icon }) => (
                    <Label
                      key={value}
                      htmlFor={value}
                      className={`flex items-center gap-2 border rounded-lg p-3 cursor-pointer transition-colors ${form.role === value ? 'border-primary bg-primary/5' : 'hover:bg-muted'}`}
                    >
                      <RadioGroupItem value={value} id={value} />
                      <Icon className="h-4 w-4" />
                      {label}
                    </Label>
                  ))}
                </RadioGroup>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>First Name</Label>
                  <Input placeholder="John" value={form.first_name} onChange={e => set('first_name', e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label>Last Name</Label>
                  <Input placeholder="Doe" value={form.last_name} onChange={e => set('last_name', e.target.value)} />
                </div>
              </div>

              <div className="space-y-1">
                <Label>Username <span className="text-destructive">*</span></Label>
                <Input placeholder="johndoe" value={form.username} onChange={e => set('username', e.target.value)} required />
              </div>

              <div className="space-y-1">
                <Label>Email <span className="text-destructive">*</span></Label>
                <Input type="email" placeholder="john@example.com" value={form.email} onChange={e => set('email', e.target.value)} required />
              </div>

              {form.role === 'recruiter' && (
                <div className="space-y-1">
                  <Label>Company Name</Label>
                  <Input placeholder="Acme Corp" value={form.company_name} onChange={e => set('company_name', e.target.value)} />
                </div>
              )}

              <div className="space-y-1">
                <Label>Password <span className="text-destructive">*</span></Label>
                <div className="relative">
                  <Input
                    type={showPass ? 'text' : 'password'}
                    placeholder="Min 6 characters"
                    value={form.password}
                    onChange={e => set('password', e.target.value)}
                    required
                  />
                  <Button type="button" variant="ghost" size="icon" className="absolute right-0 top-0 h-full px-3" onClick={() => setShowPass(p => !p)}>
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <div className="space-y-1">
                <Label>Confirm Password <span className="text-destructive">*</span></Label>
                <Input
                  type="password"
                  placeholder="Repeat password"
                  value={form.password2}
                  onChange={e => set('password2', e.target.value)}
                  required
                />
              </div>

              <Button type="submit" onClick={handleSubmit} className="w-full" disabled={loading}>
                {loading ? 'Creating account...' : 'Create Account'}
              </Button>
            </form>

            <div className="mt-4 text-center text-sm text-muted-foreground">
              Already have an account?{' '}
              <Link to="/login" className="text-primary hover:underline font-medium">Sign in</Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
