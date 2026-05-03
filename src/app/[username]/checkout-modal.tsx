'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Product, Profile } from '@/types/database'

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open(): void }
  }
}

type Props = {
  product: Product
  creator: Pick<Profile, 'id' | 'username' | 'display_name'>
}

export default function CheckoutModal({ product, creator }: Props) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function set(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }))
  }

  async function handleBuy(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // 1. Create Razorpay order via API
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_id: product.id,
          creator_id: creator.id,
          buyer_name: form.name,
          buyer_email: form.email,
          buyer_phone: form.phone,
        }),
      })
      const { orderId, amount, currency, key } = await res.json()
      if (!res.ok) throw new Error('Failed to create order')

      // 2. Load Razorpay script and open checkout
      await loadRazorpayScript()
      const rzp = new window.Razorpay({
        key,
        amount,
        currency,
        order_id: orderId,
        name: creator.display_name || creator.username,
        description: product.name,
        prefill: { name: form.name, email: form.email, contact: form.phone },
        theme: { color: '#6366f1' },
        handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          // 3. Verify payment + trigger delivery
          await fetch('/api/orders/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          })
          setOpen(false)
          alert(`Payment successful! Check your email (${form.email}) for your plan.`)
        },
      })
      rzp.open()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Button onClick={() => setOpen(true)} size="sm">Buy now</Button>

      {open && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4" onClick={() => setOpen(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-gray-900 mb-1">{product.name}</h3>
            <p className="text-indigo-600 font-semibold mb-6">₹{product.price / 100}</p>
            <form onSubmit={handleBuy} className="space-y-4">
              <Input label="Your name" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Priya Sharma" required />
              <Input label="Email" type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="you@example.com" required />
              <Input label="WhatsApp number (optional)" type="tel" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+919876543210" />
              {error && <p className="text-sm text-red-600">{error}</p>}
              <Button type="submit" className="w-full" loading={loading}>Pay ₹{product.price / 100}</Button>
            </form>
            <button onClick={() => setOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-xl">&times;</button>
          </div>
        </div>
      )}
    </>
  )
}

function loadRazorpayScript(): Promise<void> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve()
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve()
    document.head.appendChild(script)
  })
}
