/**
 * @jest-environment node
 */

import {
  sanitizeInput,
  validateEmail,
  validatePhone,
  leadValidationSchema,
  bookingValidationSchema,
  smsRequestSchema,
} from '@/lib/api-middleware';

describe('api-middleware helpers', () => {
  describe('sanitizeInput', () => {
    it('trims and escapes HTML-sensitive characters', () => {
      expect(sanitizeInput('  <script>alert(1)</script>  ')).toBe(
        '&lt;script&gt;alert(1)&lt;&#x2F;script&gt;'
      );
    });
  });

  describe('validateEmail', () => {
    it('accepts a valid address', () => {
      expect(validateEmail('crew@wildwestslc.com')).toBe(true);
    });

    it('rejects an invalid address', () => {
      expect(validateEmail('not-an-email')).toBe(false);
    });
  });

  describe('validatePhone', () => {
    it('accepts 10 to 15 digits', () => {
      expect(validatePhone('(801) 691-4065')).toBe(true);
      expect(validatePhone('18016914065')).toBe(true);
    });

    it('rejects short values', () => {
      expect(validatePhone('12345')).toBe(false);
    });
  });

  describe('leadValidationSchema', () => {
    it('accepts the public lead form payload', () => {
      const result = leadValidationSchema.safeParse({
        name: 'Alex Rivera',
        mobile: '8016914065',
        email: 'alex@example.com',
        city: 'Salt Lake City',
        service_type: 'Flooring',
        details: 'Replace kitchen floor',
      });
      expect(result.success).toBe(true);
    });

    it('rejects a missing name', () => {
      const result = leadValidationSchema.safeParse({
        mobile: '8016914065',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('bookingValidationSchema', () => {
    it('accepts a dated slot', () => {
      const result = bookingValidationSchema.safeParse({
        slot_date: '2026-12-30',
        slot_time: '08:00',
      });
      expect(result.success).toBe(true);
    });

    it('rejects a malformed time', () => {
      const result = bookingValidationSchema.safeParse({
        slot_date: '2026-12-30',
        slot_time: '8:00 AM',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('smsRequestSchema', () => {
    it('requires a phone number and message', () => {
      expect(
        smsRequestSchema.safeParse({
          phone_number: '8016914065',
          message: 'Please call me about a quote',
          consent: true,
        }).success
      ).toBe(true);

      expect(
        smsRequestSchema.safeParse({
          phone_number: '801',
          message: '',
        }).success
      ).toBe(false);
    });
  });
});
