import { createClient } from '@/lib/supabase/server'
import { formatPrice, storefrontUrl } from '@/lib/utils'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { TrendingUp, ShoppingBag, Package, Copy, ArrowRight } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: profile }, { data: products }, { data: orders }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user!.id).single(),
    supabase.from('products').select('id').eq('creator_id', user!.id).eq('is_active', true),
    supabase.from('orders').select('amount, status, created_at').eq('creator_id', user!.id),
  ])

  const totalRevenue = orders?.filter(o => o.status === 'paid' || o.status === 'delivered')
    .reduce((sum, o) => sum + o.amount, 0) ?? 0
  const totalOrders = orders?.length ?? 0
  const totalProducts = products?.length ?? 0
  const url = storefrontUrl(profile?.username || '')

  const stats = [
    { label: 'Total Revenue', value: formatPrice(totalRevenue), icon: TrendingUp, color: 'bg-green-50 text-green-600' },
    { label: 'Total Orders', value: totalOrders, icon: ShoppingBag, color: 'bg-blue-50 text-blue-600' },
    { label: 'Active Products', value: totalProducts, icon: Package, color: 'bg-purple-50 text-purple-600' },
  ]

  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Good to see you, {profile?.display_name?.split(' ')[0] || 'Creator'} 👋
          </h1>
          <p className="text-sm text-gray-500 mt-1">Here&apos;s what&apos;s happening with your storefront</p>
        </div>
        <Link href="/dashboard/products/new">
          <Button className="gap-2">
            <span>+</span> New product
          </Button>
        </Link>
      </div>

      {/* Storefront link banner */}
      <div className="bg-indigo-600 rounded-2xl p-5 mb-8 flex items-center justify-between gap-4">
        <div>
          <p className="text-indigo-200 text-xs font-medium mb-1">YOUR STOREFRONT LINK</p>
          <p className="text-white font-semibold">{url}</p>
          <p className="text-indigo-300 text-xs mt-1">Share this in your Instagram bio</p>
        </div>
        <div className="flex gap-2 shrink-0">
          <a href={url} target="_blank" rel="noreferrer">
            <Button variant="secondary" size="sm" className="gap-1.5">
              Open <ArrowRight size={13} />
            </Button>
          </a>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-4`}>
              <Icon size={18} />
            </div>
            <p className="text-sm text-gray-500 mb-1">{label}</p>
            <p className="text-3xl font-black text-gray-900">{value}</p>
          </div>
        ))}
      </div>

      {/* Empty state */}
      {totalProducts === 0 && (
        <div className="bg-white rounded-2xl border border-dashed border-gray-200 py-16 text-center">
          <div className="text-5xl mb-4">🚀</div>
          <h3 className="text-lg font-bold text-gray-900 mb-2">Add your first product</h3>
          <p className="text-gray-500 text-sm mb-6">Create a plan, set a price, and start selling today.</p>
          <Link href="/dashboard/products/new">
            <Button>Create first product</Button>
          </Link>
        </div>
      )}
    </div>
  )
}
