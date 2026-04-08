import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Search, X } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

const JOB_TYPES = [
  { value: 'full_time', label: 'Full Time' },
  { value: 'part_time', label: 'Part Time' },
  { value: 'contract', label: 'Contract' },
  { value: 'internship', label: 'Internship' },
  { value: 'remote', label: 'Remote' },
  { value: 'freelance', label: 'Freelance' },
]

export default function JobFilter({ onFilter, loading }) {
  const [filters, setFilters] = useState({
    search: '', location: '', job_type: '', skill: '', salary_min: '', salary_max: '',
  })

  const set = (key, val) => setFilters(prev => ({ ...prev, [key]: val }))

  const handleSearch = () => {
    const params = {}
    Object.entries(filters).forEach(([k, v]) => { if (v) params[k] = v })
    onFilter(params)
  }

  const handleClear = () => {
    setFilters({ search: '', location: '', job_type: '', skill: '', salary_min: '', salary_max: '' })
    onFilter({})
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-2 lg:col-span-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search jobs, companies..."
                value={filters.search}
                onChange={e => set('search', e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                className="pl-9"
              />
            </div>
          </div>

          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">Location</Label>
            <Input placeholder="City or remote" value={filters.location} onChange={e => set('location', e.target.value)} />
          </div>

          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">Job Type</Label>
            <Select value={filters.job_type} onValueChange={v => set('job_type', v === 'all' ? '' : v)}>
              <SelectTrigger>
                <SelectValue placeholder="All types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                {JOB_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">Skill</Label>
            <Input placeholder="e.g. Python, React" value={filters.skill} onChange={e => set('skill', e.target.value)} />
          </div>

          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">Min Salary ($)</Label>
            <Input type="number" placeholder="0" value={filters.salary_min} onChange={e => set('salary_min', e.target.value)} />
          </div>

          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">Max Salary ($)</Label>
            <Input type="number" placeholder="Any" value={filters.salary_max} onChange={e => set('salary_max', e.target.value)} />
          </div>

          <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-1">
            <Button onClick={handleSearch} disabled={loading} className="flex-1">
              <Search className="h-4 w-4 mr-2" /> Search
            </Button>
            <Button variant="outline" onClick={handleClear} size="icon">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
