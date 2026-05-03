export type Profile = {
  id: string
  username: string
  display_name: string | null
  bio: string | null
  avatar_url: string | null
  instagram_handle: string | null
  whatsapp_number: string | null
  bank_account_name: string | null
  bank_account_number: string | null
  bank_ifsc: string | null
  razorpay_contact_id: string | null
  razorpay_fund_account_id: string | null
  plan: 'free' | 'pro'
  plan_expires_at: string | null
  razorpay_subscription_id: string | null
  created_at: string
  updated_at: string
}

export type Product = {
  id: string
  creator_id: string
  name: string
  description: string | null
  price: number // paise
  currency: string
  delivery_type: 'email' | 'whatsapp' | 'both'
  delivery_content: string | null
  delivery_file_url: string | null
  is_active: boolean
  slug: string
  created_at: string
}

export type Order = {
  id: string
  product_id: string
  creator_id: string
  buyer_name: string
  buyer_email: string
  buyer_phone: string | null
  amount: number
  currency: string
  razorpay_order_id: string | null
  razorpay_payment_id: string | null
  razorpay_signature: string | null
  status: 'pending' | 'paid' | 'delivered' | 'failed'
  delivered_at: string | null
  razorpay_transfer_id: string | null
  transferred_at: string | null
  created_at: string
}

export type Lead = {
  id: string
  creator_id: string
  name: string | null
  email: string | null
  phone: string | null
  source: string
  created_at: string
}

export type ProductWithCreator = Product & { profiles: Profile }
