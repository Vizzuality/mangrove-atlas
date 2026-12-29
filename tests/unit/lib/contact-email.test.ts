import {
  contactEmailHtml,
  contactEmailSubject,
  contactEmailText,
  escapeHtml,
  topicLabel,
} from '@/lib/contact-email';

const DATA = {
  name: 'Ada <b>Lovelace</b>',
  email: 'ada@example.org',
  message: 'Line one\n<script>alert("x")</script>\nLine & three',
  organization: 'Analytical Engines',
  topic: 'datasets',
};

describe('contact email', () => {
  it('escapes HTML special characters', () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;'
    );
  });

  it('maps topic values to their form labels', () => {
    expect(topicLabel('mrtt')).toBe('Mangrove Restoration Tracker Tool');
    expect(topicLabel('unknown')).toBe('unknown');
    expect(topicLabel()).toBe('-');
  });

  it('never puts user input into the HTML unescaped', () => {
    const html = contactEmailHtml(DATA);

    expect(html).not.toContain('<script>');
    expect(html).not.toContain('<b>Lovelace</b>');
    expect(html).toContain('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
    expect(html).toContain('Ada &lt;b&gt;Lovelace&lt;/b&gt;');
  });

  it('is written for the GMW team, not the sender', () => {
    const html = contactEmailHtml(DATA);
    const text = contactEmailText(DATA);

    for (const body of [html, text]) {
      expect(body).toContain('New message from the Global Mangrove Watch contact form.');
      expect(body).not.toMatch(/Hi |We have received your message/);
    }
    expect(text).toContain('Reply to this email to answer Ada <b>Lovelace</b> directly.');
  });

  it('lists every field, with "-" for a missing organization', () => {
    const text = contactEmailText({ ...DATA, organization: undefined });

    expect(text).toContain('Email: ada@example.org');
    expect(text).toContain('Organization: -');
    expect(text).toContain('Topic: Datasets');
    expect(text).toContain(DATA.message);
  });

  it('puts topic and sender in the subject', () => {
    expect(contactEmailSubject(DATA)).toBe(
      'Contact form: Datasets – message from Ada <b>Lovelace</b>'
    );
  });
});
