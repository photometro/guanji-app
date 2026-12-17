# #280–#281 计划统一与当前状态

- 审计日期：2026-12-16
- 当前代码版本：`4.2.12 / versionCode 134`
- 应用最低系统：Android API 26
工作树基线：`ae7c7766bb9d58e7736fe66b8d5baa04b58ea896`

最近进度更新：2026-12-17 双魅族当前 APK P5 与 OnePlus + 魅族 P6 现场收口均通过；下一步 VC4–VC6，然后 P7。

本文件统一当前执行顺序和状态，不重写历史实施报告，也不把历史版本标签当作当前发布目标。

## 状态来源与优先级

1. `IMPROVEMENTS.md` 中的用户确认决策定义范围、依赖和验收条件。
2. `MIGRATION-LEDGER.md` 只记录当前状态；每次更新必须能由带日期、版本和证据路径的报告支持。
3. 对已签收事项，使用签收时绑定的 APK/fixture/设备证据。后续一次失败的构建或验证不能改写先前签收结果；它只能说明本次复验未通过或证据输入不完整。
4. 同一项存在多个文档时，以最新的、与当前产物身份匹配的本地证据为准。旧实施记录和知识库页面保留作历史，不覆盖后续用户决策或新报告。
5. 当前 App 版本、versionCode、minSdk 以 `android/app/build.gradle` 与 `android/variables.gradle` 为准，不以待办标题中的旧版本号推断。

## 冲突决议

### 版本号

- `4.2.12/code134` 是当前代码基线；#273–#281 的旧 `v4.2.0–v4.2.8` 标签是早期计划槽位，不是可回退或继续套用的版本表。
- #280、#281 不预先绑定产品版本。下一次构建/发行版本必须从 Gradle 当前值单调递增，不得降级、覆盖既有 Release 或复用 versionCode。
- `4.2.11/code133`、minSdk 24 是 VC3-R2 之前封存的兼容基线；当前 Native App 最低 API 为 26。API 26 Native/可变字体验证保留；API 26 WebView 回退验证按用户决定不适用，不进入验收。

### #278、#279 与 #280 的边界

- #278、#279 已由用户完成视觉验收，迁移台账为 `verified`。实施记录中“待视觉签收”的句子反映各自当时进度，不能覆盖后来的验收。
- #280 的 P0/P1 响应式审计、P4 自动闸门和 R9 记录详情 Footer/safe-area 证据通过。P5 当前来源报告均为 4.2.12/code134 同构建；P6 于 2026-12-17 在 OnePlus + 魅族同批在线时通过，确认 P4、P5、R9 与迁移契约均满足。
- P6 是弹性布局主线的现场收口，不是 VC6。2026-12-17 魅族 21 + OnePlus PLZ110 同批在线时通过；两机安装包版本与 SHA 匹配，P5 三设备同构建矩阵、P4、R9 及迁移契约均通过。P6 不代表 #280 总体完成。
- 本轮首个在线 P6 Run 因验证器仍检查旧台账状态 `implemented_pending_stability_signoff` 而失败；该状态断言已更新为当前 `implemented_pending_final_signoff` 后重跑通过。失败 Run 已归档。P6 机器报告与收口说明现已统一；不把 P6 通过解释成 #280 总体完成。
- VC0–VC6 是与 P0–P7 并行的跨设备视觉一致性分支。VC0–VC3（含 VC3-R2 可变字体）已有 2026-09-29 签收报告；VC4–VC6 尚待执行。2026-12-16 新生成的 `vc3-final-report.json` 被当前失败的单槽 `apk-build-summary.json` 阻断（版本字段缺失、status 为 failed），不能据此否定 9 月绑定产物的签收，也不能将该次复验说成通过。下一次复验须使用成功且与设备报告 APK SHA 匹配的构建摘要。
- #280.1“较上周”自然周统计口径已于 2026-12-16 实施并完成专项验收：9/9 固定 fixture 契约测试、启动快照与首页布局检查通过，双魅族同包运行通过。用户确认的口径为本自然周截至当前累计数，对比上一完整自然周总数，保留百分比/零基数状态语义。
- P7 是 #280 最终签收闸门。只有 P6 现场验收、#280.1、VC6、功能/构建/崩溃检查及台账证据全部通过，才允许进入 #281。

### #280 与 #281 的 Gateway 顺序

- #280 先收口 `DataMaintenanceGateway` 与 `BackupGateway` 的接口、所有权、幂等和数据保护契约；这是接口边界确认，不等于切换最终 Kotlin 实现。
- #281 才逐域把 Legacy JS Adapter 替换为 Kotlin/Room/Filesystem/WebDAV Adapter，沿用 #281 已列的依赖顺序：`RecordFlowGateway → InsightGateway → SettingsGateway → BackupGateway → DataMaintenanceGateway`。每域独立验证后再删该域 JS 实现；破坏性维护动作仍使用隔离数据验证。
- 因此两个顺序分别描述“先明确高风险接口”与“后切换最终实现”，不再互相覆盖。

### Public Native 路由与 WebView

- 源码当前仍以 debug 条件开放 Native route；生产默认入口切换属于 #280 P7 的最终闸门，不能把调试入口或当前真机调试状态说成发行版已 Native-first。
- 代码依据：`NativeRootHost.isNativeRouteDebugEnabled()` 先检查 `isDebuggable(activity)`；因此生产默认路由切换不能标记为已完成，须在 P7 同时核验 release variant 的真实入口。
- #281 删除旧 JS 核心业务；关于、隐私、帮助、更新说明、许可证等静态页可保留 WebView。玻璃模式不保留 WebView 核心回退，后续从已验收的 Native 经典界面单独重做。
- A2UI/M3 原型不是 #280/#281 的当前实施任务，保持独立，不混入本轮原生化验收。

## 当前唯一执行顺序

1. **实施 VC4 → VC5 → VC6**：VC4 冻结 VC3 后基线并处理阴影；VC5 做视觉和几何非回归；VC6 先验证 fail-closed，再按相同 APK SHA、fixture 哈希、状态、主题和字体设置完成三设备对照及人工复核。最多两台设备时分批采集，不能混合不同产物证据。
2. **执行 P7 并更新台账**：确认 P0–P6、#280.1、VC0–VC6、功能矩阵、构建、FATAL/ANR、数据保护和文档闭环全部有匹配证据；之后才解除 #281 阻断并确定下一个单调递增版本。
3. **实施 #281**：按 Gateway 顺序逐域替换最终 Adapter、逐域删 JS 核心实现，完成黄金样本、数据/备份兼容、静态 WebView 白名单与唯一 owner 验收。
4. **#281 后另立任务**：原生玻璃模式重构、洞悉系统改版与其余产品扩展，不挤入 #280/#281。
- #281 后另立任务：原生玻璃 Native 重构、洞悉系统改版与其余产品扩展，不挤入 #280/#281 当前执行顺序。

**构建故障与 P6 的关系**：2026-12-16 的 Gradle 配置失败单独作为可重复构建恢复事项跟进；2026-12-17 P6 已使用已核验的 4.2.12/code134 APK 通过，不需要重建；P7 仍须引用与最终验收设备证据匹配的成功构建或已归档可复用产物摘要。

## 本次构建失败记录

- 失败构建摘要：`debug/apk-build-summary.json`，`2026-12-16T18:29:46+08:00` 开始，`:app:assembleDebug` 失败；Capacitor sync 已成功，没有生成新 APK。
- 项目日志：`debug/apk-build-20261216-182946.log`。失败发生于 Gradle 配置 `:capacitor-app` 时，定位到 `node_modules/@capacitor/app/android/build.gradle:1`；`--stacktrace` 显示加载生成的 Groovy 闭包类 `build_2dedcu530xjckf4v6hw8291vf$_run_closure1` 时 `NoClassDefFoundError`，底层为该生成类 `ClassNotFoundException`。失败早于 Kotlin 源码编译。
- 插件脚本内容从 `ext { ... }` 开始，未见语法异常。该错误指向 Gradle Groovy 脚本编译缓存/类加载不一致；目前属于最有证据支持的根因，尚不能断言具体哪个缓存文件损坏。
- 用隔离 Gradle 用户目录复验时，离线因该目录未缓存 `org.jetbrains.kotlin:compose-compiler-gradle-plugin:2.2.20` 失败；在线因 DNS 无法解析 `dl.google.com` 与 `repo.maven.apache.org` 失败。因此隔离复验没有进入插件脚本阶段，不能作为产品构建成功或同一错误复现的证据。
- 首次 Wrapper `.lck` access denied 是启动环境的次级问题；重试后已能运行 Gradle，不是这次原始构建的根因。未清理 Gradle 缓存、未删除锁文件、未强杀进程。
- 当前 `apk-build-summary.json` 是单槽可变摘要，失败构建会让依赖它的组合验证器丢失旧构建身份。下次构建/复验前先把 APK、成功构建摘要和 SHA 按唯一 Run 归档；验证器应以匹配的 APK SHA/Run 摘要为准，不能只读“最新摘要”。
- 当前 `debug/apk-build-summary.json` 是失败摘要，版本/SHA 为空；旧 APK `app-debug.apk` 仍是已有产物（SHA-256 `A1A821F3395A743A4AE1FCEFE6B6C2BFF9B3C0E271BA58B10407C680AB17F262`，2026-11-25）。不得把旧 APK 标成这次构建产物。

## 工作树冻结记录

- 冻结点：HEAD `ae7c7766bb9d58e7736fe66b8d5baa04b58ea896`，分支 `native-ui-rewrite-v2`。
- 冻结时已有 8 个修改文件和 6 个未跟踪文件；没有 reset、stash、checkout 或覆盖这些内容。
- 共享归档位于 `%USERPROFILE%\Documents\Codex\guanji-app-native-v2-freeze-20261216\`：`tracked-worktree.patch` SHA-256 `13EA52FF3B0550C08AF306ACA0023FD0DBA0A0A4624518C4CB036DB257932989`，`manifest.json` 记录未跟踪文件路径、大小和 SHA-256。该快照在本轮计划文档编辑前生成；文档对账改动是之后新增的、有意的独立改动。
