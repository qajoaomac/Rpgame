# Seed Content Reference

This document describes the initial content available in the game.

## Items

### Consumables

**Health Potion**
- Restores 30 health
- Value: 10 gold
- Type: consumable

**Stamina Elixir**
- Restores 25 stamina
- Value: 8 gold
- Type: consumable

### Equipment

**Iron Sword**
- A sturdy blade (+5 to combat)
- Value: 50 gold
- Type: weapon

**Leather Armor**
- Basic protection (+3 defense)
- Value: 30 gold
- Type: armor

### Quest Items

**Ancient Key**
- A mysterious key with strange markings
- Value: 0 (quest item)
- Type: quest

**Crystal Shard**
- A glowing fragment of power
- Value: 100 gold
- Type: quest

### Misc

**Medicinal Herbs**
- Common healing herbs
- Value: 5 gold
- Type: misc

## Enemies

### Goblin Scout
- **HP**: 30
- **Special Move**: Dirty Strike (8 damage)
- **Description**: A small, wiry goblin with a rusty dagger
- **Loot**: Medicinal Herbs

### Shadow Wolf
- **HP**: 50
- **Special Move**: Pounce (12 damage)
- **Description**: A dark-furred predator with glowing eyes
- **Loot**: Medicinal Herbs

### Corrupted Guardian
- **HP**: 80
- **Special Move**: Crushing Blow (15 damage)
- **Description**: A once-noble statue animated by dark magic
- **Loot**: Crystal Shard

## Initial Quest

### The Path Forward
- **ID**: main_quest
- **Description**: You stand at a crossroads. Your journey begins now.
- **Objectives**:
  1. Choose your path
  2. Reach the first destination
  3. Uncover the mystery
- **Rewards**:
  - Items: Ancient Key
  - Stats: +2 Charisma

## Random Events

The game includes random event triggers (not yet fully implemented in the base version):

1. **Mysterious Stranger** - A mysterious stranger offers you a choice
2. **Hidden Treasure** - You discover something valuable
3. **Weather Change** - The weather shifts dramatically
4. **Wildlife Encounter** - You encounter local wildlife

## Extending Seed Content

To add new content, edit `lib/seedContent.ts`:

### Adding an Item

```typescript
export const SEED_ITEMS: Record<string, Item> = {
  // ... existing items
  'new_item_id': {
    id: 'new_item_id',
    name: 'New Item Name',
    description: 'Item description',
    type: 'consumable', // or 'weapon', 'armor', 'tool', 'quest', 'misc'
    effects: { health: 20 }, // optional
    value: 15,
  },
};
```

### Adding an Enemy

```typescript
export const SEED_ENEMIES: Record<string, Enemy> = {
  // ... existing enemies
  'new_enemy_id': {
    id: 'new_enemy_id',
    name: 'Enemy Name',
    description: 'Enemy description',
    maxHp: 60,
    currentHp: 60,
    specialMove: {
      name: 'Special Move Name',
      description: 'What the move does',
      damage: 10,
    },
    loot: [SEED_ITEMS.health_potion], // optional
  },
};
```

## Story Structure

The game is designed to support:
- **12+ unique scenes** (generated dynamically)
- **3+ distinct endings** (based on player choices and flags)
- **Branching narrative** (choices affect future scenes)
- **State flags** (track story progression and unlock new paths)

The Story Director generates scenes dynamically, but you can add predefined scenes by modifying the game state initialization or adding scene templates.

