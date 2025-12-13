import { describe, it, expect } from 'vitest';
import { parseMetar, parseTaf, isValidIcao } from '@/utils/metarParser.js';

describe('METAR/TAF Parser', () => {
  describe('parseMetar', () => {
    it('should parse basic METAR', () => {
      const metar = 'KJFK 121851Z 31008KT 10SM FEW250 M04/M17 A3034';
      const result = parseMetar(metar);

      expect(result.icao).toBe('KJFK');
      expect(result.raw).toBe(metar);
      expect(result.windDirection).toBe(310);
      expect(result.windSpeed).toBe(8);
      expect(result.altimeter).toBe(30.34);
    });

    it('should extract temperature', () => {
      const metar = 'KJFK 121851Z 31008KT 10SM 15/10 A3034';
      const result = parseMetar(metar);

      expect(result.temperature).toBe(15);
      expect(result.dewpoint).toBe(10);
    });

    it('should handle flight categories', () => {
      const metar = 'KJFK 121851Z 31008KT 10SM FEW250 15/10 A3034 VFR';
      const result = parseMetar(metar);

      expect(result.flightCategory).toBe('VFR');
    });
  });

  describe('parseTaf', () => {
    it('should parse TAF header', () => {
      const taf = 'KJFK 121720Z 1218/1324 31010KT P6SM FEW250';
      const result = parseTaf(taf);

      expect(result.icao).toBe('KJFK');
      expect(result.raw).toBe(taf);
    });

    it('should have forecasts array', () => {
      const taf = 'KJFK 121720Z 1218/1324 31010KT P6SM FEW250';
      const result = parseTaf(taf);

      expect(Array.isArray(result.forecasts)).toBe(true);
    });
  });

  describe('isValidIcao', () => {
    it('should validate correct ICAO codes', () => {
      expect(isValidIcao('KJFK')).toBe(true);
      expect(isValidIcao('EGLL')).toBe(true);
      expect(isValidIcao('LFPG')).toBe(true);
    });

    it('should reject invalid ICAO codes', () => {
      expect(isValidIcao('JFK')).toBe(false);
      expect(isValidIcao('KJFK1')).toBe(false);
      expect(isValidIcao('kjfk')).toBe(false);
    });
  });
});
