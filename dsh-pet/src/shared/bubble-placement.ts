/**
 * 桌面端头顶气泡的防出屏摆位：按「当前窗口 ∩ 所在屏工作区」夹取水平与竖直位置。
 *
 * 气泡默认居中挂在宠物头顶；贴左/右边时水平拉回可见区（尖角反向偏移继续指宠物），
 * 贴顶或内容过高导致上方装不下时翻到宠物下方，若仍越界则压进可见区，绝不裁出屏幕。
 * @module dsh-pet/src/shared/bubble-placement
 */

/** 气泡防出屏计算的输入（均在同一坐标系下，桌面端为窗口局部 CSS 像素）。 */
export interface BubblePlacementInput {
  /** 气泡默认水平中心 x（通常为宠物中心）。 */
  anchorX: number;
  /** 上方模式时，气泡底边 y（对应 CSS bottom 锚点）。 */
  aboveBottomY: number;
  /** 下方模式时，气泡顶边 y（位于宠物脚底下方）。 */
  belowTopY: number;
  /** 气泡实测宽度（offsetWidth，px）。 */
  width: number;
  /** 气泡实测高度（offsetHeight，px）。 */
  height: number;
  /** 允许显示的可见矩形（窗口 ∩ 当前屏工作区，窗口局部坐标）。 */
  bounds: { x: number; y: number; w: number; h: number };
  /** 贴边留白（px，默认 6）。 */
  pad?: number;
}

/** 气泡摆位结果：直接写进 CSS 变量与 `.is-below` 类。 */
export interface BubblePlacementResult {
  /** 放在宠物上方还是下方。 */
  side: 'above' | 'below';
  /** 相对默认水平居中的偏移（px）。 */
  shiftX: number;
  /** 相对当前 side 默认竖直锚点的偏移（px）。 */
  shiftY: number;
  /** 尖角相对气泡水平中心的偏移（px，已夹在气泡圆角内侧）。 */
  arrowX: number;
}

function clamp(v: number, lo: number, hi: number): number {
  return hi < lo ? lo : Math.min(Math.max(v, lo), hi);
}

/**
 * 计算气泡相对默认位置所需的偏移与翻转方向。
 *
 * 规则：
 * - 水平：优先居中于 anchorX，超出 bounds 左右边时拉回，尖角反向偏移以保持指向宠物；
 * - 竖直：优先放宠物上方；上方顶出 bounds.y 时优先翻到宠物下方；若下方也装不下，
 *   选择剩余空间更大的一侧并夹入 [bounds.y + pad, bounds.y + bounds.h - pad]。
 *
 * @param input - 锚点、实测尺寸与可见区域矩形。
 * @returns 气泡方向、水平/竖直偏移与尖角偏移。
 */
export function bubblePlacement(input: BubblePlacementInput): BubblePlacementResult {
  const pad = input.pad ?? 6;
  const { anchorX, aboveBottomY, belowTopY, width, height, bounds } = input;
  const minX = bounds.x + pad;
  const maxX = bounds.x + bounds.w - pad - width;
  const rawLeft = anchorX - width / 2;
  const clampedLeft = clamp(rawLeft, minX, maxX);
  const shiftX = Math.round(clampedLeft - rawLeft) || 0;

  // 尖角反向偏移，保持指向 anchorX，同时夹在圆角内侧避免悬空。
  const arrowInset = Math.min(18, width / 4);
  const maxArrow = Math.max(0, width / 2 - arrowInset);
  const arrowX = Math.round(clamp(-shiftX, -maxArrow, maxArrow)) || 0;

  const minY = bounds.y + pad;
  const maxY = bounds.y + bounds.h - pad - height;
  const aboveTop = aboveBottomY - height;
  const belowBottom = belowTopY + height;
  const boundsBottom = bounds.y + bounds.h - pad;

  let side: 'above' | 'below' = 'above';
  let naturalTop = aboveTop;

  if (aboveTop < minY) {
    if (belowBottom <= boundsBottom) {
      side = 'below';
      naturalTop = belowTopY;
    } else {
      // 上下都装不下时，哪一侧可用空间大选哪一侧，再压进可见区。
      const spaceAbove = aboveBottomY - minY;
      const spaceBelow = boundsBottom - belowTopY;
      if (spaceBelow > spaceAbove) {
        side = 'below';
        naturalTop = belowTopY;
      }
    }
  }

  const clampedTop = clamp(naturalTop, minY, maxY);
  const shiftY = Math.round(clampedTop - naturalTop) || 0;

  return { side, shiftX, shiftY, arrowX };
}
