# 观己 Windows ADB 连接排障手册

## 接续任务先做这一步

在项目根目录的 PowerShell 中执行。沙箱提示端口不可达或 CIM 被拒绝时，通过获准的主机环境执行同一命令。不要用沙箱的一次失败判断电脑上没有服务。

```powershell
& .\tools\adb-existing-server.ps1
```

对实际列为 `device` 的目标逐台验证。不要在文档或仓库脚本里固定个人设备序列号。

```powershell
$serial = Read-Host '输入 devices -l 中目标设备的当前序列号'
& .\tools\adb-existing-server.ps1 -Serial $serial -AdbArguments @('shell','getprop','ro.product.model')
```

型号符合预期即可回到原任务。设备同时最多两台，已有证据按 APK SHA、页面、主题、fixture 和字体比例核对后复用。连接检查无需安装应用、修改记录或清数据。使用 PowerShell 的调用运算符传数组，避免跨进程 `-File` 将 `-l` 当成脚本参数。

## 看结果选路径

| 现象 | 下一步 |
|---|---|
| 5037 不可达、10048 或客户端和主机结果不同 | 在 Windows 主机查监听和进程。10048 表示地址被占用，先查占用者。 |
| 只看到一台、USB 打开返回 Error 5 | 先查是否有多个服务各持一台。拒绝访问本身不足以判断需要管理员运行 ADB。 |
| unauthorized | 解锁对应手机核对电脑的 RSA 授权提示。 |
| offline | 对已确认的目标用同一服务的 `-s <serial> reconnect`，再查列表。 |
| 主机 PnP 没有目标接口 | 单独排查 USB 枚举、线缆和驱动。 |
| PnP 正常，只有一个服务，释放其他服务后手机仍缺失 | 核实目标实例后单独重新初始化该接口，见下文。 |

## 查明归属

```powershell
$adbExe = Join-Path $env:ANDROID_HOME 'platform-tools\adb.exe'
$servers = Get-CimInstance Win32_Process -Filter "Name='adb.exe'"
$servers | Format-List ProcessId,ExecutablePath,CommandLine
Get-NetTCPConnection -State Listen | Where-Object { $_.OwningProcess -in $servers.ProcessId -or $_.LocalPort -eq 5037 }
Get-PnpDevice -PresentOnly | Where-Object { $_.FriendlyName -match 'ADB|MEIZU|OnePlus' }
```

若 ANDROID_HOME 为空，使用已核实的 SDK 路径。根据进程命令行中的 `-L tcp:<端口> fork-server server` 识别服务端口。ADB 进程还会监听应用转发端口，不能将其当作服务。只对已确认存在的服务逐个核对，使用与服务匹配的 adb.exe。不要枚举候选端口调用 `adb -P ... devices`，这可能启动额外服务。

```powershell
$port = 5037
& $adbExe -H 127.0.0.1 -P $port devices -l
& $adbExe -H 127.0.0.1 -P $port forward --list
Get-NetTCPConnection -State Established | Where-Object LocalPort -EQ $port
```

有转发时还要检查转发端口上的客户端及目标设备的 `reverse --list`。保留 5037 及使用中的连接。若主机上确实没有 ADB 服务且 5037 空闲，仅在主机上执行一次 `& $adbExe -P 5037 start-server`。5037 被其他程序占用时先查清所属应用。

## 收敛重复服务

确认多余服务的端口、PID、客户端、转发和所持设备。仅在获准且没有其他任务依赖时，使用 `& $adbExe -H 127.0.0.1 -P $port kill-server` 逐个关闭已核实的多余服务。此处必须将变量设为目标冗余端口，不能沿用上例的 5037。禁止批量结束 adb.exe。随后重新查 5037。

若释放后的设备仍缺失，核对 PnP 中对应 ADB 接口的完整 InstanceId。仅对明确匹配的单个接口执行下列操作，会短暂断开该接口。不要重启 USB 根集线器或整组设备。复合设备的接口 ID 可能不含序列号，须先核实父设备。

```powershell
$instanceId = Read-Host '粘贴已核实的单个 ADB 接口 InstanceId'
$device = Get-PnpDevice -PresentOnly | Where-Object InstanceId -EQ $instanceId
if (@($device).Count -ne 1 -or $instanceId -notmatch '^USB\\VID_[0-9A-F]{4}&PID_[0-9A-F]{4}[^" ]*\\[^" ]+$') { throw '请核实 USB 接口' }
Start-Process -FilePath "$env:SystemRoot\System32\pnputil.exe" -ArgumentList ('/restart-device "' + $device.InstanceId + '"') -Verb RunAs -WindowStyle Hidden -Wait -PassThru
```

Windows UAC 仅用于设备管理操作。检查退出码，等待系统重新枚举，再执行开头的列表、逐机读取和转发核对。仍失败时保留进程、接口状态和对应 PID 的日志，避免反复重启。

## 2026-12-17 实例

主机上 5037 持有 PLZ110，5038 持有魅族 18s，另有 5039 和 5042 服务。Error 5 来自 5039 的重复 ADB 服务，它与 5037 同时尝试占用一加 USB 接口；这不是需要启动高权限 ADB 的证据。核实设备、进程、监听和转发后，关闭冗余服务，在保留 5037 和一加转发的情况下单独重新初始化魅族接口。原 5037 进程随后同时读取两台机型。整个恢复无需管理员方式运行 ADB。旧的 5038 约定已废止。

项目入口为 [连接脚本](../tools/adb-existing-server.ps1) 和 [P6 检查](../debug/verify-280-p6-elastic.cjs)。新增采集脚本应复用默认 5037，设备不齐时报告缺失的序列号，不自动创建备用服务。
