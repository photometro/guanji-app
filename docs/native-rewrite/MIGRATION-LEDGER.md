# Native UI V2 迁移台账

基线：观己 v4.1.5 WebView（versionCode 113，commit `c113bcf4c7729d0978ded3f37f3ab76496334af1`）。

本台账区分“宿主/闸门已验收”和“页面视觉等价已验收”，不把脚手架完成误写成页面迁移完成。

| 条目 | 范围 | 状态 | 证据 |
| --- | --- | --- | --- |
| #273 | 单宿主 `MainActivity`、`NativeRoot`、Route/Tab/Sheet 契约、V2 静态闸门与公开 WebView 回退 | `verified`（脚手架/闸门） | `debug/visual-migration/#273-preflight.json`；`#273-device-home.png`；`#273-calendar-open.png`；`#273-after-back.png`；`#273-relaunch.png`；对应 UI 树 XML；`debug/apk-build-summary.json` |
| #274 | 共享 Tab 视觉等价迁移（当前仅经典模式） | `verified` | `docs/native-rewrite/TAB-CONTRACT-274.md`；经典模式同设备 WebView/Native 对照 `debug/#274-after-build-classic.png`；玻璃模式保留 WebView 回退并通过主题切换静态检查；`debug/#274-after-build-classic.xml`；`debug/visual-migration/#274-preflight.json` |
| #275 | 首页与日历经典模式迁移 | `verified` | `debug/visual-migration/#275-device-evidence.json`；真机首页/日历/记录 Sheet/返回与 Tab 路径证据；同状态 WebView/Native 视觉签收已通过 |
| #276 | 记录、计时、补记、详情与保存汇总经典模式迁移 | `verified` | `debug/visual-migration/#276-device-evidence.json`；直接记录/补记/编辑/详情滚动/footer/计时重启恢复/保存返回真机证据；`npm run verify:276`；`debug/apk-build-summary.json` |
| #277 | 当前洞悉页经典模式视觉等价迁移 | `verified` | 初始证据 `debug/visual-migration/#277-device-evidence.json`；补充回归 `debug/visual-migration/#277-followup-device-evidence.json`；补充回归 2 `debug/visual-migration/#277-followup2-device-evidence.json`；补充回归 3 `debug/visual-migration/#277-followup3-device-evidence.json`；补充回归 4 `debug/visual-migration/#277-followup4-device-evidence.json`（AI 卡片间距、loading 文案与左对齐恢复）；Typography 对照 `docs/native-rewrite/INSIGHT-TYPOGRAPHY-MAP-277-FOLLOWUP.md`；数据来源契约 `docs/native-rewrite/INSIGHT-DATA-SOURCE-CONTRACT-277.md`；复盘规则 `docs/native-rewrite/RECORD-277-FOLLOWUP4-RETROSPECTIVE.md`；`npm run verify:277`；v4.2.4/code122 构建摘要 |
| #278 | 我的、设置与 AI 设置经典模式视觉等价迁移；衍生收口：原生日历/记录弹层与 Tab 层级 | `verified` | 契约 `docs/native-rewrite/SETTINGS-CONTRACT-278.md`；预检 `debug/visual-migration/#278-preflight.json`；`npm run verify:278`、`npm run verify:276`；设置证据索引 `debug/visual-migration/#278-device-evidence.json`；后续校准真机证据 `debug/278-followup-settings-runtime.png/xml`、`debug/278-followup-settings-runtime-scroll.png/xml`、`debug/278-followup-settings-runtime-classic.png/xml`、`debug/278-settings-current.png/xml`、`debug/278-reminder-picker-postbuild.png/xml`、`debug/278-live-after-postbuild.png/xml`；弹层所有权收口证据 `debug/278-impl-record.png/xml`、`debug/278-impl-record-closed.png/xml`、`debug/278-impl-tab-under-home.png`；用户已完成 #278 视觉验收，后续任务按同树 Tab/Sheet 规则继续 |
| #279 | 备份首页、WebDAV 配置、本机文件管理、恢复来源与经典模式路由 | `verified` | `docs/native-rewrite/BACKUP-RESTORE-CONTRACT-279.md`；`debug/visual-migration/#279-preflight.json`；`debug/visual-migration/#279-device-evidence.json`；`npm run verify:279`；用户视觉验收；`debug/apk-build-summary.json` |
| #280 | 默认入口、分领域 Gateway、响应式布局、跨设备视觉一致性与稳定性观察 | implemented_pending_final_signoff | 当前对账 docs/native-rewrite/PLAN-RECONCILIATION-280-281-2026-12-16.md；P6 现场验收 2026-12-17 passed（魅族 21 + OnePlus PLZ110 同批在线）；同构建 P5 三设备矩阵、P4、R9 与迁移契约检查通过，报告 debug/visual-migration/#280-p6-elastic-20260922/p6-report.json；VC3-R2 历史签收 docs/native-rewrite/VC3-R2-VARIABLE-FONT-280.md；#280.1 已完成；VC4–VC6 与 P7 未完成。 |
| #281 | 经典版 JS 核心收口与最终原生化验收 | `pending` | #280 两轮稳定性签收后实施 |

## #280.1 自然周对比实施状态（2026-12-16）

- **状态**：自然周实现、专项契约验证、debug APK 构建及两台魅族同包运行验收通过；P6 后续已于 2026-12-17 在 OnePlus + 魅族同批条件下通过。#280 总体验收仍待 VC4–VC6 与 P7。
- **代码验收**：`npm run verify:280.1` 9/9 通过；`verify:280:startup-snapshot` 与 `verify:280:home-delta-layout` 通过；版本保持 4.2.12/code134。
- **Gradle 修复**：Capacitor 插件脚本评估阶段出现 Groovy 生成闭包类 `NoClassDefFoundError`。常规禁用缓存/daemon 重试未解决。将 `GRADLE_USER_HOME` 指向项目 `outputs/.gradle-home-2801-run02` 后，Gradle 重新生成脚本类，构建、Kotlin 编译及 `assembleDebug` 通过；通过 junction 复用既有依赖与 Wrapper 缓存，没有删除或清空原 `%USERPROFILE%\.gradle` 缓存。
- **APK 身份**：`com.guanji.app`，4.2.12/code134，minSdk 26；APK `android/app/build/outputs/apk/debug/app-debug.apk`，SHA-256 `A552431E21EB4A0884FA718B7184B248F2A008DB5B7F9BD25DFB1140FF83EB0D`；debug 签名证书 SHA-256 `0F14FD7EDA0C58BFF82144B8D5CB6A6AD19A79C48E25B0D5B640213E7DC97E0B`。
- **双魅族验收**：使用 SDK ADB 37.0.1 的 5038 用户态端口，项目构建工具完成签名一致性检查与保留数据覆盖安装。魅族 18s `MEIZU-18S`、魅族 21 `MEIZU-21` 均安装并启动 `4.2.12/code134`；从两机只读拉取的 `base.apk` SHA-256 均与本地产物一致。首页运行画面确认统计数值和百分比单行完整显示，无裁切/换行。未卸载应用、未清除用户数据、未修改记录。
- **父级闸门边界**：早期的 P6 尝试因当时在线设备均为魅族而为 `blocked`；该状态已被下方 `RUN-20261217-280-P6-MIXED-02` 取代。后续 OnePlus PLZ110 + 魅族 21 同批现场复测后，P6 报告为 `passed`。VC4–VC6、P7 及 #280 总签收仍未完成，#281 保持 pending。
## #280 P5 双魅族当前构建复测（2026-12-17）

- **Run**：`RUN-20261217-280-P5-MEIZU-01`；分支 `native-ui-rewrite-v2`，基线 HEAD `ae7c7766bb9d58e7736fe66b8d5baa04b58ea896`。开始时工作区有 31 项既有差异，本 Run 未改产品源码。
- **设备/产物**：魅族 18s `MEIZU-18S` 与魅族 21 `MEIZU-21` 均为 `com.guanji.app 4.2.12/code134`；两机安装 APK SHA-256 均等于本地产物 `A552431E21EB4A0884FA718B7184B248F2A008DB5B7F9BD25DFB1140FF83EB0D`，无需重装。
- **P5 结果**：`current_meizu_batch_passed_pending_oneplus`。两机记录数均 `62→62`，`snapshotStable=true`、`startupEmptyWindow=false`、生命周期、8 条路线、计时偏好恢复和无 Activity 错误均通过。报告：`debug/visual-migration/#280-p5-regression-4.2.12-134-RUN-20261217-280-P5-MEIZU-01-meizu/p5-report.json`。
- **已知采集异常**：魅族 18s 计时路线遇到 UIAutomator `could not get idle state`，对应 UI dump 不可用；该路线的截图回退存在，`evidenceUsable=true`，P5 报告总体通过。未执行记录 CRUD、导入导出、备份恢复或清除。
- **P6 恢复条件**：本次在线设备为两台魅族，未运行 P6。现有 OnePlus-only P5 来源为 `debug/visual-migration/#280-p5-regression-4.2.12-134-RUN-20261216-280-P5-ONEPLUS-01-oneplus/p5-report.json`。恢复后连接 OnePlus + 一台魅族，核对同一 APK，再运行 P6；如验证器拒绝任何 P5 来源，再只补缺失来源。
- **交付**：没有 Dify 上传或 Git 提交/推送授权，本 Run 仅保留本地证据。
## #280 P6 弹性布局现场收口（2026-12-17）

- **Run**：RUN-20261217-280-P6-MIXED-02；分支 native-ui-rewrite-v2，HEAD ae7c7766bb9d58e7736fe66b8d5baa04b58ea896；开始时工作区有 31 项既有差异。
- **现场组合**：魅族 21（MEIZU-21）通过 ADB 5037 在线；OnePlus PLZ110（ONEPLUS-PLZ110）通过 ADB 5038 在线。符合最多两台设备限制。
- **APK 身份**：两机均 com.guanji.app 4.2.12/code134；安装 base.apk SHA-256 与本地产物一致：A552431E21EB4A0884FA718B7184B248F2A008DB5B7F9BD25DFB1140FF83EB0D。未重建或重装。
- **P6 结果**：status=passed。P6 汇总 P4、同构建 P5 三设备矩阵、R9 三设备 Footer/safe-area 与迁移契约检查；三台设备 P5 生命周期、路由、快照、启动空窗口、计时偏好和 Activity 检查均通过；R9 三机 Footer gap 均 20dp 且无裁切/重叠。
- **P5 来源**：2026-12-17 双魅族批次与 2026-12-16 OnePlus-only 批次；均为同一 4.2.12/code134 与同一 APK SHA。合并状态 passed_cross_batch_same_build_matrix。
- **报告**：debug/visual-migration/#280-p6-elastic-20260922/p6-report.json；实施报告 outputs/guanji-app_实施v4.2.12_#280-P6_2026-12-17_RUN-20261217-280-P6-MIXED-02.md。
- **本 Run 边界**：不修改 App 源码、产品版本或用户记录；未执行数据编辑、删除、导入、导出、恢复或清除。P6 通过不代表 #280 总体签收；VC4–VC6 与 P7 未完成，#281 仍阻断。
## #280 VC3-R2 可变字体签收状态（2026-09-29；2026-12-16 对账）

- **状态**：VC3-R2 与 VC3 已于 2026-09-29 签收；签收绑定当时的 `4.2.12/code134`、API26 Native 与变量字体证据。旧 T0～T3 静态字体报告仅作历史记录。
- **决策**：完整替代静态字体方案；最低 Android API 26；只嵌入官方 Noto Sans SC Sans2.004 Variable TTF；`NativeTypography` 按真实 `wght` 轴注册 400/500/600/650/700/750/800；继续 `FontSynthesis.None`。
- **P0**：`debug/visual-migration/#280-vc3-r2/baseline-static-api24/` 已封存 4.2.11/code133、minSdk24 APK 与三份静态字体，供 API24 最后兼容与回滚。
- **P1**：固定 tag 资产哈希 `D68BAFCB48A2707749396AA12BBBD833CB70401F3A9A689FD2902C7E0D295964`，`wght 100–900`、31,036 glyphs；自动扫描 Native Kotlin/XML 88 个文件中的 847 个 UI 汉字/标点，缺字 0；OFL 完整文本、NOTICE 和应用内入口静态对照通过。
- **P2/P3/P4 静态实施**：minSdk 已设为 26；生产 `res/font` 仅保留变量 TTF，三份静态 OTF 已在 P0 路径留存；`NativeTypography` 按 400/500/600/650/700/750/800 注册同值 wght 轴，`FontSynthesis.None` 保留；专项变量字体闸门通过，T0–T3 历史闸门已改为变量字体合同且报告写入 R2 独立目录。
- **已完成**：4.2.12/code134 构建与覆盖安装；两台魅族 Run-10、OnePlus Run-11、API26 AVD Native Compose/变量字体验证；字体包体、冷启动/PSS 观测、离线许可页运行可达性与根目录 `THIRD_PARTY_NOTICES.md` 核验，详见 `outputs/guanji-app_实施v4.2.12_#280-VC3-R2-收尾_2026-09-29.md`。
- **当前复验边界**：2026-12-16 的 `vc3-final-report.json` 因当时 `debug/apk-build-summary.json` 被失败构建摘要覆盖，报告缺少 version/SHA 且 `status=failed`，所以组合验证器为 blocked。它是本次复验输入/构建身份阻断，不推翻 2026-09-29 绑定 APK 的历史签收；下一次复验必须使用成功且 SHA 匹配的构建摘要。
- **后续约束**：VC4–VC6 仍未完成。VC4 重建 post-VC3 基线；VC5 做字体/阴影改动后的几何与稳定性回归；VC6 先验证 fail-closed，再完成三设备同态视觉对照与人工复核。API26 Native 保留，API26 WebView fallback 按用户决定不适用。即使 VC3 已签收，#280 仍须完成弹性布局 P6/P7、#280.1 与 VC4–VC6 才能关闭。

## 当前统一材质范围（2026-09-15）

- #275–#280：NativeRoute 只接管经典/普通模式（浅色、深色、降低透明度回退）；玻璃模式继续由既有 WebView 唯一渲染，玻璃 Native 不在这些条目的验收范围内。
- #281：删除全部旧 JS 核心业务后，不保留玻璃 WebView 核心回退；玻璃请求在后置原生玻璃计划完成前安全回落到已验收的 Native 经典界面，避免空壳或双宿主。
- #281 之后：玻璃 Native 作为独立任务重新测绘、重新编号、重新建立视觉契约和验收证据，直接从 Native 经典界面重构，不复制旧 WebView 玻璃实现。

## #273 验收边界

- 仅验收单宿主、隐藏原生区域、调试开关和 WebView 公开路径；未迁移任何完整业务页面。
- 真机证据来自设备 `[序列号已省略]`，包名 `com.guanji.app`，v4.2.0 / versionCode 114，Android Debug 签名。
- “视觉等价”只对未来实际迁移的页面签收；#273 不改变 WebView 的视觉和业务所有权。

## #280 VC3 旧静态字体阶段记录（2026-09-22；已由 VC3-R2 替代）

- VC3-T0/T1/T2/T3 已完成 Noto Sans CJK SC 语义 Typography 映射；字体资源、OFL-1.1 许可证、`FontSynthesis.None` 与源码角色闸门均通过。
- 受最多两台设备在线限制，先完成魅族 18s + 魅族 21 批次，再完成魅族 18s + OnePlus PLZ110 批次；`npm run verify:280:vc3:final` 已将两批同一 `4.2.10/code132`、同一只读 fixture 的证据合并校验。
- 最终报告：`debug/visual-migration/#280-p6-vc0-20260922/vc3-final/vc3-final-report.json`，状态 `passed_three_device_same_fixture`；覆盖冷/热/强制停止生命周期及 home/calendar/record/timer/insight/settings/backup/input-sheet 路线。
- 截至 2026-09-22 的静态字体阶段记录：当时 OnePlus 与许可/性能收尾仍待完成；该状态及静态字体结论已由下方 2026-09-29 VC3-R2 可变字体签收记录取代。
