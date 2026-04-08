import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchJobs, applyToJob } from '@/store/slices/jobSlice'
import JobCard from '@/components/jobs/JobCard'
import JobFilter from '@/components/jobs/JobFilter'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/components/ui/pagination'
import { Briefcase } from 'lucide-react'
import { toast } from 'sonner'

export default function BrowseJobsPage() {
  const dispatch = useDispatch()
  const { jobs, loading, total } = useSelector(state => state.jobs)
  const [applyDialog, setApplyDialog] = useState(null)
  const [applyData, setApplyData] = useState({ cover_letter: '', resume: null })
  const [applyLoading, setApplyLoading] = useState(false)
  const [activeFilters, setActiveFilters] = useState({})
  const [page, setPage] = useState(1)

  useEffect(() => {
    dispatch(fetchJobs({ ...activeFilters, page }))
  }, [dispatch, activeFilters, page])

  const handleFilter = (filters) => {
    setActiveFilters(filters)
    setPage(1)
  }

  const handleApply = async () => {
    if (!applyData.resume) { toast.error('Please upload your resume'); return }
    setApplyLoading(true)
    const formData = new FormData()
    formData.append('cover_letter', applyData.cover_letter)
    formData.append('resume', applyData.resume)
    const res = await dispatch(applyToJob({ id: applyDialog.id, formData }))
    setApplyLoading(false)
    if (applyToJob.fulfilled.match(res)) {
      toast.success('Application submitted successfully!')
      setApplyDialog(null)
      setApplyData({ cover_letter: '', resume: null })
    } else {
      toast.error(res.payload?.detail || 'Application failed')
    }
  }

  const totalPages = Math.ceil(total / 10)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Browse Jobs</h1>
        <p className="text-muted-foreground">{total} job{total !== 1 ? 's' : ''} available</p>
      </div>

      <JobFilter onFilter={handleFilter} loading={loading} />

      {loading ? <LoadingSpinner text="Searching jobs..." /> : (
        <>
          {jobs.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Briefcase className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="text-lg">No jobs found</p>
              <p className="text-sm">Try different filters or check back later</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {jobs.map(job => (
                <JobCard key={job.id} job={job} onApply={setApplyDialog} />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious onClick={() => setPage(p => Math.max(1, p - 1))} className={page === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'} />
                </PaginationItem>
                {(() => {
                  const startPage = Math.max(1, page - 2);
                  const endPage = Math.min(totalPages, page + 2);
                  return Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i).map(p => (
                    <PaginationItem key={p}>
                      <PaginationLink isActive={p === page} onClick={() => setPage(p)} className="cursor-pointer">{p}</PaginationLink>
                    </PaginationItem>
                  ));
                })()}
                <PaginationItem>
                  <PaginationNext onClick={() => setPage(p => Math.min(totalPages, p + 1))} className={page === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'} />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </>
      )}

      {/* Apply Dialog */}
      <Dialog open={!!applyDialog} onOpenChange={() => { setApplyDialog(null); setApplyData({ cover_letter: '', resume: null }) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Apply to: {applyDialog?.title}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1">
              <Label>Resume (PDF) <span className="text-destructive">*</span></Label>
              <Input
                type="file"
                accept=".pdf"
                onChange={e => {
                  const file = e.target.files?.[0];
                  if (file && !file.type.includes('pdf')) {
                    toast.error('Only PDF files are allowed');
                    e.target.value = '';
                    return;
                  }
                  setApplyData(p => ({ ...p, resume: file || null }));
                }}
              />
              <p className="text-xs text-muted-foreground">AI will analyze your resume for skill matching</p>
            </div>
            <div className="space-y-1">
              <Label>Cover Letter (optional)</Label>
              <Textarea
                placeholder="Tell us why you're a great fit..."
                value={applyData.cover_letter}
                onChange={e => setApplyData(p => ({ ...p, cover_letter: e.target.value }))}
                className="min-h-24"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setApplyDialog(null)}>Cancel</Button>
            <Button onClick={handleApply} disabled={applyLoading}>
              {applyLoading ? 'Submitting...' : 'Submit Application'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
