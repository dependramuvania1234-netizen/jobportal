import { useEffect, useState } from 'react'
import api from '@/services/api'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { CheckCircle, XCircle, Eye } from 'lucide-react'
import { toast } from 'sonner'

const statusColors = { approved: 'default', pending: 'secondary', rejected: 'destructive' }

export default function AdminJobs() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('pending')
  const [rejectDialog, setRejectDialog] = useState(null)
  const [reason, setReason] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const params = {}
      if (statusFilter !== 'all') params.status = statusFilter
      const res = await api.get('/jobs/admin/all/', { params })
      setJobs(res.data.results || res.data)
    } catch { toast.error('Failed to load jobs') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [statusFilter])

  const handleAction = async (jobId, action, rejectReason = '') => {
    try {
      const res = await api.patch(`/jobs/admin/${jobId}/review/`, { action, reason: rejectReason })
      setJobs(prev => prev.map(j => j.id === jobId ? res.data : j))
      toast.success(`Job ${action}d successfully`)
      setRejectDialog(null)
      setReason('')
    } catch { toast.error('Action failed') }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Job Approvals</h1>
        <p className="text-muted-foreground">Review and approve or reject job postings</p>
      </div>

      <div className="flex gap-3">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" onClick={load}>Refresh</Button>
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Job</TableHead>
                <TableHead>Recruiter</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Posted</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {jobs.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No jobs found</TableCell></TableRow>
              ) : jobs.map(job => (
                <TableRow key={job.id}>
                  <TableCell>
                    <p className="font-medium text-sm">{job.title}</p>
                    <p className="text-xs text-muted-foreground">{job.company_name}</p>
                  </TableCell>
                  <TableCell className="text-sm">{job.recruiter_name}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize text-xs">{job.job_type?.replace('_', ' ')}</Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{job.location}</TableCell>
                  <TableCell>
                    <Badge variant={statusColors[job.status]} className="capitalize">{job.status}</Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(job.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      {job.status === 'pending' && (
                        <>
                          <Button size="sm" className="h-8" onClick={() => handleAction(job.id, 'approve')}>
                            <CheckCircle className="h-3.5 w-3.5 mr-1" /> Approve
                          </Button>
                          <Button variant="destructive" size="sm" className="h-8" onClick={() => setRejectDialog(job)}>
                            <XCircle className="h-3.5 w-3.5 mr-1" /> Reject
                          </Button>
                        </>
                      )}
                      {job.status !== 'pending' && (
                        <Button variant="outline" size="sm" className="h-8" onClick={() => handleAction(job.id, job.status === 'approved' ? 'reject' : 'approve')}>
                          {job.status === 'approved' ? 'Revoke' : 'Approve'}
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={!!rejectDialog} onOpenChange={() => { setRejectDialog(null); setReason('') }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Job Posting</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Rejecting: <strong>{rejectDialog?.title}</strong></p>
            <div className="space-y-1">
              <Label>Rejection Reason (optional)</Label>
              <Textarea placeholder="Explain why this job is being rejected..." value={reason} onChange={e => setReason(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setRejectDialog(null); setReason('') }}>Cancel</Button>
            <Button variant="destructive" onClick={() => handleAction(rejectDialog.id, 'reject', reason)}>Reject Job</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
