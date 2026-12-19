import { useContext } from 'react'
import AuthContext from './authContextInstance'

export default function useAuth() {
  return useContext(AuthContext)
}
