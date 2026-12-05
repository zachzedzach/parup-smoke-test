import { createClient } from 'npm:@supabase/supabase-js@2.49.1';
import webpush from 'npm:web-push@3.6.7';

type MessageRow = {
  id: number;
  golfer: string;
  player: string;
  sender: string;
  player_name: string;
};

type WebhookPayload = {
  type: string;
  table: string;
  schema: string;
  record: MessageRow;
};

const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

Deno.serve(async request => {
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!serviceRoleKey || request.headers.get('authorization') !== `Bearer ${serviceRoleKey}`) {
    return json({ error: 'Unauthorized' }, 401);
  }

  let event: WebhookPayload;
  try { event = await request.json(); } catch { return json({ error: 'Invalid JSON' }, 400); }
  const message = event.record;
  if (event.type !== 'INSERT' || event.schema !== 'public' || event.table !== 'messages' || !message?.id) {
    return json({ ignored: true });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const vapidPublicKey = Deno.env.get('WEB_PUSH_VAPID_PUBLIC_KEY');
  const vapidPrivateKey = Deno.env.get('WEB_PUSH_VAPID_PRIVATE_KEY');
  if (!supabaseUrl || !vapidPublicKey || !vapidPrivateKey) return json({ error: 'Push service is not configured' }, 500);

  const admin = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } });
  const { data: golfer, error: golferError } = await admin
    .from('featured_golfers').select('user_id').eq('id', message.golfer).maybeSingle();
  if (golferError) return json({ error: 'Recipient lookup failed' }, 500);
  const owner = golfer?.user_id as string | null | undefined;

  // Notify Rosanna only for a player's incoming message, never for her own reply.
  if (!owner || message.sender === owner || message.sender !== message.player) return json({ ignored: true });

  const { data: subscriptions, error: subscriptionError } = await admin
    .from('push_subscriptions').select('endpoint,subscription').eq('user_id', owner);
  if (subscriptionError) return json({ error: 'Push subscriptions could not be loaded' }, 500);
  if (!subscriptions?.length) return json({ sent: 0 });

  webpush.setVapidDetails(
    Deno.env.get('WEB_PUSH_VAPID_SUBJECT') || 'https://www.thefourth.club',
    vapidPublicKey,
    vapidPrivateKey
  );
  const payload = JSON.stringify({
    title: `New message from ${(message.player_name || 'a golfer').slice(0, 60)}`,
    body: 'Open Messages in The Fourth Club to reply.',
    tag: `message-${message.player}`,
    url: 'https://www.thefourth.club/?homescreen=1&open=messages'
  });

  const results = await Promise.allSettled(subscriptions.map(async row => {
    try {
      await webpush.sendNotification(row.subscription, payload, { TTL: 60, urgency: 'high' });
      return true;
    } catch (error) {
      const statusCode = Number((error as { statusCode?: number })?.statusCode || 0);
      if (statusCode === 404 || statusCode === 410) {
        await admin.from('push_subscriptions').delete().eq('endpoint', row.endpoint);
      }
      throw error;
    }
  }));
  const sent = results.filter(result => result.status === 'fulfilled').length;
  const failed = results.length - sent;
  if (failed) console.warn(`Message push delivery: ${sent} sent, ${failed} failed.`);
  return json({ sent, failed });
});
