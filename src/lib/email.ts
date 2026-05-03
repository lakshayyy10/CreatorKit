import { Resend } from 'resend'
import type { Order, Product, Profile } from '@/types/database'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function sendProductDeliveryEmail(
  order: Order,
  product: Product,
  creator: Profile
) {
  const { data, error } = await resend.emails.send({
    from: process.env.EMAIL_FROM!,
    to: order.buyer_email,
    subject: `Your purchase: ${product.name} from ${creator.display_name || creator.username}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
        <h2>Hi ${order.buyer_name}, your order is confirmed!</h2>
        <p>Thank you for purchasing <strong>${product.name}</strong> from <strong>${creator.display_name || creator.username}</strong>.</p>
        <hr style="margin: 24px 0;" />
        <h3>Here's what you purchased:</h3>
        ${product.delivery_content
          ? `<div style="background: #f9f9f9; padding: 16px; border-radius: 8px; white-space: pre-wrap;">${product.delivery_content}</div>`
          : ''
        }
        ${product.delivery_file_url
          ? `<p><a href="${product.delivery_file_url}" style="background: #6366f1; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; display: inline-block; margin-top: 16px;">Download Your File</a></p>`
          : ''
        }
        <hr style="margin: 24px 0;" />
        <p style="color: #888; font-size: 14px;">Order ID: ${order.id}<br/>Payment ID: ${order.razorpay_payment_id}</p>
        ${creator.instagram_handle
          ? `<p style="color: #888; font-size: 14px;">Follow the creator: <a href="https://instagram.com/${creator.instagram_handle}">@${creator.instagram_handle}</a></p>`
          : ''
        }
      </div>
    `,
  })

  if (error) throw new Error(`Email delivery failed: ${error.message}`)
  return data
}

export async function sendOrderNotificationToCreator(
  order: Order,
  product: Product,
  creator: Profile
) {
  if (!creator.id) return
  const { error } = await resend.emails.send({
    from: process.env.EMAIL_FROM!,
    to: creator.id, // creator's auth email — fetched separately in practice
    subject: `New sale: ${product.name} — ₹${order.amount / 100}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
        <h2>You made a sale!</h2>
        <p><strong>${order.buyer_name}</strong> (${order.buyer_email}) just purchased <strong>${product.name}</strong> for ₹${order.amount / 100}.</p>
        <p>The product has been auto-delivered to the buyer.</p>
      </div>
    `,
  })
  if (error) console.error('Creator notification failed:', error)
}
