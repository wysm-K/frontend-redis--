/**
 * 预约模块 — HTTP 接口封装
 *
 * GET /holds/quantity  查一个格子还能预留多少（学生补上后先查 Redis）
 * POST /holds          提交一次预约。带 Idempotency-Key 时，同一个号只应成功一次
 * GET /holds           预约列表，直接查 stock_hold
 */
import { apiClient, type ApiResult } from '@/core/http/apiClient'

export interface HoldQuantityVO {
  skuCode: string
  locationCode: string
  quantity: number
}

export interface HoldVO {
  id: number
  holdNo: string
  skuCode: string
  locationCode: string
  quantity: number
}

export interface HoldPayload {
  skuCode: string
  locationCode: string
  quantity: number
}

export const holdApi = {
  quantity(skuCode: string, locationCode: string): Promise<ApiResult<HoldQuantityVO>> {
    return apiClient.get<HoldQuantityVO>(
      `/holds/quantity?skuCode=${encodeURIComponent(skuCode)}&locationCode=${encodeURIComponent(locationCode)}`,
    )
  },

  create(data: HoldPayload, idempotencyKey?: string): Promise<ApiResult<HoldVO>> {
    const headers = idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : undefined
    return apiClient.post<HoldVO>('/holds', data, headers)
  },

  list(): Promise<ApiResult<HoldVO[]>> {
    return apiClient.get<HoldVO[]>('/holds')
  },
}
