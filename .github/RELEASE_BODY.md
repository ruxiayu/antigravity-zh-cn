### 本次更新内容（v2.37.0）

- **彻底修复首次引导 / 服务条款弹窗（`开始前的最后一步…`）中英混杂**：
  - 精准适配 React 将产品名拆分为多文本节点的渲染结构，完整汉化「为您量身优化」「助益为本，安全护航」「一切尽在掌控」正文、产品改进与最新动态复选框、账户关闭遥测提示分支及 GCP 企业服务条款（`Terms of Service & Data Use`）分支。
- **全面适配 Antigravity v2.37.0 新增界面与主进程模块（新增 103 条词典 + 动态模板）**：
  - **MCP App 视图与侧边栏面板**：新增 `Side Pane UI Available`（`侧边栏界面可用`）、`在侧边栏中直接查看并控制 …`、`无法加载应用视图：…` 及 `MCP 错误` 提示汉化。
  - **加载遮罩窗口按钮与主进程右键菜单**：新增 `dist/loadingOverlay.js` 最小化/最大化/关闭按钮翻译，并在右键菜单词典补充 `Hide from Sidebar` → `从侧边栏隐藏`。
  - **消息发送、订阅配额与快捷键设置**：补全 `消息现已改为立即发送，可前往 设置 中配置`、新版订阅卡片副标题（`升级 AI Pro 享更高额度`、`开通付费 Pro 畅享 Argon 与 Neon`、`升级以获取最高速率限额`）、VS Code 快捷键筛选提示、内置浏览器 Cookie 与网站数据清理拆分提示及 SSH 主机空状态提示。
- **质量校验**：全量词典扩充至 **7,066 条**，E2E 自动化测试（258 项 DOM 断言 + MutationObserver + 13 个实包主进程模块校验）与语法检查全部通过。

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
