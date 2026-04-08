import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchIdeas, fetchTopIdeas } from '@/store/slices/startupSlice'
import IdeaCard from '@/components/startups/IdeaCard'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PlusCircle, Search, TrendingUp, Lightbulb } from 'lucide-react'

const CATEGORIES = [
  { value: 'all', label: 'All Categories' },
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

export default function StartupIdeasPage() {
  const dispatch = useDispatch()
  const { ideas, topIdeas, loading } = useSelector(state => state.startups)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')

  const load = () => {
    const params = {}
    if (search) params.search = search
    if (category !== 'all') params.category = category
    dispatch(fetchIdeas(params))
  }

  useEffect(() => { load(); dispatch(fetchTopIdeas()) }, [])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Startup Ideas</h1>
          <p className="text-muted-foreground">Discover, vote, and share innovative startup ideas</p>
        </div>
        <Button asChild>
          <Link to="/ideas/submit"><PlusCircle className="h-4 w-4 mr-2" /> Submit Idea</Link>
        </Button>
      </div>

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all"><Lightbulb className="h-4 w-4 mr-1.5" /> All Ideas</TabsTrigger>
          <TabsTrigger value="top"><TrendingUp className="h-4 w-4 mr-1.5" /> Most Voted</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4 mt-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search ideas..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && load()}
                className="pl-9"
              />
            </div>
            <Select value={category} onValueChange={v => { setCategory(v); }}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
              </SelectContent>
            </Select>
            <Button onClick={load}>Search</Button>
          </div>

          {loading ? <LoadingSpinner /> : (
            ideas.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                <Lightbulb className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p>No ideas found. Be the first to share yours!</p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {ideas.map(idea => <IdeaCard key={idea.id} idea={idea} />)}
              </div>
            )
          )}
        </TabsContent>

        <TabsContent value="top" className="mt-4">
          {topIdeas.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <TrendingUp className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p>No voted ideas yet</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {topIdeas.map((idea, idx) => (
                <div key={idea.id} className="relative">
                  {idx < 3 && (
                    <div className="absolute -top-2 -left-2 z-10 h-7 w-7 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center shadow">
                      #{idx + 1}
                    </div>
                  )}
                  <IdeaCard idea={idea} />
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
