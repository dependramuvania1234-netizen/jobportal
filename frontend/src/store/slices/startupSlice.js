import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '@/services/api'

export const fetchIdeas = createAsyncThunk('startups/fetchAll', async (params = {}, { rejectWithValue }) => {
  try {
    const res = await api.get('/startups/', { params })
    return res.data
  } catch (err) {
    return rejectWithValue(err.response?.data)
  }
})

export const fetchIdeaById = createAsyncThunk('startups/fetchOne', async (id, { rejectWithValue }) => {
  try {
    const res = await api.get(`/startups/${id}/`)
    return res.data
  } catch (err) {
    return rejectWithValue(err.response?.data)
  }
})

export const createIdea = createAsyncThunk('startups/create', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/startups/', data)
    return res.data
  } catch (err) {
    return rejectWithValue(err.response?.data)
  }
})

export const voteOnIdea = createAsyncThunk('startups/vote', async ({ id, vote_type }, { rejectWithValue }) => {
  try {
    const res = await api.post(`/startups/${id}/vote/`, { vote_type })
    return { id, ...res.data }
  } catch (err) {
    return rejectWithValue(err.response?.data)
  }
})

export const toggleBookmark = createAsyncThunk('startups/bookmark', async (id, { rejectWithValue }) => {
  try {
    const res = await api.post(`/startups/${id}/bookmark/`)
    return { id, ...res.data }
  } catch (err) {
    return rejectWithValue(err.response?.data)
  }
})

export const fetchTopIdeas = createAsyncThunk('startups/top', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/startups/top/')
    return res.data
  } catch (err) {
    return rejectWithValue(err.response?.data)
  }
})

export const fetchComments = createAsyncThunk('startups/comments', async (id, { rejectWithValue }) => {
  try {
    const res = await api.get(`/startups/${id}/comments/`)
    return res.data
  } catch (err) {
    return rejectWithValue(err.response?.data)
  }
})

export const addComment = createAsyncThunk('startups/addComment', async ({ id, text }, { rejectWithValue }) => {
  try {
    const res = await api.post(`/startups/${id}/comment/`, { text })
    return res.data
  } catch (err) {
    return rejectWithValue(err.response?.data)
  }
})

export const fetchIdeaInsights = createAsyncThunk('startups/insights', async (id, { rejectWithValue }) => {
  try {
    const res = await api.post('/ai/idea-insights/', { idea_id: id })
    return res.data
  } catch (err) {
    return rejectWithValue(err.response?.data)
  }
})

const startupSlice = createSlice({
  name: 'startups',
  initialState: {
    ideas: [],
    currentIdea: null,
    topIdeas: [],
    comments: [],
    insights: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearStartupError: (state) => { state.error = null },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchIdeas.pending, (state) => { state.loading = true })
      .addCase(fetchIdeas.fulfilled, (state, action) => {
        state.loading = false
        state.ideas = action.payload.results || action.payload
      })
      .addCase(fetchIdeas.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(fetchIdeaById.fulfilled, (state, action) => { state.currentIdea = action.payload })
      .addCase(createIdea.fulfilled, (state, action) => {
        state.ideas = [action.payload, ...state.ideas]
      })
      .addCase(voteOnIdea.fulfilled, (state, action) => {
        state.ideas = state.ideas.map(idea =>
          idea.id === action.payload.id
            ? { ...idea, upvote_count: action.payload.upvote_count, downvote_count: action.payload.downvote_count, total_votes: action.payload.total_votes, user_vote: action.payload.user_vote }
            : idea
        )
        if (state.currentIdea?.id === action.payload.id) {
          state.currentIdea = { ...state.currentIdea, ...action.payload }
        }
      })
      .addCase(toggleBookmark.fulfilled, (state, action) => {
        state.ideas = state.ideas.map(idea =>
          idea.id === action.payload.id ? { ...idea, is_bookmarked: action.payload.is_bookmarked } : idea
        )
      })
      .addCase(fetchTopIdeas.fulfilled, (state, action) => { state.topIdeas = action.payload })
      .addCase(fetchComments.fulfilled, (state, action) => { state.comments = action.payload })
      .addCase(addComment.fulfilled, (state, action) => {
        state.comments = [action.payload, ...state.comments]
      })
      .addCase(fetchIdeaInsights.fulfilled, (state, action) => {
        state.insights = action.payload
      })
      .addCase(fetchIdeaInsights.rejected, (state) => {
        state.insights = null
      })
  },
})

export const { clearStartupError } = startupSlice.actions
export default startupSlice.reducer
