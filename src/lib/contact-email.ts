import { TOPICS } from '@/components/contact/constants';

export interface ContactEmailProps {
  name: string;
  email: string;
  message: string;
  organization?: string;
  topic?: string;
}

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

// Every value comes from the public contact form, so it must never reach the HTML unescaped.
export const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);

export const topicLabel = (topic?: string) =>
  TOPICS.find(({ value }) => value === topic)?.label ?? topic ?? '-';

const FONT =
  '-apple-system,BlinkMacSystemFont,&quot;Segoe UI&quot;,Roboto,Oxygen-Sans,Ubuntu,Cantarell,&quot;Helvetica Neue&quot;,sans-serif';

export function contactEmailSubject({ name, topic }: ContactEmailProps) {
  return `Contact form: ${topicLabel(topic)} – message from ${name}`;
}

export function contactEmailText({ name, email, organization, topic, message }: ContactEmailProps) {
  return [
    'New message from the Global Mangrove Watch contact form.',
    '',
    `Name: ${name}`,
    `Email: ${email}`,
    `Organization: ${organization || '-'}`,
    `Topic: ${topicLabel(topic)}`,
    '',
    'Message:',
    message,
    '',
    `Reply to this email to answer ${name} directly.`,
    '',
  ].join('\n');
}

export function contactEmailHtml({ name, email, organization, topic, message }: ContactEmailProps) {
  const rows: [string, string][] = [
    ['Name', escapeHtml(name)],
    ['Email', `<a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a>`],
    ['Organization', escapeHtml(organization || '-')],
    ['Topic', escapeHtml(topicLabel(topic))],
  ];

  return `<!DOCTYPE html>
<html lang="en">
  <head><meta charset="utf-8" /><title>Contact form message</title></head>
  <body style="margin:0;padding:24px;background:#ffffff;font-family:${FONT};font-size:16px;line-height:26px;color:#1f2937;">
    <div style="max-width:600px;margin:0 auto;">
      <p style="margin:0 0 16px;">New message from the Global Mangrove Watch contact form.</p>
      <table role="presentation" style="border-collapse:collapse;margin:0 0 16px;">
        ${rows
          .map(
            ([label, value]) =>
              `<tr><td style="padding:2px 16px 2px 0;font-weight:600;vertical-align:top;">${label}</td><td style="padding:2px 0;">${value}</td></tr>`
          )
          .join('\n        ')}
      </table>
      <div style="padding:20px;border:1px solid #e5e7eb;border-radius:8px;background:#f3f4f6;white-space:pre-wrap;">${escapeHtml(message)}</div>
      <p style="margin:16px 0 0;color:#6b7280;font-size:14px;">Reply to this email to answer ${escapeHtml(name)} directly.</p>
    </div>
  </body>
</html>
`;
}
