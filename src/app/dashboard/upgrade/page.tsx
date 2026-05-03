'use client'
import { useState } from 'react'
import { Crown, CheckCircle2, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open(): void }
  }
}

function loadRazorpayScript(): Promise<void> {
  return new Promise(resolve => {
    if (window.Razorpay) return resolve()
    const s = document.createElement('script')
    s.src = 'https://checkout.razorpay.com/v1/checkout.js'
    s.onload = () => resolve()
    document.head.appendChild(s)
  })
}

export default function UpgradePage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  async function handleUpgrade() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/subscription', { method: 'POST' })
      const { orderId, amount, currency, key } = await res.json()
      if (!res.ok) throw new Error('Failed to create order')

      await loadRazorpayScript()
      const rzp = new window.Razorpay({
        key,
        amount,
        currency,
        order_id: orderId,
        name: 'CreatorKit',
        description: 'Pro Plan — ₹499/month',
        theme: { color: '#6366f1' },
        handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          const verify = await fetch('/api/subscription/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(response),
          })
          if (verify.ok) {
            setSuccess(true)
          } else {
            setError('Payment verification failed. Contact support.')
          }
        },
      })
      rzp.open()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="max-w-md mx-auto mt-16 text-center">
        <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 size={40} className="text-green-600" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">You&apos;re now on Pro!</h1>
        <p className="text-gray-500 mb-8">All Pro features are now unlocked. Start adding unlimited products.</p>
        <Link href="/dashboard/products/new">
          <Button size="lg" className="w-full">Add your next product</Button>
        </Link>
        <Link href="/dashboard" className="block text-sm text-gray-400 mt-4 hover:text-gray-600">
          Go to dashboard
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-2xl">
      <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-8">
        <ArrowLeft size={15} /> Back to dashboard
      </Link>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-8 py-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
              <Crown size={24} className="text-white" />
            </div>
            <div>
              <p className="text-indigo-200 text-sm font-medium">UPGRADE TO</p>
              <h1 className="text-2xl font-black text-white">Pro Plan</h1>
            </div>
          </div>
          <div className="flex items-end gap-2">
            <span className="text-5xl font-black text-white">₹499</span>
            <span className="text-indigo-200 mb-1">/month</span>
          </div>
        </div>

        {/* Features */}
        <div className="px-8 py-8">
          <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-5">Everything in Free, plus:</p>
          <div className="grid grid-cols-2 gap-3 mb-8">
            {[
              'Unlimited products',
              'WhatsApp auto-delivery',
              'Lead capture',
              'Priority support',
              'Custom domain (soon)',
              'Analytics (soon)',
            ].map(f => (
              <div key={f} className="flex items-center gap-2.5">
                <div className="w-5 h-5 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                  <CheckCircle2 size={12} className="text-indigo-600" />
                </div>
                <span className="text-sm text-gray-700">{f}</span>
              </div>
            ))}
          </div>

          {error && (
            <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 mb-4">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <Button onClick={handleUpgrade} loading={loading} size="lg" className="w-full gap-2">
            <Crown size={17} /> Upgrade now — ₹499/month
          </Button>
          <p className="text-center text-xs text-gray-400 mt-3">
            Secure payment via Razorpay · Cancel anytime
          </p>
        </div>
      </div>

      {/* Comparison */}
      <div className="mt-6 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Free vs Pro</h3>
        <div className="space-y-3">
          {[
            ['Products', '1', 'Unlimited'],
            ['Storefront link', '✓', '✓'],
            ['Email delivery', '✓', '✓'],
            ['Razorpay payments', '✓', '✓'],
            ['WhatsApp delivery', '✗', '✓'],
            ['Lead capture', '✗', '✓'],
          ].map(([feature, free, pro]) => (
            <div key={feature} className="grid grid-cols-3 text-sm">
              <span className="text-gray-600">{feature}</span>
              <span className={`text-center font-medium ${free === '✗' ? 'text-gray-300' : 'text-gray-700'}`}>{free}</span>
              <span className={`text-center font-semibold ${pro === '✓' || pro === 'Unlimited' ? 'text-indigo-600' : 'text-gray-300'}`}>{pro}</span>
            </div>
          ))}
          <div className="grid grid-cols-3 text-xs font-semibold text-gray-400 border-t border-gray-100 pt-3 mt-3">
            <span>Feature</span><span className="text-center">Free</span><span className="text-center">Pro</span>
          </div>
        </div>
      </div>
    </div>
  )
}
