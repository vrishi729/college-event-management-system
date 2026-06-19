// src/api/axios.js
// Configured axios instance — auto-attaches JWT token to every request

import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8000',
})

// Before every request, grab the token from localStorage and add it
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// If the server returns 401 (token expired/invalid), log the user out
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api
