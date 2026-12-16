import test from 'node:test';
import assert from 'node:assert/strict';
import {
  aabbOverlap,
  boxFromCenter,
  computeDoorTargetAngle,
  DIMENSION_LINES,
  doorTipWorld,
  ELECTRICAL_POINTS,
  formatMeters,
  formatRoomDims,
  formatRoomDims3D,
  INTERIOR_DOORS,
  KITCHEN_FIXED_BOXES,
  measureLineMeters,
  ROOM_FOOTPRINTS,
  VERTICAL_HEIGHT_LINES,
} from './apartmentLogic';

test('kitchen washing machine sits cleanly inside cabinet recess with zero overlaps', () => {
  for (let i = 0; i < KITCHEN_FIXED_BOXES.length; i++) {
    for (let j = i + 1; j < KITCHEN_FIXED_BOXES.length; j++) {
      const a = KITCHEN_FIXED_BOXES[i];
      const b = KITCHEN_FIXED_BOXES[j];
      assert.equal(
        aabbOverlap(a, b),
        false,
        `Unexpected overlap between "${a.name}" and "${b.name}"`,
      );
    }
  }
  const wm = KITCHEN_FIXED_BOXES.find((b) => b.name === 'Washing Machine')!;
  assert.equal(wm.y0, 0, 'Washing machine rests on floor y=0');
  assert.equal(wm.z0, 6.53, 'Washing machine front aligns flush with cabinet front z=6.53');
});

test('all 4 interior doors open 90-110 degrees cleanly inside room bounds without hitting walls or furniture', () => {
  const bed1Desk = boxFromCenter('B1 Desk', 5.4, 0, 1.15, 0.7, 0.76, 1.6);
  const masterTvConsole = boxFromCenter('Master TV Console', 6.07, 0, 1.65, 0.34, 0.55, 0.85);
  const bed2Bed = boxFromCenter('B2 Bed', 10.99, 0, 3.78, 2.0, 0.46, 1.0);

  for (const door of INTERIOR_DOORS) {
    const deg = (Math.abs(door.openAngle) * 180) / Math.PI;
    assert.ok(deg >= 90 && deg <= 110, `${door.name} openAngle (${deg.toFixed(1)}°) must be 90°-110°`);

    const tip = doorTipWorld(door, door.openAngle);
    if (door.name === 'Bedroom 1 Door') {
      assert.ok(tip.x < 5.75, `Bedroom 1 door tip x=${tip.x} must stay clear of wall x=5.77`);
      assert.ok(tip.z > bed1Desk.z1 + 0.1, 'Bedroom 1 door must not touch gaming desk');
    } else if (door.name === 'Master Bedroom Door') {
      assert.ok(tip.x > 5.93, `Master door tip x=${tip.x} must stay clear of wall x=5.89`);
      assert.ok(tip.z > masterTvConsole.z1 + 0.05, 'Master door must not touch TV console');
    } else if (door.name === 'Bedroom 2 Door') {
      assert.ok(tip.x < bed2Bed.x0 - 0.1, 'Bedroom 2 door must not touch single bed');
      assert.ok(tip.z < 4.25, `Bedroom 2 door tip z=${tip.z} must stay clear of south wall z=4.30`);
    } else if (door.name === 'Bathroom Door') {
      assert.ok(tip.x > 7.32, `Bathroom door tip x=${tip.x} must stay clear of wall x=7.29`);
    }

    assert.equal(
      computeDoorTargetAngle(door, door.doorCenterX, door.doorCenterZ, 'fp'),
      door.openAngle,
    );
    assert.equal(computeDoorTargetAngle(door, 0, 0, 'orb'), door.openAngle);
    assert.equal(computeDoorTargetAngle(door, 0, 0, 'fp'), door.restAngle);
  }
});

test('electrical switches are at 1.15m and power outlets are at 0.35m', () => {
  const switches = ELECTRICAL_POINTS.filter((p) => p.kind === 'switch');
  const outlets = ELECTRICAL_POINTS.filter((p) => p.kind === 'outlet');
  assert.ok(switches.length >= 6, 'Every room has a wall light switch');
  assert.ok(outlets.length >= 8, 'Power outlets near TV, nightstands, and desks');
  for (const s of switches) assert.equal(s.y, 1.15);
  for (const o of outlets) assert.equal(o.y, 0.35);
});

test('architectural dimension lines match exact room lengths and stay above openings and cut walls', () => {
  assert.equal(formatRoomDims(3.65, 3.0), '3.65m × 3.00m');
  assert.equal(formatRoomDims(2.9, 2.1), '2.90m × 2.10m');
  assert.equal(formatRoomDims(2.65, 1.0), '2.65m × 1.00m');

  for (const line of DIMENSION_LINES) {
    const len = measureLineMeters(line);
    assert.equal(formatMeters(len), line.label, `${line.room} line label mismatch`);
    if (line.room === 'Balcony') {
      assert.ok(line.y >= 1.14, 'Balcony dimensions clear railing');
    } else {
      assert.ok(line.y > 2.36 && line.y < 2.8, 'Room dimensions clear HCUT (2.36m) and ceiling (2.80m)');
    }
  }

  assert.equal(formatRoomDims3D(3.65, 3.0, 2.8), '3.65m × 3.00m × 2.80m');
  assert.equal(VERTICAL_HEIGHT_LINES.length, 8, 'Every room + balcony has a vertical height laser line');
  for (const v of VERTICAL_HEIGHT_LINES) {
    assert.ok(v.y1 >= 1.0 && v.y1 <= 2.8, `${v.room} vertical height stays within apartment ceiling`);
    const inside = ROOM_FOOTPRINTS.some(
      (r) =>
        (r.name === v.room || r.name.startsWith(v.room)) &&
        v.x >= r.x0 &&
        v.x <= r.x1 &&
        v.z >= r.z0 &&
        v.z <= r.z1,
    );
    assert.equal(inside, true, `${v.room} corner height laser (${v.x}, ${v.z}) sits inside room footprint`);
  }
});
