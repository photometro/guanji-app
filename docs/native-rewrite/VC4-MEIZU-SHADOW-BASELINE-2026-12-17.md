# #280 VC4 双魅族阴影基线

- Run：`RUN-20261217-280-VC4-MEIZU-01`
- 状态：双魅族浅色 Run01/Run02 与 OnePlus + 魅族21 跨品牌 Run03 采样已完成；普通卡片/Tab 阴影差异待候选比较；VC4 未完成，VC5/VC6 验收仍待做。
- 设备：魅族 21（API 36）+ 魅族 18s（API 33）。
- 当前测试包：隔离包 `com.guanji.app.vc4probe`，版本 `4.2.12-vc4-probe / code 134`，SHA-256 `C04C14B688094C8A339B69FAB1629EEB6A3A97B3217B8CE44A73B17EA5C8DF85`。独立包名和空白沙箱用于避免读取或覆盖正式 App 数据。

## 阴影参照决议

跨设备 Native 阴影一致性的目标基准是**魅族 21 上 VC3 后的 Compose Native 实际渲染**。WebView CSS 的 `shadow-1` 至 `shadow-4` 仅用于理解阴影层级和历史参数，不作为 Native 阴影验收图像；本轮没有调整魅族 21 基准。

## 采集条件

两机使用同一隔离 APK、空记录 fixture、Native 首页/记录入口/记录详情路由、浅色主题、`fontScale=1.0` 和手势导航。魅族 21 原 `fontScale=1.06`，采集后已恢复；魅族 18s 保持 `1.0`。两机主题均已恢复为浅色。正式包 `com.guanji.app` 仍为 `4.2.12/code134`；未执行保存、记录增删改、导入、恢复或清除。

ADB 读设备使用 `adb.exe -H 127.0.0.1 -P 5038`，因为本机现有 ADB 服务监听 5038。没有关闭或重启该服务，也没有改手机 USB 设置。安装隔离包时 ADB install 收到系统 `INSTALL_FAILED_USER_RESTRICTED`；经 `adb push` 后由系统 Package Manager 安装成功，未绕过系统限制。

## 结果

### 首页常规卡片（Compose `shadow(2.dp)`）

在趋势卡片左侧直边、图表空白区域采样，按 dp 归一后，M21 与 18s 的外侧阴影像素最大差异为 1 个 RGB 灰阶。下沿采样同样仅有 1 灰阶差。当前证据不支持替换该组件族的阴影实现。

### 记录详情 Sheet（Compose `shadow(18.dp)`）

在 Sheet 左侧直边、距顶部 50dp 的外侧空白区域采样，M21 与 18s 的最大通道差为 2 灰阶；整体轮廓和扩散趋势一致。当前证据不支持为两台魅族修改该阴影实现。

以上是采样点的 sRGB 像素观察，不是 VC6 自动阴影轮廓算法的完整评分，也不代表三设备签收。

### 深色样本不纳入本轮阴影结论

虽然两机都执行了系统深色模式，但截图有效底色不同：M21 背景/卡片为 `#121212 / #1E1E1E`，18s 为 `#373737 / #3D3D3D`。因此不是同一有效主题，深色图不能用于判断阴影设备差异。本轮只记录现象，不在阴影任务中顺手修改配色。

## 当前结论与后续

- ADB 设备读取问题已解决：固定连接现有 `127.0.0.1:5038` 服务，两台手机均可持续读取。
- 双魅族浅色条件下，已采样的首页常规卡片和记录详情 Sheet 阴影接近；本轮不盲目更换渲染器，不修改产品阴影代码。
- Run02 已补齐设置卡片、备份/任务 Sheet、洞悉卡片与 Tab 的双魅族浅色样本；Tab 作为独立组件族采集，不与普通卡片混算。
- 后续跨品牌对照需连接 OnePlus + 魅族 21，使用同一隔离 APK、fixture、主题、fontScale 和采样位置。只有测得实际偏差后，才对对应组件族做独立候选试验。
- 深色阴影验收需先建立两机相同的有效表面主题；M18s 当前深色截图不作为通过/失败证据。

## 证据

截图及 SHA-256 清单见 [`manifest.json`](../../debug/visual-migration/#280-vc4/initial/manifest.json)。完整浅色/深色截图在 `debug/visual-migration/#280-vc4/initial/`。
## 2026-12-17 VC4 双魅族组件采样补记（Run02）

- Run：RUN-20261217-280-VC4-MEIZU-02。补齐设置卡片、备份与恢复 Sheet、恢复演示数据确认 Sheet、洞悉卡片和 Tab 的双魅族浅色样本；截图与 UI dump 的 SHA-256 已登记在 [Run02 manifest](../../debug/visual-migration/#280-vc4/components-20261217/manifest.json)。
- 构建身份：两台手机上隔离包均为 com.guanji.app.vc4probe、4.2.12-vc4-probe/code134；从两台设备已安装的 base.apk 读取到相同 SHA-256：c04c14b688094c8a339b69fab1629eeb6a3a97b3217b8ce44a73b17ea5c8df85。正式包未替换。
- 同态条件：浅色、手势导航、采样 fontScale=1.0、隔离空记录沙箱。魅族 18s 为 API33 / 1440x3200 / density 4.0；魅族 21 为 API36 / 1080x2340 / density 2.75。结束后确认 18s fontScale=1.0、魅族21恢复原值1.06，两机夜间模式均为 no。
- 样本结果：设置卡片归一化边缘采样差不超过 1 个 RGB 灰阶；备份 Sheet 的对应底边采样约在 1 灰阶内；洞悉卡片外侧光晕采样接近，像素对齐处的边缘抗锯齿差异单独排除；Tab 作为独立组件族采样，轮廓约在 1dp 与 0–1 灰阶内接近。以上均是局部采样，不是 VC6 的全轮廓自动评分，不能据此签收三设备阴影一致性；当前没有证据支持更换这些组件族的阴影实现。
- 恢复演示数据只打开 Native 确认层并取消；没有执行恢复。未执行保存、记录增删改、备份上传/删除、导入、恢复或清除。两台设备上本轮创建的精确 vc4 临时截图/XML 文件已删除；隔离测试包保留，不触碰正式包。
- ADB 复发原因归档：本机 5037 与 5038 都已有 adb.exe 服务；低完整性终端打开 USB 设备句柄时报 Win32 Error 5，错误表现容易被误判成手机连接问题。改为连接已持有两台设备的现有 127.0.0.1:5038 服务后，立即恢复读取。没有启动第二个服务、杀进程或重启 ADB。可复用的短检查顺序已写入 docs/REUSE-RULES.md 8.19，并新增 tools/adb-existing-server.ps1 作为项目级固定入口。 入口已用 devices -l 与指定序列号 getprop 两条只读命令验证。
- 当前阶段：双魅族组件采样完成；VC4 未完成。尚需 OnePlus PLZ110 + 魅族21 同包/同 fixture 跨品牌采样、阴影候选比较与 VC5/VC6 自动和人工验收。manifest 将本批标为不可直接合并进 VC6，因为本次尚未生成规范 fixture 内容哈希。

## 2026-12-17 VC4 OnePlus + 魅族21 跨品牌补记（Run03）

- 跨品牌组件采样已完成：同一隔离 APK、空记录 fixture、浅色/手势导航、`fontScale=1.0` 下采集首页、记录、我的/隐私、备份 Sheet、恢复演示确认（取消）、洞察页和 Tab。详情见 [`RUN-20261217-280-VC4-CROSSBRAND-01.md`](../../debug/visual-migration/#280-vc4/cross-brand-20261217/RUN-20261217-280-VC4-CROSSBRAND-01.md)，manifest：[`manifest.json`](../../debug/visual-migration/#280-vc4/cross-brand-20261217/manifest.json)。
- 普通卡片与 Tab 在 OnePlus 上的阴影更重/更宽，魅族21仍为用户指定目标基准。采样为局部 dp 归一边缘剖面，不是完整轮廓评分；详情 Sheet/备份 Sheet 的遮罩背景不具可比性，未下结论。
- 当前只确认需要进入受控候选比较，尚未证明唯一根因，也未更改生产渲染参数。VC4 下一步先比较普通卡片候选；Tab 和各 Sheet 独立处理。VC4/VC5/VC6与#280仍未完成。

## 2026-12-17 VC4 首页常规卡片 R5 跨品牌候选复核（Run05）

Run RUN-20261217-280-VC4-HOME-CANDIDATE-03 已在 OnePlus PLZ110 与魅族21使用同一隔离候选APK和空记录fixture完成首页常规卡片复核。平台 elevation 在OnePlus的采样明显更深更宽；R5 app-owned alpha-band 候选在两机直边最大差1个R通道灰阶、角部最大差2，并与魅族21平台参考保持直边2/角部1的最大差以内。相同设备内的无障碍bounds逐项一致。

R5只把候选垂直偏移从0.5dp改为0dp，无设备分支；测试包4.2.12-vc4-probe/code134 SHA-256为303D4BCAD715B6E9218A612E103CF9B0EB1BF9333DA71742126A70B2D1B6E74E。魅族21采样fontScale 1.0后恢复为1.06。帧统计仅为OnePlus单次观察，不构成性能签收。

结论仅限首页常规卡片、浅色表面和两台设备。魅族18s需运行当前R5；其他组件族需按计划分别处理。深色模式、VC5、VC6仍待验收，VC4与#280未完成。详见outputs下的RUN-20261217-280-VC4-HOME-CANDIDATE-03报告与candidate-r5/home-candidate-r5-profile.json。
## 2026-12-17 VC4 首页常规卡片 R5 三设备统一剖面（Run06）

同一离线剖面脚本已对 M18s、M21、OnePlus 的平台基线和R5截图统一复算。直边R通道跨设备最大差为0.5dp处3、1dp处1、1.5dp处0、2dp处1、2.5dp后0；圆角最大差1。OnePlus平台左边0.5dp基线为22，R5为7；魅族21目标基线为11，R5为10。R5保持相同的dp参数、没有设备特例，三设备 bounds 各自与基线逐项一致。

Run05中较小的跨设备差值来自不同的探索性采样口径，不能继续作为最终差值；统一脚本输出 candidate-r5-three-device-profile.json 是后续VC6的本组件证据源。OnePlus截图沿用Run05已验证的同SHA/同fixture证据；当前ADB只列出魅族18s，故不称此次重新采集了OnePlus。

结论只限浅色首页常规卡片候选。最后签收仍需VC6全轮廓闸门和人工复核；其他VC4组件族、VC5和VC6仍未完成。