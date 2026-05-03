'use client'
import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { createClient } from '@/lib/supabase/client'
import { slugify } from '@/lib/utils'

export default function EditProductPage() {
  const router = useRouter()
  const { id } = useParams<{ id: string }>()
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    delivery_type: 'email' as 'email' | 'whatsapp' | 'both',
    delivery_content: '',
    is_active: true,
  })
  const [loading, setLoading] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data } = await supabase.from('products').select('*').eq('id', id).single()
      if (data) setForm({
        name: data.name,
        description: data.description || '',
        price: String(data.price / 100),
        delivery_type: data.delivery_type,
        delivery_content: data.delivery_content || '',
        is_active: data.is_active,
      })
    }
    load()
  }, [id])

  function set(field: string, value: string | boolean) {
    setForm(f => ({ ...f, [field]: value }))
  }

  async function handleSave(e: React.FormEvent) {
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
    const { error: err } = await supabase.from('products').update({
      name: form.name,
      description: form.description,
      price,
      delivery_type: form.delivery_type,
      delivery_content: form.delivery_content,
      is_active: form.is_active,
      slug: slugify(form.name),
    }).eq('id', id)

    if (err) setError(err.message)
    else router.push('/dashboard/products')
    setLoading(false)
  }

  async function handleDelete() {
    if (!confirm('Delete this product? This cannot be undone.')) return
    setDeleting(true)
    const supabase = createClient()
    await supabase.from('products').delete().eq('id', id)
    router.push('/dashboard/products')
  }

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Edit product</h1>
        <Button variant="danger" size="sm" loading={deleting} onClick={handleDelete}>
          Delete product
        </Button>
      </div>
      <Card>
        <CardHeader><p className="font-medium text-gray-900">Product details</p></CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-5">
            <Input
              label="Product name"
              value={form.name}
              onChange={e => set('name', e.target.value)}
              placeholder="e.g. 30-Day Diet Plan"
              required
            />
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Description</label>
              <textarea
                value={form.description}
                onChange={e => set('description', e.target.value)}
                rows={3}
                placeholder="What does the buyer get?"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <Input
              label="Price (₹)"
              type="number"
              value={form.price}
              onChange={e => set('price', e.target.value)}
              min="1"
              step="1"
              required
            />
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Delivery method</label>
              <select
                value={form.delivery_type}
                onChange={e => set('delivery_type', e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="email">Email only</option>
                <option value="whatsapp">WhatsApp only</option>
                <option value="both">Email + WhatsApp</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Delivery content</label>
              <textarea
                value={form.delivery_content}
                onChange={e => set('delivery_content', e.target.value)}
                rows={6}
                placeholder="Plan content, PDF link, or instructions sent to buyer after payment."
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={e => set('is_active', e.target.checked)}
                className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="text-sm text-gray-700">Active (visible on storefront)</span>
            </label>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div className="flex gap-3">
              <Button type="submit" loading={loading}>Save changes</Button>
              <Button type="button" variant="secondary" onClick={() => router.back()}>Cancel</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
