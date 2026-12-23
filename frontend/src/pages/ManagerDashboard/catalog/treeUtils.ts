import type { CatalogNode } from '../api/catalog'

export function orderChildren(children: CatalogNode[]): CatalogNode[] {
  return [
    ...children.filter((c) => c.kind === 'service'),
    ...children.filter((c) => c.kind !== 'service'),
  ]
}

export function rowLevelClass(node: CatalogNode, depth: number): string {
  if (node.kind === 'service') return 'is-service'
  return depth === 0 ? 'is-category is-root' : 'is-category is-sub'
}
export interface CatalogStats {
  total: number
  categories: number
  services: number
}

export function countNodes(nodes: CatalogNode[]): CatalogStats {
  const stats: CatalogStats = { total: 0, categories: 0, services: 0 }
  const walk = (list: CatalogNode[]) => {
    for (const n of list) {
      stats.total += 1
      if (n.kind === 'service') stats.services += 1
      else stats.categories += 1
      walk(n.children)
    }
  }
  walk(nodes)
  return stats
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, ' ')
}

export function filterTree(nodes: CatalogNode[], query: string): CatalogNode[] {
  const q = query.trim().toLocaleLowerCase()
  if (!q) return nodes
  const matches = (n: CatalogNode) =>
    n.name_az.toLocaleLowerCase().includes(q) ||
    n.name_en.toLocaleLowerCase().includes(q) ||
    stripHtml(n.description_az).toLocaleLowerCase().includes(q) ||
    stripHtml(n.description_en).toLocaleLowerCase().includes(q)
  const walk = (list: CatalogNode[]): CatalogNode[] =>
    list.flatMap((n) => {
      if (matches(n)) return [n]
      const children = walk(n.children)
      return children.length ? [{ ...n, children }] : []
    })
  return walk(nodes)
}

export function highlight(text: string, query: string): (string | { hl: string })[] {
  const q = query.trim()
  if (!q) return [text]
  const parts: (string | { hl: string })[] = []
  const lower = text.toLocaleLowerCase()
  const ql = q.toLocaleLowerCase()
  let i = 0
  while (i < text.length) {
    const idx = lower.indexOf(ql, i)
    if (idx === -1) {
      parts.push(text.slice(i))
      break
    }
    if (idx > i) parts.push(text.slice(i, idx))
    parts.push({ hl: text.slice(idx, idx + q.length) })
    i = idx + q.length
  }
  return parts
}
export const HOURS_PER_DAY = 24

export function hourlyPrice(node: CatalogNode): number | null {
  if (node.pricing_mode !== 'daily') return null
  const base = parseFloat(node.base_price)
  return isNaN(base) ? null : base / HOURS_PER_DAY
}

export function unitLabel(node: CatalogNode, lang: string): string {
  const name = lang === 'az' ? node.unit_name_az : node.unit_name_en
  return name || node.unit_code || ''
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  AZN: '₼',
  USD: '$',
  EUR: '€',
}

export function currencySymbol(currency: string | null | undefined): string {
  if (!currency) return '₼'
  return CURRENCY_SYMBOLS[currency] || currency
}
