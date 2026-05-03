import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatPrice } from '@/lib/utils'
import Link from 'next/link'
import type { Product } from '@/types/database'

export default async function ProductsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: products } = await supabase
    .from('products')
    .select('*')
    .eq('creator_id', user!.id)
    .order('created_at', { ascending: false })

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Products</h1>
        <Link href="/dashboard/products/new">
          <Button>+ New product</Button>
        </Link>
      </div>

      {!products?.length ? (
        <Card>
          <CardContent className="py-16 text-center">
            <p className="text-gray-500 mb-4">No products yet. Create one to start selling.</p>
            <Link href="/dashboard/products/new">
              <Button>Create first product</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {products.map((product: Product) => (
            <Card key={product.id}>
              <CardContent className="flex items-center justify-between py-4">
                <div>
                  <p className="font-semibold text-gray-900">{product.name}</p>
                  <p className="text-sm text-gray-500">{product.description?.slice(0, 80)}</p>
                  <div className="flex gap-3 mt-1">
                    <span className="text-sm font-medium text-indigo-600">{formatPrice(product.price)}</span>
                    <span className="text-sm text-gray-400">via {product.delivery_type}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${product.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {product.is_active ? 'Active' : 'Draft'}
                    </span>
                  </div>
                </div>
                <Link href={`/dashboard/products/${product.id}`}>
                  <Button variant="secondary" size="sm">Edit</Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
