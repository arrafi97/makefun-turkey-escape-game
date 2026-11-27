// The farmer: he chases Tom from the left edge, and the gap between them
// is the run's real health bar. He has three moods — chasing, searching
// (when Tom hides in a haystack) and looming (when the gap is nearly gone
// and he is right behind Tom, pitchfork in hand).
export function makeFarmer() {
  return {
    // 0 means caught, 100 means Tom has lost him completely.
    gap: 62,
    mood: 'chase',
    searchTime: 0,
    runPhase: 0,
    throwCooldown: 4,
    knifeCooldown: 5,
    frustrated: 0,
  };
}

// The farmer gains on Tom when Tom stumbles or dawdles, and falls behind
// when Tom runs clean and eats corn. Returns events for the world to act on.
export function updateFarmer(farmer, world, dt) {
  farmer.runPhase += dt * (world.speed / 34);
  if (farmer.frustrated > 0) farmer.frustrated -= dt;

  if (farmer.mood === 'search') {
    farmer.searchTime -= dt;
    if (farmer.searchTime <= 0) {
      farmer.mood = 'chase';
      farmer.frustrated = 1.2;
    }
    return;
  }

  // Clean running slowly opens the gap; mud and speed close it a little.
  const inMud = world.inMud;
  farmer.gap += (inMud ? -7 : 2.2) * dt;
  if (world.speed > 380) farmer.gap -= 0.8 * dt;
  if (farmer.gap > 100) farmer.gap = 100;
  if (farmer.gap <= 0) {
    farmer.gap = 0;
    world.events.push('caught');
  }
  farmer.mood = farmer.gap < 26 ? 'loom' : 'chase';

  farmer.throwCooldown -= dt;
  farmer.knifeCooldown -= dt;
}

// Where the farmer stands on screen, from the gap: right behind Tom when
// the gap is gone, walking off the left edge when Tom has a good lead.
export function farmerScreenX(farmer, turkeyX) {
  const t = Math.min(1, Math.max(0, farmer.gap / 55));
  return turkeyX - 90 - t * 140;
}

export function startSearch(farmer, seconds) {
  farmer.mood = 'search';
  farmer.searchTime = seconds;
  farmer.gap = 78;
}
