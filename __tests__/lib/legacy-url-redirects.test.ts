import { findLegacyServiceMapping, LEGACY_SERVICE_MAPPINGS } from '@/lib/legacy-url-redirects';

describe('legacy URL redirects', () => {
  it('returns an exact mapping when one exists', () => {
    expect(findLegacyServiceMapping('residential-junk-removal')).toBe('junk-removal');
    expect(LEGACY_SERVICE_MAPPINGS['hardwood-flooring-installation']).toBe(
      'hardwood-flooring-installation'
    );
  });

  it('strips common marketing suffixes before matching', () => {
    expect(findLegacyServiceMapping('laminate-flooring-installation-quote')).toBe(
      'laminate-flooring-installation'
    );
  });

  it('falls back to a category slug for unknown flooring URLs', () => {
    expect(findLegacyServiceMapping('custom-floor-refinish')).toBe('flooring-installation');
  });

  it('falls back to demolition for unknown demo URLs', () => {
    expect(findLegacyServiceMapping('garage-demo-help')).toBe('demolition-services');
  });

  it('returns null when no mapping can be inferred', () => {
    expect(findLegacyServiceMapping('unrelated-page')).toBeNull();
  });
});
