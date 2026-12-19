### 本次更新内容（v2.42.0）

- **全面适配 Antigravity v2.42.0 大版本更新，向下兼容旧版（`v2.28.2 ~ v2.42.0`）**：
  - **185 条新增静态词条全量汉化（词典扩充至 7,329 条）**：完整覆盖 v2.42.0 新增的 **Remote Control 跨设备扫码配对**、**Computer Use 桌面控制与浏览器策略提示**、**原生语音音频直传 Gemini**、**沙箱环境暂停与一键恢复**、**插件组合包自动更新与自定义 MCP 服务器**、**Chrome Cookie 导入与统一权限域**、**`Stop & send` 打断即发**及 **Tab 建议采纳**等全部新功能文案（包括约 100 条官方内置 `zh-CN` 尚未翻译的新增英文文案）。
  - **新增 35+ 条 v2.42.0 动态正则模板**：支持 `Using computer · ...` 实时状态胶囊、`Remote active (N)` / `Expires in ...` 配对倒计时、`Allow for N hours/minutes` / `Always allow '...'` 授权选项、`Imported N cookies from Chrome` 导入反馈、插件批量更新与 `Input/Output/Cache / 1M tokens` 费用统计动态汉化。
  - **主进程补丁同步扩展（23 个模块）**：新增 `dist/webviewBrowser.js` 原生「剪贴板访问权限」确认弹窗汉化，以及右键菜单新增项 `Fork in New Sandbox`（`在新沙箱中创建分支对话`）；完整兼容 v2.42.0 重构的 `desktopHelperDriver`、`computerTray.js` 与 `updater.js`。
  - **多版本兼容保障**：继续保留旧版规则并共存新版模块，未升级至最新版的客户端同样无缝使用。
- **质量校验**：已完成 **v2.39.0**、**v2.40.1**、**v2.41.3**、**v2.42.0** 四版本补丁注入回归校验、`node --check` 全量 JS 语法检查及 E2E 自动化测试（280 项 DOM 断言 + 13 个主进程模块 + 7,329 条词典）。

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
