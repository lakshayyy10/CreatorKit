import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowRight, Zap, CreditCard, Send, BarChart3, Link2, CheckCircle2 } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Zap size={16} className="text-white" />
            </div>
            <span className="text-lg font-bold text-gray-900">CreatorKit</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-gray-600">
            <a href="#how-it-works" className="hover:text-gray-900 transition-colors">How it works</a>
            <a href="#pricing" className="hover:text-gray-900 transition-colors">Pricing</a>
          </div>
          <div className="flex gap-3">
            <Link href="/auth/login">
              <Button variant="ghost" size="sm">Log in</Button>
            </Link>
            <Link href="/auth/signup">
              <Button size="sm">Get started free</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-white to-purple-50" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-indigo-400/10 rounded-full blur-3xl" />
        <div className="relative text-center px-6 py-28 max-w-5xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-indigo-50 border border-indigo-100 text-indigo-700 text-sm font-medium px-4 py-2 rounded-full mb-8">
            <Link2 size={14} />
            Built for Indian Instagram creators
          </div>
          <h1 className="text-6xl font-bold text-gray-900 leading-[1.1] mb-6 tracking-tight">
            Sell your plans.<br />
            <span className="text-indigo-600">Get paid instantly.</span>
          </h1>
          <p className="text-xl text-gray-500 mb-10 max-w-2xl mx-auto leading-relaxed">
            One link in your bio. Customers pick a plan, pay via UPI or card, and receive it automatically — no DMs, no manual transfers, no missed sales.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link href="/auth/signup">
              <Button size="lg" className="gap-2 shadow-lg shadow-indigo-200">
                Create your storefront <ArrowRight size={16} />
              </Button>
            </Link>
            <Link href="#how-it-works">
              <Button variant="secondary" size="lg">See how it works</Button>
            </Link>
          </div>
          <p className="text-sm text-gray-400 mt-5">Free forever · No credit card · Setup in 5 minutes</p>

          {/* Mock storefront preview */}
          <div className="mt-16 mx-auto max-w-sm bg-white rounded-2xl shadow-2xl shadow-gray-200 border border-gray-100 overflow-hidden text-left">
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 h-16" />
            <div className="px-6 pb-6">
              <div className="w-16 h-16 rounded-full bg-indigo-100 border-4 border-white -mt-8 flex items-center justify-center text-2xl font-bold text-indigo-600">P</div>
              <p className="font-bold text-gray-900 mt-2">Priya Fitness</p>
              <p className="text-xs text-gray-400 mb-4">Certified nutrition coach · @priyafitness</p>
              {[['30-Day Diet Plan', '₹999'], ['Custom Workout Program', '₹1,499']].map(([name, price]) => (
                <div key={name} className="flex items-center justify-between bg-gray-50 rounded-xl p-3 mb-2">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{name}</p>
                    <p className="text-xs text-indigo-600 font-semibold">{price}</p>
                  </div>
                  <div className="bg-indigo-600 text-white text-xs font-medium px-3 py-1.5 rounded-lg">Buy</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-gray-100 bg-gray-50/50 py-12 px-6">
        <div className="max-w-4xl mx-auto grid grid-cols-3 gap-8 text-center">
          {[['₹0', 'to get started'], ['2 mins', 'to set up'], ['100%', 'auto-delivered']].map(([value, label]) => (
            <div key={label}>
              <p className="text-3xl font-bold text-indigo-600">{value}</p>
              <p className="text-sm text-gray-500 mt-1">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-indigo-600 font-semibold text-sm mb-3">HOW IT WORKS</p>
            <h2 className="text-4xl font-bold text-gray-900">From setup to first sale in minutes</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: Zap, step: '01', title: 'Create your storefront', desc: 'Add your plans with name, price, and the content to deliver. Takes 2 minutes.' },
              { icon: CreditCard, step: '02', title: 'Share one link', desc: 'Put your CreatorKit link in your Instagram bio. Customers click, choose, and pay via UPI or card.' },
              { icon: Send, step: '03', title: 'We deliver for you', desc: 'Payment hits. Your plan is delivered to the buyer\'s email instantly. Money reaches your bank automatically.' },
            ].map(({ icon: Icon, step, title, desc }) => (
              <div key={step} className="relative bg-white rounded-2xl p-8 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="absolute top-6 right-6 text-5xl font-black text-gray-50">{step}</div>
                <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center mb-5">
                  <Icon size={22} className="text-indigo-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-indigo-600 font-semibold text-sm mb-3">FEATURES</p>
            <h2 className="text-4xl font-bold text-gray-900">Everything a creator needs</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              { icon: CreditCard, title: 'UPI & Card payments', desc: 'Accept payments via Razorpay. Money transferred directly to your bank.' },
              { icon: Send, title: 'Auto delivery', desc: 'Plans, PDFs, and links delivered to buyers instantly after payment.' },
              { icon: BarChart3, title: 'Order dashboard', desc: 'See all your orders, revenue, and buyers in one clean dashboard.' },
              { icon: Link2, title: 'Bio link storefront', desc: 'Your own branded page at creatorkit.in/yourname — perfect for your Instagram bio.' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex gap-4 bg-white p-6 rounded-2xl border border-gray-100">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
                  <Icon size={18} className="text-indigo-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
                  <p className="text-sm text-gray-500">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-indigo-600 font-semibold text-sm mb-3">PRICING</p>
            <h2 className="text-4xl font-bold text-gray-900">Simple, honest pricing</h2>
            <p className="text-gray-500 mt-3">No commission on sales. Pay only for the platform.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
            {[
              {
                name: 'Free', price: '₹0', period: 'forever',
                features: ['1 product listing', 'Your storefront link', 'Email auto-delivery', 'Razorpay payments', 'Order tracking'],
                cta: 'Get started free', highlight: false,
              },
              {
                name: 'Pro', price: '₹499', period: 'per month',
                features: ['Unlimited products', 'WhatsApp delivery', 'Lead capture', 'Priority support', 'Custom domain (coming soon)'],
                cta: 'Start Pro plan', highlight: true,
                badge: 'Most popular',
              },
            ].map((plan) => (
              <div key={plan.name} className={`relative rounded-2xl p-8 ${plan.highlight ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-200' : 'bg-white border border-gray-200'}`}>
                {'badge' in plan && plan.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-400 text-amber-900 text-xs font-bold px-3 py-1 rounded-full">{plan.badge}</div>
                )}
                <h3 className={`text-lg font-bold ${plan.highlight ? 'text-white' : 'text-gray-900'}`}>{plan.name}</h3>
                <div className="mt-3 mb-6">
                  <span className={`text-5xl font-black ${plan.highlight ? 'text-white' : 'text-gray-900'}`}>{plan.price}</span>
                  <span className={`ml-2 text-sm ${plan.highlight ? 'text-indigo-200' : 'text-gray-400'}`}>/{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-sm">
                      <CheckCircle2 size={16} className={plan.highlight ? 'text-indigo-200' : 'text-indigo-500'} />
                      <span className={plan.highlight ? 'text-indigo-100' : 'text-gray-600'}>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/auth/signup">
                  <Button
                    className="w-full"
                    variant={plan.highlight ? 'secondary' : 'primary'}
                  >
                    {plan.cta}
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 bg-indigo-600">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-white mb-4">Ready to stop losing sales?</h2>
          <p className="text-indigo-200 mb-8">Join creators who are selling on autopilot.</p>
          <Link href="/auth/signup">
            <Button variant="secondary" size="lg" className="gap-2">
              Create your free storefront <ArrowRight size={16} />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-10 px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Zap size={14} className="text-white" />
            </div>
            <span className="font-bold text-gray-900">CreatorKit</span>
          </div>
          <p className="text-sm text-gray-400">© 2024 CreatorKit. Built for Indian creators.</p>
          <div className="flex gap-6 text-sm text-gray-400">
            <a href="#" className="hover:text-gray-600">Privacy</a>
            <a href="#" className="hover:text-gray-600">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
