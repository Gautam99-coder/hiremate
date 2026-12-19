
import {
  useEffect,
  useState
} from 'react'

import api from '../services/api'
import AuthContext from './auth-context'

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sessionError, setSessionError] = useState('')

  const checkAuth = async () => {
    setLoading(true)
    setSessionError('')
    try {
      const { data } = await api.get('/auth/me')
      setUser(data.user)
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        setUser(null)
      } else {
        setSessionError('HireMate could not verify your session. Check your connection and try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { checkAuth() }, [])

  const register = async (userData) => {
    const { data } = await api.post('/auth/register', userData)
    return data
  }

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials)
    setUser(data.user)
    setSessionError('')
    return data
  }

  const logout = async () => {
    try {
      await api.post('/auth/logout')
    } finally {
      setUser(null)
    }
  }

  const updateProfile = async (profile) => {
    const { data } = await api.patch('/auth/me', profile)
    setUser(data.user)
    return data.user
  }

  const googleSignIn = async (credential, role) => {
    const { data } = await api.post('/auth/google', { credential, role })
    setUser(data.user)
    setSessionError('')
    return data
  }

  const uploadAvatar = async file => {
    const formData = new FormData()
    formData.append('avatar', file)
    const { data } = await api.post('/auth/avatar', formData)
    setUser(data.user)
    return data.user
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        sessionError,
        retrySession: checkAuth,
        register,
        login,
        logout,
        updateProfile,
        googleSignIn,
        uploadAvatar
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
