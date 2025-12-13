import { MetarData, TafData } from '@/types/index.js';

// Simple METAR parser - extracts basic components
export function parseMetar(rawMetar: string): MetarData {
  const parts = rawMetar.split(/\s+/);
  const data: MetarData = {
    raw: rawMetar,
    icao: parts[0] || '',
    rawComponents: {},
  };

  for (let i = 1; i < parts.length; i++) {
    const part = parts[i];

    // Temperature and dewpoint (e.g., 15/10)
    if (part.match(/^\d{2}\/\d{2}$/) && !part.includes('A')) {
      const [temp, dew] = part.split('/').map(Number);
      if (!isNaN(temp)) data.temperature = temp > 50 ? temp - 100 : temp;
      if (!isNaN(dew)) data.dewpoint = dew > 50 ? dew - 100 : dew;
    }

    // Wind (e.g., 18010KT, 270P99KT)
    if (part.match(/^\d{3}P?\d+KT$/i)) {
      const match = part.match(/^(\d{3})(P?\d+)(KT)$/i);
      if (match) {
        data.windDirection = parseInt(match[1], 10);
        const speed = match[2];
        data.windSpeed = parseInt(speed.replace(/P/, ''), 10);
      }
    }

    // Visibility
    if (part.match(/^\d+SM$/i)) {
      data.visibility = parseInt(part, 10);
    }

    // Altimeter setting (e.g., A3012)
    if (part.match(/^A\d{4}$/i)) {
      const alt = part.slice(1);
      data.altimeter = parseInt(alt, 10) / 100;
    }

    // Flight category (VFR, MVFR, IFRF, LIFR)
    if (['VFR', 'MVFR', 'IFRF', 'LIFR'].includes(part)) {
      data.flightCategory = part;
    }

    (data.rawComponents as Record<string, boolean>)[part] = true;
  }

  return data;
}

// Simple TAF parser - extracts basic components
export function parseTaf(rawTaf: string): TafData {
  const lines = rawTaf.split(/\n/).filter((l) => l.trim());
  const headerLine = lines[0] || '';
  const parts = headerLine.split(/\s+/);

  const data: TafData = {
    raw: rawTaf,
    icao: parts[0] || '',
    forecasts: [],
  };

  // Extract valid period (e.g., "1812/1918")
  const validMatch = headerLine.match(/(\d{4})\/(\d{4})/);
  if (validMatch) {
    data.validFrom = validMatch[1];
    data.validTo = validMatch[2];
  }

  // Parse forecast lines (starting with FTMI or FROM)
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];

    if (line.startsWith('FTMI') || line.startsWith('FROM')) {
      const forecast: Record<string, string> = {
        text: line,
      };

      // Extract time period if available
      const timeMatch = line.match(/(\d{4})\/(\d{4})/);
      if (timeMatch) {
        forecast.timeFrom = timeMatch[1];
        forecast.timeTo = timeMatch[2];
      }

      // Extract weather group
      const wxMatch = line.match(/(NSW|BECMG|TEMPO|PROB\d{2})([\w\s]+)/);
      if (wxMatch) {
        forecast.weatherGroup = wxMatch[1];
      }

      (data.forecasts as Record<string, string>[]).push(forecast);
    }
  }

  return data;
}

// Validate ICAO code format
export function isValidIcao(code: string): boolean {
  return /^[A-Z]{4}$/.test(code);
}
