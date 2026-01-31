# 游戏音效

本目录已包含四类 WAV 音效（由 `scripts/generate-wav.js` 生成，无需外部下载）：

- **strike.wav**：球杆击球
- **collision.wav**：球与球碰撞
- **cushion.wav**：球碰库边
- **pocket.wav**：球进袋

若删除这些文件，游戏会使用 Web Audio API 的合成音。重新生成 WAV：在项目根目录执行 `node scripts/generate-wav.js`。

若要替换为自制或第三方音效，保持上述文件名放入此目录即可。
