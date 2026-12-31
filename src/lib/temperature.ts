/** Temperatures are kept in °C; this is how a reader who prefers °F sees them. */
export const degreesIn = (celsius: number, fahrenheit: boolean) => Math.round(fahrenheit ? (celsius * 9) / 5 + 32 : celsius);

/** "24°", kept left-to-right so a minus sign stays in front of the number in Hebrew too. */
export const formatDegrees = (celsius: number, fahrenheit: boolean) => `\u2066${degreesIn(celsius, fahrenheit)}°\u2069`;

/** "18–24°C" or "64–75°F". */
export const formatDegreeRange = (low: number, high: number, fahrenheit: boolean) =>
  `${degreesIn(low, fahrenheit)}–${degreesIn(high, fahrenheit)}°${fahrenheit ? "F" : "C"}`;
