// Inventory icons, drawn with Pixi Graphics inside each strip slot.
export function drawItemIcon(g, id, cx, cy, s = 1) {
  g.save?.();
  const u = (v) => v * s;
  if (id === 'key') {
    g.circle(cx - u(12), cy, u(10)).stroke({ width: u(5), color: 0xe8b95a });
    g.moveTo(cx - u(4), cy).lineTo(cx + u(22), cy).stroke({ width: u(6), color: 0xc9973f, cap: 'round' });
    g.moveTo(cx + u(14), cy).lineTo(cx + u(14), cy + u(10)).stroke({ width: u(5), color: 0xc9973f });
    g.moveTo(cx + u(22), cy).lineTo(cx + u(22), cy + u(13)).stroke({ width: u(5), color: 0xe8b95a });
  } else if (id === 'flask' || id === 'oil') {
    g.roundRect(cx - u(7), cy - u(24), u(14), u(9), u(3)).fill(0x7a3b34);
    g.poly([cx - u(6), cy - u(15), cx + u(6), cy - u(15), cx + u(15), cy + u(2),
            cx + u(15), cy + u(20), cx - u(15), cy + u(20), cx - u(15), cy + u(2)])
      .fill(id === 'oil' ? 0xd98f1c : 0x5d7f9c).stroke({ width: u(3), color: 0x26314c });
    if (id === 'oil') g.rect(cx - u(15), cy - u(2), u(30), u(22)).fill({ color: 0xffb84d, alpha: 0.75 });
    g.rect(cx - u(10), cy - u(8), u(6), u(24)).fill({ color: 0xffffff, alpha: 0.35 });
  } else if (id === 'crank') {
    g.moveTo(cx - u(18), cy + u(16)).lineTo(cx + u(6), cy - u(6)).lineTo(cx + u(6), cy - u(20))
      .stroke({ width: u(7), color: 0xe8b95a, cap: 'round', join: 'round' });
    g.circle(cx + u(6), cy - u(23), u(7)).fill(0x7a3b34);
    g.rect(cx - u(24), cy + u(10), u(13), u(13)).fill(0x8a6a30);
  } else if (id === 'shears') {
    g.moveTo(cx - u(16), cy + u(14)).lineTo(cx + u(18), cy - u(18))
      .stroke({ width: u(5), color: 0xdfe8ee, cap: 'round' });
    g.moveTo(cx + u(16), cy + u(14)).lineTo(cx - u(18), cy - u(18))
      .stroke({ width: u(5), color: 0xb8c8d4, cap: 'round' });
    g.circle(cx - u(18), cy + u(18), u(7)).stroke({ width: u(4), color: 0xc9973f });
    g.circle(cx + u(18), cy + u(18), u(7)).stroke({ width: u(4), color: 0xc9973f });
    g.circle(cx, cy - u(2), u(3.5)).fill(0x8a6a30);
  } else if (id === 'cloth') {
    g.poly([cx - u(20), cy - u(14), cx + u(8), cy - u(20), cx + u(20), cy + u(6),
            cx + u(2), cy + u(20), cx - u(18), cy + u(12)])
      .fill(0xefe3c2).stroke({ width: u(3), color: 0xb8a678 });
    g.moveTo(cx - u(14), cy - u(6)).quadraticCurveTo(cx, cy + u(2), cx + u(14), cy - u(4))
      .stroke({ width: u(3), color: 0xd9c69c });
    g.moveTo(cx - u(12), cy + u(6)).quadraticCurveTo(cx + u(2), cy + u(12), cx + u(12), cy + u(8))
      .stroke({ width: u(3), color: 0xd9c69c });
  } else if (id === 'matches') {
    g.roundRect(cx - u(20), cy - u(12), u(40), u(28), u(4)).fill(0xe2705a)
      .stroke({ width: u(3), color: 0x8a3b2e });
    g.rect(cx - u(20), cy + u(8), u(40), u(8)).fill(0x5d3a2a);
    for (const dx of [-12, 0, 12]) {
      g.moveTo(cx + u(dx), cy - u(12)).lineTo(cx + u(dx + 4), cy - u(24))
        .stroke({ width: u(4), color: 0xe8dcc2, cap: 'round' });
      g.circle(cx + u(dx + 4), cy - u(25), u(4)).fill(0xff8a3d);
    }
  }
  g.restore?.();
}
