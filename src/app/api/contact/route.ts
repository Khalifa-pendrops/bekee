import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { sendContactEnquiryEmails } from '@/lib/email';

const contactSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name'),
  email: z.string().trim().email('Please enter a valid email address'),
  phone: z.string().trim().min(7, 'Please enter a valid phone or WhatsApp number'),
  message: z.string().trim().min(10, 'Please enter a brief message (at least 10 characters)'),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Please check all contact form fields.' },
        { status: 400 }
      );
    }

    await sendContactEnquiryEmails(parsed.data);

    return NextResponse.json({
      success: true,
      message: 'Your enquiry has been delivered to our boutique team.',
    });
  } catch (err: any) {
    console.error('[API /api/contact] Error:', err);
    return NextResponse.json(
      { error: 'Unable to send your message right now. Please try WhatsApp instead.' },
      { status: 500 }
    );
  }
}
