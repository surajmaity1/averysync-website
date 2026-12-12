import { describe, expect, it, vi, beforeEach } from 'vitest'
import { FollowApi } from '@/api/follow/follow.api'
import { axiosAPIClient } from '@/libs/axios-api-client'
import {
  mockFollowActionAcceptResponse,
  mockFollowEdge,
  mockFollowList,
  mockFollowResponse,
} from '../fixtures/follow.fixture'

const userId = mockFollowEdge.followeeId

describe('FollowApi follows endpoint (/v1/users/:id/follows)', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('follow sends POST /v1/users/:id/follows and returns the follow edge', async () => {
    const postSpy = vi
      .spyOn(axiosAPIClient, 'post')
      .mockResolvedValueOnce({ data: mockFollowResponse })

    const result = await FollowApi.follow.fn({ userId })

    expect(postSpy).toHaveBeenCalledWith(`/v1/users/${userId}/follows`, {})
    expect(result).toEqual(mockFollowEdge)
  })

  it('unfollow sends DELETE /v1/users/:id/follows', async () => {
    const deleteSpy = vi
      .spyOn(axiosAPIClient, 'delete')
      .mockResolvedValueOnce({ data: null, status: 204 })

    await FollowApi.unfollow.fn({ userId })

    expect(deleteSpy).toHaveBeenCalledWith(`/v1/users/${userId}/follows`)
  })

  it('listFollowers sends GET /v1/users/:id/follows?type=followers with pagination', async () => {
    const getSpy = vi
      .spyOn(axiosAPIClient, 'get')
      .mockResolvedValueOnce({ data: mockFollowList })

    const result = await FollowApi.listFollowers.fn({
      userId,
      limit: 20,
      offset: 0,
    })

    expect(getSpy).toHaveBeenCalledWith(`/v1/users/${userId}/follows`, {
      params: { type: 'followers', limit: 20, offset: 0 },
    })
    expect(result).toEqual(mockFollowList)
  })

  it('listFollowing sends GET /v1/users/:id/follows?type=following', async () => {
    const getSpy = vi
      .spyOn(axiosAPIClient, 'get')
      .mockResolvedValueOnce({ data: mockFollowList })

    const result = await FollowApi.listFollowing.fn({ userId })

    expect(getSpy).toHaveBeenCalledWith(`/v1/users/${userId}/follows`, {
      params: { type: 'following' },
    })
    expect(result).toEqual(mockFollowList)
  })
})

describe('FollowApi.followRequestAction', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('defines followRequestAction with the correct query key', () => {
    expect(FollowApi.followRequestAction.key).toEqual([
      'followApi.followRequestAction',
    ])
  })

  it('sends PATCH /v1/requests/follow/:followerId with action "accept" and returns follow edge data', async () => {
    const patchSpy = vi
      .spyOn(axiosAPIClient, 'patch')
      .mockResolvedValueOnce({ data: mockFollowActionAcceptResponse })

    const result = await FollowApi.followRequestAction.fn({
      followerId: mockFollowEdge.followerId,
      action: 'accept',
    })

    expect(patchSpy).toHaveBeenCalledWith(
      `/v1/requests/follow/${mockFollowEdge.followerId}`,
      { action: 'accept' },
    )
    expect(result).toEqual(mockFollowEdge)
  })

  it('sends PATCH /v1/requests/follow/:followerId with action "reject"', async () => {
    const patchSpy = vi
      .spyOn(axiosAPIClient, 'patch')
      .mockResolvedValueOnce({ data: null, status: 204 })

    const result = await FollowApi.followRequestAction.fn({
      followerId: mockFollowEdge.followerId,
      action: 'reject',
    })

    expect(patchSpy).toHaveBeenCalledWith(
      `/v1/requests/follow/${mockFollowEdge.followerId}`,
      { action: 'reject' },
    )
    expect(result).toBeUndefined()
  })
})
