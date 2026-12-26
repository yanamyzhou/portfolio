/** The seven glazes. kind: speckle, cloud, crackle, grain (0 to 1 each). */
export type Glaze = { id: string; name: string; hex: string; kind: [speckle: number, cloud: number, crackle: number, grain: number] };

export const GLAZES: Glaze[] = [
  { id: 'porcelain', name: 'Porcelain White', hex: '#F4F1EB', kind: [0, 0.1, 0, 0] },
  { id: 'oat', name: 'Oat Milk', hex: '#E3D3BA', kind: [0.85, 0.25, 0, 0.1] },
  { id: 'rose', name: 'Dusty Rose', hex: '#D39CA4', kind: [0.12, 0.6, 0, 0] },
  { id: 'celadon', name: 'Celadon Green', hex: '#A3C0AA', kind: [0, 0.3, 1, 0] },
  { id: 'mist', name: 'Misty Blue', hex: '#9DB4C8', kind: [0, 1, 0, 0] },
  { id: 'terracotta', name: 'Terracotta', hex: '#B96A4B', kind: [0.1, 0.3, 0, 1] },
  { id: 'charcoal', name: 'Charcoal', hex: '#3D3937', kind: [0.6, 0.35, 0, 0.3] },
];
