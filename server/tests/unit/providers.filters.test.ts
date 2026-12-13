import { describe, expect, it } from 'vitest';
import { buildProviderSearchWhere } from '../../src/modules/providers/providers.filters';
import { upsertProviderProfileSchema } from '../../src/modules/providers/providers.schema';

describe('Provider Search Filter Builder & Validation Schema', () => {
  it('always enforces active, complete, non-suspended provider eligibility', () => {
    const where = buildProviderSearchWhere({});

    expect(where.AND).toEqual(
      expect.arrayContaining([
        { activeStatus: true },
        { serviceArea: { not: '' } },
        { contactPhone: { not: '' } },
        { bioDescription: { not: '' } },
        { servicesOffered: { not: '' } },
        { user: { accountStatus: 'ACTIVE' } },
        { category: { activeStatus: true } },
      ])
    );
  });

  it('adds category, area, and keyword conditions when supplied', () => {
    const where = buildProviderSearchWhere({
      category: 'plumbing',
      area: 'DHA',
      q: 'pipe',
    });

    expect(where.AND).toEqual(
      expect.arrayContaining([
        {
          category: {
            activeStatus: true,
            OR: [{ slug: 'plumbing' }, { id: 'plumbing' }],
          },
        },
        { serviceArea: { contains: 'DHA', mode: 'insensitive' } },
        {
          OR: [
            { user: { name: { contains: 'pipe', mode: 'insensitive' } } },
            { servicesOffered: { contains: 'pipe', mode: 'insensitive' } },
            { bioDescription: { contains: 'pipe', mode: 'insensitive' } },
            { serviceArea: { contains: 'pipe', mode: 'insensitive' } },
            { category: { name: { contains: 'pipe', mode: 'insensitive' } } },
          ],
        },
      ])
    );
  });

  it('rejects provider profile payload missing required fields', () => {
    const invalid = upsertProviderProfileSchema.safeParse({
      categoryId: '',
      bioDescription: 'Short',
      servicesOffered: '',
      serviceArea: '',
      contactPhone: '123',
    });

    expect(invalid.success).toBe(false);
    if (!invalid.success) {
      const fields = invalid.error.issues.map((issue) => issue.path[0]);
      expect(fields).toEqual(
        expect.arrayContaining([
          'categoryId',
          'bioDescription',
          'servicesOffered',
          'serviceArea',
          'contactPhone',
        ])
      );
    }
  });

  it('accepts valid provider profile payload and normalizes blank availabilityNote to null', () => {
    const valid = upsertProviderProfileSchema.safeParse({
      categoryId: 'cat_123',
      bioDescription: 'Licensed residential plumber with 8 years of experience.',
      servicesOffered: 'Pipe repair, tap installation, drain cleaning',
      serviceArea: 'DHA Phase 5',
      contactPhone: '0300-1234567',
      availabilityStatus: 'AVAILABLE',
      availabilityNote: '   ',
    });

    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.availabilityNote).toBeNull();
      expect('activeStatus' in valid.data).toBe(false);
    }

    const withActiveStatus = upsertProviderProfileSchema.safeParse({
      categoryId: 'cat_123',
      bioDescription: 'Licensed residential plumber with 8 years of experience.',
      servicesOffered: 'Pipe repair, tap installation, drain cleaning',
      serviceArea: 'DHA Phase 5',
      contactPhone: '0300-1234567',
      availabilityStatus: 'AVAILABLE',
      activeStatus: true,
    });
    expect(withActiveStatus.success).toBe(false);
  });
});
