import emailjs from '@emailjs/browser';
import type { EmailSendResult, FeedbackPayload } from '@/types';
import { getFeedbackCooldownRemainingMs, markFeedbackSent } from '@/utils/storage';

const RECIPIENT_EMAIL = 'xlearner001@gmail.com';
const COOLDOWN_MS = 30_000;

function formatStarRating(rating: number): string {
  const full = Math.max(0, Math.min(5, Math.round(rating)));
  return `${'★'.repeat(full)}${'☆'.repeat(5 - full)} (${full}/5)`;
}

export async function sendFeedbackEmail(payload: FeedbackPayload): Promise<EmailSendResult> {
  // Spam guard: honeypot field must be empty
  if (payload.honeypot && payload.honeypot.trim().length > 0) {
    return {
      ok: true,
      mode: 'demo',
      message: 'Feedback received.',
    };
  }

  // Rate-limit guard
  const remaining = getFeedbackCooldownRemainingMs(COOLDOWN_MS);
  if (remaining > 0) {
    const secs = Math.ceil(remaining / 1000);
    return {
      ok: false,
      mode: 'demo',
      message: `Please wait ${secs}s before submitting another response.`,
    };
  }

  const templateParams = {
    to_email: RECIPIENT_EMAIL,
    from_name: payload.name.trim() || 'Anonymous Learner',
    from_email: payload.email.trim() || 'Not provided',
    rating_number: String(payload.rating),
    rating_stars: formatStarRating(payload.rating),
    comments: payload.comments.trim() || 'No additional comments.',
    category: payload.category.charAt(0).toUpperCase() + payload.category.slice(1),
    score:
      payload.score !== undefined && payload.total !== undefined
        ? `${payload.score}/${payload.total}`
        : 'N/A',
    timestamp: new Date(payload.timestamp).toLocaleString(),
  };

  // Option 1: Optional Express/Nodemailer backend if configured
  const apiUrl = import.meta.env.VITE_FEEDBACK_API_URL as string | undefined;
  if (apiUrl && apiUrl.trim().length > 0) {
    const response = await fetch(apiUrl.trim(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(templateParams),
    });

    if (!response.ok) {
      throw new Error(`Feedback server responded with ${response.status}`);
    }

    markFeedbackSent();
    return {
      ok: true,
      mode: 'api',
      message: `Feedback sent to ${RECIPIENT_EMAIL}.`,
    };
  }

  // Option 2: Primary EmailJS integration
  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID as string | undefined;
  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID as string | undefined;
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY as string | undefined;

  const isPlaceholder = (val?: string) =>
    !val || val.trim().length === 0 || val.includes('your_') || val.includes('_here');

  if (!isPlaceholder(serviceId) && !isPlaceholder(templateId) && !isPlaceholder(publicKey)) {
    await emailjs.send(serviceId as string, templateId as string, templateParams, {
      publicKey: publicKey as string,
    });
    markFeedbackSent();
    return {
      ok: true,
      mode: 'emailjs',
      message: `Thank you! Your feedback has been delivered to ${RECIPIENT_EMAIL}.`,
    };
  }

  // Graceful preview/demo fallback when .env keys are not yet configured
  await new Promise((resolve) => setTimeout(resolve, 900));
  markFeedbackSent();
  return {
    ok: true,
    mode: 'demo',
    message: `Demo mode: Feedback validated and formatted for ${RECIPIENT_EMAIL}. Add your EmailJS keys in .env to deliver live emails.`,
  };
}
