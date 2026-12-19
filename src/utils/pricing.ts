import { AUDIENCE_CONTENT, PROMO_CODES } from '../data/content';
import type {
  AudienceMode,
  BookingFormValues,
  PricingBreakdown,
  PricingInput,
  ValidationErrors,
} from '../types';

export const LIMITS = {
  contactNameMax: 120,
  phoneMax: 32,
  addressMax: 240,
  districtMax: 80,
  companyNameMax: 160,
  innMax: 12,
  notesMax: 600,
  promoCodeMax: 32,
  addressLabelMax: 60,
} as const;

export function calculateCleaningPrice(input: PricingInput): PricingBreakdown {
  const content = AUDIENCE_CONTENT[input.mode];
  const service =
    content.services.find((s) => s.id === input.serviceId) ?? content.services[0];
  const frequency =
    content.frequencies.find((f) => f.id === input.frequencyId) ?? content.frequencies[0];

  const clampedArea = Math.max(
    content.areaMin,
    Math.min(content.areaMax, Math.round(input.areaSqm)),
  );
  const clampedZones = Math.max(
    content.zonesMin,
    Math.min(content.zonesMax, Math.round(input.zonesCount)),
  );

  const baseTotal = service.basePrice;
  const areaTotal = Math.round(clampedArea * service.pricePerSqm);
  const extraZones = Math.max(0, clampedZones - 1);
  const zoneUnitPrice = input.mode === 'home' ? 950 : 1200;
  const zonesTotal = extraZones * zoneUnitPrice;

  const uniqueAddonIds = Array.from(new Set(input.addonIds));
  let addonsTotal = 0;
  let addonMinutes = 0;

  for (const id of uniqueAddonIds) {
    const addon = content.addons.find((a) => a.id === id);
    if (addon) {
      addonsTotal += addon.price;
      addonMinutes += addon.durationMinutes;
    }
  }

  const subtotal = baseTotal + areaTotal + zonesTotal + addonsTotal;
  const frequencyDiscountRate = frequency.discountRate;
  const frequencyDiscountAmount = Math.round(subtotal * frequencyDiscountRate);
  const afterFrequency = subtotal - frequencyDiscountAmount;

  const normalizedPromo = input.promoCode.trim().toUpperCase();
  let promoDiscountAmount = 0;
  let promoValid = false;
  let promoMessage: string | null = null;
  let appliedPromoCode: string | null = null;

  if (normalizedPromo.length > 0) {
    const rule = PROMO_CODES[normalizedPromo];
    if (!rule) {
      promoMessage = 'Промокод не найден';
    } else if (!rule.modes.includes(input.mode)) {
      promoMessage =
        input.mode === 'home'
          ? 'Этот промокод действует только для коммерческих объектов'
          : 'Этот промокод действует только для жилых помещений';
    } else {
      promoValid = true;
      appliedPromoCode = normalizedPromo;
      promoDiscountAmount = Math.round(afterFrequency * rule.discountRate);
      promoMessage = rule.label;
    }
  }

  const total = Math.max(0, afterFrequency - promoDiscountAmount);

  // Duration & crew estimation
  const areaHours =
    input.mode === 'home' ? clampedArea / 28 : clampedArea / 85;
  const rawHours = service.minHours + areaHours * 0.55 + extraZones * 0.5 + addonMinutes / 60;
  const crewSize =
    input.mode === 'home'
      ? clampedArea >= 140 || rawHours >= 8
        ? 3
        : clampedArea >= 85 || rawHours >= 5.5
          ? 2
          : 1
      : clampedArea >= 1200
        ? 6
        : clampedArea >= 600
          ? 4
          : clampedArea >= 250
            ? 3
            : 2;

  const parallelFactor = crewSize === 1 ? 1 : Math.pow(crewSize, 0.72);
  const estimatedHours = Math.max(
    2,
    Math.round((rawHours / parallelFactor) * 2) / 2,
  );

  return {
    baseTotal,
    areaTotal,
    zonesTotal,
    addonsTotal,
    subtotal,
    frequencyDiscountAmount,
    frequencyDiscountRate,
    promoDiscountAmount,
    promoValid,
    promoMessage,
    appliedPromoCode,
    total,
    estimatedHours,
    crewSize,
  };
}

export function formatRubles(amount: number): string {
  const rounded = Math.round(amount);
  return `${new Intl.NumberFormat('ru-RU').format(rounded)}\u00A0₽`;
}

export function formatHoursRu(hours: number): string {
  const display = Number.isInteger(hours) ? String(hours) : hours.toFixed(1).replace('.', ',');
  if (hours === 1) return `${display} час`;
  if (hours > 1 && hours < 5) return `${display} часа`;
  return `${display} ч`;
}

export function validateBookingForm(
  values: BookingFormValues,
  mode: AudienceMode,
): ValidationErrors {
  const errors: ValidationErrors = {};
  const name = values.contactName.trim();
  const phoneDigits = values.phone.replace(/\D/g, '');
  const address = values.address.trim();

  if (name.length < 2) {
    errors.contactName = 'Укажите имя контактного лица (минимум 2 символа)';
  } else if (name.length > LIMITS.contactNameMax) {
    errors.contactName = `Не более ${LIMITS.contactNameMax} символов`;
  }

  if (phoneDigits.length < 10 || phoneDigits.length > 15) {
    errors.phone = 'Введите корректный номер телефона (например, +7 999 123-45-67)';
  }

  if (address.length < 6) {
    errors.address = 'Укажите улицу, дом и номер квартиры или офиса';
  } else if (address.length > LIMITS.addressMax) {
    errors.address = `Не более ${LIMITS.addressMax} символов`;
  }

  if (!values.scheduledDate) {
    errors.scheduledDate = 'Выберите дату выезда';
  }

  if (!values.scheduledTime) {
    errors.scheduledTime = 'Выберите удобный интервал времени';
  }

  if (mode === 'business') {
    const company = values.companyName.trim();
    const innDigits = values.inn.replace(/\D/g, '');
    if (company.length < 2) {
      errors.companyName = 'Укажите название компании для договора и счёта';
    }
    if (values.inn.trim().length > 0 && innDigits.length !== 10 && innDigits.length !== 12) {
      errors.inn = 'ИНН должен содержать 10 или 12 цифр';
    }
  }

  return errors;
}

export function hasValidationErrors(errors: ValidationErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function getTomorrowIsoDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatShortDateRu(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
  }).format(date);
}
