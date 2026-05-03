'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader } from '@/components/ui/card'

export default function SettingsPage() {
  const [form, setForm] = useState({
    username: '',
    display_name: '',
    bio: '',
    instagram_handle: '',
    whatsapp_number: '',
    bank_account_name: '',
    bank_account_number: '',
    bank_ifsc: '',
  })
  const [plan, setPlan] = useState('free')
  const [loading, setLoading] = useState(false)
  const [bankLoading, setBankLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [bankSaved, setBankSaved] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      const { data } = await supabase.from('profiles').select('*').eq('id', user!.id).single()
      if (data) {
        setForm({
          username: data.username || '',
          display_name: data.display_name || '',
          bio: data.bio || '',
          instagram_handle: data.instagram_handle || '',
          whatsapp_number: data.whatsapp_number || '',
          bank_account_name: data.bank_account_name || '',
          bank_account_number: data.bank_account_number || '',
          bank_ifsc: data.bank_ifsc || '',
        })
        setPlan(data.plan || 'free')
      }
    }
    load()
  }, [])

  function set(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }))
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSaved(false)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    const { error: err } = await supabase.from('profiles').update({
      username: form.username,
      display_name: form.display_name,
      bio: form.bio,
      instagram_handle: form.instagram_handle,
      whatsapp_number: form.whatsapp_number,
      updated_at: new Date().toISOString(),
    }).eq('id', user!.id)
    if (err) setError(err.message)
    else setSaved(true)
    setLoading(false)
  }

  async function handleSaveBank(e: React.FormEvent) {
    e.preventDefault()
    setBankLoading(true)
    setError('')
    setBankSaved(false)
    const res = await fetch('/api/creator/bank', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bank_account_name: form.bank_account_name,
        bank_account_number: form.bank_account_number,
        bank_ifsc: form.bank_ifsc.toUpperCase(),
      }),
    })
    const data = await res.json()
    if (!res.ok) setError(data.error || 'Failed to save bank details')
    else setBankSaved(true)
    setBankLoading(false)
  }

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Settings</h1>

      {/* Plan badge */}
      <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${plan === 'pro' ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-600'}`}>
        {plan === 'pro' ? '✦ Pro plan active' : 'Free plan — 1 product limit'}
        {plan === 'free' && (
          <button className="text-indigo-600 font-semibold hover:underline ml-1">Upgrade to Pro →</button>
        )}
      </div>

      {/* Profile */}
      <Card>
        <CardHeader><p className="font-medium text-gray-900">Storefront profile</p></CardHeader>
        <CardContent>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <Input label="Username (storefront URL)" value={form.username} onChange={e => set('username', e.target.value)} placeholder="yourname" />
            <Input label="Display name" value={form.display_name} onChange={e => set('display_name', e.target.value)} placeholder="Your Name" />
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Bio</label>
              <textarea
                value={form.bio}
                onChange={e => set('bio', e.target.value)}
                rows={3}
                placeholder="Tell your audience what you offer..."
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <Input label="Instagram handle (without @)" value={form.instagram_handle} onChange={e => set('instagram_handle', e.target.value)} placeholder="yourhandle" />
            <Input label="WhatsApp number" value={form.whatsapp_number} onChange={e => set('whatsapp_number', e.target.value)} placeholder="+919876543210" />
            {error && <p className="text-sm text-red-600">{error}</p>}
            {saved && <p className="text-sm text-green-600">Profile saved!</p>}
            <Button type="submit" loading={loading}>Save profile</Button>
          </form>
        </CardContent>
      </Card>

      {/* Bank account for payouts */}
      <Card>
        <CardHeader>
          <p className="font-medium text-gray-900">Bank account for payouts</p>
          <p className="text-sm text-gray-500 mt-0.5">Payments from your buyers will be transferred here automatically after each sale.</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveBank} className="space-y-4">
            <Input label="Account holder name" value={form.bank_account_name} onChange={e => set('bank_account_name', e.target.value)} placeholder="As per bank records" required />
            <Input label="Account number" value={form.bank_account_number} onChange={e => set('bank_account_number', e.target.value)} placeholder="Your bank account number" required />
            <Input label="IFSC code" value={form.bank_ifsc} onChange={e => set('bank_ifsc', e.target.value.toUpperCase())} placeholder="SBIN0001234" required />
            {bankSaved && <p className="text-sm text-green-600">Bank details saved! Payouts are now active.</p>}
            <Button type="submit" loading={bankLoading}>Save bank details</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
