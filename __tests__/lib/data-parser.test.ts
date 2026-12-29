/**
 * @jest-environment node
 */

import {
  getAllCities,
  getCityBySlug,
  getServiceBySlug,
  getServiceCatalogByCategory,
  getServiceCategories,
  getUniqueCities,
} from '@/lib/data-parser';

describe('data-parser', () => {
  it('loads cities from the local CSV catalog', () => {
    const cities = getAllCities();
    expect(cities.length).toBeGreaterThan(0);
    expect(cities[0]).toEqual(
      expect.objectContaining({
        name: expect.any(String),
        slug: expect.stringMatching(/-ut$/),
      })
    );
  });

  it('looks up a city by slug', () => {
    const city = getCityBySlug('salt-lake-city-ut');
    expect(city?.name).toBe('Salt Lake City');
  });

  it('loads service categories from the catalog CSV', () => {
    const categories = getServiceCategories();
    expect(categories).toEqual(expect.arrayContaining(['Flooring', 'Demolition', 'Junk Removal']));
    expect(getServiceCatalogByCategory('Flooring').length).toBeGreaterThan(0);
  });

  it('loads SEO service pages from the master matrix', () => {
    const cities = getUniqueCities();
    expect(cities.length).toBeGreaterThan(0);

    const page = getServiceBySlug('/salt-lake-city-ut/hardwood-floor-installation/');
    expect(page).not.toBeNull();
    expect(page?.city.toLowerCase()).toContain('salt lake');
  });
});
