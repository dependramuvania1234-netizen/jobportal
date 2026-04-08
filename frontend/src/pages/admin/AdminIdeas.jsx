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
import { CheckCircle, XCircle, Trash2, Flag } from 'lucide-react'
import { toast } from 'sonner'
import { Switch } from '@/components/ui/switch'

const statusColors = { approved: 'default', pending: 'secondary', rejected: 'destructive' }

export default function AdminIdeas() {
  const [ideas, setIdeas] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('pending')
  const [flaggedOnly, setFlaggedOnly] = useState(false)
  const [rejectDialog, setRejectDialog] = useState(null)
  const [reason, setReason] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const params = {}
      if (statusFilter !== 'all') params.status = statusFilter
      if (flaggedOnly) params.flagged = 'true'
      const res = await api.get('/startups/admin/all/', { params })
      setIdeas(res.data.results || res.data)
    } catch { toast.error('Failed to load ideas') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [statusFilter, flaggedOnly])

  const handleAction = async (ideaId, action, rejectReason = '') => {
    try {
      const res = await api.patch(`/startups/admin/${ideaId}/review/`, { action, reason: rejectReason })
      if (action === 'remove') {
        setIdeas(prev => prev.filter(i => i.id !== ideaId))
      } else {
        setIdeas(prev => prev.map(i => i.id === ideaId ? res.data : i))
      }
      toast.success(`Idea ${action}d successfully`)
      setRejectDialog(null)
      setReason('')
    } catch { toast.error('Action failed') }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Idea Approvals</h1>
        <p className="text-muted-foreground">Review and moderate startup ideas</p>
      </div>

      <div className="flex flex-wrap gap-3 items-center">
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
        <div className="flex items-center gap-2">
          <Switch checked={flaggedOnly} onCheckedChange={setFlaggedOnly} id="flagged" />
          <Label htmlFor="flagged" className="text-sm flex items-center gap-1">
            <Flag className="h-3.5 w-3.5 text-destructive" /> Flagged only
          </Label>
        </div>
        <Button variant="outline" onClick={load}>Refresh</Button>
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Idea</TableHead>
                <TableHead>Submitter</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Votes</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ideas.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No ideas found</TableCell></TableRow>
              ) : ideas.map(idea => (
                <TableRow key={idea.id} className={idea.is_flagged ? 'bg-destructive/5' : ''}>
                  <TableCell>
                    <div>
                      <p className="font-medium text-sm">{idea.title}</p>
                      <p className="text-xs text-muted-foreground line-clamp-1">{idea.problem_statement}</p>
                      {idea.is_flagged && <Badge variant="destructive" className="text-xs mt-0.5"><Flag className="h-2.5 w-2.5 mr-0.5" />Reported</Badge>}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">{idea.submitter_name}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize text-xs">{idea.category?.replace('_', '/')}</Badge>
                  </TableCell>
                  <TableCell className="text-sm">
                    <span className="text-green-600">+{idea.upvote_count}</span> / <span className="text-red-500">-{idea.downvote_count}</span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusColors[idea.status]} className="capitalize">{idea.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      {idea.status === 'pending' && (
                        <>
                          <Button size="sm" className="h-8" onClick={() => handleAction(idea.id, 'approve')}>
                            <CheckCircle className="h-3.5 w-3.5 mr-1" /> Approve
                          </Button>
                          <Button variant="destructive" size="sm" className="h-8" onClick={() => setRejectDialog(idea)}>
                            <XCircle className="h-3.5 w-3.5 mr-1" /> Reject
                          </Button>
                        </>
                      )}
                      <Button variant="outline" size="sm" className="h-8 text-destructive hover:text-destructive" onClick={() => handleAction(idea.id, 'remove')}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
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
          <DialogHeader><DialogTitle>Reject Idea</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Rejecting: <strong>{rejectDialog?.title}</strong></p>
            <div className="space-y-1">
              <Label>Rejection Reason (optional)</Label>
              <Textarea placeholder="Explain why..." value={reason} onChange={e => setReason(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setRejectDialog(null); setReason('') }}>Cancel</Button>
            <Button variant="destructive" onClick={() => handleAction(rejectDialog.id, 'reject', reason)}>Reject</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
