'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { createClient } from '@/lib/supabase/client'
import { slugify } from '@/lib/utils'

export default function NewProductForm() {
  const router = useRouter()
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    delivery_type: 'email' as 'email' | 'whatsapp' | 'both',
    delivery_content: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function set(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const price = Math.round(parseFloat(form.price) * 100)
    if (isNaN(price) || price < 100) {
      setError('Minimum price is ₹1')
      setLoading(false)
      return
    }

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const { error: err } = await supabase.from('products').insert({
      creator_id: user!.id,
      name: form.name,
      description: form.description,
      price,
      delivery_type: form.delivery_type,
      delivery_content: form.delivery_content,
      slug: slugify(form.name),
      is_active: true,
    })

    if (err) {
      setError(err.message)
      setLoading(false)
    } else {
      router.push('/dashboard/products')
    }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">New product</h1>
      <Card>
        <CardHeader><p className="font-medium text-gray-900">Product details</p></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <Input label="Product name" value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. 30-Day Diet Plan" required />
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Description</label>
              <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={3}
                placeholder="What does the buyer get? Be specific."
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
            </div>
            <Input label="Price (₹)" type="number" value={form.price} onChange={e => set('price', e.target.value)} placeholder="999" min="1" step="1" required />
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Delivery method</label>
              <select value={form.delivery_type} onChange={e => set('delivery_type', e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500">
                <option value="email">Email only</option>
                <option value="whatsapp">WhatsApp only</option>
                <option value="both">Email + WhatsApp</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Delivery content</label>
              <textarea value={form.delivery_content} onChange={e => set('delivery_content', e.target.value)} rows={6}
                placeholder="Paste your plan content, PDF link, or instructions here. Sent to buyers automatically after payment."
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
              <p className="text-xs text-gray-400">Tip: paste a Google Drive link or PDF URL for file delivery.</p>
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div className="flex gap-3">
              <Button type="submit" loading={loading}>Save product</Button>
              <Button type="button" variant="secondary" onClick={() => router.back()}>Cancel</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
