/**
 * 桌面端头顶气泡防出屏摆位（bubblePlacement）的单元测试：居中、四边越界、贴顶翻下与四角场景。
 * @module dsh-pet/src/shared/bubble-placement.test
 */
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { bubblePlacement } from './bubble-placement.ts';

describe('bubblePlacement —— 气泡四边防出屏夹边', () => {
  const baseBounds = { x: 0, y: 0, w: 700, h: 650 };

  test('空间充足时：保持在宠物正上方，无偏移', () => {
    const r = bubblePlacement({
      anchorX: 350,
      aboveBottomY: 300,
      belowTopY: 500,
      width: 200,
      height: 80,
      bounds: baseBounds,
    });
    assert.deepEqual(r, { side: 'above', shiftX: 0, shiftY: 0, arrowX: 0 });
  });

  test('贴屏幕左边时：向右拉回可见区，尖角向左反向指向宠物', () => {
    const r = bubblePlacement({
      anchorX: 50,
      aboveBottomY: 300,
      belowTopY: 500,
      width: 200,
      height: 80,
      bounds: { x: 20, y: 0, w: 680, h: 650 },
      pad: 6,
    });
    // rawLeft = -50，minX = 26 -> shiftX = +76
    assert.equal(r.side, 'above');
    assert.equal(r.shiftX, 76);
    assert.equal(r.shiftY, 0);
    assert.equal(r.arrowX, -76);
  });

  test('贴屏幕右边时：向左拉回可见区，尖角向右反向指向宠物并受圆角限幅', () => {
    const r = bubblePlacement({
      anchorX: 670,
      aboveBottomY: 300,
      belowTopY: 500,
      width: 200,
      height: 80,
      bounds: { x: 0, y: 0, w: 680, h: 650 },
      pad: 6,
    });
    // rawLeft = 570，maxX = 680 - 6 - 200 = 474 -> shiftX = -96；尖角上限 100 - 18 = 82
    assert.equal(r.side, 'above');
    assert.equal(r.shiftX, -96);
    assert.equal(r.arrowX, 82);
  });

  test('贴屏幕顶边时：上方放不下则翻到宠物下方', () => {
    const r = bubblePlacement({
      anchorX: 350,
      aboveBottomY: 50,
      belowTopY: 260,
      width: 200,
      height: 100,
      bounds: baseBounds,
      pad: 6,
    });
    assert.deepEqual(r, { side: 'below', shiftX: 0, shiftY: 0, arrowX: 0 });
  });

  test('贴右上角时：同时翻到下方并向左拉回可见区', () => {
    const r = bubblePlacement({
      anchorX: 650,
      aboveBottomY: 40,
      belowTopY: 260,
      width: 220,
      height: 120,
      bounds: { x: 0, y: 0, w: 680, h: 650 },
      pad: 6,
    });
    // rawLeft = 540，maxX = 680 - 6 - 220 = 454 -> shiftX = -86
    assert.equal(r.side, 'below');
    assert.equal(r.shiftX, -86);
    assert.equal(r.shiftY, 0);
    assert.equal(r.arrowX, 86);
  });

  test('上下都装不下时：选剩余空间更大的一侧并压进可见区内', () => {
    const r = bubblePlacement({
      anchorX: 350,
      aboveBottomY: 120,
      belowTopY: 200,
      width: 200,
      height: 220,
      bounds: { x: 0, y: 0, w: 700, h: 360 },
      pad: 6,
    });
    // spaceAbove = 114, spaceBelow = 154 -> 选 below，belowTopY=200，maxY=360-6-220=134 -> shiftY = -66
    assert.equal(r.side, 'below');
    assert.equal(r.shiftY, -66);
  });
});
