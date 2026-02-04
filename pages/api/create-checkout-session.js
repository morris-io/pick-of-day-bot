import { stripe }            from '../../lib/stripe';
import { getServerSession }  from 'next-auth/next';
import { authOptions }       from './auth/[...nextauth]';

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  try {
    const stripeOptions = {
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [{
        price: process.env.STRIPE_PRICE_ID,
        quantity: 1
      }],
      subscription_data: {
        trial_period_days: 7
      },
      success_url: `${siteUrl}/dashboard`,
      cancel_url:  `${siteUrl}/dashboard`,
    };

    if (session?.user?.email) {
      stripeOptions.customer_email = session.user.email;
    }

    const checkoutSession = await stripe.checkout.sessions.create(stripeOptions);

    res.status(200).json({ url: checkoutSession.url });

  } catch (err) {
    console.error("Stripe Error:", err.message);
    res.status(500).json({ error: 'Unable to start checkout.', message: err.message });
  }
}