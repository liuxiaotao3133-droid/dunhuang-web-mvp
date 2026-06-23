# PC Web 全屏双端适配设计

## 目标

将当前移动端竖屏优先的 Phaser Web MVP 改造成移动端 / PC Web 双布局：

- 移动端继续使用现有 `430×920` 竖屏布局，不破坏已有 UI。
- PC 宽屏新增全屏布局，不再把移动端画面硬拉伸。
- 根据浏览器尺寸自动切换 `mobile` / `desktop`。

## 范围

本轮包含：

1. 新增响应式布局底座。
2. Phaser 画布支持浏览器窗口 resize。
3. 背景按当前视口 cover 显示。
4. 登录页 PC 横版布局。
5. 大厅页 PC 左右分栏布局。
6. 地图页 PC 横向路线布局。
7. 战斗页 PC 三栏布局。
8. 保持移动端现有布局不变。

不包含：

- 新增 PC 专属美术资源。
- 重做全部美术风格。
- 接入真实账号登录。
- 改动核心战斗、三消、存档规则。

## 布局模式判断

新增 `ResponsiveLayout.ts`：

```ts
export type LayoutMode = 'mobile' | 'desktop';

export interface ViewportSpec {
  width: number;
  height: number;
  centerX: number;
  centerY: number;
  mode: LayoutMode;
}
```

模式判断规则：

```text
width >= 900 && width / height >= 1.2 -> desktop
否则 -> mobile
```

原因：

- 手机竖屏、窄屏浏览器继续走 mobile。
- PC 横屏、浏览器全屏走 desktop。
- 900px 是当前 430px 移动端宽度的约 2 倍，足够区分设备形态。

## Phaser 画布策略

`src/main.ts` 从固定 `430×920` 改为：

- `scale.mode = Phaser.Scale.RESIZE`
- 初始尺寸读取 `window.innerWidth / window.innerHeight`
- `parent = app`

CSS 调整为：

- `html, body, #app` 高度为 `100%`。
- `overflow: hidden`，避免 PC 全屏下出现页面滚动条。
- canvas 占满容器。

## BaseScene 责任

`BaseScene` 新增：

```ts
protected viewport(): ViewportSpec
protected isDesktop(): boolean
protected backgroundSize(): { width: number; height: number }
protected sceneWidth(): number
protected sceneHeight(): number
```

背景绘制改为使用当前 viewport，而不是固定 `430×920`。

resize 第一版采用简单可靠策略：

```ts
this.scale.on('resize', () => this.scene.restart())
```

每个 scene create 时重新根据 viewport 绘制。当前项目页面状态主要来自 save / run / scene 初始化数据，restart 风险低。

## 登录页 PC 布局

### Mobile

保留当前登录页。

### Desktop

横版首屏：

```text
左侧 40%：Logo、副标题、三个登录按钮、协议
右侧 60%：全局背景主视觉展示
底部：16+ 与健康提示
```

建议位置按 viewport 计算：

- 左侧面板中心：`width * 0.28`
- Logo：`height * 0.22`
- 按钮：纵向排列，宽 320，高 58
- 右侧只保留背景和轻遮罩，不额外堆 UI

三个登录按钮仍然全部进入大厅。

## 大厅页 PC 布局

### Mobile

保留当前上下结构。

### Desktop

左右分栏：

```text
顶部：标题 + 资源状态
左侧：章节主卡，含进度和开始/继续按钮
右侧：神州行囊入口，英雄 / 地图 / 商店
底部：重新开始 / 清除存档弱化显示
```

建议：

- 左侧章节卡宽约 `min(560, width * 0.42)`。
- 右侧入口区宽约 `min(420, width * 0.32)`。
- 主 CTA 按钮放章节卡下部。
- 清除存档继续使用 secondary，视觉弱于主 CTA。

## 地图页 PC 布局

### Mobile

保留当前纵向卷轴路线。

### Desktop

横向关卡路线：

```text
顶部：标题、资源、章节说明
中部：横向路线节点，从左到右推进
底部：进入当前节点 / 返回大厅
```

节点规则：

- 节点数量沿横向均分。
- 节点 Y 轻微上下错落，形成路线感。
- 当前节点金色呼吸。
- 已完成节点高亮路线。
- 未解锁节点压暗。
- Boss 节点红紫警示。

## 战斗页 PC 布局

### Mobile

保留当前竖屏布局。

### Desktop

三栏结构：

```text
顶部：敌人 / Boss HUD
左侧：我方英雄、HP、能量、技能按钮
中央：7x7 棋盘、Combo、操作提示
右侧：战斗日志、Build 提示、系统按钮
```

建议参数：

- 棋盘格子：`min(72, floor(min(width, height) * 0.085))`，不小于 56。
- 棋盘中心：`width * 0.5, height * 0.56`。
- 左栏宽：`260~320`。
- 右栏宽：`300~360`。
- 战斗日志 PC 可显示 8~10 行。

## 测试策略

新增测试：

1. `responsive-layout.test.ts`
   - 验证 mobile / desktop 断点。
   - 验证 viewport center。

2. `desktop-page-layout.test.ts`
   - 验证登录页 PC 布局区域不重叠。
   - 验证大厅页左右分栏区域不重叠。
   - 验证地图页横向节点在画布内。
   - 验证战斗页三栏区域不重叠。

保留现有测试，确保移动端布局不回归。

## 验收标准

- `bun run test` 通过。
- `bun run build` 成功。
- 移动端 430×920 布局仍可用。
- PC 宽屏打开时画布铺满浏览器。
- PC 登录、大厅、地图、战斗不再呈现手机窄屏拉伸效果。
- 主要 UI 模块无明显重叠。

## 风险与控制

1. **现有坐标硬编码较多**
   - 控制：先新增 desktop 分支，mobile 分支尽量不动。

2. **背景图竖图在 PC 横屏裁切明显**
   - 控制：使用 cover + 暗遮罩，后续可替换 PC 横版背景。

3. **resize 重启 scene 可能重置临时交互状态**
   - 控制：第一版接受 resize 后重绘；核心存档和战斗状态由系统数据恢复。

4. **战斗页代码复杂**
   - 控制：先抽布局函数，再替换坐标，不改战斗规则。
