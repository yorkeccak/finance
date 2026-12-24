import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { z } from 'zod';
import { EnterpriseInquiryEmail } from '@/lib/email-templates/enterprise-inquiry';
import { INQUIRY_MAX_LENGTH as MAX } from '@/lib/enterprise-inquiry-limits';

const ENTERPRISE_RECIPIENTS = [
  'harvey@valyu.ai',
  'hirsh@valyu.ai',
  'alexander.ng@valyu.ai',
  'henk@valyu.ai'
];

// Single-line values: line breaks and other control characters become spaces.
const singleLine = z
  .string()
  .transform((value) => value.replace(/[\p{Cc}\u2028\u2029]+/gu, ' ').trim());

const inquirySchema = z.object({
  companyName: singleLine.pipe(z.string().min(1).max(MAX.companyName)),
  companySize: singleLine.pipe(z.string().max(MAX.companySize)).nullish(),
  industry: singleLine.pipe(z.string().max(MAX.industry)).nullish(),
  contactName: singleLine.pipe(z.string().min(1).max(MAX.contactName)),
  contactEmail: z
    .string()
    .trim()
    .max(MAX.contactEmail)
    .regex(/^[^\s@\p{Cc}<>(),;:"\\[\]]+@[^\s@\p{Cc}<>(),;:"\\[\]]+\.[^\s@\p{Cc}<>(),;:"\\[\]]+$/u),
  jobTitle: singleLine.pipe(z.string().min(1).max(MAX.jobTitle)),
  useCase: z.string().trim().min(1).max(MAX.useCase),
  bookedCall: z.boolean().nullish(),
});

const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_ADDRESS = 5;
const MAX_TOTAL = 50;

// Held in memory, so each server instance counts separately and a restart
// clears it. MAX_TOTAL also bounds the size of this list.
let recentInquiries: { address: string; at: number }[] = [];

function allowInquiry(address: string): boolean {
  const now = Date.now();
  recentInquiries = recentInquiries.filter(({ at }) => now - at < WINDOW_MS);

  if (recentInquiries.length >= MAX_TOTAL) return false;
  const fromAddress = recentInquiries.filter((entry) => entry.address === address);
  if (fromAddress.length >= MAX_PER_ADDRESS) return false;

  recentInquiries.push({ address, at: now });
  return true;
}

export async function POST(req: NextRequest) {
  try {
    const parsed = inquirySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Missing or invalid fields' },
        { status: 400 }
      );
    }

    const {
      companyName,
      companySize,
      industry,
      contactName,
      contactEmail,
      jobTitle,
      useCase,
      bookedCall
    } = parsed.data;

    // The hosting platform sets x-real-ip to the connecting address
    const address = req.headers.get('x-real-ip') ?? 'unknown';
    if (!allowInquiry(address)) {
      return NextResponse.json(
        { error: 'Too many enquiries. Please try again later.' },
        { status: 429 }
      );
    }

    // Generate email HTML
    const emailHtml = EnterpriseInquiryEmail({
      companyName,
      companySize: companySize ?? undefined,
      industry: industry ?? undefined,
      contactName,
      contactEmail,
      jobTitle,
      useCase,
      bookedCall: bookedCall ?? false
    });

    // Send email to Valyu team
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error: sendError } = await resend.emails.send({
      from: 'Finance Enterprise <support@valyu.ai>',
      to: ENTERPRISE_RECIPIENTS,
      replyTo: contactEmail,
      subject: `🏢 Enterprise Inquiry from Finance App - ${companyName}`,
      html: emailHtml
    });
    if (sendError) throw sendError;

    // Track event in PostHog if available
    if (typeof window !== 'undefined' && (window as any).posthog) {
      (window as any).posthog.capture('enterprise_inquiry_submitted', {
        companyName,
        companySize,
        industry,
        jobTitle,
        bookedCall
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Enterprise inquiry submitted successfully'
    });

  } catch (error) {
    console.error('[Enterprise Inquiry API] Error:', error);
    return NextResponse.json(
      { error: 'Failed to submit enterprise inquiry' },
      { status: 500 }
    );
  }
}
