import { describe, expect, test } from 'vitest';
import { CAMPFIRE_LAYOUT, EVENT_LAYOUT, HERO_LAYOUT, LOBBY_LAYOUT, LOGIN_LAYOUT, RESULT_LAYOUT, verticalGap } from '../game/ui/PageLayout';
import { createEventChoiceLayout } from '../game/ui/EventChoiceFlow';
import { createBuildChoiceLayout } from '../game/ui/ResultRewardFlow';

const buttonRect = (y: number, height: number) => ({ x: 215, y, width: 300, height });

describe('PageLayout', () => {
  test('登录页按钮、协议与底部提示保持安全间距', () => {
    const buttonHeight = LOGIN_LAYOUT.buttonSize.height;
    expect(LOGIN_LAYOUT.buttonY[1] - LOGIN_LAYOUT.buttonY[0]).toBeGreaterThanOrEqual(buttonHeight + 12);
    expect(LOGIN_LAYOUT.buttonY[2] - LOGIN_LAYOUT.buttonY[1]).toBeGreaterThanOrEqual(buttonHeight + 12);
    expect(LOGIN_LAYOUT.agreementY).toBeGreaterThan(LOGIN_LAYOUT.buttonY[2] + buttonHeight / 2 + 18);
    expect(LOGIN_LAYOUT.ageY).toBeGreaterThan(LOGIN_LAYOUT.agreementY + 70);
    expect(LOGIN_LAYOUT.ageY).toBeLessThanOrEqual(895);
  });

  test('大厅页章节入口、导航与底部操作按钮不重叠', () => {
    expect(LOBBY_LAYOUT.navTitleY).toBeGreaterThan(LOBBY_LAYOUT.chapterPanel.y + LOBBY_LAYOUT.chapterPanel.height / 2 + 34);
    expect(LOBBY_LAYOUT.navY).toBeGreaterThan(LOBBY_LAYOUT.navTitleY + 58);
    expect(LOBBY_LAYOUT.restartButtonY).toBeGreaterThan(LOBBY_LAYOUT.navLabelY + 88);
    expect(LOBBY_LAYOUT.clearButtonY - LOBBY_LAYOUT.restartButtonY).toBeGreaterThanOrEqual(64);
  });

  test('英雄页三排神将卡、说明文字与返回按钮不重叠', () => {
    const cardHalfHeight = HERO_LAYOUT.cardSize.height / 2;
    const lastCardY = HERO_LAYOUT.cardStartY + HERO_LAYOUT.cardGapY * 2;
    expect(HERO_LAYOUT.cardGapY).toBeGreaterThan(HERO_LAYOUT.cardSize.height + 20);
    expect(HERO_LAYOUT.noteY).toBeGreaterThan(lastCardY + cardHalfHeight + 32);
    expect(HERO_LAYOUT.backButtonY).toBeGreaterThan(HERO_LAYOUT.noteY + 62);
  });

  test('事件页剧情区、选项卡、提示与确认按钮保持间距', () => {
    const layout = createEventChoiceLayout(3);
    expect(layout.cards[0].y - layout.cardHeight / 2).toBeGreaterThan(EVENT_LAYOUT.storyPanel.y + EVENT_LAYOUT.storyPanel.height / 2 + 22);
    expect(layout.cards[1].y - layout.cards[0].y).toBeGreaterThanOrEqual(layout.cardHeight + 16);
    expect(EVENT_LAYOUT.hintY).toBeGreaterThan(layout.cards[2].y + layout.cardHeight / 2 + 20);
    expect(layout.confirmButtonY).toBeGreaterThan(EVENT_LAYOUT.hintY + 48);
  });

  test('篝火页四个选择卡保持舒适间距', () => {
    const gap1 = CAMPFIRE_LAYOUT.choiceY[1] - CAMPFIRE_LAYOUT.choiceY[0];
    const gap2 = CAMPFIRE_LAYOUT.choiceY[2] - CAMPFIRE_LAYOUT.choiceY[1];
    const gap3 = CAMPFIRE_LAYOUT.choiceY[3] - CAMPFIRE_LAYOUT.choiceY[2];
    expect(gap1).toBeGreaterThanOrEqual(CAMPFIRE_LAYOUT.choiceHeight + 16);
    expect(gap2).toBeGreaterThanOrEqual(CAMPFIRE_LAYOUT.choiceHeight + 16);
    expect(gap3).toBeGreaterThanOrEqual(CAMPFIRE_LAYOUT.choiceHeight + 16);
  });

  test('结算页奖励区、Build卡、提示与确认按钮不重叠', () => {
    const layout = createBuildChoiceLayout(3);
    expect(layout.cards[0].y - layout.cardHeight / 2).toBeGreaterThan(RESULT_LAYOUT.buildTitleY + 30);
    expect(layout.cards[1].y - layout.cards[0].y).toBeGreaterThanOrEqual(layout.cardHeight + 14);
    expect(RESULT_LAYOUT.hintY).toBeGreaterThan(layout.cards[2].y + layout.cardHeight / 2 + 20);
    expect(layout.confirmButtonY).toBeGreaterThan(RESULT_LAYOUT.hintY + 45);
  });
});
