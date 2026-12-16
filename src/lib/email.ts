import { Order, DeliveryQuoteRequest } from '@/types';
import { formatKoboToNaira } from './utils';

const RESEND_API_ENDPOINT = 'https://api.resend.com/emails';

function escapeHtml(value: string | number | undefined | null): string {
  if (value === undefined || value === null) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw) {
    return raw.replace(/\/$/, '');
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`.replace(/\/$/, '');
  }
  return process.env.NODE_ENV === 'production'
    ? 'https://arubekee.com'
    : 'http://localhost:3000';
}

function getEmailConfig() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const isConfigured = Boolean(apiKey && !apiKey.includes('xxxx') && !apiKey.includes('placeholder'));

  const rawFrom = (process.env.TRANSACTIONAL_FROM_EMAIL || 'orders@arubekee.com').trim();
  const from = rawFrom.includes('<') ? rawFrom : `ARUBEKEE COLLECTION <${rawFrom}>`;

  const ownerEmail = (process.env.OWNER_NOTIFICATION_EMAIL || 'owner@arubekee.com').trim();

  return { apiKey, isConfigured, from, ownerEmail };
}

function isDeliverableEmail(email?: string): email is string {
  if (!email) return false;
  const trimmed = email.trim().toLowerCase();
  return (
    trimmed.includes('@') &&
    !trimmed.endsWith('@arubekee.internal') &&
    trimmed !== 'n/a'
  );
}

async function sendResendEmail(params: {
  to: string | string[];
  subject: string;
  html: string;
  replyTo?: string;
}): Promise<{ sent: boolean; id?: string; error?: string }> {
  const { apiKey, isConfigured, from } = getEmailConfig();

  if (!isConfigured || !apiKey) {
    if (process.env.NODE_ENV !== 'production') {
      console.info(`[Resend] Skipped email "${params.subject}" (RESEND_API_KEY not configured).`);
    }
    return { sent: false, error: 'RESEND_API_KEY not configured' };
  }

  try {
    const res = await fetch(RESEND_API_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: Array.isArray(params.to) ? params.to : [params.to],
        subject: params.subject,
        html: params.html,
        ...(params.replyTo ? { reply_to: params.replyTo } : {}),
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.error('[Resend] API error:', res.status, data);
      return { sent: false, error: data?.message || `HTTP ${res.status}` };
    }

    return { sent: true, id: data?.id };
  } catch (err: any) {
    console.error('[Resend] Request failed:', err?.message || err);
    return { sent: false, error: err?.message || 'Network error' };
  }
}

function wrapEmailLayout(params: {
  eyebrow: string;
  heading: string;
  bodyHtml: string;
}): string {
  const siteUrl = getSiteUrl();

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;padding:0;background-color:#FAF6F0;font-family:'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#181514;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF6F0;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#FFFFFF;border:1px solid #EADDCF;border-radius:14px;overflow:hidden;box-shadow:0 8px 30px rgba(24,21,20,0.06);">
          <!-- Luxury Boutique Header -->
          <tr>
            <td style="background-color:#181514;padding:30px 32px;text-align:center;border-bottom:3px solid #C59B46;">
              <div style="font-family:Georgia,'Times New Roman',serif;font-size:24px;letter-spacing:0.26em;color:#FAF6F0;text-transform:uppercase;">
                ARUBEKEE
              </div>
              <div style="font-size:10px;letter-spacing:0.32em;color:#C59B46;text-transform:uppercase;margin-top:6px;font-weight:600;">
                Collection &bull; Luxury Women&rsquo;s Boutique
              </div>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px;">
              <div style="font-size:11px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#6B1724;margin-bottom:8px;">
                ${escapeHtml(params.eyebrow)}
              </div>
              <h1 style="font-family:Georgia,'Times New Roman',serif;font-size:24px;line-height:1.25;font-weight:400;color:#181514;margin:0 0 20px 0;">
                ${escapeHtml(params.heading)}
              </h1>
              ${params.bodyHtml}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#FAF8F5;padding:22px 32px;border-top:1px solid #EADDCF;text-align:center;font-size:11px;line-height:1.65;color:#635B57;">
              <strong style="color:#181514;letter-spacing:0.08em;">ARUBEKEE COLLECTION</strong><br />
              Curated Contemporary Fashion Boutique &bull; Nationwide Express Delivery<br />
              <a href="${escapeHtml(siteUrl)}" style="color:#6B1724;text-decoration:underline;">${escapeHtml(siteUrl.replace(/^https?:\/\//, ''))}</a>
              &nbsp;•&nbsp;
              <a href="https://wa.me/2349164161091" style="color:#1A5C38;text-decoration:underline;">WhatsApp Concierge</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildItemsTableHtml(order: Order): string {
  if (!order.items || order.items.length === 0) {
    return `<p style="font-size:13px;color:#635B57;margin:12px 0;">Order pieces recorded in your boutique order summary.</p>`;
  }

  const rows = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:10px 0;border-bottom:1px solid #F5F0E8;font-size:13px;color:#181514;">
          <strong>${escapeHtml(item.productName)}</strong><br />
          <span style="font-size:11px;color:#635B57;">Colour: ${escapeHtml(item.colorName || 'Standard')} • Qty: ${escapeHtml(item.quantity)}</span>
        </td>
        <td align="right" style="padding:10px 0;border-bottom:1px solid #F5F0E8;font-size:13px;font-weight:600;color:#181514;white-space:nowrap;">
          ${escapeHtml(formatKoboToNaira(item.totalKobo))}
        </td>
      </tr>`
    )
    .join('');

  return `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:16px 0;border-top:1px solid #EADDCF;">
      ${rows}
      <tr>
        <td style="padding:14px 0 4px 0;font-size:14px;font-weight:700;color:#181514;">Total Paid (NGN)</td>
        <td align="right" style="padding:14px 0 4px 0;font-size:16px;font-weight:700;color:#6B1724;">
          ${escapeHtml(formatKoboToNaira(order.totalKobo))}
        </td>
      </tr>
    </table>`;
}

function formatDestination(order: Order): string {
  if (order.deliveryType === 'aba_pickup') {
    return 'In-Store Boutique Pickup (Collect at the Boutique)';
  }
  const addr = order.shippingAddress;
  const parts = [
    addr?.streetAddress,
    addr?.city,
    addr?.state,
    addr?.landmark ? `Landmark: ${addr.landmark}` : null,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(', ') : 'Doorstep Courier Delivery';
}

export async function sendOrderConfirmationEmails(order: Order): Promise<void> {
  const { ownerEmail } = getEmailConfig();
  const siteUrl = getSiteUrl();
  const trackUrl = `${siteUrl}/track-order?ref=${encodeURIComponent(order.orderNumber)}`;
  const adminUrl = `${siteUrl}/admin/orders/${encodeURIComponent(order.id)}`;
  const destination = formatDestination(order);
  const itemsHtml = buildItemsTableHtml(order);

  const tasks: Promise<unknown>[] = [];

  if (isDeliverableEmail(order.customerEmail)) {
    const postConfirmNote =
      order.deliveryType === 'aba_pickup'
        ? 'Our boutique team will notify you by email and WhatsApp as soon as your pieces are wrapped and ready for in-store collection.'
        : 'Once consigned with our courier partner, we will email your waybill tracking number automatically.';

    const customerHtml = wrapEmailLayout({
      eyebrow: 'Payment Verified & Confirmed',
      heading: `Thank you for your order, ${order.customerName}`,
      bodyHtml: `
        <p style="font-size:14px;line-height:1.65;color:#2A2523;margin:0 0 18px 0;">
          Your payment has settled securely via Paystack. Our boutique team is now carefully inspecting, pressing, and wrapping your selected pieces for you.
        </p>

        <div style="background-color:#FAF8F5;border:1px solid #EADDCF;border-radius:8px;padding:16px;margin-bottom:20px;font-size:13px;line-height:1.7;">
          <div><strong>Order Reference:</strong> <span style="font-family:monospace;color:#6B1724;font-weight:700;">${escapeHtml(order.orderNumber)}</span></div>
          <div><strong>Payment Status:</strong> Paid in Full (${escapeHtml(formatKoboToNaira(order.totalKobo))})</div>
          <div><strong>Fulfilment:</strong> ${escapeHtml(destination)}</div>
        </div>

        <div style="font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#635B57;">
          Pieces in Your Order
        </div>
        ${itemsHtml}

        <div style="text-align:center;margin:28px 0 12px 0;">
          <a href="${escapeHtml(trackUrl)}" style="display:inline-block;background-color:#6B1724;color:#FFFFFF;text-decoration:none;font-size:12px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;padding:14px 28px;border-radius:6px;">
            Track Order Live
          </a>
        </div>
        <p style="font-size:12px;color:#635B57;text-align:center;margin:0;">
          ${escapeHtml(postConfirmNote)}
        </p>
      `,
    });

    tasks.push(
      sendResendEmail({
        to: order.customerEmail,
        subject: `Order Confirmed • ${order.orderNumber} | ARUBEKEE COLLECTION`,
        html: customerHtml,
      })
    );
  }

  if (isDeliverableEmail(ownerEmail)) {
    const ownerHtml = wrapEmailLayout({
      eyebrow: 'New Paid Storefront Order',
      heading: `Order ${order.orderNumber} — ${formatKoboToNaira(order.totalKobo)}`,
      bodyHtml: `
        <p style="font-size:14px;line-height:1.6;color:#2A2523;margin:0 0 16px 0;">
          A new boutique order has been paid in full via Paystack and is ready for garment inspection, wrapping, and dispatch.
        </p>
        <div style="background-color:#FAF8F5;border:1px solid #EADDCF;border-radius:8px;padding:16px;margin-bottom:20px;font-size:13px;line-height:1.7;">
          <div><strong>Customer:</strong> ${escapeHtml(order.customerName)}</div>
          <div><strong>Phone / WhatsApp:</strong> ${escapeHtml(order.customerPhone)}</div>
          <div><strong>Email:</strong> ${escapeHtml(order.customerEmail)}</div>
          <div><strong>Destination:</strong> ${escapeHtml(destination)}</div>
        </div>
        ${itemsHtml}
        <div style="text-align:center;margin:24px 0 8px 0;">
          <a href="${escapeHtml(adminUrl)}" style="display:inline-block;background-color:#181514;color:#FFFFFF;text-decoration:none;font-size:12px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;padding:14px 26px;border-radius:6px;">
            Open Order in Admin
          </a>
        </div>
      `,
    });

    tasks.push(
      sendResendEmail({
        to: ownerEmail,
        subject: `New Paid Order: ${order.orderNumber} (${formatKoboToNaira(order.totalKobo)})`,
        html: ownerHtml,
        replyTo: isDeliverableEmail(order.customerEmail) ? order.customerEmail : undefined,
      })
    );
  }

  await Promise.allSettled(tasks);
}

export async function sendInventoryConflictAlertEmail(order: Order): Promise<void> {
  const { ownerEmail } = getEmailConfig();
  if (!isDeliverableEmail(ownerEmail)) return;

  const siteUrl = getSiteUrl();
  const adminUrl = `${siteUrl}/admin/orders/${encodeURIComponent(order.id)}`;

  const html = wrapEmailLayout({
    eyebrow: 'Urgent Action Required • Inventory Conflict',
    heading: `Order ${order.orderNumber} Quarantined`,
    bodyHtml: `
      <p style="font-size:14px;line-height:1.6;color:#8C1823;margin:0 0 16px 0;">
        Payment of <strong>${escapeHtml(formatKoboToNaira(order.totalKobo))}</strong> settled after the 15-minute reservation expired, and stock was already claimed by another buyer. Please review to restock or refund the customer.
      </p>
      <div style="background-color:#FDF2F3;border:1px solid #F5C2CB;border-radius:8px;padding:16px;margin-bottom:20px;font-size:13px;line-height:1.7;">
        <div><strong>Customer:</strong> ${escapeHtml(order.customerName)} (${escapeHtml(order.customerPhone)})</div>
        <div><strong>Email:</strong> ${escapeHtml(order.customerEmail)}</div>
        <div><strong>Payment Ref:</strong> ${escapeHtml(order.paymentReference || 'N/A')}</div>
      </div>
      <div style="text-align:center;margin:24px 0 8px 0;">
        <a href="${escapeHtml(adminUrl)}" style="display:inline-block;background-color:#8C1823;color:#FFFFFF;text-decoration:none;font-size:12px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;padding:14px 26px;border-radius:6px;">
          Resolve Quarantined Order
        </a>
      </div>
    `,
  });

  await sendResendEmail({
    to: ownerEmail,
    subject: `[URGENT] Inventory Conflict on Order ${order.orderNumber}`,
    html,
  });
}

export async function sendOrderStatusUpdateEmail(
  order: Order,
  action: 'dispatch' | 'deliver' | 'cancel',
  cancelReason?: string
): Promise<void> {
  if (!isDeliverableEmail(order.customerEmail)) return;

  const siteUrl = getSiteUrl();
  const trackUrl = `${siteUrl}/track-order?ref=${encodeURIComponent(order.orderNumber)}`;
  const destination = formatDestination(order);

  if (action === 'dispatch') {
    const waybillLine = order.trackingNumber
      ? `<div><strong>Waybill / Tracking Number:</strong> <span style="font-family:monospace;color:#6B1724;font-weight:700;">${escapeHtml(order.trackingNumber)}</span></div>`
      : '';
    const carrierLinkLine = order.trackingUrl
      ? `<div><strong>Courier Portal:</strong> <a href="${escapeHtml(order.trackingUrl)}" style="color:#6B1724;">Track on Courier Website</a></div>`
      : '';

    const html = wrapEmailLayout({
      eyebrow: 'Order Dispatched & In Transit',
      heading: `Your parcel is on the way, ${order.customerName}`,
      bodyHtml: `
        <p style="font-size:14px;line-height:1.65;color:#2A2523;margin:0 0 18px 0;">
          Your ARUBEKEE COLLECTION pieces have passed our boutique quality check and have been dispatched to you.
        </p>
        <div style="background-color:#FAF8F5;border:1px solid #EADDCF;border-radius:8px;padding:16px;margin-bottom:20px;font-size:13px;line-height:1.75;">
          <div><strong>Order Reference:</strong> ${escapeHtml(order.orderNumber)}</div>
          <div><strong>Courier / Carrier:</strong> ${escapeHtml(order.carrierName || 'Waybill Courier')}</div>
          ${waybillLine}
          ${carrierLinkLine}
          <div><strong>Destination:</strong> ${escapeHtml(destination)}</div>
        </div>
        ${buildItemsTableHtml(order)}
        <div style="text-align:center;margin:28px 0 12px 0;">
          <a href="${escapeHtml(trackUrl)}" style="display:inline-block;background-color:#6B1724;color:#FFFFFF;text-decoration:none;font-size:12px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;padding:14px 28px;border-radius:6px;">
            Track Parcel &amp; Confirm Delivery
          </a>
        </div>
      `,
    });

    await sendResendEmail({
      to: order.customerEmail,
      subject: `Dispatched: Order ${order.orderNumber} | ARUBEKEE COLLECTION`,
      html,
    });
    return;
  }

  if (action === 'deliver') {
    const html = wrapEmailLayout({
      eyebrow: 'Delivery Confirmed',
      heading: `Thank you for wearing ARUBEKEE, ${order.customerName}`,
      bodyHtml: `
        <p style="font-size:14px;line-height:1.65;color:#2A2523;margin:0 0 18px 0;">
          Order <strong>${escapeHtml(order.orderNumber)}</strong> has been marked as delivered. Thank you for shopping with our boutique &mdash; we hope your pieces bring effortless poise to every occasion.
        </p>
        <div style="text-align:center;margin:24px 0 8px 0;">
          <a href="${escapeHtml(trackUrl)}" style="display:inline-block;background-color:#181514;color:#FFFFFF;text-decoration:none;font-size:12px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;padding:12px 24px;border-radius:6px;">
            View Order Receipt
          </a>
        </div>
      `,
    });

    await sendResendEmail({
      to: order.customerEmail,
      subject: `Delivered: Order ${order.orderNumber} | ARUBEKEE COLLECTION`,
      html,
    });
    return;
  }

  if (action === 'cancel') {
    const html = wrapEmailLayout({
      eyebrow: 'Order Cancelled & Refund Initiated',
      heading: `Update on Order ${order.orderNumber}`,
      bodyHtml: `
        <p style="font-size:14px;line-height:1.65;color:#2A2523;margin:0 0 16px 0;">
          Hello ${escapeHtml(order.customerName)}, your order <strong>${escapeHtml(order.orderNumber)}</strong> has been cancelled and a refund has been initiated.
        </p>
        ${
          cancelReason
            ? `<div style="background-color:#FAF8F5;border:1px solid #EADDCF;border-radius:8px;padding:14px;margin-bottom:18px;font-size:13px;"><strong>Reason:</strong> ${escapeHtml(cancelReason)}</div>`
            : ''
        }
        <p style="font-size:13px;line-height:1.6;color:#635B57;margin:0;">
          If you have any questions, please reach our concierge directly on WhatsApp (+234 916 416 1091).
        </p>
      `,
    });

    await sendResendEmail({
      to: order.customerEmail,
      subject: `Order Cancelled: ${order.orderNumber} | ARUBEKEE COLLECTION`,
      html,
    });
  }
}

export async function sendDeliveryQuoteEmails(quote: DeliveryQuoteRequest): Promise<void> {
  const { ownerEmail } = getEmailConfig();
  const siteUrl = getSiteUrl();
  const tasks: Promise<unknown>[] = [];

  const itemsListHtml = (quote.items || [])
    .map(
      (it) =>
        `<li style="margin-bottom:6px;"><strong>${escapeHtml(it.productName)}</strong> (${escapeHtml(it.variantSummary)}) x${escapeHtml(it.quantity)} — ${escapeHtml(formatKoboToNaira(it.subtotalKobo))}</li>`
    )
    .join('');

  if (isDeliverableEmail(ownerEmail)) {
    const ownerHtml = wrapEmailLayout({
      eyebrow: 'Custom Delivery Quote Request',
      heading: `New Logistics Request from ${quote.customerName}`,
      bodyHtml: `
        <div style="background-color:#FAF8F5;border:1px solid #EADDCF;border-radius:8px;padding:16px;margin-bottom:18px;font-size:13px;line-height:1.7;">
          <div><strong>Quote ID:</strong> ${escapeHtml(quote.id)}</div>
          <div><strong>Customer:</strong> ${escapeHtml(quote.customerName)}</div>
          <div><strong>Phone / WhatsApp:</strong> ${escapeHtml(quote.phone)}</div>
          <div><strong>Email:</strong> ${escapeHtml(quote.email)}</div>
          <div><strong>Destination:</strong> ${escapeHtml(quote.streetAddress)}, ${escapeHtml(quote.city)}, ${escapeHtml(quote.state)}</div>
          ${quote.landmark ? `<div><strong>Landmark:</strong> ${escapeHtml(quote.landmark)}</div>` : ''}
          ${quote.ownerNotes ? `<div><strong>Customer Notes:</strong> ${escapeHtml(quote.ownerNotes)}</div>` : ''}
          <div><strong>Garments Subtotal:</strong> ${escapeHtml(formatKoboToNaira(quote.subtotalKobo))}</div>
        </div>
        <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:#635B57;margin-bottom:8px;">Requested Pieces</div>
        <ul style="padding-left:18px;font-size:13px;color:#181514;margin:0 0 22px 0;">${itemsListHtml}</ul>
        <div style="text-align:center;">
          <a href="${escapeHtml(siteUrl)}/admin#delivery-quotes" style="display:inline-block;background-color:#181514;color:#FFFFFF;text-decoration:none;font-size:12px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;padding:13px 26px;border-radius:6px;">
            Review Quote in Admin
          </a>
        </div>
      `,
    });

    tasks.push(
      sendResendEmail({
        to: ownerEmail,
        subject: `New Delivery Quote Request: ${quote.city}, ${quote.state} (${formatKoboToNaira(quote.subtotalKobo)})`,
        html: ownerHtml,
        replyTo: isDeliverableEmail(quote.email) ? quote.email : undefined,
      })
    );
  }

  if (isDeliverableEmail(quote.email)) {
    const customerHtml = wrapEmailLayout({
      eyebrow: 'Delivery Quote Request Received',
      heading: `We're checking courier rates for ${quote.city}, ${quote.state}`,
      bodyHtml: `
        <p style="font-size:14px;line-height:1.65;color:#2A2523;margin:0 0 18px 0;">
          Hello ${escapeHtml(quote.customerName)}, our boutique concierge has received your delivery quote request and will contact you within 2 to 4 business hours via WhatsApp or email with exact courier pricing.
        </p>
        <div style="background-color:#FAF8F5;border:1px solid #EADDCF;border-radius:8px;padding:16px;margin-bottom:18px;font-size:13px;line-height:1.7;">
          <div><strong>Quote Reference:</strong> ${escapeHtml(quote.id)}</div>
          <div><strong>Destination:</strong> ${escapeHtml(quote.city)}, ${escapeHtml(quote.state)}</div>
          <div><strong>Garments Subtotal:</strong> ${escapeHtml(formatKoboToNaira(quote.subtotalKobo))}</div>
        </div>
        <ul style="padding-left:18px;font-size:13px;color:#181514;margin:0;">${itemsListHtml}</ul>
      `,
    });

    tasks.push(
      sendResendEmail({
        to: quote.email,
        subject: `Delivery Quote Received (${quote.id}) | ARUBEKEE COLLECTION`,
        html: customerHtml,
      })
    );
  }

  await Promise.allSettled(tasks);
}

export async function sendContactEnquiryEmails(params: {
  fullName: string;
  email: string;
  phone: string;
  message: string;
}): Promise<{ ownerNotified: boolean }> {
  const { ownerEmail } = getEmailConfig();
  const tasks: Promise<{ sent: boolean; id?: string; error?: string }>[] = [];

  if (isDeliverableEmail(ownerEmail)) {
    const ownerHtml = wrapEmailLayout({
      eyebrow: 'Storefront Contact Enquiry',
      heading: `New message from ${params.fullName}`,
      bodyHtml: `
        <div style="background-color:#FAF8F5;border:1px solid #EADDCF;border-radius:8px;padding:16px;margin-bottom:18px;font-size:13px;line-height:1.7;">
          <div><strong>Name:</strong> ${escapeHtml(params.fullName)}</div>
          <div><strong>Email:</strong> ${escapeHtml(params.email)}</div>
          <div><strong>Phone / WhatsApp:</strong> ${escapeHtml(params.phone)}</div>
        </div>
        <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:#635B57;margin-bottom:8px;">Message</div>
        <div style="font-size:14px;line-height:1.65;color:#181514;white-space:pre-line;background-color:#FFFFFF;border:1px solid #E8DFD3;border-radius:8px;padding:16px;">${escapeHtml(params.message)}</div>
      `,
    });

    tasks.push(
      sendResendEmail({
        to: ownerEmail,
        subject: `Contact Enquiry from ${params.fullName} | ARUBEKEE COLLECTION`,
        html: ownerHtml,
        replyTo: params.email,
      })
    );
  }

  if (isDeliverableEmail(params.email)) {
    const customerHtml = wrapEmailLayout({
      eyebrow: 'Message Received',
      heading: `Thank you for reaching out, ${params.fullName}`,
      bodyHtml: `
        <p style="font-size:14px;line-height:1.65;color:#2A2523;margin:0 0 16px 0;">
          Thank you for writing to our boutique. We have received your message and a stylist from our concierge team will respond via email or WhatsApp (+234 916 416 1091) shortly.
        </p>
        <div style="background-color:#FAF8F5;border:1px solid #EADDCF;border-radius:8px;padding:14px;font-size:13px;color:#635B57;white-space:pre-line;">${escapeHtml(params.message)}</div>
      `,
    });

    tasks.push(
      sendResendEmail({
        to: params.email,
        subject: 'We received your enquiry | ARUBEKEE COLLECTION',
        html: customerHtml,
      })
    );
  }

  const results = await Promise.all(tasks);
  return { ownerNotified: Boolean(results[0]?.sent) };
}
