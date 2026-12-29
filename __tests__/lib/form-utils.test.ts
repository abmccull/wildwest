import {
  formatPhoneNumber,
  isValidPhoneNumber,
  isValidEmail,
  validateFile,
  getFileSizeDisplay,
  generateTimeSlots,
  parseBookingTimeSlot,
  formatTimeDisplay,
  leadFormSchema,
  MAX_FILE_SIZE,
} from '@/lib/form-utils';

describe('form-utils', () => {
  describe('formatPhoneNumber', () => {
    it('formats a 10-digit number', () => {
      expect(formatPhoneNumber('8016914065')).toBe('(801) 691-4065');
    });

    it('strips non-digits before formatting', () => {
      expect(formatPhoneNumber('(801) 691-4065')).toBe('(801) 691-4065');
    });

    it('formats a partial number', () => {
      expect(formatPhoneNumber('80169')).toBe('(801) 69');
    });
  });

  describe('isValidPhoneNumber', () => {
    it('accepts 10-digit numbers with punctuation', () => {
      expect(isValidPhoneNumber('(801) 691-4065')).toBe(true);
    });

    it('rejects short numbers', () => {
      expect(isValidPhoneNumber('801691')).toBe(false);
    });
  });

  describe('isValidEmail', () => {
    it('accepts a normal email address', () => {
      expect(isValidEmail('info@wildwestslc.com')).toBe(true);
    });

    it('rejects an address without a domain', () => {
      expect(isValidEmail('info@')).toBe(false);
    });
  });

  describe('validateFile', () => {
    it('accepts a small JPEG', () => {
      const file = new File(['photo'], 'site.jpg', { type: 'image/jpeg' });
      expect(validateFile(file)).toEqual({ isValid: true });
    });

    it('rejects unsupported types', () => {
      const file = new File(['notes'], 'notes.txt', { type: 'text/plain' });
      expect(validateFile(file).isValid).toBe(false);
    });

    it('rejects files over the size limit', () => {
      const file = new File([new Uint8Array(MAX_FILE_SIZE + 1)], 'big.jpg', {
        type: 'image/jpeg',
      });
      expect(validateFile(file).isValid).toBe(false);
    });
  });

  describe('getFileSizeDisplay', () => {
    it('formats bytes and kilobytes', () => {
      expect(getFileSizeDisplay(0)).toBe('0 Bytes');
      expect(getFileSizeDisplay(2048)).toBe('2 KB');
    });
  });

  describe('generateTimeSlots', () => {
    it('covers business hours without starting at closing time', () => {
      const slots = generateTimeSlots();
      expect(slots[0]).toBe('08:00');
      expect(slots).toContain('17:30');
      expect(slots).not.toContain('18:00');
      expect(slots).not.toContain('18:30');
    });
  });

  describe('parseBookingTimeSlot', () => {
    it('converts a morning range to 24-hour time', () => {
      expect(parseBookingTimeSlot('8:00 AM - 10:00 AM')).toBe('08:00');
    });

    it('converts an afternoon range to 24-hour time', () => {
      expect(parseBookingTimeSlot('2:00 PM - 4:00 PM')).toBe('14:00');
    });

    it('returns null when no time is selected', () => {
      expect(parseBookingTimeSlot('')).toBeNull();
      expect(parseBookingTimeSlot(undefined)).toBeNull();
    });
  });

  describe('formatTimeDisplay', () => {
    it('formats midnight and noon', () => {
      expect(formatTimeDisplay('00:00')).toBe('12:00 AM');
      expect(formatTimeDisplay('12:30')).toBe('12:30 PM');
    });
  });

  describe('leadFormSchema', () => {
    const validLead = {
      name: 'Alex Rivera',
      mobile: '8016914065',
      email: 'alex@example.com',
      city: 'Salt Lake City' as const,
      serviceType: 'Flooring' as const,
      whatsappConsent: false,
    };

    it('accepts a complete lead', () => {
      expect(leadFormSchema.safeParse(validLead).success).toBe(true);
    });

    it('rejects a short name', () => {
      expect(leadFormSchema.safeParse({ ...validLead, name: 'A' }).success).toBe(false);
    });

    it('allows an empty optional email', () => {
      expect(leadFormSchema.safeParse({ ...validLead, email: '' }).success).toBe(true);
    });
  });
});
