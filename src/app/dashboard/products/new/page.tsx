import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import NewProductForm from './form'
import Link from 'next/link'
import { Crown } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default async function NewProductPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const [{ data: profile }, { count: productCount }] = await Promise.all([
    supabase.from('profiles').select('plan').eq('id', user.id).single(),
    supabase.from('products').select('id', { count: 'exact', head: true }).eq('creator_id', user.id).eq('is_active', true),
  ])

  const isPro = profile?.plan === 'pro'
  const atLimit = !isPro && (productCount ?? 0) >= 1

  if (atLimit) {
    return (
      <div className="max-w-xl mx-auto mt-8">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-8 text-center">
            <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center mx-auto mb-4">
              <Crown size={28} className="text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">You&apos;ve hit the free limit</h2>
            <p className="text-indigo-200 text-sm">Free plan includes 1 active product. Upgrade to Pro for unlimited products.</p>
          </div>
          <div className="p-8">
            <ul className="space-y-3 mb-8">
              {['Unlimited products', 'WhatsApp delivery', 'Lead capture', 'Priority support'].map(f => (
                <li key={f} className="flex items-center gap-3 text-sm text-gray-700">
                  <div className="w-5 h-5 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                    <span className="text-indigo-600 text-xs">✓</span>
                  </div>
                  {f}
                </li>
              ))}
            </ul>
            <Link href="/dashboard/upgrade" className="block">
              <Button className="w-full gap-2" size="lg">
                <Crown size={16} /> Upgrade to Pro — ₹499/month
              </Button>
            </Link>
            <Link href="/dashboard/products" className="block text-center text-sm text-gray-400 mt-4 hover:text-gray-600">
              Go back to products
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return <NewProductForm />
}
