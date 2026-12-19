### 本次更新内容（v2.42.0.1 · 官方中文词库融合增强版）

- **融合 Antigravity v2.42.0 官方内置中文包（`i18n/zh-CN.json`）+ 社区深度补缺，全面向下兼容（`v2.28.2 ~ v2.42.0`）**：
  - **词典规模大扩容（7,329 → 9,325 条，净增 1,996 条官方高质量译文）**：在不触碰官方服务端灰度开关（`enable-i18n`）的前提下，安全提取并清洗合并了官方 `i18n/zh-CN.json` 中缺失的 **1,996 条**静态中文译文（自动过滤 68 条高风险短词/正文防误伤词如 `Medium`/`High`/`Low`/`Unknown`），进一步补全了截屏、终端读取、表格展开、企业策略、浏览器/HID 设备授权提示等高频长尾界面。
  - **保留全部“官方未覆盖”的深度补齐能力**：继续完整补齐官方内置中文包中仍为英文的 **226 条** v2.42.0 新功能文案（Remote Control、暂停环境恢复、原生语音听写、Computer Use 状态胶囊等）以及官方完全未做多语言的 **23 个 Electron 桌面主进程模块**（系统菜单、右键菜单、托盘、剪贴板/SSH/设备/Passkey 弹窗等）。
  - **无缝兼容未来官方放量**：DOM 翻译引擎遇纯中文节点自动跳过，未来即便账号命中官方 `enable-i18n` 开启原生中文，本工具仍可作为无感补缺层与桌面壳汉化层和平共存。
- **质量校验**：已完成 **v2.39.0**、**v2.40.1**、**v2.41.3**、**v2.42.0** 四版本实包回归构建、`node --check` 23 个主进程模块语法全检及 E2E 自动化测试（285 项 DOM 断言 + 13 个主进程模块 + 9,325 条词典）。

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
