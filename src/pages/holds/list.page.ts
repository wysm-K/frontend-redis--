/**
 * 预约页 — 路由挂载入口
 *
 * routes.ts 里 path: '/holds' 指向本文件。
 */
import { loadAndRender, Alpine } from '@/core/template'
import { holdPageComponent } from '@/scripts/pages/holds/list'

Alpine.data('holdPageComponent', holdPageComponent)

export function mount(container: HTMLElement): void {
  loadAndRender(container, 'pages/holds/list.html')
}
