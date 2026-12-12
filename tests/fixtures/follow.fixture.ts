import { TApiResponse } from '@/api/common/common.type'
import { TFollowEdge, TFollowList } from '@/api/follow/follow.types'

export const mockFollowEdge: TFollowEdge = {
  id: 'edge-1',
  followerId: 'user-1',
  followeeId: 'user-2',
  status: 'ACCEPTED',
  requestedAt: '2026-11-09T00:00:00.000Z',
  respondedAt: '2026-11-09T00:01:00.000Z',
  createdAt: '2026-11-09T00:00:00.000Z',
}

export const mockFollowActionAcceptResponse: TApiResponse<TFollowEdge> = {
  data: mockFollowEdge,
  message: 'Accepted',
}

export const mockFollowResponse: TApiResponse<TFollowEdge> = {
  data: mockFollowEdge,
  message: 'Followed',
}

export const mockFollowList: TFollowList = {
  data: [
    {
      id: 'user-1',
      name: 'Ada',
      image: null,
      followedAt: '2026-11-09T00:01:00.000Z',
    },
  ],
  total: 1,
  limit: 20,
  offset: 0,
}
