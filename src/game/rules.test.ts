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

test('catalog contains exactly 36 unique weapons across 6 families', () => {
  assert.equal(WEAPONS.length, 36);
  const ids = new Set(WEAPONS.map((w) => w.id));
  const names = new Set(WEAPONS.map((w) => w.name));
  assert.equal(ids.size, 36);
  assert.equal(names.size, 36);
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

test('difficulty tier and ghost pool scale progressively without cap', () => {
  assert.equal(computeDifficultyTier(0, 0, 0), 1);
  assert.ok(computeDifficultyTier(100, 120, 3) > computeDifficultyTier(10, 10, 0));
  assert.ok(computeDifficultyTier(9999, 9999, 20) > 20, 'Difficulty must keep escalating endlessly past Tier 20');

  const earlyPool = pickGhostPoolForTier(1);
  const midPool = pickGhostPoolForTier(8);
  const latePool = pickGhostPoolForTier(16);
  assert.ok(earlyPool.every((g) => g.tier === 1), 'Early tier should have distinct starter ghosts');
  assert.ok(midPool.every((g) => g.tier >= 4 && g.tier <= 5), 'Mid tier should have distinct mid ghosts');
  assert.ok(latePool.every((g) => g.tier >= 7), 'Late tier should have distinct high ghosts');
  assert.ok(getXpToNextLevel(5) > getXpToNextLevel(1));
});

test('weapon unlock deducts coins and equips automatically into open slot', () => {
  const save = { ...createDefaultSave(), coins: 300 };
  const target = WEAPONS[2]; // Raikiri-Blade (260 coins, locked by default)
  const next = unlockWeaponInSave(save, target.id);
  assert.ok(next !== null);
  assert.equal(next.coins, 300 - target.cost);
  assert.ok(next.unlockedWeapons.includes(target.id));
  assert.ok(next.equippedSlots.includes(target.id));

  const broke = { ...createDefaultSave(), coins: 5 };
  assert.equal(unlockWeaponInSave(broke, target.id), null);
});

test('characters, endless stages 1-100+, and focused 3-slot build system work cleanly', async () => {
  const { ACTIVE_SKILLS, CHARACTERS, STAGES, ULTIMATES, BIOME_LABELS, getStageById } = await import('./catalog');
  const {
    MAX_BUILD_SKILLS,
    computeBuildSynergy,
    getSkillArea,
    getSkillDamage,
    rollDraftChoices,
  } = await import('./rules');

  assert.equal(CHARACTERS.length, 1);
  assert.equal(CHARACTERS[0].name, 'Akari');
  assert.equal(STAGES.length, 5);
  assert.equal(ULTIMATES.length, 5);
  assert.equal(new Set(ULTIMATES.map((u) => u.id)).size, 5);
  assert.equal(ACTIVE_SKILLS.length, 18);
  assert.equal(Object.keys(BIOME_LABELS).length, 7);
  assert.equal(MAX_BUILD_SKILLS, 3);

  // Endless stages 1 -> 10 -> 50 -> 100+ scale monotonically with milestones
  const s1 = getStageById(1);
  const s6 = getStageById(6);
  const s10 = getStageById(10);
  const s50 = getStageById(50);
  const s100 = getStageById(100);
  assert.equal(s6.id, 6);
  assert.equal(s10.milestone, 'calamity');
  assert.equal(getStageById(15).milestone, 'elite');
  assert.equal(s100.milestone, 'calamity');
  assert.ok(s6.enemyHpMult > s1.enemyHpMult);
  assert.ok(s10.enemyHpMult > s6.enemyHpMult);
  assert.ok(s50.enemyHpMult > s10.enemyHpMult);
  assert.ok(s100.enemyHpMult > s50.enemyHpMult && Number.isFinite(s100.enemyHpMult));
  assert.ok(s100.enemyDamageMult > s10.enemyDamageMult && Number.isFinite(s100.enemyDamageMult));
  assert.ok((s6.ghostTierMin ?? 0) >= 1 && (s6.loopLevel ?? 0) === 1);

  // Per-skill upgrades (area, damage) scale monotonically
  const starterSkill = ACTIVE_SKILLS[0];
  assert.ok(getSkillDamage(starterSkill, 5, true) > getSkillDamage(starterSkill, 5, false));
  assert.ok(getSkillArea(starterSkill, 5, true, 1.2) > getSkillArea(starterSkill, 1, false, 1.0));
  assert.ok(
    getSkillArea(starterSkill, 3, false, 1.0, 0.35) >
      getSkillArea(starterSkill, 3, false, 1.0, 0)
  );

  // Maxed skill guarantees Evolution card
  const maxedRun = [{ skillId: starterSkill.id, level: starterSkill.maxLevel, evolved: false, timer: 0 }];
  const choices = rollDraftChoices(maxedRun, MAX_BUILD_SKILLS, 0.2, () => 0.1);
  assert.equal(choices.length, 3);
  assert.equal(choices[0].kind, 'skill_evolve', 'Maxed skill must guarantee an Evolution draft card');

  // When all 3 build slots are filled, NO new random skills may appear!
  const mageIds = ACTIVE_SKILLS.filter((s) => s.category === 'mage').slice(0, 3).map((s) => s.id);
  const fullBuild = mageIds.map((id) => ({ skillId: id, level: 3, evolved: false, timer: 0 }));
  const fullDraft = rollDraftChoices(fullBuild, MAX_BUILD_SKILLS, 0.25, () => 0.4);
  assert.ok(fullDraft.every((c) => c.kind !== 'skill_new'), 'Full 3-slot build must not offer unrelated new skills');
  assert.ok(fullDraft.some((c) => c.kind === 'skill_stat'), 'Full build draft must offer dedicated skill stat upgrades');

  const syn = computeBuildSynergy(fullBuild);
  assert.equal(syn.dominantArchetype, 'mage');
  assert.equal(syn.count, 3);
  assert.ok(syn.dmgMult > 1.3 && syn.areaMult > 1.2);

  const stage3World = generateWorld(555, 3);
  assert.equal(stage3World.getBiomeAt(WORLD_CENTER_X, WORLD_CENTER_Y), STAGES[2].primaryBiome);
});

test('endless threat scaling and personal best save defaults work cleanly', async () => {
  const { getThreatInfo } = await import('./rules');
  const def = createDefaultSave();
  assert.equal(def.bestTimeSec, 0);
  assert.equal(def.bestStage, 1);
  assert.equal(def.bestCombo, 0);

  const t0 = getThreatInfo(0, 1, 0);
  const tMid = getThreatInfo(240, 3, 2);
  const tHigh = getThreatInfo(600, 8, 5);
  const tMax = getThreatInfo(900, 15, 10);
  assert.equal(t0.label, 'TENANG');
  assert.ok(tMid.level > t0.level);
  assert.ok(tHigh.level > tMid.level);
  assert.ok(tMax.level >= tHigh.level);
  assert.equal(tMax.label, 'MUSTAHIL');
});

test('pet catalog contains 20 unique anime pets with giant Mythic Kyubi and Wyvern', async () => {
  const { PETS, getPetById, rollPetGacha, getPetDamageAtLevel } = await import('./pets');
  assert.equal(PETS.length, 20);
  assert.equal(new Set(PETS.map((p) => p.id)).size, 20);
  assert.equal(new Set(PETS.map((p) => p.name)).size, 20);

  const kyubi = getPetById('kyubi_kurama')!;
  assert.equal(kyubi.rarity, 'mythic');
  assert.ok(kyubi.scale >= 2.2, 'Kyubi must be gigantic');

  const wyvern = getPetById('wyvern_bahamut')!;
  assert.equal(wyvern.rarity, 'legendary');
  assert.ok(wyvern.scale >= 2.0, 'Wyvern must be huge');
  assert.ok(getPetDamageAtLevel(kyubi, 5) > getPetDamageAtLevel(kyubi, 1));

  // Verify Mythic pity guarantee at 19
  const pityPull = rollPetGacha(19, () => 0.99);
  assert.equal(pityPull.pet.rarity, 'mythic');
  assert.equal(pityPull.nextPity, 0);

  // Verify equipped pet passives increase player stats
  const baseSave = createDefaultSave();
  const baseStats = computePlayerStatsFromSave({ ...baseSave, equippedPet: null });
  const kyubiStats = computePlayerStatsFromSave({
    ...baseSave,
    unlockedPets: [...baseSave.unlockedPets, 'kyubi_kurama'],
    equippedPet: 'kyubi_kurama',
    petLevels: { ...baseSave.petLevels, kyubi_kurama: 1 },
  });
  assert.ok(kyubiStats.damageMult > baseStats.damageMult);
  assert.ok(kyubiStats.spiritRegen > baseStats.spiritRegen);
});

