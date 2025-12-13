# API Docs

The AeroTrack frontend expects a backend that exposes the following routes.

Base path: `/api`

## GET `/weather/{icao}`

Returns weather for an airport.

### Example

`GET /api/weather/KJFK`

```json
{
  "icao": "KJFK",
  "metar": "KJFK 121651Z 18012G20KT 10SM FEW050 SCT250 18/12 A2992",
  "taf": "TAF KJFK ...",
  "wind": { "direction": 180, "speed": 12, "gust": 20 },
  "visibility": 10000,
  "temperature": 18,
  "dewpoint": 12,
  "altimeter": 29.92,
  "conditions": ["FEW050", "SCT250"],
  "alerts": [{ "type": "WIND", "severity": "LOW", "message": "Gusty" }],
  "timestamp": "2025-01-01T00:00:00.000Z"
}
```

## GET `/flights/{lat}/{lon}`

Returns flights near a coordinate.

Query:

- `radius` (km)

### Example

`GET /api/flights/40.64/-73.77?radius=100`

```json
[
  {
    "callsign": "DAL123",
    "airline": "Delta",
    "aircraftType": "A320",
    "latitude": 40.7,
    "longitude": -73.8,
    "altitude": 320,
    "speed": 430,
    "heading": 90,
    "departure": "KJFK",
    "arrival": "KBOS",
    "status": "in-flight",
    "lastUpdate": "2025-01-01T00:00:00.000Z"
  }
]
```

## GET `/airport/{icao}`

Returns airport metadata.

## GET `/airport/nearest`

Query:

- `latitude`
- `longitude`

## GET `/airports/search`

Query:

- `q` (search string)

## Rate limits & caching

- Backend should respond with `429` when rate-limited.
- Frontend caches successful responses (weather/flights) with a TTL and uses stale cache as an offline fallback.

## Error handling

- `500+`: treated as server errors
- `429`: treated as rate-limit errors (frontend shows a user-friendly message)
- request timeouts: treated as timeout errors
