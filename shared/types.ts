export interface ProjectSummary {
  id: number
  title: string
  slug: string
  description: string
  imageKey: string | null
  imageUrl: string | null
  repoUrl: string | null
  demoUrl: string | null
  avgRating: number
  reviewCount: number
  createdAt: string
}

export interface ReviewSummary {
  id: number
  userId: number
  rating: number
  comment: string
  createdAt: string
  username: string
  avatarUrl: string | null
}

export interface ProjectDetail extends ProjectSummary {
  reviews: ReviewSummary[]
}

export interface AuthUserSummary {
  id: number
  provider: 'github' | 'gitlab'
  username: string
  avatarUrl: string | null
  isOwner: boolean
}
