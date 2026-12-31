# 夜市摊主

摆七晚夜市：白天备料、定菜单、升级摊位，晚上两分钟限时出餐。双击 `index.html` 就能玩，进度自动存在浏览器里（键名 `night-market-v1`）。晚上中途关掉页面，那一晚会重来。

- `js/game.js` 数值和规则
- `js/settings.js` 设置：音量、节奏、按键
- `js/art.js` 画
- `js/sound.js` 音效（浏览器现场合成，没有音频文件）
- `js/ui.js` 界面和操作
- `tests/game.test.js` 检查规则，并让机器人玩完整周，看难度合不合适：`node tests/game.test.js`

改数值后跑一次测试，看机器人每晚赚多少、气走几位客人。
