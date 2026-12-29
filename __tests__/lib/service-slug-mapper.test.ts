import {
  findBestMatch,
  getEnhancedSlugFromCSV,
  getServiceCategory,
  hasEnhancedContent,
  normalizeSlug,
} from '@/lib/service-slug-mapper';

describe('service slug mapper', () => {
  it('normalizes punctuation and casing', () => {
    expect(normalizeSlug(' Kitchen Remodel! ')).toBe('kitchen-remodel');
  });

  it('maps CSV slugs onto enhanced content slugs', () => {
    expect(getEnhancedSlugFromCSV('kitchen-remodel')).toBe('kitchen-remodeling');
    expect(getEnhancedSlugFromCSV('unknown-service')).toBeNull();
  });

  it('detects enhanced content for mapped slugs', () => {
    expect(hasEnhancedContent('kitchen-remodeling')).toBe(true);
    expect(hasEnhancedContent('not-a-service')).toBe(false);
  });

  it('finds the best enhanced match for a known slug', () => {
    expect(findBestMatch('bathroom-renovation')).toBe('bathroom-remodeling');
    expect(findBestMatch('hvac')).toBe('hvac-services');
  });

  it('returns the category for an enhanced service slug', () => {
    expect(getServiceCategory('flooring-installation')).toBe('Flooring');
    expect(getServiceCategory('unknown')).toBeNull();
  });
});
