#!/usr/bin/env node
/*
 * Creates the EnglishCamp PayPal plan: $20.00 USD every 6 months, no trial, no setup fee, no tax.
 * Run it on your own computer. Credentials are read from the environment (or from a .dev.vars-style
 * file passed with --vars), are sent only to PayPal's API, and are never printed.
 *
 *   PAYPAL_ENV=sandbox PAYPAL_CLIENT_ID=... PAYPAL_CLIENT_SECRET=... PAYPAL_PLAN_ID=<current plan> \
 *     node scripts/paypal-six-month-plan.cjs
 *   node scripts/paypal-six-month-plan.cjs --vars .dev.vars
 *   node scripts/paypal-six-month-plan.cjs --webhook https://<site>/api/billing/webhook   (also registers the listener)
 *
 * PAYPAL_PLAN_ID (optional) is the plan in use today: its product is reused, so the new plan sits next
 * to it in the same PayPal product. Without it, a new "EnglishCamp membership" service product is created.
 * Nothing in EnglishCamp changes until you set the new plan ID as the Worker secret PAYPAL_PLAN_ID.
 */
const fs = require('node:fs');

function readVars(path) {
  const out = {};
  for (const line of fs.readFileSync(path, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) out[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
  return out;
}

async function main() {
  const at = process.argv.indexOf('--vars');
  const env = { ...process.env, ...(at > 0 ? readVars(process.argv[at + 1]) : {}) };
  const mode = env.PAYPAL_ENV;
  if (!['sandbox', 'live'].includes(mode)) throw new Error('Set PAYPAL_ENV to sandbox or live.');
  if (!env.PAYPAL_CLIENT_ID || !env.PAYPAL_CLIENT_SECRET) throw new Error('Set PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET.');
  const base = mode === 'sandbox' ? 'https://api-m.sandbox.paypal.com' : 'https://api-m.paypal.com';

  const tokenResponse = await fetch(base + '/v1/oauth2/token', {
    method: 'POST',
    headers: { Authorization: 'Basic ' + Buffer.from(env.PAYPAL_CLIENT_ID + ':' + env.PAYPAL_CLIENT_SECRET).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials',
  });
  if (!tokenResponse.ok) throw new Error(`PayPal sign-in failed (${tokenResponse.status}). Check the ${mode} app credentials.`);
  const { access_token: token } = await tokenResponse.json();
  const api = async (path, method = 'GET', body, requestId) => {
    const r = await fetch(base + path, { method, headers: { Authorization: 'Bearer ' + token, Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}), ...(requestId ? { 'PayPal-Request-Id': requestId } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
    const text = await r.text();
    if (!r.ok) throw new Error(`PayPal ${method} ${path} failed (${r.status}): ${text.slice(0, 300)}`);
    return text ? JSON.parse(text) : {};
  };

  let productId = env.PAYPAL_PRODUCT_ID;
  if (!productId && /^P-[A-Z0-9]+$/.test(env.PAYPAL_PLAN_ID || '')) productId = (await api('/v1/billing/plans/' + env.PAYPAL_PLAN_ID)).product_id;
  if (!productId) productId = (await api('/v1/catalogs/products', 'POST', { name: 'EnglishCamp membership', description: 'Full access to EnglishCamp English courses and practice.', type: 'SERVICE' }, 'englishcamp-product-v1')).id;

  const plan = await api('/v1/billing/plans', 'POST', {
    product_id: productId,
    name: 'EnglishCamp · 6 months',
    description: '$20 USD covers 6 months of EnglishCamp. Renews every 6 months until cancelled.',
    status: 'ACTIVE',
    billing_cycles: [{ frequency: { interval_unit: 'MONTH', interval_count: 6 }, tenure_type: 'REGULAR', sequence: 1, total_cycles: 0, pricing_scheme: { fixed_price: { value: '20.00', currency_code: 'USD' } } }],
    payment_preferences: { auto_bill_outstanding: true, setup_fee: { value: '0', currency_code: 'USD' }, setup_fee_failure_action: 'CANCEL', payment_failure_threshold: 1 },
  }, `englishcamp-six-month-20-usd-${productId}`);

  // PayPal answers a create with a minimal body (no billing cycles), so read the plan back before checking it.
  const saved = await api('/v1/billing/plans/' + plan.id);
  const c = saved.billing_cycles?.[0];
  const ok = saved.status === 'ACTIVE' && c?.frequency?.interval_count === 6 && c?.frequency?.interval_unit === 'MONTH' && Number(c?.pricing_scheme?.fixed_price?.value) === 20;
  if (!ok) throw new Error('PayPal created a plan that does not match $20 every 6 months. Do not use it: ' + plan.id);

  const hookAt = process.argv.indexOf('--webhook');
  let webhookId = '';
  if (hookAt > 0) {
    const url = process.argv[hookAt + 1];
    if (!/^https:\/\/[a-z0-9.-]+\/api\/billing\/webhook$/.test(url || '')) throw new Error('--webhook needs https://<host>/api/billing/webhook');
    const events = ['BILLING.SUBSCRIPTION.CREATED', 'BILLING.SUBSCRIPTION.ACTIVATED', 'BILLING.SUBSCRIPTION.UPDATED', 'BILLING.SUBSCRIPTION.CANCELLED', 'BILLING.SUBSCRIPTION.SUSPENDED', 'BILLING.SUBSCRIPTION.EXPIRED', 'BILLING.SUBSCRIPTION.PAYMENT.FAILED', 'PAYMENT.SALE.COMPLETED', 'PAYMENT.SALE.REFUNDED', 'PAYMENT.SALE.REVERSED'];
    const existing = ((await api('/v1/notifications/webhooks')).webhooks || []).find(w => w.url === url);
    webhookId = existing ? existing.id : (await api('/v1/notifications/webhooks', 'POST', { url, event_types: events.map(name => ({ name })) })).id;
    console.log(`Webhook listener ${existing ? 'already registered' : 'registered'}: ${webhookId} -> ${url}`);
  }
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### PayPal ${mode}\n\n| Secret | Value |\n| --- | --- |\n| ${mode === 'sandbox' ? 'STAGING_' : ''}PAYPAL_PLAN_ID | \`${plan.id}\` |\n${webhookId ? `| ${mode === 'sandbox' ? 'STAGING_' : ''}PAYPAL_WEBHOOK_ID | \`${webhookId}\` |\n` : ''}\nThese are IDs, not credentials. Add them as repository secrets.\n`);

  console.log(`\nCreated ${mode} plan: ${plan.id}  ($20.00 USD every 6 months, product ${productId})\n`);
  console.log('Next steps (production Worker):');
  if (env.PAYPAL_PLAN_ID) console.log(`  npx wrangler secret put PAYPAL_LEGACY_PLAN_ID   # paste ${env.PAYPAL_PLAN_ID} — keeps existing $2 monthly subscribers renewing`);
  console.log(`  npx wrangler secret put PAYPAL_PLAN_ID          # paste ${plan.id}`);
  console.log('New checkouts then use $20 for 6 months. The webhook listener does not change.');
}

main().catch(e => { console.error('\n' + e.message); process.exit(1); });
