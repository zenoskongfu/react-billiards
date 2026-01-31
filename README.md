# 台球 3D 单人游戏

基于 React + Three.js + Cannon 的 Web 端台球游戏，支持 3D 视角、击球、记分与音效。

## 运行方式

```bash
pnpm install
pnpm dev
```

浏览器打开终端提示的地址（如 `http://localhost:5173`）。首次点击「开始游戏」后即可操作并听到音效。

## 操作说明（给别人玩）

1. **开始游戏**：点击「开始游戏」，再在画面中点击台面任意位置确定白球落点（若白球已就位可跳过）。
2. **瞄准**：鼠标在台面上移动，白球会伸出瞄准线；点击并按住鼠标左键可调整击球方向。
3. **力度**：按住左键时会出现力度条，松手即按当前力度击球。力度越大，球走得越远。
4. **暂停 / 继续**：可随时暂停或继续。
5. **重新开始**：清空当前局，重新摆球并选择白球位置。

白球进洞时会在右上角提示；可开关「引导线」方便瞄准。

## 音效与材质

- **音效**：`public/sounds/` 下已提供四类 WAV（击球、球碰球、碰库边、进袋）。若删除这些文件，游戏会使用内置合成音。重新生成 WAV 可运行：`node scripts/generate-wav.js`
- **台面纹理**：`public/textures/table_cloth.jpg` 为台面布料贴图（CC0）。详见 `public/textures/README.md`。

## 文档

- `docs/项目需求文档.md`：需求与阶段规划
- `docs/阶段二-实现说明.md`：2D 核心玩法
- `docs/阶段三-实现说明.md`：3D 化与体验优化

## 技术栈

React 19、TypeScript、Vite、Three.js、@react-three/fiber、@react-three/drei、@react-three/cannon、GSAP。
