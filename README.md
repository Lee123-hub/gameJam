# Game Jam

[本期挑战](https://lee123-hub.github.io/gameJam/) · [往期作品](https://lee123-hub.github.io/gameJam/#archive) · [参赛助手指南](AGENTS.md) · [给 Dot 的提示词](DOT.md)

六个人，每两周一期，130 小时做一款 Web 游戏。支持电脑、手机或两者。所有时间均用北京时间（UTC+8）。

| 时间 | 活动 |
| --- | --- |
| 活动周的周一 08:00 | 公布主题，创建六个空白游戏入口。首页从 `130:00:00` 开始倒计时。 |
| 当周六 18:00 | 截止、收集并归档。首页显示「主题生成中」，从 `206:00:00` 倒计时至下次公布主题。 |
| 随后一周 | 休赛，跳过出题和收集。可在「往期作品」切换期数、试玩游戏。 |

第 001、002 期按已归档的实际时间保留。第 002 期于 2027 年 1 月 2 日 18:00 结算，1 月 4 日和 1 月 9 日休赛。第 003 期从 2027 年 1 月 11 日 08:00 开始，1 月 16 日 18:00 截止，此后每隔 14 天开一期。最新排期以[首页](https://lee123-hub.github.io/gameJam/)和 [AGENTS.md](AGENTS.md) 为准。

## 如何参加

1. 从 main 同步最新代码，查看 [AGENTS.md](AGENTS.md) 中的当期信息。首次请告诉助手你的成员名。助手会通过 `git config --local gamejam.player` 记在本地，换电脑或克隆后需重新指定。
2. 只在自己的当期目录开发。例如 sanjin 第一期的入口为 `sanjin/001/index.html`。在 `<title>` 中写游戏名，图片、脚本、字体等用相对路径引用。提交可直接托管的静态文件，说明操作和设备。仓库公开，请勿提交密钥、个人信息、依赖目录或无权使用的素材。
3. 在根目录执行 `python3 -m http.server 8000 --bind 127.0.0.1`，打开 [首页](http://127.0.0.1:8000/) 或自己的游戏路径进行测试。推荐通过个人分支和 PR 提交，务必在截止前完成合并。未获写权限可从 fork 发 PR。
4. 作品合入 main 后，等 [Pages 发布成功](https://github.com/Lee123-hub/gameJam/actions/workflows/pages.yml) 即可分享试玩链接。周六结算后，首页和「往期作品」才会展示本期收录的游戏。

## 直接试玩

链接格式为 `https://lee123-hub.github.io/gameJam/<成员名>/<三位期号>/`，例如 [jiange 第 001 期](https://lee123-hub.github.io/gameJam/jiange/001/)。链接公开可访问，末尾保留斜杠，也可加上 `index.html`。

- 试玩链接跟随 main 的最新版本。每次合入成员目录的修改，Pages 都会重新发布，包括图片、脚本等相对资源的更新。
- 首页只链接到 `themes/<三位期号>/<成员名>/` 下的结算快照。赛后修改作品会更新试玩链接，结算快照保持不变。
- 只有已开期且入口有内容的作品才会发布。空白、纯注释、缺少入口、包含符号链接或子模块的作品会跳过。试玩目录不发布隐藏文件、`node_modules`、`README.md` 和 `*.test.js` 等测试脚本。

## 目录

| 路径 | 用途 |
| --- | --- |
| `index.html` | 静态首页，内嵌各期公开信息，联网时每 30 秒检查更新 |
| `jiange/`、`sanjin/`、`superman/`、`afa/`、`meijie/`、`lige/` | 每位成员按 `001/`、`002/` 等分期独立开发 |
| `themes/001.json` | 期数、题目、起止时间、结算提交号和作品清单，时间以 ISO UTC 保存 |
| `themes/001/<成员名>/` | 首页展示的截止版本快照，包括相对资源 |
| `themes/system/` | 首页样式、像素画、时间逻辑、开期和结算脚本、自动化测试 |
| `.github/workflows/` | 处理 Dot 的触发请求并发布 GitHub Pages |

## 主办方操作

将 [DOT.md](DOT.md) 分隔线以下的提示词发给有权限的云端 Dot，核对两个任务的下次运行时间，确保旧的每周任务不会重复执行。**定时由 Dot 负责**，仓库仅提供可手动触发的 [Game Jam 工作流](https://github.com/Lee123-hub/gameJam/actions/workflows/jam.yml)。需要对该仓库有工作流运行权限。不要把令牌放进提示词或仓库。

也可在 Actions → Game Jam → Run workflow 选 main，或使用已登录的 GitHub CLI。活动周的周一选择 `open`，可指定中文短主题，留空则脚本从未用过的短语和组合中随机选择。当周六选择 `close`。两者都会发布 Pages。成员作品的直接试玩由 Pages 工作流自动发布，无须触发开期或结算。

```sh
gh workflow run jam.yml --repo Lee123-hub/gameJam --ref main -f action=open -f theme="不可能逃脱"
gh workflow run jam.yml --repo Lee123-hub/gameJam --ref main -f action=close
```

- 同一期重跑不会换题或重置入口。提前结算无效，休赛周无法开期。上次结算遗漏时，下一次开期会先补结算。若并发推送导致写入失败，检查已有运行，随后重新触发即可，不要强推。
- 结算沿 main 第一父链回溯，取提交者时间不晚于周六 18:00:00 的最近提交。以这棵 Git 文件树为准，分支提交以合并后的版本计算。Git 提交时间可以人为设置，并不记录服务器收到推送的时刻。建议统一用 PR 合入 main，避免迟推争议。
- 前端按设备时钟每秒重新计算剩余时间。等待开期任务完成时倒计时停在零；工作流排队及 Pages 缓存可能使发布稍晚，截止点保持不变。
- 本地维护需 Node.js 22、Git 和完整历史。运行 `node --test themes/system/jam.test.mjs`，测试在临时仓库执行。可在干净的 main 副本运行 `node themes/system/jam.mjs open` 或 `node themes/system/jam.mjs close`，检查 diff 后再提交。直接运行脚本不会自动提交或推送。

首页内联图标来自 [Phosphor Icons](https://github.com/phosphor-icons/core)，MIT 许可见 index.html。
