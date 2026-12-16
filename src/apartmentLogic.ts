export interface AABB3 {
  name: string;
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  z0: number;
  z1: number;
}

export interface DoorSpec {
  name: string;
  hingeX: number;
  hingeZ: number;
  leafOffsetLocal: [number, number]; // [lx, lz] vector from hinge to tip at angle=0
  thickness: number;
  restAngle: number;
  openAngle: number;
  triggerRadius: number;
  doorCenterX: number;
  doorCenterZ: number;
}

export interface ElectricalPoint {
  room: string;
  kind: 'switch' | 'outlet';
  x: number;
  y: number;
  z: number;
  wallNormal: [number, number]; // [nx, nz] pointing into room
}

export function aabbOverlap(a: AABB3, b: AABB3, eps = 0.001): boolean {
  return (
    a.x0 < b.x1 - eps &&
    a.x1 > b.x0 + eps &&
    a.y0 < b.y1 - eps &&
    a.y1 > b.y0 + eps &&
    a.z0 < b.z1 - eps &&
    a.z1 > b.z0 + eps
  );
}

export function boxFromCenter(
  name: string,
  cx: number,
  y0: number,
  cz: number,
  w: number,
  h: number,
  d: number,
): AABB3 {
  return {
    name,
    x0: cx - w / 2,
    x1: cx + w / 2,
    y0,
    y1: y0 + h,
    z0: cz - d / 2,
    z1: cz + d / 2,
  };
}

export function doorTipWorld(door: DoorSpec, angle: number): { x: number; z: number } {
  const [lx, lz] = door.leafOffsetLocal;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return {
    x: door.hingeX + lx * c + lz * s,
    z: door.hingeZ - lx * s + lz * c,
  };
}

export function computeDoorTargetAngle(
  door: DoorSpec,
  camX: number,
  camZ: number,
  mode: 'fp' | 'orb',
): number {
  if (mode === 'orb') return door.openAngle;
  const dx = camX - door.doorCenterX;
  const dz = camZ - door.doorCenterZ;
  const dist = Math.hypot(dx, dz);
  return dist < door.triggerRadius ? door.openAngle : door.restAngle;
}

export const INTERIOR_DOORS: DoorSpec[] = [
  {
    name: 'Bedroom 1 Door',
    hingeX: 5.68,
    hingeZ: 2.98,
    leafOffsetLocal: [-0.76, 0],
    thickness: 0.04,
    restAngle: -1.1,
    openAngle: -1.61, // ~92.2 deg open, flush near x=5.77 wall
    triggerRadius: 3.1,
    doorCenterX: 5.3,
    doorCenterZ: 3.06,
  },
  {
    name: 'Master Bedroom Door',
    hingeX: 6.04,
    hingeZ: 2.98,
    leafOffsetLocal: [0.82, 0],
    thickness: 0.04,
    restAngle: 1.1,
    openAngle: 1.66, // ~95.1 deg open, flush near x=5.89 wall
    triggerRadius: 3.1,
    doorCenterX: 6.45,
    doorCenterZ: 3.06,
  },
  {
    name: 'Bedroom 2 Door',
    hingeX: 9.03,
    hingeZ: 4.03,
    leafOffsetLocal: [0, -0.82],
    thickness: 0.04,
    restAngle: -1.1,
    openAngle: -1.68, // ~96.3 deg open, flush near z=4.30 south wall
    triggerRadius: 3.1,
    doorCenterX: 8.95,
    doorCenterZ: 3.62,
  },
  {
    name: 'Bathroom Door',
    hingeX: 7.38,
    hingeZ: 4.26,
    leafOffsetLocal: [0.67, 0],
    thickness: 0.04,
    restAngle: -1.1,
    openAngle: -1.6, // ~91.7 deg open, flush near x=7.29 wall
    triggerRadius: 3.1,
    doorCenterX: 7.72,
    doorCenterZ: 4.18,
  },
];

export const KITCHEN_FIXED_BOXES: AABB3[] = [
  boxFromCenter('Fridge', 6.8, 0, 4.6, 0.7, 1.85, 0.7),
  boxFromCenter('East Base Cabinet', 6.86, 0, 6.04, 0.6, 0.85, 2.16),
  boxFromCenter('East Marble Top', 6.86, 0.85, 6.04, 0.62, 0.04, 2.18),
  boxFromCenter('South Left Cabinet', 5.48, 0, 6.83, 0.24, 0.85, 0.6),
  boxFromCenter('South Corner Cabinet', 6.4, 0, 6.83, 0.32, 0.85, 0.6),
  boxFromCenter('South Marble Top', 5.95, 0.85, 6.83, 1.2, 0.04, 0.62),
  boxFromCenter('Washing Machine', 5.92, 0, 6.83, 0.6, 0.82, 0.6),
  boxFromCenter('Left Base Cabinet', 5.38, 0, 4.65, 0.6, 0.85, 0.6),
  boxFromCenter('Left Marble Top', 5.38, 0.85, 4.65, 0.62, 0.04, 0.62),
  boxFromCenter('Microwave', 5.4, 0.89, 4.65, 0.32, 0.22, 0.44),
  boxFromCenter('Stove Body', 5.38, 0, 5.88, 0.6, 0.85, 0.6),
];

export const ELECTRICAL_POINTS: ElectricalPoint[] = [
  // Wall switches at 1.15m beside door frames
  { room: 'Reception', kind: 'switch', x: 3.6, y: 1.15, z: 6.0, wallNormal: [0, -1] },
  { room: 'Hallway', kind: 'switch', x: 5.15, y: 1.15, z: 4.12, wallNormal: [0, -1] },
  { room: 'Bedroom 1', kind: 'switch', x: 4.68, y: 1.15, z: 3.0, wallNormal: [0, -1] },
  { room: 'Master Bedroom', kind: 'switch', x: 7.08, y: 1.15, z: 3.0, wallNormal: [0, -1] },
  { room: 'Bedroom 2', kind: 'switch', x: 9.01, y: 1.15, z: 2.98, wallNormal: [1, 0] },
  { room: 'Kitchen', kind: 'switch', x: 6.3, y: 1.15, z: 4.24, wallNormal: [0, 1] },
  { room: 'Bathroom Outer', kind: 'switch', x: 8.26, y: 1.15, z: 4.12, wallNormal: [0, -1] },
  { room: 'Bathroom Inner', kind: 'switch', x: 8.24, y: 1.15, z: 4.24, wallNormal: [0, 1] },

  // Power outlets at 0.35m near TV, nightstands, and study desks
  { room: 'Reception TV', kind: 'outlet', x: 2.65, y: 0.35, z: 0.5, wallNormal: [-1, 0] },
  { room: 'Reception End Table', kind: 'outlet', x: 0.0, y: 0.35, z: 3.82, wallNormal: [1, 0] },
  { room: 'Bedroom 1 Bedside', kind: 'outlet', x: 4.42, y: 0.35, z: -0.3, wallNormal: [0, 1] },
  { room: 'Bedroom 1 Desk A', kind: 'outlet', x: 5.77, y: 0.35, z: 2.08, wallNormal: [-1, 0] },
  { room: 'Bedroom 1 Desk B', kind: 'outlet', x: 5.77, y: 0.35, z: 0.24, wallNormal: [-1, 0] },
  { room: 'Master Nightstand 1', kind: 'outlet', x: 8.26, y: 0.35, z: -0.65, wallNormal: [0, 1] },
  { room: 'Master Nightstand 2', kind: 'outlet', x: 8.89, y: 0.35, z: 2.22, wallNormal: [-1, 0] },
  { room: 'Master TV', kind: 'outlet', x: 5.89, y: 0.35, z: 2.22, wallNormal: [1, 0] },
  { room: 'Bedroom 2 Nightstand', kind: 'outlet', x: 12.01, y: 0.35, z: 2.62, wallNormal: [-1, 0] },
  { room: 'Bedroom 2 Study Desk', kind: 'outlet', x: 11.0, y: 0.35, z: 1.0, wallNormal: [0, 1] },
];

export interface RoomRect {
  name: string;
  x0: number;
  z0: number;
  x1: number;
  z1: number;
}

export interface DimensionLineSpec {
  room: string;
  x0: number;
  z0: number;
  x1: number;
  z1: number;
  y: number;
  label: string;
}

export const ROOM_FOOTPRINTS: RoomRect[] = [
  { name: 'Balcony', x0: 0, z0: -1.25, x1: 2.65, z1: -0.25 },
  { name: 'Reception Living', x0: 0, z0: 0, x1: 2.65, z1: 3.0 },
  { name: 'Reception Dining', x0: 0, z0: 3.0, x1: 3.89, z1: 6.0 },
  { name: 'Hallway', x0: 3.89, z0: 3.12, x1: 8.89, z1: 4.12 },
  { name: 'Bedroom 1', x0: 2.77, z0: -0.3, x1: 5.77, z1: 3.0 },
  { name: 'Master Bedroom', x0: 5.89, z0: -0.65, x1: 8.89, z1: 3.0 },
  { name: 'Bedroom 2', x0: 9.01, z0: 1.0, x1: 12.01, z1: 4.3 },
  { name: 'Kitchen', x0: 5.07, z0: 4.24, x1: 7.17, z1: 7.14 },
  { name: 'Bathroom', x0: 7.29, z0: 4.24, x1: 8.89, z1: 6.74 },
];

export function formatMeters(meters: number): string {
  return `${meters.toFixed(2)}m`;
}

export function formatRoomDims(lengthM: number, widthM: number): string {
  return `${lengthM.toFixed(2)}m × ${widthM.toFixed(2)}m`;
}

export function formatRoomDims3D(lengthM: number, widthM: number, heightM: number): string {
  return `${lengthM.toFixed(2)}m × ${widthM.toFixed(2)}m × ${heightM.toFixed(2)}m`;
}

export function measureLineMeters(line: DimensionLineSpec): number {
  return Math.hypot(line.x1 - line.x0, line.z1 - line.z0);
}

export interface VerticalHeightSpec {
  room: string;
  x: number;
  z: number;
  y0: number;
  y1: number;
  label: string;
}

export const VERTICAL_HEIGHT_LINES: VerticalHeightSpec[] = [
  { room: 'Balcony', x: 0.08, z: -1.16, y0: 0.02, y1: 1.0, label: '1.00m' },
  { room: 'Reception', x: 0.08, z: 5.92, y0: 0.02, y1: 2.8, label: '2.80m' },
  { room: 'Hallway', x: 4.86, z: 4.06, y0: 0.02, y1: 2.8, label: '2.80m' },
  { room: 'Bedroom 1', x: 5.71, z: -0.24, y0: 0.02, y1: 2.8, label: '2.80m' },
  { room: 'Master Bedroom', x: 8.83, z: 2.94, y0: 0.02, y1: 2.8, label: '2.80m' },
  { room: 'Bedroom 2', x: 11.95, z: 1.06, y0: 0.02, y1: 2.8, label: '2.80m' },
  { room: 'Kitchen', x: 5.15, z: 7.06, y0: 0.02, y1: 2.8, label: '2.80m' },
  { room: 'Bathroom', x: 7.35, z: 6.68, y0: 0.02, y1: 2.8, label: '2.80m' },
];

export const DIMENSION_LINES: DimensionLineSpec[] = [
  { room: 'Balcony', x0: 0, z0: -1.14, x1: 2.65, z1: -1.14, y: 1.15, label: '2.65m' },
  { room: 'Balcony', x0: 2.54, z0: -1.25, x1: 2.54, z1: -0.25, y: 1.15, label: '1.00m' },
  { room: 'Reception', x0: 0.1, z0: 0, x1: 0.1, z1: 6.0, y: 2.385, label: '6.00m' },
  { room: 'Reception', x0: 0, z0: 0.1, x1: 2.65, z1: 0.1, y: 2.385, label: '2.65m' },
  { room: 'Reception', x0: 2.55, z0: 0, x1: 2.55, z1: 3.0, y: 2.385, label: '3.00m' },
  { room: 'Reception', x0: 0, z0: 5.9, x1: 4.82, z1: 5.9, y: 2.385, label: '4.82m' },
  { room: 'Hallway', x0: 3.89, z0: 3.2, x1: 8.89, z1: 3.2, y: 2.385, label: '5.00m' },
  { room: 'Hallway', x0: 4.35, z0: 3.12, x1: 4.35, z1: 4.12, y: 2.385, label: '1.00m' },
  { room: 'Bedroom 1', x0: 2.77, z0: -0.2, x1: 5.77, z1: -0.2, y: 2.385, label: '3.00m' },
  { room: 'Bedroom 1', x0: 2.87, z0: -0.3, x1: 2.87, z1: 3.0, y: 2.385, label: '3.30m' },
  { room: 'Master Bedroom', x0: 5.89, z0: -0.55, x1: 8.89, z1: -0.55, y: 2.385, label: '3.00m' },
  { room: 'Master Bedroom', x0: 8.79, z0: -0.65, x1: 8.79, z1: 3.0, y: 2.385, label: '3.65m' },
  { room: 'Bedroom 2', x0: 9.01, z0: 1.1, x1: 12.01, z1: 1.1, y: 2.385, label: '3.00m' },
  { room: 'Bedroom 2', x0: 11.91, z0: 1.0, x1: 11.91, z1: 4.3, y: 2.385, label: '3.30m' },
  { room: 'Kitchen', x0: 5.07, z0: 7.04, x1: 7.17, z1: 7.04, y: 2.385, label: '2.10m' },
  { room: 'Kitchen', x0: 7.07, z0: 4.24, x1: 7.07, z1: 7.14, y: 2.385, label: '2.90m' },
  { room: 'Bathroom', x0: 7.29, z0: 6.64, x1: 8.89, z1: 6.64, y: 2.385, label: '1.60m' },
  { room: 'Bathroom', x0: 8.79, z0: 4.24, x1: 8.79, z1: 6.74, y: 2.385, label: '2.50m' },
];

