import React, { createContext, useContext, useState } from 'react'
import { authUsers } from '../data/dummyData'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null)
  const [usersList, setUsersList] = useState(authUsers)

  const login = (username, password, endpointRole) => {
    const matchedUser = usersList.find(
      (user) =>
        user.username.toLowerCase() === username.trim().toLowerCase() &&
        user.password === password &&
        (!endpointRole || user.role === endpointRole)
    )

    if (!matchedUser) {
      return null
    }

    setCurrentUser(matchedUser)
    return matchedUser.role
  }

  const addAdmin = (newAdminObject) => {
    if (currentUser && currentUser.role !== 'superadmin') {
      return false
    }

    const adminWithId = {
      id: newAdminObject.id || Date.now(),
      role: newAdminObject.role || 'depthead',
      ...newAdminObject,
    }

    setUsersList((prevList) => [...prevList, adminWithId])
    return true
  }

  const logout = () => setCurrentUser(null)

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        user: currentUser,
        setCurrentUser,
        usersList,
        setUsersList,
        login,
        logout,
        addAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export default AuthContext
