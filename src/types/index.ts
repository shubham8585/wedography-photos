export type UserRole = "PHOTOGRAPHER" | "GUEST" | "ADMIN"

export interface AuthUser {
  userId: string
  role: UserRole
}

export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
}
