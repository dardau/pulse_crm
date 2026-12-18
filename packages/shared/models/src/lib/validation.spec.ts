import {
  isValidEmail,
  isValidKzPhone,
  isValidTaxId,
  withControlDigit,
} from './validation';

describe('validation', () => {
  describe('isValidTaxId', () => {
    it('accepts a number with a correct control digit', () => {
      const bin = withControlDigit('99031130001');
      expect(bin).not.toBeNull();
      expect(isValidTaxId(bin as string)).toBe(true);
    });

    it('rejects a wrong control digit', () => {
      const bin = withControlDigit('99031130001') as string;
      const wrong = bin.slice(0, 11) + ((Number(bin[11]) + 1) % 10);
      expect(isValidTaxId(wrong)).toBe(false);
    });

    it('rejects wrong length and non-digits', () => {
      expect(isValidTaxId('12345')).toBe(false);
      expect(isValidTaxId('12345678901a')).toBe(false);
      expect(isValidTaxId('')).toBe(false);
    });
  });

  describe('isValidKzPhone', () => {
    it('accepts formatted numbers', () => {
      expect(isValidKzPhone('+7 (701) 123-45-67')).toBe(true);
      expect(isValidKzPhone('+77011234567')).toBe(true);
    });

    it('rejects other formats', () => {
      expect(isValidKzPhone('87011234567')).toBe(false);
      expect(isValidKzPhone('+7701123')).toBe(false);
    });
  });

  it('isValidEmail', () => {
    expect(isValidEmail('anna@hardcode.kz')).toBe(true);
    expect(isValidEmail('anna@')).toBe(false);
  });
});
