import test from 'node:test';
import assert from 'node:assert/strict';
import { BOSSES, GHOSTS, LEVEL_UPGRADES, META_UPGRADES, WEAPONS } from './catalog';
import {
  applyLevelUpgrade,
  calculateAttackDamage,
  computeDifficultyTier,
  computeMetaUpgradeCost,
  computePlayerStatsFromSave,
  computeWeaponUpgradeCost,
  createDefaultSave,
  getWeaponCooldownAtLevel,
  getWeaponDamageAtLevel,
  getXpToNextLevel,
  pickGhostPoolForTier,
  unlockWeaponInSave,
} from './rules';
import { generateWorld, WORLD_CENTER_X, WORLD_CENTER_Y, WORLD_HEIGHT, WORLD_WIDTH } from './world';

test('catalog contains exactly 80 unique ghosts across tiers 1-8', () => {
  assert.equal(GHOSTS.length, 80);
  const ids = new Set(GHOSTS.map((g) => g.id));
  const names = new Set(GHOSTS.map((g) => g.name));
  assert.equal(ids.size, 80);
  assert.equal(names.size, 80);
  for (let tier = 1; tier <= 8; tier++) {
    const count = GHOSTS.filter((g) => g.tier === tier).length;
    assert.equal(count, 10, `Tier ${tier} should have 10 ghosts`);
  }
  const archetypes = new Set(GHOSTS.map((g) => g.archetype));
  assert.ok(archetypes.size >= 5, 'Should have diverse AI archetypes');
});

test('catalog contains exactly 20 colossal bosses with progressive HP and scale', () => {
  assert.equal(BOSSES.length, 20);
  const ids = new Set(BOSSES.map((b) => b.id));
  const names = new Set(BOSSES.map((b) => b.name));
  assert.equal(ids.size, 20);
  assert.equal(names.size, 20);
  for (let i = 1; i < BOSSES.length; i++) {
    assert.ok(BOSSES[i].hp > BOSSES[i - 1].hp, 'Boss HP must escalate');
    assert.ok(BOSSES[i].scale >= 3.4, 'All bosses must be colossal (>= 3.4x)');
  }
});

test('catalog contains exactly 30 unique weapons across 6 families', () => {
  assert.equal(WEAPONS.length, 30);
  const ids = new Set(WEAPONS.map((w) => w.id));
  const names = new Set(WEAPONS.map((w) => w.name));
  assert.equal(ids.size, 30);
  assert.equal(names.size, 30);
  const families = new Set(WEAPONS.map((w) => w.family));
  assert.equal(families.size, 6);
  assert.equal(WEAPONS[0].cost, 0, 'Starter weapon must be free');
});

test('world generation is deterministic, huge, and keeps spawn courtyard clear', () => {
  const w1 = generateWorld(12345);
  const w2 = generateWorld(12345);
  assert.ok(WORLD_WIDTH >= 6400 && WORLD_HEIGHT >= 6400);
  assert.equal(w1.props.length, w2.props.length);
  assert.equal(w1.bossAltars.length, 20);
  assert.equal(w1.getBiomeAt(WORLD_CENTER_X, WORLD_CENTER_Y), 'shrine');

  // Verify no solid blocking obstacle spawns too close to player origin
  const nearbyBlockers = w1.props.filter(
    (p) => p.radius > 0 && Math.hypot(p.x - WORLD_CENTER_X, p.y - WORLD_CENTER_Y) < 90
  );
  assert.equal(nearbyBlockers.length, 0, 'Spawn courtyard center must be clear');
});

test('combat damage, crits, and upgrades scale monotonically', () => {
  const save = createDefaultSave();
  const baseStats = computePlayerStatsFromSave(save);
  const starter = WEAPONS[0];

  const nonCrit = calculateAttackDamage(starter, 1, baseStats, 0.99, 1.0);
  const crit = calculateAttackDamage(starter, 1, baseStats, 0.01, 1.0);
  assert.equal(nonCrit.isCrit, false);
  assert.equal(crit.isCrit, true);
  assert.ok(crit.damage > nonCrit.damage);

  assert.ok(getWeaponDamageAtLevel(starter, 5) > getWeaponDamageAtLevel(starter, 1));
  assert.ok(getWeaponCooldownAtLevel(starter, 5) < getWeaponCooldownAtLevel(starter, 1));
  assert.ok(computeWeaponUpgradeCost(starter, 4) > computeWeaponUpgradeCost(starter, 1));
  assert.ok(computeMetaUpgradeCost(META_UPGRADES[0].id, 3) > computeMetaUpgradeCost(META_UPGRADES[0].id, 0));

  const dmgUpg = LEVEL_UPGRADES.find((u) => u.statKey === 'damagePct')!;
  const buffed = applyLevelUpgrade(baseStats, dmgUpg);
  assert.ok(buffed.damageMult > baseStats.damageMult);
});

test('difficulty tier and ghost pool scale progressively', () => {
  assert.equal(computeDifficultyTier(0, 0, 0), 1);
  assert.ok(computeDifficultyTier(100, 120, 3) > computeDifficultyTier(10, 10, 0));
  assert.equal(computeDifficultyTier(9999, 9999, 20), 20);

  const earlyPool = pickGhostPoolForTier(1);
  const latePool = pickGhostPoolForTier(18);
  assert.ok(Math.max(...latePool.map((g) => g.tier)) > Math.max(...earlyPool.map((g) => g.tier)));
  assert.ok(getXpToNextLevel(5) > getXpToNextLevel(1));
});

test('weapon unlock deducts coins and equips automatically into open slot', () => {
  const save = { ...createDefaultSave(), coins: 200 };
  const target = WEAPONS[1]; // Beni-Sakura (80 coins)
  const next = unlockWeaponInSave(save, target.id);
  assert.ok(next !== null);
  assert.equal(next.coins, 120);
  assert.ok(next.unlockedWeapons.includes(target.id));
  assert.ok(next.equippedSlots.includes(target.id));

  const broke = { ...createDefaultSave(), coins: 5 };
  assert.equal(unlockWeaponInSave(broke, target.id), null);
});
