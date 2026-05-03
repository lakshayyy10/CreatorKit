import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { formatPrice } from '@/lib/utils'
import type { Metadata } from 'next'
import CheckoutModal from './checkout-modal'

type Props = { params: Promise<{ username: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params
  const supabase = await createClient()
  const { data: profile } = await supabase.from('profiles').select('display_name, bio').eq('username', username).single()
  return {
    title: profile?.display_name ? `${profile.display_name} — CreatorKit` : 'Storefront',
    description: profile?.bio ?? undefined,
  }
}

export default async function StorefrontPage({ params }: Props) {
  const { username } = await params
  const supabase = await createClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, username, display_name, bio, avatar_url, instagram_handle')
    .eq('username', username)
    .single()

  if (!profile) notFound()

  const { data: products } = await supabase
    .from('products')
    .select('*')
    .eq('creator_id', profile.id)
    .eq('is_active', true)
    .order('created_at', { ascending: false })

  const initials = (profile.display_name || username).slice(0, 2).toUpperCase()
  const colors = ['from-indigo-400 to-purple-500', 'from-pink-400 to-rose-500', 'from-amber-400 to-orange-500', 'from-teal-400 to-cyan-500']
  const color = colors[(profile.username?.charCodeAt(0) || 0) % colors.length]

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header band */}
      <div className={`h-32 bg-gradient-to-r ${color}`} />

      <div className="max-w-xl mx-auto px-4 pb-16 -mt-16">
        {/* Creator card */}
        <div className="bg-white rounded-2xl shadow-xl shadow-gray-100 border border-gray-100 p-6 mb-6 text-center">
          {profile.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={profile.avatar_url} alt={profile.display_name || username} className="w-24 h-24 rounded-full mx-auto border-4 border-white shadow-md object-cover -mt-14 mb-3" />
          ) : (
            <div className={`w-24 h-24 rounded-full bg-gradient-to-br ${color} flex items-center justify-center mx-auto border-4 border-white shadow-md -mt-14 mb-3`}>
              <span className="text-3xl font-black text-white">{initials}</span>
            </div>
          )}
          <h1 className="text-xl font-bold text-gray-900">{profile.display_name || username}</h1>
          {profile.instagram_handle && (
            <a href={`https://instagram.com/${profile.instagram_handle}`} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm text-indigo-500 hover:text-indigo-700 mt-1 transition-colors">
              @{profile.instagram_handle}
            </a>
          )}
          {profile.bio && (
            <p className="text-gray-500 text-sm mt-3 leading-relaxed max-w-xs mx-auto">{profile.bio}</p>
          )}
        </div>

        {/* Products */}
        <div className="space-y-3">
          {!products?.length ? (
            <div className="text-center py-16 text-gray-400">
              <p className="text-4xl mb-3">🛍️</p>
              <p>No products available yet.</p>
            </div>
          ) : (
            products.map(product => (
              <div key={product.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
                <div className="p-5 flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h2 className="font-bold text-gray-900 text-base">{product.name}</h2>
                    {product.description && (
                      <p className="text-gray-500 text-sm mt-0.5 leading-relaxed line-clamp-2">{product.description}</p>
                    )}
                    <p className="text-indigo-600 font-black text-lg mt-2">{formatPrice(product.price)}</p>
                  </div>
                  <CheckoutModal product={product} creator={profile} />
                </div>
              </div>
            ))
          )}
        </div>

        <div className="text-center mt-10">
          <a href="/" className="inline-flex items-center gap-1.5 text-xs text-gray-300 hover:text-gray-400 transition-colors">
            <div className="w-3.5 h-3.5 rounded bg-gray-200 flex items-center justify-center">
              <span className="text-gray-400" style={{fontSize: '8px'}}>C</span>
            </div>
            Powered by CreatorKit
          </a>
        </div>
      </div>
    </div>
  )
}
