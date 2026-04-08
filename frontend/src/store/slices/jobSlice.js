import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '@/services/api'

export const fetchJobs = createAsyncThunk('jobs/fetchAll', async (params = {}, { rejectWithValue }) => {
  try {
    const res = await api.get('/jobs/', { params })
    return res.data
  } catch (err) {
    return rejectWithValue(err.response?.data)
  }
})

export const fetchJobById = createAsyncThunk('jobs/fetchOne', async (id, { rejectWithValue }) => {
  try {
    const res = await api.get(`/jobs/${id}/`)
    return res.data
  } catch (err) {
    return rejectWithValue(err.response?.data)
  }
})

export const createJob = createAsyncThunk('jobs/create', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/jobs/', data)
    return res.data
  } catch (err) {
    return rejectWithValue(err.response?.data)
  }
})

export const updateJob = createAsyncThunk('jobs/update', async ({ id, data }, { rejectWithValue }) => {
  try {
    const res = await api.put(`/jobs/${id}/`, data)
    return res.data
  } catch (err) {
    return rejectWithValue(err.response?.data)
  }
})

export const deleteJob = createAsyncThunk('jobs/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/jobs/${id}/`)
    return id
  } catch (err) {
    return rejectWithValue(err.response?.data)
  }
})

export const applyToJob = createAsyncThunk('jobs/apply', async ({ id, formData }, { rejectWithValue }) => {
  try {
    const res = await api.post(`/jobs/${id}/apply/`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data
  } catch (err) {
    return rejectWithValue(err.response?.data)
  }
})

export const fetchMyApplications = createAsyncThunk('jobs/myApplications', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/jobs/applications/mine/')
    return res.data
  } catch (err) {
    return rejectWithValue(err.response?.data)
  }
})

export const fetchRecommendedJobs = createAsyncThunk('jobs/recommended', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/jobs/recommended/')
    return res.data
  } catch (err) {
    return rejectWithValue(err.response?.data)
  }
})

export const fetchJobApplicants = createAsyncThunk('jobs/applicants', async (jobId, { rejectWithValue }) => {
  try {
    const res = await api.get(`/jobs/${jobId}/applicants/`)
    return { jobId, data: res.data }
  } catch (err) {
    return rejectWithValue(err.response?.data)
  }
})

const jobSlice = createSlice({
  name: 'jobs',
  initialState: {
    jobs: [],
    currentJob: null,
    myApplications: [],
    recommendedJobs: [],
    applicants: [],
    total: 0,
    loading: false,
    error: null,
  },
  reducers: {
    clearJobError: (state) => { state.error = null },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchJobs.pending, (state) => { state.loading = true })
      .addCase(fetchJobs.fulfilled, (state, action) => {
        state.loading = false
        const data = action.payload
        state.jobs = data.results || data
        state.total = data.count || (data.results ? data.results.length : data.length)
      })
      .addCase(fetchJobs.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(fetchJobById.fulfilled, (state, action) => { state.currentJob = action.payload })
      .addCase(createJob.fulfilled, (state, action) => {
        state.jobs = [action.payload, ...state.jobs]
      })
      .addCase(updateJob.fulfilled, (state, action) => {
        state.jobs = state.jobs.map(j => j.id === action.payload.id ? action.payload : j)
        state.currentJob = action.payload
      })
      .addCase(deleteJob.fulfilled, (state, action) => {
        state.jobs = state.jobs.filter(j => j.id !== action.payload)
      })
      .addCase(fetchMyApplications.fulfilled, (state, action) => {
        state.myApplications = action.payload.results || action.payload
      })
      .addCase(fetchRecommendedJobs.fulfilled, (state, action) => {
        state.recommendedJobs = action.payload
      })
      .addCase(fetchJobApplicants.fulfilled, (state, action) => {
        state.applicants = action.payload.data.results || action.payload.data
      })
  },
})

export const { clearJobError } = jobSlice.actions
export default jobSlice.reducer
