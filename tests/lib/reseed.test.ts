import { describe, it, expect } from 'vitest';
import { buildReseedPlan } from '@/lib/reseed';

describe('buildReseedPlan', () => {
  it('parses seed data into table/rows pairs for all tables', () => {
    const seedData = {
      site: { name: 'Kaptai Eco Valley', tagline: 'Nature retreat' },
      stays: [
        { slug: 'deluxe-cottage', name: 'Deluxe Cottage', basePrice: 5000 },
        { slug: 'premium-cottage', name: 'Premium Cottage', basePrice: 7000 },
      ],
      units: [
        { staySlug: 'deluxe-cottage', code: 'DC-01', capacity: 2 },
        { staySlug: 'premium-cottage', code: 'PC-01', capacity: 4 },
      ],
      posters: [
        { slug: 'summer-offer', title: 'Summer Offer', imageKey: 'summer.jpg' },
      ],
      meals: [
        { name: 'Breakfast', category: 'breakfast', price: 300 },
        { name: 'Lunch', category: 'lunch', price: 500 },
      ],
      experiences: [
        { slug: 'kayaking', title: 'Kayaking', price: 1000 },
      ],
      gallery: [
        { key: 'img1.jpg', cat: 'stays', captionBn: 'বাসা', captionEn: 'Stay' },
        { key: 'img2.jpg', cat: 'meals', captionBn: 'খাবার', captionEn: 'Meal' },
      ],
      faqs: [
        { cat: 'booking', faqId: 'q1', qBn: 'বুকিং কিভাবে?', qEn: 'How to book?', aBn: 'ওনলাইন', aEn: 'Online' },
        { cat: 'cancellation', faqId: 'q2', qBn: 'রদ্দ?', qEn: 'Cancel?', aBn: 'হ্যাঁ', aEn: 'Yes' },
      ],
    };

    const plan = buildReseedPlan(seedData);

    expect(plan).toHaveLength(8);

    // Verify each table has the right name and rows
    const tables = plan.map(p => p.table);
    expect(tables).toEqual(expect.arrayContaining([
      'site', 'stays', 'units', 'posters', 'meals', 'experiences', 'gallery', 'faqs'
    ]));

    // Check site has 1 row (single object)
    const sitePlan = plan.find(p => p.table === 'site');
    expect(sitePlan).toBeDefined();
    expect(sitePlan!.rows).toHaveLength(1);
    expect(sitePlan!.rows[0]).toEqual({ name: 'Kaptai Eco Valley', tagline: 'Nature retreat' });

    // Check stays has 2 rows
    const staysPlan = plan.find(p => p.table === 'stays');
    expect(staysPlan).toBeDefined();
    expect(staysPlan!.rows).toHaveLength(2);
    expect(staysPlan!.rows[0].slug).toBe('deluxe-cottage');
    expect(staysPlan!.rows[1].slug).toBe('premium-cottage');

    // Check units has 2 rows
    const unitsPlan = plan.find(p => p.table === 'units');
    expect(unitsPlan).toBeDefined();
    expect(unitsPlan!.rows).toHaveLength(2);

    // Check posters has 1 row
    const postersPlan = plan.find(p => p.table === 'posters');
    expect(postersPlan).toBeDefined();
    expect(postersPlan!.rows).toHaveLength(1);

    // Check meals has 2 rows
    const mealsPlan = plan.find(p => p.table === 'meals');
    expect(mealsPlan).toBeDefined();
    expect(mealsPlan!.rows).toHaveLength(2);

    // Check experiences has 1 row
    const experiencesPlan = plan.find(p => p.table === 'experiences');
    expect(experiencesPlan).toBeDefined();
    expect(experiencesPlan!.rows).toHaveLength(1);

    // Check gallery has 2 rows
    const galleryPlan = plan.find(p => p.table === 'gallery');
    expect(galleryPlan).toBeDefined();
    expect(galleryPlan!.rows).toHaveLength(2);

    // Check faqs has 2 rows
    const faqsPlan = plan.find(p => p.table === 'faqs');
    expect(faqsPlan).toBeDefined();
    expect(faqsPlan!.rows).toHaveLength(2);
  });

  it('handles empty seed data gracefully', () => {
    const seedData = {};
    const plan = buildReseedPlan(seedData);
    expect(plan).toHaveLength(0);
  });

  it('handles partial seed data (only some tables)', () => {
    const seedData = {
      site: { name: 'Test Site' },
      stays: [{ slug: 'test', name: 'Test Stay', basePrice: 1000 }],
    };
    const plan = buildReseedPlan(seedData);
    expect(plan).toHaveLength(2);
    const tables = plan.map(p => p.table);
    expect(tables).toEqual(expect.arrayContaining(['site', 'stays']));
  });
});