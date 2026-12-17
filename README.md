<p align="center">
  <img src="./android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png" width="88" alt="观己应用图标">
</p>

<h1 align="center">观己 · Guanji</h1>

<p align="center"><strong>记录自己的节奏，温和地看见自己的模式。</strong></p>

<p align="center">一款把私密行为记录留在自己手边的 Android 记录与自我观察 App。</p>

<p align="center">
  <a href="https://github.com/photometro/guanji-app/releases"><strong>获取 Android APK</strong></a>
  &nbsp;·&nbsp;
  <a href="#how-it-works">了解它如何工作</a>
  &nbsp;·&nbsp;
  <a href="#privacy">查看隐私边界</a>
</p>

<p align="center">
  Android 8.0+ &nbsp;·&nbsp; Local-first &nbsp;·&nbsp; AI 可选
</p>

<p align="center">当前仓库源码：<strong>v4.2.12 · code 134</strong></p>

<p align="center">
  <a href="#about">关于观己</a> ·
  <a href="#how-it-works">工作方式</a> ·
  <a href="#features">功能</a> ·
  <a href="#privacy">隐私</a> ·
  <a href="#install">安装与构建</a>
</p>

---

<a id="about"></a>

## 关于观己

有些变化很难凭记忆说清。观己让你用简短记录留下一条自己的时间线，再通过统计、日历和个人行为模型回看：最近的节奏有什么变化，哪些情况常在同一阶段出现。

它不拿你和别人比较，也不把行为贴上好坏标签。观己提供的是观察材料，由你决定哪些变化值得继续留意。

### 记录 · Keep a trace

用几步记下时间、时长和发生前的感受，不必写长篇日记。

### 看见 · Notice a pattern

把零散记录整理成个人趋势与阶段变化，回看时有据可循。

### 掌握 · Stay in control

记录默认留在设备；是否备份、是否使用 AI，由你选择。

<a id="how-it-works"></a>

## 工作方式

![观己工作流程：记录、个人模型和本地洞悉在设备内完成；可选 AI 只接收聚合摘要。](./assets/readme/behavior-flow.svg)

1. **记录事实**：记录发生时间、持续时长及当时选择的状况。
2. **本地整理**：统计与行为模型从个人历史建立参照，识别近期偏离和持续变化。
3. **回看洞悉**：在首页、日历和洞悉页查看趋势、时间分布与值得继续观察的线索。
4. **可选 AI 增强**：配置 AI 服务后，可让它基于本地生成的聚合证据做综合观察；不配置 AI，核心记录和本地洞悉仍可使用。

这些结果描述的是记录模式，不证明因果，也不能据此判断身体状况或诊断疾病。

<a id="features"></a>

## 你可以做什么

### 记录

快速记录、计时记录、补记历史日期、编辑与删除；记录发生前的状况和可选备注。

### 回看

首页趋势与时段分布、月历、当日明细、最近记录和个人行为变化。

### 保持轻量

桌面小组件、计时中的系统通知、可选的每日温和提醒。

### 按需扩展

可选 AI 服务配置、手动生成增强观察、WebDAV 备份与恢复、本地数据加密。

### 适应日常使用

深色模式、系统字体缩放，以及 Android 原生页面与系统能力。

### AI 增强观察

AI 不是观己的必需条件。启用后，它在本地统计和证据的边界内综合变化、列出可能的解释与不确定性，并提出后续可观察的问题。你可以自行配置支持 OpenAI 兼容接口的服务商与密钥；AI 服务由你选择，可能按其自身规则处理请求。

<a id="privacy"></a>

## 你的记录由你掌握

观己按 **Local-first** 方式设计：私密记录默认保存在设备上，不要求创建观己账号，也不默认把记录同步到观己运营的云端。

- **个人记录**：默认保存在本机。可在 App 中启用本地加密；备份与恢复由你发起或配置。
- **云端备份**：WebDAV 为可选项，由你填写自己的服务器信息。启用加密后，备份以加密文件形式保存。
- **AI 请求**：仅在你配置并调用 AI 时发送到所选服务商。请求使用聚合统计与行为模型证据，不包含单条事件、精确发生时间、备注、附件或自定义标签原文。
- **API 密钥**：由用户配置并保存在设备端，调用发往所选 AI 服务商。

AI 洞悉用于个人观察，不是医学诊断、健康评分或医疗建议。敏感或持续困扰请咨询合格的专业人士。

<a id="install"></a>

## 安装与开始

### 获取 Android 版本

从 [GitHub Releases](https://github.com/photometro/guanji-app/releases) 查看已发布 APK。仓库源码版本与公开发行版本可能不同，请以具体发行条目的版本说明和系统要求为准。

当前仓库源码最低要求为 **Android 8.0 / API 26**。安装前请先确认所选发行版支持你的 Android 版本；直接安装 APK 时，系统可能要求你允许浏览器或文件管理器安装应用。

### 第一次打开

1. 进入记录页，选择快速记录或计时记录，留下第一条记录。
2. 回到首页查看统计，也可以打开日历回看某一天。
3. 在「洞悉」页查看本地生成的个人趋势；需要 AI 时，再前往「我的 → AI 设置」配置服务。
4. 如需迁移或保管数据，可在「我的 → 数据与隐私」配置加密和备份。

空数据状态下，也可通过「我的 → 恢复演示数据」体验主要页面；需要时可再清除演示数据。

## 从源码构建

当前源码面向 Windows Android 开发环境。需要 Node.js 18+、JDK 17 或 21、Android SDK，以及配置好的 `ANDROID_HOME`。

```powershell
npm ci
npm run build:apk:debug
```

构建并安装到当前连接设备：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File tools/build-apk.ps1 -Mode debug -Install
```

项目脚本会执行 Capacitor 同步、资源检查、构建和 APK 校验。真机验证请使用项目提供的构建入口。

仅预览 Web 前端：

```powershell
python -m http.server 8123 --directory www
```

然后打开 <http://localhost:8123>。Web 预览不包含 Android 原生页面、通知和小组件能力。

## 工程与迁移状态

观己 v4.x 正在逐步完成 Android 原生化。当前仓库包含 Kotlin / Jetpack Compose 原生页面，也保留了迁移期间的 Capacitor WebView 与 JavaScript 兼容路径；尚未完成的页面和业务流程请以 [原生迁移台账](./docs/native-rewrite/MIGRATION-LEDGER.md) 为准。

- `android/` — Android 工程、Compose 页面、系统通知与桌面小组件
- `www/` — WebView 兼容界面和前端逻辑
- `docs/` — 数据契约、迁移记录、技术与研究文档
- `tools/` — 项目构建与安装脚本
- [`CHANGELOG.md`](./CHANGELOG.md) — 版本更新记录
- [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md) — 第三方依赖、字体与许可声明

<details>
  <summary>当前源码版本说明</summary>

  **v4.2.12（code 134）** 是当前仓库源码版本，最低支持 Android 8.0 / API 26。该版本完成 Native 可变字体迁移验证；整体原生化与跨设备视觉收尾仍按项目迁移台账推进。公开 APK 请从 Releases 页面获取，并以发行条目为准。
</details>

## 常见问题

<details>
  <summary>不开启 AI 还能使用观己吗？</summary>

  可以。记录、基础统计、个人模型和本地洞悉不依赖 AI。
</details>

<details>
  <summary>观己会用次数给我打健康分吗？</summary>

  不会。观己展示个人记录和变化，不提供统一的正常频率、不打健康分，也不作医学判断。
</details>

<details>
  <summary>项目代码和第三方依赖的许可在哪里？</summary>

  第三方依赖与字体许可见 [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md) 及 App 内「我的 → App 介绍 → 开源软件许可」。当前仓库根目录没有声明项目整体的许可证，因此不要据此推断源码可自由复制、修改或再分发。
</details>

## 项目链接

[源码仓库](https://github.com/photometro/guanji-app) · [发行版与 APK](https://github.com/photometro/guanji-app/releases) · [更新日志](./CHANGELOG.md) · [原生迁移台账](./docs/native-rewrite/MIGRATION-LEDGER.md) · [第三方许可](./THIRD_PARTY_NOTICES.md)

感谢 [Flyme Live Notification Demo](https://github.com/Ruyue-Kinsenka/Flyme-Live-Notification-Demo) 提供魅族实况通知实现参考。
