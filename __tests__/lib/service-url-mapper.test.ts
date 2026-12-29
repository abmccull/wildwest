/**
 * @jest-environment node
 */

import { findClosestServiceMatch, findServiceByUrl } from '@/lib/service-url-mapper';

describe('service URL mapper', () => {
  it('finds a published city and service combination', () => {
    const service = findServiceByUrl('salt-lake-city-ut', 'hardwood-floor-installation');
    expect(service).not.toBeNull();
    expect(service?.urlSlug).toContain('salt-lake-city-ut');
    expect(service?.keyword.toLowerCase()).toContain('hardwood');
  });

  it('returns suggestions when the service slug is unknown', () => {
    const result = findClosestServiceMatch('salt-lake-city-ut', 'not-a-real-service');
    expect(result.service).toBeNull();
    expect(Array.isArray(result.suggestions)).toBe(true);
  });
});
