import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchJobs, deleteJob } from '@/store/slices/jobSlice'
import JobCard from '@/components/jobs/JobCard'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { Button } from '@/components/ui/button'
import { PlusCircle } from 'lucide-react'
import { toast } from 'sonner'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'

export default function MyJobsPage() {
  const dispatch = useDispatch()
  const { jobs, loading } = useSelector(state => state.jobs)

  useEffect(() => { dispatch(fetchJobs()) }, [dispatch])

  const handleDelete = async (jobId) => {
    const res = await dispatch(deleteJob(jobId))
    if (deleteJob.fulfilled.match(res)) toast.success('Job deleted')
    else toast.error('Delete failed')
  }

  if (loading) return <LoadingSpinner text="Loading jobs..." />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Job Postings</h1>
          <p className="text-muted-foreground">{jobs.length} job{jobs.length !== 1 ? 's' : ''} posted</p>
        </div>
        <Button asChild>
          <Link to="/recruiter/post-job"><PlusCircle className="h-4 w-4 mr-2" /> Post Job</Link>
        </Button>
      </div>

      {jobs.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <p className="text-lg">You haven't posted any jobs yet.</p>
          <Button className="mt-4" asChild><Link to="/recruiter/post-job">Post Your First Job</Link></Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {jobs.map(job => (
            <div key={job.id} className="relative">
              <JobCard job={job} showStatus />
              <div className="flex gap-2 mt-2">
                <Button variant="outline" size="sm" className="flex-1" asChild>
                  <Link to={`/recruiter/jobs/${job.id}/applicants`}>View Applicants ({job.applications_count || 0})</Link>
                </Button>
                <Button variant="outline" size="sm" className="flex-1" asChild>
                  <Link to={`/recruiter/jobs/${job.id}/edit`}>Edit</Link>
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm">Delete</Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Job</AlertDialogTitle>
                      <AlertDialogDescription>Delete "{job.title}"? This will also remove all applications.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDelete(job.id)} className="bg-destructive text-destructive-foreground">Delete</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
