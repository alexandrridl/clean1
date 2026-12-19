import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCleaningPrice,
  formatRubles,
  hasValidationErrors,
  validateBookingForm,
} from './pricing';

test('calculates residential maintenance cleaning base + area + extra zones', () => {
  const res = calculateCleaningPrice({
    mode: 'home',
    serviceId: 'home-maintenance',
    areaSqm: 80,
    zonesCount: 2,
    frequencyId: 'once',
    addonIds: [],
    promoCode: '',
  });
  // base 2900 + 80 * 75 (6000) + 1 extra bath (950) = 9850
  assert.equal(res.baseTotal, 2900);
  assert.equal(res.areaTotal, 6000);
  assert.equal(res.zonesTotal, 950);
  assert.equal(res.addonsTotal, 0);
  assert.equal(res.total, 9850);
  assert.ok(res.estimatedHours >= 2);
  assert.ok(res.crewSize >= 1);
});

test('applies weekly frequency discount and valid promo code for residential mode', () => {
  const res = calculateCleaningPrice({
    mode: 'home',
    serviceId: 'home-deep',
    areaSqm: 100,
    zonesCount: 1,
    frequencyId: 'weekly',
    addonIds: ['oven', 'fridge'],
    promoCode: 'катаро10',
  });
  // base 4900 + 100 * 145 (14500) + addons (1100 + 950 = 2050) = 21450
  // weekly discount 15% = 3218 -> 18232
  // promo КАТАРО10 10% = 1823 -> 16409
  assert.equal(res.subtotal, 21450);
  assert.equal(res.frequencyDiscountAmount, 3218);
  assert.equal(res.promoValid, true);
  assert.equal(res.appliedPromoCode, 'КАТАРО10');
  assert.equal(res.promoDiscountAmount, 1823);
  assert.equal(res.total, 16409);
});

test('rejects business-only promo code in residential mode and vice versa', () => {
  const homeRes = calculateCleaningPrice({
    mode: 'home',
    serviceId: 'home-maintenance',
    areaSqm: 60,
    zonesCount: 1,
    frequencyId: 'once',
    addonIds: [],
    promoCode: 'БИЗНЕС15',
  });
  assert.equal(homeRes.promoValid, false);
  assert.equal(homeRes.promoDiscountAmount, 0);
  assert.ok(homeRes.promoMessage?.includes('коммерческих'));

  const bizRes = calculateCleaningPrice({
    mode: 'business',
    serviceId: 'biz-office',
    areaSqm: 300,
    zonesCount: 4,
    frequencyId: 'daily',
    addonIds: ['facade'],
    promoCode: 'БИЗНЕС15',
  });
  assert.equal(bizRes.promoValid, true);
  assert.equal(bizRes.frequencyDiscountRate, 0.25);
  assert.ok(bizRes.total < bizRes.subtotal);
  assert.ok(bizRes.crewSize >= 2);
});

test('clamps area and zones to mode bounds', () => {
  const clamped = calculateCleaningPrice({
    mode: 'home',
    serviceId: 'home-maintenance',
    areaSqm: 5,
    zonesCount: 99,
    frequencyId: 'once',
    addonIds: [],
    promoCode: '',
  });
  // Clamped to 25 sqm and 5 zones (4 extra)
  assert.equal(clamped.areaTotal, 25 * 75);
  assert.equal(clamped.zonesTotal, 4 * 950);
});

test('formats rubles with ru-RU spacing and currency symbol', () => {
  const formatted = formatRubles(12500);
  assert.ok(formatted.includes('₽'));
  assert.ok(formatted.includes('12'));
  assert.ok(formatted.includes('500'));
});

test('validates booking forms strictly for both residential and commercial modes', () => {
  const emptyHomeErrors = validateBookingForm(
    {
      contactName: '',
      phone: '123',
      address: '',
      district: 'Хамовники',
      scheduledDate: '',
      scheduledTime: '',
      companyName: '',
      inn: '',
      notes: '',
    },
    'home',
  );
  assert.equal(hasValidationErrors(emptyHomeErrors), true);
  assert.ok(emptyHomeErrors.contactName);
  assert.ok(emptyHomeErrors.phone);
  assert.ok(emptyHomeErrors.address);
  assert.ok(emptyHomeErrors.scheduledDate);
  assert.ok(emptyHomeErrors.scheduledTime);
  assert.equal(emptyHomeErrors.companyName, undefined);

  const bizErrors = validateBookingForm(
    {
      contactName: 'Олег Петров',
      phone: '+7 999 555-44-33',
      address: 'Пресненская наб., 12, этаж 18',
      district: 'Пресненский / Москва-Сити',
      scheduledDate: '2026-12-25',
      scheduledTime: '09:00–12:00',
      companyName: '',
      inn: '12345',
      notes: '',
    },
    'business',
  );
  assert.ok(bizErrors.companyName);
  assert.ok(bizErrors.inn);

  const validBiz = validateBookingForm(
    {
      contactName: 'Олег Петров',
      phone: '+7 999 555-44-33',
      address: 'Пресненская наб., 12, этаж 18',
      district: 'Пресненский / Москва-Сити',
      scheduledDate: '2026-12-25',
      scheduledTime: '09:00–12:00',
      companyName: 'ООО Вектор',
      inn: '7703412345',
      notes: '',
    },
    'business',
  );
  assert.equal(hasValidationErrors(validBiz), false);
});
