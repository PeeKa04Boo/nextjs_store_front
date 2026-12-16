/** Parse API decimal string (e.g. "15.00") to integer centavos. Invalid → 0. */
export function priceToCentavos(price: string): number {
    const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(price.trim());
    if (!match) return 0;
    const pesos = Number(match[1]);
    const frac = (match[2] ?? "00").padEnd(2, "0").slice(0, 2);
    return pesos * 100 + Number(frac);
  }
  
  export function formatPhpFromCentavos(centavos: number): string {
    const safe = Math.max(0, Math.round(centavos));
    const pesos = Math.floor(safe / 100);
    const cents = String(safe % 100).padStart(2, "0");
    return `₱${pesos}.${cents}`;
  }
  
  export function lineSubtotalCentavos(
    price: string,
    quantity: number,
  ): number {
    return priceToCentavos(price) * quantity;
  }