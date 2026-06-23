import { describe, expect, test } from 'vitest';
import { getCampfireChoiceVisual, getEventOptionRiskVisual, getShopItemVisual } from '../game/ui/NonCombatPageVisuals';

describe('non combat page visual helpers', () => {
  test('shop consumable items use medicine badge and warm price color', () => {
    const visual = getShopItemVisual({ type: 'consumable', price: 80, soldOut: false });

    expect(visual.badge).toBe('药');
    expect(visual.priceColor).toBe('#8a2f24');
    expect(visual.alpha).toBe(1);
  });

  test('sold out shop items are dimmed and stamped', () => {
    const visual = getShopItemVisual({ type: 'build', price: 100, soldOut: true });

    expect(visual.alpha).toBe(0.48);
    expect(visual.stamp).toBe('售罄');
  });

  test('event options with hp percent cost are marked as danger choices', () => {
    const visual = getEventOptionRiskVisual({ cost: { type: 'team_hp_percent', value: 0.2 } });

    expect(visual.label).toBe('风险');
    expect(visual.borderColor).toBe(0xb9412b);
  });

  test('campfire choices have stable icon and subtitle', () => {
    expect(getCampfireChoiceVisual('heal')).toMatchObject({ icon: '✦', subtitle: '恢复全队生命' });
    expect(getCampfireChoiceVisual('break')).toMatchObject({ icon: '破', subtitle: '更快击破Boss' });
  });
});
