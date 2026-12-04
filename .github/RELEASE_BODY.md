### 本次更新内容（v2.38.0）

- **全面适配 Antigravity v2.38.0 新增功能与主进程模块**：
  - **电脑操控（Computer Use）托盘控制与桌面通知汉化**：新增 `dist/computer/computerTray.js` 与 `dist/computer/desktopTrayController.js` 补丁模块，完整汉化系统托盘中的 Agent 运行状态（`需要确认`、`需要权限`、`由您控制`、`工作中`）、操作菜单（`停止所有 Agent`、`在工作台中查看`、`拒绝并停止`、`停止`）以及系统桌面通知（`有 Agent 需要您的确认`、`有 Agent 需要您的权限`）。
  - **权限与安全面板适配**：在主词典补充 `Device Control and Data Access`（`设备控制与数据访问`）及托盘/确认卡片相关词条，全量词典扩充至 **7,075 条**。
  - **主菜单与开发工具兼容**：验证 v2.38.0 新增的 `Edit` 菜单路由重构与 `Toggle Developer Tools` 菜单项与汉化注入器 100% 兼容，确保 20 个主进程与向导模块全部无损适配。
- **质量校验**：E2E 自动化测试（258 项 DOM 断言 + MutationObserver + 7,075 条词典）、JS 语法检查及 ASAR 打包校验（377 个解包文件完整对齐）全部通过。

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
