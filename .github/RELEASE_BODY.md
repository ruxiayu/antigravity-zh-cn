### 本次更新内容（v2.41.3）

- **同步适配 Antigravity v2.41.3 热修复版本，全面向下兼容旧版（`v2.28.2 ~ v2.41.3`）**：
  - **版本对齐与全量核验**：核验官方 `v2.41.3` 相对 `v2.41.1` 仅包含 `language_server.exe` 后端 OAuth Token 热修及企业端 `generativeUi` 特性门控放开，主进程 `app.asar` 与内嵌前端 WebUI 零新增英文文案，全部 22 个主进程补丁模块与 7,144 条前端词典 100% 无损兼容。
  - **修复拦截更新模式下点击右上角「有可用更新」无响应的问题**：当使用选项 `[2]`（`--block-auto-update`）关闭后台静默下载时，官方前端在 `available for download` 状态下不会主动触发下载；本次在 `engine_preload.js` 补充 `[data-testid="app-update-button"]` 点击兜底桥接，点击后即刻拉起 `updater:apply` 开始下载并展示实时进度条，下载完成后自动安装重启。
  - **多版本兼容保障**：继续保留旧版 `loadingOverlay.js` 与 `remote/remoteManager.js` 规则并共存新版 `customWindowControls.js` 与 `remote/sshArgs.js` 规则，未升级至最新版的客户端同样无缝使用。
- **质量校验**：已完成 **v2.39.0**、**v2.40.1**、**v2.41.1**、**v2.41.3** 四版本补丁注入回归校验、`node --check` 全量 JS 语法检查及 E2E 自动化测试（265 项 DOM 断言 + 7,144 条词典）。

---

## 中文汉化更新入口在哪？新手如何升级？（图文说明）

很多同学更新官方 Antigravity 后不知道在哪里看汉化版本或重新升级汉化，本工具已在 **Antigravity 设置面板** 内直接加入清晰入口：

![Antigravity 中文汉化更新界面位置与新手升级指南](https://raw.githubusercontent.com/ruxiayu/antigravity-zh-cn/main/docs/images/update-ui-guide.png)

### 一眼找到汉化更新界面（见上图标注 ① ② ③ ④）

1. **① 左侧边栏底部胶囊**：打开 Antigravity **设置**（左下角齿轮图标或按 `Ctrl + ,`），在左下角 **`提交反馈` 正上方** 即可看到汉化状态胶囊；点击它会自动定位到「`通用`」页底部的汉化卡片（仅在汉化注入后显示；若刚通过官方渠道升级覆盖了原版 `app.asar`，重新运行一次本工具选 `1` 即可恢复）。
2. **② 「通用」页底部「中文汉化与更新」卡片**：展示当前补丁版本、客户端版本及 GitHub 最新版本；支持**应用内一键检查、直接下载最新版补丁并重启更新**。
3. **③ 手动覆盖 / 重注只需 3 步**：
   - 第 1 步：点击卡片内的 **「应用内下载更新」** 或前往 GitHub Release 下载最新 **`Antigravity-zh-cn-win-x64.exe`** 免安装单文件版；
   - 第 2 步：**务必先完全关闭 Antigravity 客户端**（Windows 下运行期间会锁定 `app.asar` 文件；应用内一键重启会自动处理）；
   - 第 3 步：双击 `Antigravity-zh-cn-win-x64.exe`，输入 **`1`** 回车（默认保留官方更新），等待几秒自动重开软件即完成汉化/重注！
4. **④ 每日自动检查开关（可随时关闭）**：默认每 24 小时仅发 1 次只读请求检查 GitHub Releases 版本号（不上传任何本机数据），可在卡片内一键关闭；也可直接运行工具选 **`[5]` 检查 GitHub 最新汉化包更新**。

---

### 本次下载文件说明

| 平台 | 下载文件 | 使用方法 |
| :--- | :--- | :--- |
| **Windows 10/11 (x64)** | `Antigravity-zh-cn-win-x64.exe` | 免安装、无需 Python/Node，关闭 Antigravity 后双击运行选 `1` |
| **Linux (x64)** | `antigravity-zh-cn-linux-x64` | `chmod +x antigravity-zh-cn-linux-x64 && ./antigravity-zh-cn-linux-x64 install` |
| **macOS (Apple Silicon)** | `antigravity-zh-cn-macos-arm64` | `chmod +x antigravity-zh-cn-macos-arm64 && ./antigravity-zh-cn-macos-arm64 install` |
| **校验文件** | `SHA256SUMS.txt` | 用于校验二进制文件完整性 |
