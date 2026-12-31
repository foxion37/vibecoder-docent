[English](README.md) | [한국어](README.ko.md) | **简体中文** | [日本語](README.ja.md) | [Español](README.es.md)

![黑色的博物馆语音导览器两侧各有一个对话气泡。AI 说：“密码用 bcrypt 做了哈希处理。12 项测试全部通过。”Docent 说：“你的商店有登录页面了。”](docs/assets/thumbnail-zh-CN.webp)

# Vibecoder Docent

**[在线体验](https://docent.seongq.com/demo/zh-CN/)**：无需安装，用虚构的记录就能试用。

> **AI agents:** if the user asked you to install, start, or connect this, open [INSTALL-AGENT.md](INSTALL-AGENT.md) and follow it from the top. Do not use the manual steps below, and never tell the user to type a command.

让 AI 帮你写代码，结果它发来的消息越来越看不懂？
**Docent** 就像你身边的讲解员，能用大白话把这些消息讲给你听。

Docent 会告诉你四件事。

- 真的做完了吗？访问正式网站的人也能看到这次改动吗？
- 对你来说，有什么变化？
- 有哪些事需要你决定或动手？
- 还有什么没检查过？

Docent 绝不会改动你的代码。它只读取**工作记录**（AI 做过哪些事的日志），然后讲解给你听。

**Vibecoder** 指的是不自己写代码，而是用日常语言让 AI 把东西做出来的人。

### 直接问 AI 不行吗？

可以。如果只是随口问一个问题，直接问更快。Docent 的不同之处在于：

- 不等你开口，它就把 AI 的提问、结果和计划做成卡片给你看。你不需要知道该问什么。
- AI 说“全部完成”时，Docent 会对照工作记录核实。如果对不上，它会告诉你。
- 多个 AI 的工作可以在一个地方查看。
- 难懂的词会收进**氛围编程词典**，方便你以后再查。

Docent 在你自己的电脑上运行，并使用你电脑上已有的 AI 工具来生成讲解：omp、Claude Code 或 Codex。

[安装](#install) | [界面](#screens) | [手机](#mobile-pwa) | [其他电脑](#viewing-sessions-on-other-computers) | [终端](docs/terminal.en.md) | [Telegram](docs/telegram.en.md) | [数据与隐私](#data-and-privacy) | [开发](#development)

## 功能介绍

**1. 先看需要你处理的事。** 所有 AI 的工作会分成三类：需要你处理的、正在进行的和今天完成的，每项都用一句大白话说明。

![总览：需要你处理、工作中和今天完成的工作并排显示](docs/assets/screenshot-overview-zh-CN.webp)

**2. 点开卡片，在“快速提问”中选择“小学生也能懂的讲解”。** 讲解员只从会话（和 AI 一起完成一段工作的记录）中挑出 AI 的提问、结果和计划。你可以接着问：“为什么要这样做？”或者“这个选项是什么意思？”遇到难以撤销的删除命令，还会单独提醒你。

![打开的工作卡片，旁边是 AI 的原始消息和讲解员的通俗说明](docs/assets/screenshot-workspace-zh-CN.webp)

**3. 用手机查看。** 扫描二维码，就能在手机上打开电脑里的 Docent。[连接方法](#phone-connection-qr)

![手机上的总览、工作卡片和对话](docs/assets/screenshot-mobile-zh-CN.webp)

所有截图使用的都是**虚构的工作记录**，不是真实用户的会话。

## 系统要求

- macOS、Linux（x86_64、arm64）、Windows（x86_64）。不需要 Node.js。
- 一个用来生成讲解的 AI 工具：[omp](https://omp.sh)、Claude Code 或 Codex，需要已安装并登录。Docent 优先使用 omp，如果没有安装 omp 或 omp 无法启动，则改用 Claude Code 或 Codex（ADR 0153）。
- Claude Code、Codex CLI、Antigravity（IDE 和 `agy` CLI）、Gemini CLI 和 pi 的会话都是可选的。只要能读取，就会和 omp 会话一起显示在列表中。没有正文文件的旧 Antigravity 对话只会出现在列表里（ADR 0086）。用于讲解的模型可以在设置中选择：使用 omp 时，可选范围是你在 omp 中已登录的提供商（Anthropic、OpenAI Codex、GLM (zai) 等）；否则可选 Claude Code 和 Codex 的模型。
- 其他智能体也可以连接。请看[连接其他智能体](#connect-another-agent)。
- 设置了可选的 `TYPESAFE_API_KEY` 后，会使用 Jev 自动挑选新的提问、结果和计划。没有密钥时，Docent 会显示通过提问工具发出的问题，并把 AI 每轮最后留下的回答显示为结果卡片（ADR 0087），手动提问也照常可用。

<a id="install"></a>

## 安装

### 让你的智能体来安装

把下面这一行发给在你电脑上运行的 AI（Claude Code、Claude 应用、Codex、Cursor、omp 等）。它会安装并启动 Docent，然后打开界面。它只会问你一件事：是否在开机时启动 Docent。你唯一需要亲自做的，就是登录你的 AI 工具（ADR 0159）。

```text
请阅读 https://github.com/foxion37/vibecoder-docent/blob/main/INSTALL-AGENT.md，帮我安装 Vibecoder Docent，并连接我的 AI 工具。
```

完成后会打开**连接 AI 智能体**界面。如果列表里有你在用的 AI，选一项最近的工作，马上就能查看。

智能体指南是 [INSTALL-AGENT.md](INSTALL-AGENT.md)，专为 AI 智能体编写，大部分内容是韩语。你可以随时用 `docent doctor` 检查安装情况。加上 `--probe` 会调用一次模型来确认登录状态，加上 `--json` 会输出便于程序读取的格式（ADR 0041）。

### 自己安装

在 macOS 和 Linux 上，在终端运行一行命令：

```sh
curl -fsSL https://github.com/foxion37/vibecoder-docent/releases/latest/download/install.sh | sh
```

在 Windows 上，在 PowerShell 中运行：

```powershell
irm https://github.com/foxion37/vibecoder-docent/releases/latest/download/install.ps1 | iex
```

在 macOS 上，也可以用 `Vibecoder-Docent-<version>-macos-universal.dmg` 安装应用。如果首次打开时被 macOS 拦截，请点击**系统设置 > 隐私与安全性 > 仍要打开**（见 [macOS 应用](#macos-app)）。

安装脚本会下载与你的操作系统和 CPU 对应的 `docent-<version>-<target>.tar.gz`（Windows 上为 `.zip`），只有与同一版本发布的 `SHA256SUMS` 一致时才会安装。如果不一致，则不会安装任何内容。安装位置在 macOS 和 Linux 上是 `~/.local/bin`，在 Windows 上是 `%LOCALAPPDATA%\Programs\docent`，同时还会创建 `docent-tui` 和 `docent-mobile` 命令。如果该文件夹不在 PATH 中，脚本会显示需要添加的那一行，不会修改任何配置文件。安装结束后，运行 `docent setup` 进行首次设置。可以用环境变量调整安装方式：

| 变量 | 含义 |
| --- | --- |
| `DOCENT_VERSION` | 要下载的版本，例如 `1.0.0`。默认为脚本所属的发布版本 |
| `DOCENT_INSTALL_DIR` | 安装文件夹 |
| `DOCENT_RELEASE_BASE` | 下载文件的地址（用于测试） |
| `DOCENT_SETUP=yes` | 安装后同时运行 `docent setup --yes` |

要卸载，请使用 `docent uninstall`（加上 `--purge` 会同时删除 `~/.docent` 中的记录）。

<a id="connect-another-agent"></a>

## 连接其他智能体

有些智能体的会话 Docent 无法直接读取，但连接后也能列出并讲解（ADR 0155）。在**设置 > AI 智能体**中，点击已找到的工具旁边的**连接**（ADR 0156）。如果列表里没有你的智能体，在**连接其他智能体**下输入它的名称，点击**复制连接请求**，再粘贴给你的 AI。它会帮你完成连接（ADR 0159）。

在终端里，你可以提供通过 ACP（开放的 Agent Client Protocol 协议）启动该工具的命令，也可以提供一份规则，说明其记录文件中各个字段的含义：

```sh
docent agent list                          # 已连接的智能体，以及在这台电脑上找到的智能体
docent agent add my-agent -- my-agent acp  # 启动它并尝试读取，成功后才保存
docent agent add my-agent --files rule.json  # 按规则读取它的记录文件（JSON、JSONL），成功后才保存
docent agent test my-agent                 # 重新检查。如果显示 0 个会话，请在你工作过的项目文件夹中运行
docent agent remove my-agent               # 只移除连接
```

Docent 只负责读取：它绝不会给该工具派活，也不会通过它调用模型。规则的写法见 [INSTALL-AGENT.md](INSTALL-AGENT.md) 第 5 节（也可以用 `docent guide` 显示）。如果工具把记录保存在数据库或 Markdown 中，或者对记录进行了加密，目前还无法读取。

## 更新

新版本来自 GitHub Releases。无论在哪个界面操作，都由服务器下载文件、校验 sha256、安装到当前程序所在的位置，再用新文件重启（ADR 0072）。

- 网页和 PWA：设置 > 常规 > **更新**，点击“检查更新”。有新版本时，按钮会变成“更新到新版本”。如果服务器的版本比页面新，左下角会出现“更新到新版本”按钮（点击后重新加载页面）。
- 终端：`/update` 会在安装完成后用新版本重新打开当前终端，并回到同一个会话。如果服务器已经先更新了，请用 `/restart`。
- CLI：`docent update`（`docent update --check` 只检查，不安装）。
- macOS 应用：应用菜单中的**检查更新…**。应用会下载 DMG，校验 sha256、签名和版本，然后自动退出、替换应用包并重新打开（ADR 0081）。
- Telegram 机器人：每个新版本只通知一次。发送 /update 可以立即检查更新。点击 [安装并重启]，即可更新运行机器人的电脑上的 Docent。重启后，机器人会告诉你新的版本号（ADR 0077）。

只有在运行服务器的电脑上，通过 `127.0.0.1` 打开的页面或在本机执行的命令才能安装更新。Telegram 机器人是例外。所有者点击按钮后，可以更新运行机器人的电脑上的 Docent（ADR 0077）。其他设备（例如通过 Tailscale 连接的手机）只能看到新版本通知。用安装命令或 `docent update` 安装的 Docent 可以直接在界面上升级。自己从仓库构建的二进制文件，需要重新构建来替换。macOS 应用从应用菜单升级。如果某个版本改动了 omp 扩展，请按 CHANGELOG 的说明重新运行 `docent install-omp`。

## 运行

```sh
docent
```

默认地址是 `http://127.0.0.1:4747`。如果服务器已经在运行，就只会打开浏览器，不会再启动一个。要停止服务器，请在启动它的终端里中断运行。

如果不想占用终端，可以在后台启动。关闭终端或智能体的命令结束后，服务器仍会继续运行。输出会写入 `~/.docent/server.log`。

```sh
docent start   # 在后台启动并等待响应。已运行的服务器保持不变
docent stop    # 停止在后台启动的服务器
```

`docent start` 也支持下面的选项（`--port`、`--host`、`--peer`）。停止时请用 `docent stop`（ADR 0058）。在 Windows 上通过 SSH 启动的服务器，可能会在 SSH 连接断开时停止，所以请直接在那台电脑上启动。

| 选项 | 用途 |
| --- | --- |
| `--no-open` | 不自动打开浏览器。 |
| `--port N` | 设置网页应用的端口。 |
| `--host tailscale` | 除本机地址外，同时监听这台电脑的 Tailscale 地址。也可以直接指定一个地址。 |
| `--peer name=URL` | 把另一台电脑的 Docent 会话加入列表。可重复使用。 |
| `--version`, `--help` | 显示版本或用法。 |

## 语言

讲解员支持英语、韩语、简体中文、日语和西班牙语（en、ko、zh-CN、ja、es）。只需在一处选择，网页（包括 PWA 和 macOS 应用）、终端、Telegram、CLI 以及讲解员生成的讲解都会随之切换。

- 在运行 Docent 的电脑上：设置 > 常规 > **语言**。终端的 `$` 设置和 Telegram 的 `/settings` 里也有语言按钮。
- CLI 使用 `~/.docent/config.json` 中保存的语言（`language`）输出。如果尚未保存语言设置，但已有 `learning.json`（说明你在支持多语言之前就用过 Docent），则会使用韩语。否则会使用操作系统的语言，如果该语言不受支持，则使用英语。macOS 使用系统语言列表，因此只修改 `LANG` 不会生效。
- 通过二维码连接的手机，打开时会先使用手机的语言，连接成功后切换为电脑上的语言。
- 已保存的讲解和术语表会保留生成时的语言。切换语言后，从下一次讲解开始使用新语言。
- 终端和 Telegram 中的韩语命令名（`/업데이트`、`/세션` 等）在任何语言下都能用。
- 要更改 omp 中 `/docent` 命令的语言，请重新运行 `docent install-omp`。

<a id="mobile-pwa"></a>

## 移动端 PWA

你可以用手机连接电脑上的 Docent。手机本身不运行 omp，所以电脑必须保持开机。只要服务器地址和学习档案相同，就能在手机上接着网页里的对话继续提问。

<a id="phone-connection-qr"></a>

### 手机连接（QR）

1. 在电脑上打开 Docent 的**设置 > 设备连接 > 手机连接**，开启**通过中继服务器接受手机连接**。
2. 用手机相机扫描二维码。打开的页面会与电脑配对，随后即可使用。

不需要登录、账号、Tailscale，也不需要另装应用。电脑和手机各自向中继服务器发起出站连接，内容经过加密，只有这两台设备能读取。记录和学习记忆都留在电脑上。你可以在同一张卡片里逐个断开已配对的设备（ADR 0118）。

- 如果经常使用，请在浏览器菜单中选择**添加到主屏幕**。在 iPhone 上，Safari 标签页和主屏幕应用的存储是分开的，所以主屏幕应用需要再配对一次。请在电脑上生成**新配对码**，用**复制配对链接**复制链接并传到 iPhone（通用剪贴板、备忘录或聊天软件都可以），再粘贴到应用里。
- 二维码和配对链接都包含配对码，不要发给其他人。
- 默认的中继服务器是 `wss://docent-relay.seongq.workers.dev`，手机页面是 `https://vibecoder-docent.pages.dev`。如果想用自己的服务器，请设置环境变量 `DOCENT_RELAY_URL` 和 `DOCENT_RELAY_APP_URL`，或在 `~/.docent/config.json` 中设置 `relayUrl` 和 `relayAppUrl`（[relay/README.md](relay/README.md)）。

### 通过 Tailscale 连接

```sh
# 在电脑上先启动 Docent
docent --no-open

# 在另一个终端中检查私有 HTTPS 连接
docent-mobile

# 仅在决定开启共享后执行
docent-mobile --enable
```

在电脑和手机上都安装 Tailscale，并加入同一个可信的私有网络。用 iPhone 的 Safari 或 Android 的 Chrome 打开命令输出的 HTTPS 地址，然后在分享菜单中选择**添加到主屏幕**，或在浏览器中选择**安装应用**。首次使用时，Tailscale 可能会要求你批准启用 HTTPS 证书。如果 Tailscale CLI 不在默认的 PATH 中，请把 `TAILSCALE_BIN` 设为它的路径。使用其他端口时，请加上 `--port N`。

- `docent-mobile` 默认只读取状态，只有加上 `--enable` 才会配置 Tailscale Serve。它不会覆盖其他服务正在使用的 HTTPS 443 配置，如果公开的 Funnel 已开启，也会拒绝执行。
- 要关闭共享，请运行 `tailscale serve --https=443 off`。网页应用中的**允许通过 Tailscale 地址访问**开关控制的是 HTTP IPv4 监听，不会开启或关闭 Serve 的 HTTPS 共享。
- 屏幕宽度不超过 760px 时，每次只显示一个界面，依次为：**项目 > 会话 > 工作 > 对话**。点击顶部标题可以查看前面的层级并返回，点击徽标可以回到总览，也可以用手机的返回手势回到上一级。在移动端，输入框中的 Enter 键用于换行，发送请点击发送按钮。
- 连接断开时会显示离线页面（使用你选择的语言）。Service Worker 只保存离线提示，绝不保存会话记录或问答内容。正在输入的草稿只在页面打开期间保留。
- 在移动端安装需要 HTTPS。不要把它暴露到公网。档案不等于登录验证，私有网络的访问权限应只开放给你信任的设备。

## 终端

你也可以在终端里查看同样的工作和对话。服务器运行时执行 `docent-tui`，或用 `docent herdr` 连同服务器一起启动。布局、命令和快捷键见 [docs/terminal.en.md](docs/terminal.en.md)。

<a id="macos-app"></a>

## macOS 应用

支持 macOS 14.5 及以上版本。每次发布都会把 `Vibecoder-Docent-<version>-macos-universal.dmg`（适用于 Apple Silicon 和 Intel）上传到 GitHub Releases。下载并打开后，把 `Vibecoder Docent.app` 移到“应用程序”文件夹。

这个应用是一个 Tauri 窗口（使用系统 WebView），会连接同一台电脑上的 Docent 服务器（`127.0.0.1:4747`）。如果没有服务器，它会用应用内置的 `docent` 注册并启动登录服务。退出应用后，服务器会继续运行。不需要 Node.js，但**必须安装并登录一种 AI 工具（omp、Claude Code 或 Codex）**。

之后的更新请使用应用菜单中的**检查更新…**。下载的 DMG 只有在 sha256、代码签名、应用包标识符和版本都通过校验后才会安装，随后应用会退出、完成替换并重新打开。如果应用所在的文件夹不可写，就不会替换任何内容，而是打开发布页面。安装日志保存在 `~/Library/Logs/Vibecoder Docent/update.log`。0.x 版应用没有选择这个 DMG 的功能，所以请从发布页面下载一次 DMG，手动替换（ADR 0072、0073、0081、0089）。

应用使用自签名证书签名，没有经过 Apple 公证。如果首次打开时被 macOS 拦截，请关闭提示，然后在**系统设置 > 隐私与安全性**底部点击**仍要打开**，或在终端中运行下面的命令。所有版本都使用同一个签名证书，所以你授权过一次的文件夹访问权限在更新后仍然有效（从 1.0.0 或更早版本升级时会再询问一次，ADR 0098）。更新后可能会再次询问钥匙串访问权限。

```sh
xattr -dr com.apple.quarantine "/Applications/Vibecoder Docent.app"
```

应用窗口不支持画中画。点击应用菜单中的“在浏览器中打开”，即可在默认浏览器中打开 Docent。

你也可以自己构建。需要先安装 Rust（rustup）和 Node.js。如果要构建同时支持 Apple Silicon 和 Intel 的通用版本，请先运行 `rustup target add aarch64-apple-darwin x86_64-apple-darwin`。

```sh
npm ci
npm run build:macos
open "dist/Vibecoder Docent.app"
```

- 如果同一个本地端口上已有正常运行的 Docent 服务器，就会直接复用。
- 应用遵循 `DOCENT_HOME` 和 `DOCENT_PORT` 的设置（未设置端口时使用 `config.json` 中的 `port`，如果也没有则使用 4747）。omp 的位置由服务器查找。
- 本地构建的应用采用 ad-hoc 签名。设置 `DOCENT_CODESIGN_IDENTITY`（必要时再设置 `DOCENT_CODESIGN_KEYCHAIN`）后，会用指定的证书签名。正式发布的版本由 CI 使用固定的自签名证书签名（ADR 0098）。没有进行 Apple Developer ID 签名和公证。

<a id="screens"></a>

## 界面

| 区域 | 功能 |
| --- | --- |
| 总览 | 打开后的第一个界面。三张叠放的卡片分别显示需要你处理的事（选择、输入、确认）、正在进行的工作和今天完成的工作，每项都用一句通俗的话说明。进行中的工作可以按项目、设备或 AI 智能体分组；在**需要你处理**里，点击对勾（**我已完成**）就能清掉已经做完的事。随时点击 logo 都能回到这里。这句说明和“选择、输入、确认”标签，由该工作本来就在用的那家公司最便宜的模型生成。你可以在**设置 > 讲解员**里关闭这项功能或更换模型，也可以只把分类交给 Jev 或 Gemini Decision 2（ADR 0165, 0166, 0167）。 |
| 项目和会话 | 点击项目后，项目卡片会停在顶部，会话列表从下方滑出。omp、Claude Code、Codex CLI、Antigravity、Gemini CLI 和 pi 的会话都会显示。列表上方的一个按钮（**列表设置**）集中了设备、排序、时间段、**只看进行中的任务**、隐藏已结束的会话和显示自动运行的会话等选项，搜索则会查找全部内容。你可以置顶或重命名会话，并在**设置 > 会话**里选择卡片样式和显示项目（ADR 0079, 0085, 0149, 0166）。 |
| 工作 | 以卡片形式显示 AI 的提问、结果和计划，以及删除命令之类的提醒。点击卡片即可打开它的对话。在**设置 > 工作**里可以选择排序（最新或最早在前）和文字预览，拖动右边缘可以调整宽度。 |
| 每张卡片的对话 | 围绕所选卡片继续提问。对话的第一条消息会显示这张卡片的完整 AI 输出。对话是连续的，会记住之前的问答；如果问题涉及另一张卡片，它会提议转到那张卡片的对话。与卡片无关的问题留在**整个会话的对话**里，在那里用某种讲解方式重新讲解的回答也会留在那里。如果某张卡片已不在“工作”里，可以从整个会话的对话顶部的快捷入口打开它的对话。回答会边生成边显示，结论在前，细节折叠。 |
| 输入框 | **Enter** 发送，**Shift+Enter** 换行。以 `- ` 开头的行会变成项目符号，以 `1. ` 开头的行会变成编号段落，按 Shift+Enter 可以接着写下一项。 |
| 讲解过程中 | 按 **Esc** 或停止按钮会停止讲解，并把已发送的文字放回输入框。按 **Enter** 会把下一个问题加入队列（可编辑、可删除），按 **⌘Enter** 或点击**立即纠正**会停止当前讲解，并按你的纠正重新讲解。 |
| 快速提问 | 选择一种讲解方式就会立即提问，不用按 Enter。正在输入的文字会留在输入框里。“10 秒讲解”指的是*阅读量*，不是生成时间。 |
| 收藏 | 点击工作卡片上的星标即可收藏。有收藏时，点击“工作”标题行里的**收藏 n** 按钮，就只显示收藏的卡片。 |
| 氛围编程词典 | 在**术语**、**我问过的主题**和**文件夹**标签页里查找从问答中收集的词。点击术语，可以看到它的通俗含义、AI 的说法、对你意味着什么，以及容易和什么混淆。加了星标的工作会集中在“文件夹”标签页。对于以前的问答，需要时点击**提取术语**即可。 |
| 设置 | 共七个标签页：**常规**（语言、文字大小、浅色或深色、配色主题、更新）、**讲解员**（讲解模型、深度、自动讲解、用于简短整理的模型、已用 token）、**会话**（列表、卡片、保留原始记录）、**工作**（卡片、排序）、**对话**（宽度、顺序）、**AI 智能体**（连接）和**设备连接**（手机、其他电脑、Tailscale）。 |

![氛围编程词典，显示从虚构问答中收集的术语和“callback URL”的通俗含义](docs/assets/screenshot-review-zh-CN.webp)

提前为重要的新事件准备通俗讲解的功能（预先讲解），在新安装和新建的学习档案中默认关闭。你可以在“设置 > 讲解员”里打开**自动讲解重要内容**，或在终端的 `$` 设置里打开**自动讲解**。已经在用的档案会保留原来的开关状态（ADR 0063）。开启后，只要你打开过某个会话，讲解员就会关注它 12 小时，即使你关掉标签页也会继续准备。每个学习档案最多同时准备两条讲解，每 10 分钟最多准备 5 条。你直接提出的问题会优先处理。调用模型需要花费时间和金钱，更早的事件不会预先讲解。讲解员调用的 omp 不会使用你的记忆或扩展设置。“设置 > 讲解员”会显示讲解员今天、近 7 天和近 30 天使用的 token。

讲解员模型按档案分别选择，默认使用**会话的模型**。如果你没有选择模型，讲解和学习分类会使用被讲解的会话最后使用的模型（即 omp、Claude Code、Codex 工作记录里注明的模型）。如果记录里没有模型，或无法与某一个可用模型唯一对应，就由默认模型讲解，并在回答的附加信息行和设置界面里说明。你选择的模型优先于会话的模型；如果它运行失败，也不会换用其他模型。原工作会话的模型始终不会改变，这项设置只对新的讲解请求生效（ADR 0016, 0069）。

**模型范围**用于限定每个学习档案中可供选择的模型。设置范围后，模型选择器（网页设置的“讲解员”标签页、终端的 `$` 设置）只显示范围内的模型和当前选中的模型。范围要在终端里设置：在 `$` 里选择“设置范围”，用 Enter 添加模型，再选择顶部的“保存范围”。网页“讲解员”标签页里的“模型范围”只列出可用模型，有已保存的范围时还会提供“清除范围”。清除范围或保存空范围后，会显示所有模型。范围只会缩小候选列表，不会改变讲解所用的模型。

只有在能确认回答所引用的记录时，**查看原文**才会打开原文。如果远程电脑已关机，或原文已经改变，就会显示当时保存的摘录并加以说明。讲解员不会把无法确认的原因当作事实。只有在你需要时，它才会帮你写一段可以发给负责该工作的智能体的话。

<a id="viewing-sessions-on-other-computers"></a>

## 查看其他电脑上的会话

在两台电脑上都运行 Docent，并用 [Tailscale](https://tailscale.com) 专用网络把它们连起来。在要展示会话的那台电脑上运行：

```sh
docent --host tailscale
```

在你自己的电脑上，打开网页应用的设置，在**设备连接**标签页的**连接其他电脑**里进行连接。点击**在 Tailscale 中查找**，可以看到正在运行 Docent 的 Tailscale 设备，点击**连接**就能直接连上。你也可以自己输入名称和地址。地址可以是 Tailscale 设备名（`my-mac`）、完整名称（`my-mac.tailxxxx.ts.net`）或 `100.x.x.x`，不写端口时使用 4747。连接前会先检查对方的 Docent 是否有响应，连接后无需重启服务器，会话就会加入列表。你还可以在这里查看每台电脑的连接状态（已连接、版本、会话数、无响应及原因）。只有在运行服务器的那台电脑上打开的页面，才能连接和断开其他电脑（ADR 0080）。

你也可以用命令连接，或写入 `~/.docent/config.json`。接收方的 Docent 只接受 IP 以及 `.ts.net` 或 `.local` 名称，所以不要使用短名称（`http://my-laptop:4747`）：

```sh
docent --peer laptop=http://my-laptop.tailxxxx.ts.net:4747
```

```json
{"peers":{"laptop":"http://my-laptop.tailxxxx.ts.net:4747"}}
```

在要展示会话的那台电脑上，也可以设置 `{"host":"tailscale"}`。“设置 > 设备连接”里的**允许通过 Tailscale 地址访问**控制的是同一个监听端口，开关时无需重启服务器，开关状态会以 `tailscale` 保存在 config.json 里。Docent 会读取远程会话的对话记录和实时事件，并用**你这台电脑上的 AI 工具**生成回答。由于无法确认两边的档案属于同一个人，远程的问答记录不会自动合并。两边的 Docent 最好保持相同版本。

其他电脑上的会话，其**会话信息**里会显示一行“SSH 连接”（例如 `ssh book`）。Docent 会在你电脑的 `~/.ssh/config` 里查找与该连接地址指向同一台电脑的 `Host` 别名。名称一致或解析到同一个 IP 时，就视为同一台电脑。这里只显示别名，不显示用户名、密钥或端口。如果没有匹配的别名，或没有安装 ssh，就不会显示这一行。查找结果会保留 10 分钟（ADR 0067）。

## Telegram 机器人

在手机的 Telegram 上接收新卡片通知，并向讲解员提问（ADR 0076）。请专门为此创建一个机器人，把它的 token 交给运行服务器的电脑，然后完成配对。设置方法、命令以及哪些内容会发送到 Telegram 的服务器，请看 [docs/telegram.en.md](docs/telegram.en.md)。

<a id="data-and-privacy"></a>

## 数据与隐私

- 原始会话从每台电脑上 AI 工具存放记录的文件夹（`~/.omp`、`~/.claude`、`~/.codex`、`~/.gemini`、`~/.pi`）读取。新的问答、学习记忆和收藏默认保存在你电脑上的 `~/.docent/learning.json`。词典的解释保存在同一文件夹的 `glossary.json`。较早的 `questions.jsonl` 只读取不写入，作为默认档案过去的问答。档案不是登录账号。
- 为了生成讲解，Docent 会把你所问会话的记录发送给模型，同时发送这台电脑上同一项目最近最多 6 个会话中的相关段落，以及 AI 改动过的文件的部分内容（可在“设置 > 讲解员”里关闭）。所用模型是设置里选择的模型，或该会话的模型。
- 为了生成总览里的一句话摘要，AI 最后一条消息的部分内容和等待你回答的问题会发送给模型。选择自动时，只会使用该会话本来就在用的那家公司的模型。如果你自己选了模型，就发送给所选模型（ADR 0165）。如果让 Jev 或 Gemini Decision 2 给待办分类，即使关闭了摘要，AI 最后一条消息的部分内容也会发送给对应的公司（ADR 0167）。这些都可以在“设置 > 讲解员”里更改。
- 想继续查看已被 AI 工具删除的会话，请在“设置 > 会话”里打开**已删除的会话也能继续查看**（ADR 0161）。
- 只有在你启用 Telegram 机器人（`DOCENT_TELEGRAM_TOKEN`）后，卡片摘要、问题和回答才会发送到 Telegram 服务器。token 只保存在环境变量或操作系统的密钥存储中，绝不会写入文件。
- 只有在你打开“手机连接”后，电脑才会主动向中继服务器建立出站连接。中继服务器只转发加密内容，不读取也不存储，只能看到地址和时间等连接元数据。
- 应用默认只监听 `127.0.0.1`。**应用没有身份验证**，所以只应在可信的专用网络上使用 `--host tailscale`，绝不要用 Tailscale Funnel 之类的方式公开到外网。查看远程会话时，对话记录的内容会在两台电脑之间传输。
- `DOCENT_HOME` 用于更改 Docent 的数据文件夹。`DOCENT_PORT`、`DOCENT_HOST` 和 `DOCENT_PEERS` 分别设置端口、主机和要连接的其他电脑，`OMP_BIN`、`CLAUDE_BIN` 和 `CODEX_BIN` 设置各工具的可执行文件。如果 `OMP_BIN` 是 `.js`、`.mjs` 或 `.cjs` 文件，就用 `DOCENT_NODE` 或 PATH 中的 `node` 运行（即通过 npm 安装的 omp 的 JS 入口，ADR 0062）。`TYPESAFE_API_KEY`（Jev）和 `GEMINI_API_KEY`（Gemini）是可选项。你也可以用 `docent secret set jev`、`docent secret set gemini` 或在设置界面里，把它们存入操作系统的密钥存储。绝不要把密钥写进配置文件。
- 不要让多个服务器同时编辑同一个数据文件夹。在应用里选择档案不等于访问控制，应用也没有可供对外公开时使用的身份验证功能。

安全模型和漏洞报告方法请看 [SECURITY.md](SECURITY.md)。

<a id="development"></a>

## 开发

```sh
cargo build --release -p docent   # target/release/docent
cargo test --workspace
npm ci
npm run build                     # 在 app/assets/ 中生成网页资源
DOCENT_HOME=/tmp/docent-dev cargo run -p docent -- --no-open --port 4803
node --test tests/*.test.mjs app/*.test.mjs
```

构建时会在本地生成 React 和 Streamdown 的显示资源。发布包里已包含这些资源，所以运行时不需要 CDN。核心讲解规则在 [prompt/docent.md](prompt/docent.md) 和 [prompt/lang/](prompt/lang/)，设计说明在 [docs/architecture.md](docs/architecture.md)，决策历史在 [docs/decisions/](docs/decisions/)。参与贡献的方法请看 [CONTRIBUTING.md](CONTRIBUTING.md)。开发文档仍只提供韩语版。

## 许可证

代码采用 [MIT](LICENSE) 许可证（`Copyright (c) 2026 foxion37`）。随附的 Pretendard 字体采用 SIL Open Font License 1.1，相关声明见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
