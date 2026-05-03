import Razorpay from 'razorpay'
import crypto from 'crypto'

export function getRazorpayInstance(keyId?: string, keySecret?: string) {
  return new Razorpay({
    key_id: keyId || process.env.RAZORPAY_KEY_ID!,
    key_secret: keySecret || process.env.RAZORPAY_KEY_SECRET!,
  })
}

export async function createOrder(
  amount: number, // in paise
  currency = 'INR',
  receipt: string,
  keyId?: string,
  keySecret?: string
) {
  const razorpay = getRazorpayInstance(keyId, keySecret)
  return razorpay.orders.create({ amount, currency, receipt })
}

export function verifyPaymentSignature(
  orderId: string,
  paymentId: string,
  signature: string,
  keySecret?: string
): boolean {
  const secret = keySecret || process.env.RAZORPAY_KEY_SECRET!
  const body = `${orderId}|${paymentId}`
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(body)
    .digest('hex')
  return expectedSignature === signature
}
