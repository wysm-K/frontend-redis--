/**
 * 预约页 Alpine 组件
 *
 * 查询走 GET /holds/quantity。预约走 POST /holds。
 * 「预约 ×2」用同一个 Idempotency-Key 连发两次。
 */
import { holdApi, type HoldVO } from '@/pages/holds/hold.api'
import { skusApi } from '@/pages/skus/skus.api'
import type { SkuVO } from '@/pages/skus/skus.model'
import { warehousesApi } from '@/pages/warehouses/warehouses.api'
import type { LocationVO } from '@/pages/warehouses/warehouses.model'
import { recordCall, type CallResult } from '@/core/ui/callResult'

export function holdPageComponent() {
  return {
    skus: [] as SkuVO[],
    locations: [] as LocationVO[],
    holds: [] as HoldVO[],
    form: { skuId: 3, locationId: 1, quantity: 1 },
    lookedUp: null as number | null,
    calls: [] as CallResult[],
    busy: false,

    skuOf(id: number): SkuVO | undefined {
      return this.skus.find((s) => s.id === id)
    },
    locationOf(id: number): LocationVO | undefined {
      return this.locations.find((l) => l.id === id)
    },

    payload() {
      const sku = this.skuOf(Number(this.form.skuId))
      const location = this.locationOf(Number(this.form.locationId))
      return {
        skuCode: sku?.code ?? '',
        locationCode: location?.code ?? '',
        quantity: Number(this.form.quantity),
      }
    },

    async query() {
      const body = this.payload()
      const res = await holdApi.quantity(body.skuCode, body.locationCode)
      this.calls = recordCall(this.calls, `GET /holds/quantity?skuCode=${body.skuCode}&locationCode=${body.locationCode}`, res)
      this.lookedUp = res.ok ? res.data.quantity : null
    },

    async submit(key?: string) {
      const body = this.payload()
      const res = await holdApi.create(body, key)
      const label = key
        ? `POST /holds（Idempotency-Key ${key.slice(0, 8)}…）`
        : 'POST /holds'
      this.calls = recordCall(this.calls, label, res)
      if (res.ok) await this.loadHolds()
    },

    async submitOnce() {
      this.busy = true
      await this.submit()
      this.busy = false
    },

    /** 同一个请求号连发两次。防重补上以后只应多一行。 */
    async submitTwice() {
      this.busy = true
      const key = crypto.randomUUID()
      await this.submit(key)
      await this.submit(key)
      this.busy = false
    },

    async loadHolds() {
      const res = await holdApi.list()
      if (res.ok) this.holds = res.data
    },

    async init() {
      const [skuRes, locRes] = await Promise.all([skusApi.list(), warehousesApi.listLocations()])
      if (skuRes.ok) this.skus = skuRes.data
      if (locRes.ok) this.locations = [...locRes.data.records].sort((a, b) => a.code.localeCompare(b.code))
      await this.loadHolds()
    },
  }
}
