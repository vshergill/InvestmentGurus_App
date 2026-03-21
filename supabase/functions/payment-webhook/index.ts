import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'jsr:@supabase/supabase-js@2'
import { crypto } from 'https://deno.land/std@0.177.0/crypto/mod.ts'

const WEBHOOK_SECRET = Deno.env.get('LEMON_SQUEEZY_WEBHOOK_SECRET')!

// 1. VERIFY SIGNATURE (CRITICAL)
async function verifySignature(rawBody: ArrayBuffer, signature: string): Promise<boolean> {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(WEBHOOK_SECRET),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const hmac = await crypto.subtle.sign('HMAC', key, rawBody)
  const hexSignature = Array.from(new Uint8Array(hmac))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
  return hexSignature === signature
}

serve(async (req) => {
  const signature = req.headers.get('x-signature')
  if (!signature) {
    return new Response('Missing signature', { status: 401 })
  }

  const rawBody = await req.arrayBuffer()
  const isValid = await verifySignature(rawBody, signature)
  
  if (!isValid) {
    return new Response('Invalid signature', { status: 401 })
  }

  const decoder = new TextDecoder()
  const payload = decoder.decode(rawBody)
  const event = JSON.parse(payload)
  const eventName = event.meta.event_name
  const customData = event.meta.custom_data
  const userId = customData?.user_id

  console.log(`Received event: ${eventName} for user: ${userId}`)

  if (!userId) {
    return new Response('Webhook processed (No user_id)', { status: 200 })
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  try {
    if (eventName === 'subscription_created' || eventName === 'subscription_updated') {
      const attributes = event.data.attributes
      const subscriptionId = event.data.id
      const customerId = attributes.customer_id
      const status = attributes.status
      const endsAt = attributes.renews_at

      // Map LemonSqueezy status to our status
      const subStatus = status === 'active' ? 'active' : 
                       status === 'past_due' ? 'past_due' : 
                       status === 'cancelled' ? 'cancelled' : 'none'

      const { error } = await supabase
        .from('profiles')
        .update({
          subscription_status: subStatus,
          subscription_id: subscriptionId,
          lemon_squeezy_customer_id: customerId.toString(),
          current_period_end: endsAt,
          is_paid: status === 'active',
          updated_at: new Date().toISOString(),
          runs_count: 0,
          billing_cycle_start: new Date().toISOString()
        })
        .eq('id', userId)

      if (error) throw error
    } 
    else if (eventName === 'subscription_cancelled') {
        const { error } = await supabase
        .from('profiles')
        .update({
          subscription_status: 'cancelled',
          is_paid: false,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId)

        if (error) throw error
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (error) {
    console.error('Webhook error:', error)
    return new Response(JSON.stringify({ error: error.message }), { status: 500 })
  }
})
