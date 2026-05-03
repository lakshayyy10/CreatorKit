import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { LayoutDashboard, Package, ShoppingBag, Settings, LogOut, ExternalLink, Zap, Crown } from 'lucide-react'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('username, display_name, plan')
    .eq('id', user.id)
    .single()

  const isPro = profile?.plan === 'pro'

  const nav = [
    { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/products', label: 'Products', icon: Package },
    { href: '/dashboard/orders', label: 'Orders', icon: ShoppingBag },
    { href: '/dashboard/settings', label: 'Settings', icon: Settings },
  ]

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside className="w-60 bg-white border-r border-gray-100 flex flex-col fixed h-full shadow-sm">
        <div className="px-5 py-5 border-b border-gray-100">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Zap size={14} className="text-white" />
            </div>
            <span className="font-bold text-gray-900">CreatorKit</span>
          </div>
          <div className="bg-gray-50 rounded-xl px-3 py-2.5">
            <div className="flex items-center justify-between gap-1">
              <p className="text-xs font-semibold text-gray-900 truncate">{profile?.display_name || 'Your Name'}</p>
              {isPro
                ? <span className="shrink-0 text-xs bg-indigo-100 text-indigo-700 font-bold px-1.5 py-0.5 rounded-full flex items-center gap-0.5"><Crown size={9} />Pro</span>
                : <span className="shrink-0 text-xs bg-gray-200 text-gray-500 font-medium px-1.5 py-0.5 rounded-full">Free</span>
              }
            </div>
            <p className="text-xs text-gray-400 truncate mt-0.5">{user.email}</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-3 space-y-0.5">
          {nav.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-600 hover:bg-indigo-50 hover:text-indigo-700 transition-colors group">
              <Icon size={16} className="group-hover:text-indigo-600 transition-colors" />
              <span className="font-medium">{label}</span>
            </Link>
          ))}
        </nav>

        <div className="px-3 py-3 border-t border-gray-100 space-y-0.5">
          {!isPro && (
            <Link href="/dashboard/upgrade"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm bg-indigo-600 text-white hover:bg-indigo-700 transition-colors mb-1">
              <Crown size={15} />
              <span className="font-semibold">Upgrade to Pro</span>
            </Link>
          )}
          {profile?.username && (
            <a href={`/${profile.username}`} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-600 hover:bg-gray-50 transition-colors">
              <ExternalLink size={16} />
              <span className="font-medium">View storefront</span>
            </a>
          )}
          <form action="/api/auth/signout" method="post">
            <button type="submit" className="flex w-full items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors">
              <LogOut size={16} />
              <span className="font-medium">Sign out</span>
            </button>
          </form>
        </div>
      </aside>

      <main className="ml-60 flex-1 p-8 min-h-screen">{children}</main>
    </div>
  )
}
