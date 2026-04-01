import { Navigate } from 'react-router-dom'

/** Eski rota: müşteri omurgasına yönlendirilir. */
export function Companies() {
  return <Navigate to="/musteriler" replace />
}
