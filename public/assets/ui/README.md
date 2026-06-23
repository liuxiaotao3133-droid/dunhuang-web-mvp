# 《敦煌：万象归墟》UI 组件第一版

## 定位

第一版 UI 组件库用于 Web MVP 先行接入与风格验证，不作为最终精修量产稿。

设计基准：`430 × 760` 竖屏移动端。

风格关键词：敦煌壁画、石刻金边、卷轴材质、土红/金箔/石窟暗色、低科技感。

## 资源目录

- 组件资源：`public/assets/ui/`
- 预览页面：`public/assets/previews/ui-components-v1.html`
- 资源清单：`public/assets/ui/ui_components_manifest.json`
- 生成脚本：`scripts/generate-ui-components.mjs`

## 第一版包含内容

### 按钮

- `ui_btn_primary_normal.svg`
- `ui_btn_primary_pressed.svg`
- `ui_btn_primary_disabled.svg`
- `ui_btn_secondary_normal.svg`

### 面板

- `ui_panel_large.svg`
- `ui_popup_small.svg`
- `ui_title_bar.svg`

### 卡片

- `ui_card_build_common.svg`
- `ui_card_build_rare.svg`
- `ui_card_build_epic.svg`
- `ui_card_build_legend.svg`
- `ui_card_shop.svg`

### 战斗组件

- `ui_bar_hp.svg`
- `ui_bar_break.svg`
- `ui_bar_energy.svg`
- `ui_avatar_frame_hero.svg`
- `ui_skill_button.svg`
- `ui_skill_button_disabled.svg`

### 棋盘与棋子

- `ui_board_7x7_bg.svg`
- `ui_tile_fire.svg`
- `ui_tile_water.svg`
- `ui_tile_wood.svg`
- `ui_tile_metal.svg`
- `ui_tile_karma.svg`

### 地图节点

- `ui_map_node_battle.svg`
- `ui_map_node_elite.svg`
- `ui_map_node_shop.svg`
- `ui_map_node_event.svg`
- `ui_map_node_campfire.svg`
- `ui_map_node_boss.svg`

### 结算

- `ui_victory_title.svg`
- `ui_defeat_title.svg`

## 接入建议

1. Phaser 中可通过 `this.load.svg(key, '/assets/ui/xxx.svg')` 加载。
2. 按钮文字仍由 Phaser Text 渲染，SVG 只作为底板。
3. 第一版优先替换当前矩形/圆形占位，不建议直接做最终页面精修。
4. 后续如果确认风格，再导出 PNG 图集或扩展九宫格切片。

## 后续美术待定项

- 正式中文字体方案。
- 全量 icon 清单。
- 角色头像/立绘风格。
- Boss 预警页主视觉。
- UI 动效规范。
