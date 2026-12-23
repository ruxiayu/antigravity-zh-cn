### 本次更新内容（v2.43.0）

- **全面适配 Antigravity v2.43.0 大版本更新，向下兼容旧版（`v2.28.2 ~ v2.43.0`）**：
  - **词典扩充至 9,498 条（净增 173 条：150 条官方 v2.43.0 新增静态译文 + 23 条官方漏译新词社区补译）**：完整覆盖 v2.43.0 新增的 **自定义插件市场（Custom Marketplaces）**、**智能体回复语言设置（Response Language）**、**从其他 AI 应用一键导入**、**云端对话访问本机与远程执行权限（Remote Execution）**、**Saved Memories 记忆管理**、**音视频内联播放器与 PDF 查看器**、**节日配额重置彩蛋（Holiday Reset Gift）**、**通知徽章颜色与侧边栏排序**、**发送菜单增强**及 **Gemini Enterprise / 随用随付配额**等全部新功能文案（同步过滤 75 条高风险短词防正文误伤）。
  - **新增 21 条 v2.43.0 动态正则模板**：完整支持自定义插件市场同步与错误提示、跨应用与 Chrome Cookie 导入反馈、PDF/媒体大小上限提示、云端设备命名显示、`Ctrl+Enter` 立即发送提示以及 5 小时/每周限额随用随付超额与企业未启用计费等动态文案。
  - **Electron 桌面主进程 23 个模块无损兼容**：全面兼容 v2.43.0 重构的 **Computer Use Stage Mode（`fgStage.js` / `hubWindowSpace.js`）**、**脚本沙箱（`scriptJail.js`）** 及 `menu.js` / `preload.js` 改动，零警告通过全量语法与双模式（默认保留官方更新 / 禁止后台下载）回归验证。
  - **无缝兼容官方 `enable-i18n` 灰度放量**：DOM 翻译引擎遇纯中文节点自动跳过，未来即便账号开启官方原生中文，仍可作为无感补缺层与桌面主进程汉化层和平共存。
- **质量校验**：已完成 **v2.40.1**、**v2.41.3**、**v2.42.0**、**v2.43.0** 四版本双模式实包回归构建、`node --check` 全量 JS 语法检查、ASAR 编解码单元测试及 E2E 自动化测试（311 项 DOM 断言 + 23 个主进程模块 + 9,498 条词典）。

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
