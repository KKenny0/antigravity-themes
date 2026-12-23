# Composer Pet Specification (v1)

**简体中文** · [English](COMPOSER_PET_SPEC.en.md)

> 声明式输入框互动伙伴协议：主题作者**无需编写任何 JavaScript**，只需提供 **1 张标准精灵图 + 几行 `plugin.json` 配置**，即可让自己的角色在 Antigravity App 输入框上沿实时感知对话节奏（打字时探头、思考时慢游、执行时提速、飙速输出发光冲刺、等待确认招手、切号重试、细分异常、1:1 迷你子代理小队、翻看历史自动隐藏与减少动态效果）。

---

## 1. 两分钟快速上手（最小配置）

在主题包的 `plugin.json` 中加入可选的 `composerPet` 字段即可生效：

```json
{
  "composerPet": {
    "version": 1,
    "sprite": "assets/pet.png"
  }
}
```

只要 `assets/pet.png` 符合下方 4×8（或浅深合并 8×8）透明精灵图网格规范，尺寸、朝向、配色、特效和中英文台词都会使用开箱即用的默认值，无需额外填写任何字段。

---

## 2. 精灵图规范（核心）

### 2.1 三种提供方式（任选其一）

| 方式 | 配置字段 | 推荐图片尺寸（64px 格为例） | 适用场景 |
| :--- | :--- | :--- | :--- |
| **A. 单图通用（最省事）** | `"sprite": "assets/pet.png"` | `512 × 256`（4×8）或 `1024 × 640`（5×8，含独立等待确认行） | 浅色和深色主题共用同一只宠物 |
| **B. 浅深分图（最易维护）** | `"spriteLight": "assets/pet-light.png"` + `"spriteDark": "assets/pet-dark.png"` | 各 `512 × 256`（4×8）或 `512 × 320`（5×8） | 浅色/深色分别调光或换装；只填其一则仅对应模式显示 |
| **C. 合并双模式单图** | `"sprite": "assets/pet.png"`（可显式设 `"sheetLayout": "dual-8x8"` / `"dual-10x8"`） | `512 × 512`（8×8）或 `512 × 640`（10×8） | 单文件交付：前半为浅色，后半为深色（见 `themes/yuzhiqiang1993/antigravity-studio/`） |

> **自动布局推断**：省略 `sheetLayout` 时，Studio 和校验器会根据图片宽高比自动判断：
> - `width : height == 2 : 1`（例如 `512 × 256`、`1024 × 512`）→ 自动识别为 `single-4x8`（4 行 × 8 列）
> - `width : height == 8 : 5`（例如 `512 × 320`、`1024 × 640`）→ 自动识别为 `single-5x8`（5 行 × 8 列，Row 4 为独立「等待确认」动作）
> - `width : height == 1 : 1`（例如 `512 × 512`、`256 × 256`）→ 自动识别为 `dual-8x8`（8 行 × 8 列，Row 0..3 为浅色，Row 4..7 为深色）
> - `width : height == 4 : 5`（例如 `512 × 640`）→ 自动识别为 `dual-10x8`（10 行 × 8 列，Row 0..4 为浅色，Row 5..9 为深色）

### 2.2 格网动作地图（4 行 × 8 列 / 可选 5 行 × 8 列）

每一格必须为**正方形**（推荐 `64 × 64 px` 或高清 `128 × 128 px`，单张图宽高均不得超过 `1024 px`）。

```text
列索引 (col)    0       1       2       3       4       5       6       7
            ┌───────┬───────┬───────┬───────┬───────┬───────┬───────┬───────┐
Row 0 待机  │  f0   │  f1   │  f2   │  f3   │  f4   │  f5   │  f6   │  f7   │  8 帧循环：空闲打字探头 / 静止首帧
            ├───────┼───────┼───────┼───────┼───────┼───────┼───────┼───────┤
Row 1 巡游  │  f0   │  f1   │  f2   │  f3   │  f4   │  f5   │  f6   │  f7   │  8 帧循环：常规巡游 / 输出加速 / 飙速冲刺
            ├───────┼───────┼───────┼───────┼───────┼───────┼───────┼───────┤
Row 2 干活  │  f0   │  f1   │  f2   │  f3   │  f4   │  f5   │  f6   │  f7   │  8 帧循环：调用工具（4 行图时兼用于等待确认）
            ├───────┼───────┼───────┼───────┼───────┼───────┼───────┼───────┤
Row 3 表情  │ 休眠  │ 异常  │ 思考0 │ 思考1 │ 思考2 │ 思考3 │ 思考4 │ 思考5 │  col 0 休眠 / col 1 异常 / col 2..7 思考 6 帧
            ├───────┼───────┼───────┼───────┼───────┼───────┼───────┼───────┤
Row 4 确认* │  f0   │  f1   │  f2   │  f3   │  f4   │  f5   │  f6   │  f7   │  [可选 5 行扩展] 等待确认专属原地招手/催促 8 帧
            └───────┴───────┴───────┴───────┴───────┴───────┴───────┴───────┘
（使用 dual-8x8 / dual-10x8 合并图时，后半行与前半行结构完全一致，对应深色模式。状态切换与折返时引擎自动叠加轻量弹性过渡动效，无需手绘过渡帧。）
```

### 2.3 绘画布局、比例与尺寸建议（动物萌宠 & Q 版人形通用）

- **角色安全区与脚底对齐**（以 `64×64` 格为例；高清 `128×128` 格等比 ×2）：
  - **四足动物 / 萌宠**：主体绘在 `x: 4..60, y: 9..56`（脚底落 `y ≈ 55~56`），推荐 `displaySize: 44~50`、`narrowSize: 36~40`、`groundOffsetY: 9`。
  - **Q 版人形 / 像素小人 / 二次元角色**：建议采用 **2~2.5 头身**比例，站立主体占格子高度约 `72%`（`y: 10..56`，头顶留 `0..9` 给思考点、帽子/呆毛不顶边，脚底稳落 `y ≈ 56`），推荐 **`displaySize: 52~58`**（带高帽/法杖可到 `60~64`，窄窗 `narrowSize: 40~46`）、`groundOffsetY: 7~9`、`effects.bubbles: false`。
- **休眠与等待确认行为**：
  - 自定义角色的休眠帧（Row 3 Col 0）引擎**不会强行压扁**，改为叠加极轻柔的呼吸微动，因此人形角色可以放心画趴桌打盹、坐着抱膝或戴眼罩小憩，五官不变形。
  - 强烈建议人形角色使用 **5 行精灵图（`single-5x8`）**：`Row 2` 画边走边干活（看笔记本 / 敲代码 / 施法），`Row 4` 单独画原地停步**转身招手 / 举确认牌**，引擎在 `Row 4` 下会自动采用脚踏实地微弹，不再歪脚漂浮。
- **头顶留白（`y: 0..8` / 128px 格 `0..16`）**：专门留给 **Row 3 Col 2..7 思考帧的 1→2→3 颗点**（推荐 Col 2..3 亮 1 点、Col 4..5 亮 2 点、Col 6..7 亮 3 点），同时身体/头发/衣摆保持 6 帧轻摆，让慢步思考自然不僵硬。
- **朝向约定**：默认 `facing: "left"`（原画角色面朝左；向右移动时引擎自动水平镜像 `scale(-1, 1)`）。若原画面朝右，把 `facing` 设为 `"right"` 即可。
- **减少动态效果静态帧**：开启 `prefers-reduced-motion` 或 Studio「减少动态效果」时，活跃态展示 `Row 0 Col 0`，休眠态展示 `Row 3 Col 0`，确保这两格构图端正、辨识度高。

---

## 3. 完整配置字段参考

```json
{
  "composerPet": {
    "version": 1,
    "name": "Studio Octopus",
    "sprite": "assets/octopus.png",
    "sheetLayout": "dual-8x8",
    "rendering": "pixelated",
    "displaySize": 44,
    "narrowSize": 36,
    "facing": "left",
    "groundOffsetY": 9,
    "palette": {
      "light": {
        "water": "#3894ea",
        "glint": "#076ed0",
        "paper": "#f4faff",
        "ink": "#1259a4"
      },
      "dark": {
        "water": "#52dafa",
        "glint": "#86f9ff",
        "paper": "#102944",
        "ink": "#acf4ff"
      }
    },
    "effects": {
      "ripple": true,
      "bubbles": true,
      "subagentSquad": true
    },
    "captions": {
      "zh-CN": {
        "sleep": "摸鱼中…",
        "typing": "准备干点什么大事？",
        "thinking": "思考中…",
        "idea": "想到了，开干"
      },
      "en": {
        "sleep": "On a break…",
        "typing": "Got big plans?",
        "thinking": "Thinking…",
        "idea": "Got it, on it!"
      }
    }
  }
}
```

| 字段 | 类型 | 必填 | 默认值 | 允许范围 / 说明 |
| :--- | :--- | :--- | :--- | :--- |
| `version` | `number` | 否 | `1` | 协议版本号，当前固定为 `1` |
| `name` | `string` | 否 | 主题名 | 角色名称（纯文本，≤ 48 字符） |
| `sprite` | `string` | 三选一 | `""` | 通用或双模式合并精灵图相对路径（须在 `assets/` 下，`.png` 或 `.webp`） |
| `spriteLight` | `string` | 三选一 | `""` | 浅色模式专用 4×8 精灵图（优先于 `sprite`） |
| `spriteDark` | `string` | 三选一 | `""` | 深色模式专用 4×8 精灵图（优先于 `sprite`） |
| `sheetLayout` | `string` | 否 | 自动推断 | `"single-4x8"`、`"single-5x8"`、`"dual-8x8"` 或 `"dual-10x8"` |
| `rendering` | `string` | 否 | `"pixelated"` | `"pixelated"`（像素风锐利边缘）或 `"auto"`（手绘/扁平/插画平滑渲染） |
| `displaySize` | `number` | 否 | `44` | 常规宽度下的显示尺寸（CSS px，范围 `28..64`；萌宠建议 `44~50`，Q 版人形建议 `52~58`） |
| `narrowSize` | `number` | 否 | `36` | 窄窗（输入框 ≤ 420px）下的显示尺寸（CSS px，范围 `24..52`；人形建议 `40~46`） |
| `facing` | `string` | 否 | `"left"` | 精灵原画面朝方向：`"left"` 或 `"right"` |
| `groundOffsetY` | `number` | 否 | `9` | 垂直贴边微调（百分比，范围 `-10..20`；越大越贴近底边） |
| `palette.light` / `palette.dark` | `object` | 否 | Studio 默认蓝 | 4 个不透明 Hex 色（`#rgb` 或 `#rrggbb`）：`water`（脚下波纹/光晕/气泡）、`glint`（高亮星芒与子代理小点）、`paper`（气泡底色）、`ink`（气泡文字色） |
| `effects.ripple` | `boolean` | 否 | `true` | 是否显示脚下波纹/柔和投影（陆地角色可关闭或用低饱和 `water` 色模拟影子） |
| `effects.bubbles` | `boolean` | 否 | `true` | 巡游/输出时身后是否冒小气泡（非水生角色建议设为 `false`） |
| `effects.subagentSquad` | `boolean` | 否 | `true` | 后台有活跃子代理时是否在身后 1:1 排开迷你分身小队 |
| `stationaryPoses` | `string[]` | 否 | `[]` | 可选原地动作白名单（允许 `"think"`、`"walk"`、`"reply"`、`"tool"`、`"subagent"`）：命中时暂停水平巡游位移、关闭上下漂浮并隐藏拖尾气泡；也支持在 `stages[]` 各阶段单独覆写（省略继承顶层，设为 `[]` 则该阶段全部移动） |
| `captions` | `object` | 否 | Studio 默认词典 | 仅允许 `"zh-CN"` 与 `"en"` 两个语言键；内部各文案键均为可选纯文本（单条 ≤ 28 字符） |
| `stages` | `array` | 否 | `[]` | 可选成长/演进阶段（最多 4 阶）：随会话轮次（`minTurns`）或上下文占比（`minContextPct`）自动切换精灵图、独立 `captions` 与晋级提示 `stageUp`，切回新会话自动复位 |

> **成长阶段协议（`stages`）说明**：每个阶段对象包含 `id`（1..24 位小写字母/数字/`-`/`_`）、触发阈值 `minTurns`（`1..999`）和/或 `minContextPct`（`1..100`，满足其一即晋级，高阶优先）、阶段精灵图（`sprite` / `spriteLight` / `spriteDark`）及可选的 `sheetLayout`、`rendering`、`displaySize`、`narrowSize`、`facing`、`groundOffsetY`、`stationaryPoses`（可按阶段自由指定哪些动作原地或设 `[]` 全移动，省略则继承顶层）和 `captions`（含专属晋级气泡 `stageUp`；未覆写的文案自动继承基础 `captions`）。旧版 Studio 会自动忽略 `stages` 并平滑降级显示基础形态。

---

## 4. 状态机与可自定义台词键（22 项）

Studio HUD 会自动根据实时会话状态驱动速度、动作与气泡；作者可按角色人设自由覆写任意台词（未填项自动回退默认文案）：

| 状态场景 | 引擎自动行为 | `captions` 键名 | 默认中文 | 默认英文 | 支持占位符 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 休息 | 原地休眠，配置后显示气泡，报错提示优先 | `sleep` | 无 | 无 | 无 |
| 空闲时输入文字 | 原地探头，停打 1.35 秒或清空输入框后恢复休息状态 | `typing` | `准备干点什么大事？` | `Got big plans?` | 无 |
| 模型思考（0~14s） | `0.4x` 慢走 + Row 3 思考帧 | `thinking` | `思考中…` | `Thinking…` | 无 |
| 深度思考（≥ 15s） | `0.4x` 慢走 + 每秒更新 | `deepThinking` | `深度思考 · {sec}s` | `Deep thinking · {sec}s` | `{sec}` |
| 思考结束转入执行 | 恢复执行速度（工具调用 `1.1x`）+ 弹 1.25s `✦` | `idea` | `想到了，开干` | `Got it, on it!` | 无 |
| 常规输出（无实测速率） | `1.45x` 发光巡游 | `replying` | `输出中…` | `Replying…` | 无 |
| 慢/流畅输出（`< 100 t/s`） | `1.15x` / `1.55x` 巡游 | `replySpeed` | `输出中 · {tps}` | `Replying · {tps}` | `{tps}` |
| 飙速输出（`≥ 100 t/s`） | `2.15x` 强发光冲刺 + 高频气泡 | `replyTurbo` | `飙速输出 · {tps}` | `Turbo · {tps}` | `{tps}` |
| 等待用户确认 | **原地停步** + Row 4 专属招手（4 行图回退 Row 2）+ 暖色高亮 | `waitConfirm` | `等你确认！` | `Confirm needed!` | 无 |
| 上下文压缩 | `1.1x` 巡游 | `compacting` | `整理记忆中…` | `Compacting memory…` | 无 |
| 自动切号重试 | `1.1x` 巡游 + 暖色气泡 | `switching` | `换号重试中…` | `Switching account…` | 无 |
| 切号后刚恢复分发 | `1.1x` 巡游 + 暖色气泡 | `switched` | `已切号续跑…` | `Switched account…` | 无 |
| 通用工具兜底 | `1.1x` 巡游 + Row 2 干活帧 | `toolFallback` | `调用工具` | `Tool Call` | 无 |
| 通用运行态 | `1.1x` 巡游 | `working` | `执行中…` | `Working…` | 无 |
| 普通重试 | `1.1x` 巡游 + 暖色气泡 | `retrying` | `重试中…` | `Retrying…` | 无 |
| 额度耗尽 | 原地休眠 + 4.5s 红色气泡 | `errQuota` | `额度见底了` | `Quota exhausted` | 无 |
| 429 限流 | 原地休眠 + 4.5s 红色气泡 | `errRate` | `限流了 (429)` | `Rate limited (429)` | 无 |
| 上下文超限 | 原地休眠 + 4.5s 红色气泡 | `errCtx` | `上下文满了` | `Context full` | 无 |
| 鉴权失败 | 原地休眠 + 4.5s 红色气泡 | `errAuth` | `鉴权失效` | `Auth failed` | 无 |
| 上游繁忙 | 原地休眠 + 4.5s 红色气泡 | `errBusy` | `上游繁忙` | `Upstream busy` | 无 |
| 网络中断 | 原地休眠 + 4.5s 红色气泡 | `errNet` | `网络断了` | `Network lost` | 无 |
| 通用报错 | 原地休眠 + 4.5s 红色气泡 | `errGeneric` | `出错了` | `Request failed` | 无 |

> **细粒度工具与子代理动作自动生效**：编辑文件、查看文件、执行命令、检索文件、联网搜索、操作浏览器、后台任务以及 `1 个子代理 · 检索文件` / `5 个子代理并行` 等均由 Studio 网关实时提供，作者无需手工配置，开箱即得。

---

## 5. 三套实战配置模板

### 模板 A：陆地像素宠物（柴犬 / 猫猫，单图 4×8，关闭水波气泡）

```json
"composerPet": {
  "version": 1,
  "name": "Pixel Shiba",
  "sprite": "assets/shiba-4x8.png",
  "rendering": "pixelated",
  "facing": "right",
  "palette": {
    "light": { "water": "#c89d6c", "glint": "#d97706", "paper": "#fffbeb", "ink": "#92400e" },
    "dark":  { "water": "#f59e0b", "glint": "#fde68a", "paper": "#2b1d0e", "ink": "#fef3c7" }
  },
  "effects": { "ripple": true, "bubbles": false, "subagentSquad": true },
  "captions": {
    "zh-CN": {
      "thinking": "歪头想一下…",
      "idea": "汪！想到了，开干",
      "waitConfirm": "主人快点确认！",
      "compacting": "埋骨头整理中…",
      "errQuota": "没狗粮了"
    },
    "en": {
      "thinking": "Hmm…",
      "idea": "Woof! On it!",
      "waitConfirm": "Need your OK!",
      "errQuota": "Out of treats"
    }
  }
}
```

### 模板 B：Q 版人形 / 像素小人伙伴（5×8 独立等待确认 + 平滑渲染 + 合理人形尺寸）

```json
"composerPet": {
  "version": 1,
  "name": "Chibi Mage",
  "sprite": "assets/mage-5x8.png",
  "sheetLayout": "single-5x8",
  "rendering": "auto",
  "displaySize": 54,
  "narrowSize": 42,
  "facing": "left",
  "groundOffsetY": 8,
  "effects": { "ripple": true, "bubbles": false, "subagentSquad": true },
  "captions": {
    "zh-CN": {
      "sleep": "靠着法杖打个盹…",
      "typing": "要咏唱什么需求？",
      "thinking": "翻魔导书查查…",
      "waitConfirm": "举牌等你拍板啦！",
      "replyTurbo": "爆裂施法中 · {tps}"
    },
    "en": {
      "sleep": "Dozing by the staff…",
      "typing": "Ready to cast?",
      "thinking": "Flipping grimoire…",
      "waitConfirm": "Holding sign for OK!",
      "replyTurbo": "Rapid cast · {tps}"
    }
  }
}
```

### 模板 C：官方样板（Antigravity Studio 像素章鱼，8×8 合并图）

参见仓库内置完整样板 [`themes/yuzhiqiang1993/antigravity-studio/plugin.json`](../themes/yuzhiqiang1993/antigravity-studio/plugin.json) 与 [`themes/yuzhiqiang1993/antigravity-studio/assets/octopus.png`](../themes/yuzhiqiang1993/antigravity-studio/assets/octopus.png)（高清插画版参考 [`themes/yuzhiqiang1993/shiba-on-duty/`](../themes/yuzhiqiang1993/shiba-on-duty/)）。

---

## 6. 安全与质量红线（CI 与 Studio 客户端双重强制校验）

1. **零脚本**：严禁任何 JS / HTML / CSS 注入；`captions` 一律以纯文本 `textContent` 渲染，拒绝控制字符且单条 `≤ 28` 字符。
2. **精灵图格式与魔数**：仅支持透明 `.png` 或 `.webp`（禁止 `.gif` / `.jpg` / `.svg`），文件头魔数必须与扩展名严格匹配。
3. **体积与尺寸上限**：
   - 单张精灵图 **`≤ 160 KiB`**（索引色 PNG 或无损 WebP 极易控制在 15~110 KiB）。
   - 宽高均须 **`≤ 1024 px`**，且必须能被网格精确整除（`width % 8 == 0`、`height % rows == 0`、单格为正方形 `frameW == frameH` 且 `frameW >= 16`）。
4. **路径隔离**：必须位于主题包内 `assets/` 下相对路径，禁止 `..`、绝对路径、URL 和符号链接。
5. **本地一键校验**：
   ```bash
   node scripts/build-registry.mjs --check
   ```
   校验器会自动检查文件魔数、精确像素宽高、网格整除性、体积、配色 Hex 与台词长度。

---

## 7. 本机交互预览与真机测试（强烈推荐）

写完或改完精灵图、壁纸或配色后，不需要先提交 PR，直接用以下两步在本地完成全状态测试：

### 方式 A：浏览器本地交互预览器（零依赖、支持文件改完自动热刷新）

在仓库根目录执行：

```bash
# 预览指定主题（自动打开浏览器，支持任意未收录的新目录）
node scripts/preview-local.mjs themes/<你的GitHub用户名>/<主题名>

# 也可不带参数启动，在页面顶部下拉切换本地全部主题
node scripts/preview-local.mjs
```

预览器内置：
- **日夜双模式 + Home / Chat 场景实时切换**（直接读取本地源码，无需重建 `registry.json`）；
- **全套宠物状态机模拟**：休眠 / 打字待机（支持在模拟输入框实打实敲字触发 `typing → 1.35s 休眠`）/ 思考慢走 / 常规巡游 / 飙速发光冲刺 / 工具干活 / 等待确认 / 报错异常 / 迷你子代理小队 / 减少动态效果；
- **逐帧网格检视器**：点击任意格单帧锁定，配脚底参考线，方便检查对齐与截断；
- **参数实时微调与热重载**：拖动 `displaySize`、`groundOffsetY`、`rendering`、`facing` 滑块后可一键复制调优后的 JSON；你本地重新生成 PNG / 修改 JSON 后页面 1 秒内自动刷新。

### 方式 B：一键热装进本机 Antigravity App 真机实测

如果本机安装了 **Antigravity Studio**（带 `studioctl`），可以在**仓库根目录**（或传主题目录的绝对路径）运行：

```bash
# 装入 Antigravity 宿主并立即激活浅色/深色模式
studioctl theme install --host --activate --mode light ./themes/<你的GitHub用户名>/<主题名> --json
```

> **注意路径**：如果终端不在仓库根目录，请传完整绝对路径（本地预览器右侧面板也提供了一键复制带绝对路径的命令）。装完后切回 Antigravity App 按 **`⌘R`** 重载窗口，即可在真实输入框上沿看到宠物随对话节奏实时联动（需在 Studio 中开启 Composer HUD）。

---

## 8. 直接复制给 AI 助手的创作提示词

> 请先阅读本仓库的 `AGENTS.md`、`docs/COMPOSER_PET_SPEC.md` 和 `themes/yuzhiqiang1993/antigravity-studio/` 样板，在 `themes/<我的GitHub用户名>/<主题名>/` 下为我制作一套日夜双模式主题，并配套一只「xxx（例如：像素小黑猫 / 机械柴犬）」的 `composerPet`：
> 1. 用脚本生成一张 `512×256`（4×8）透明 PNG 精灵图放到 `assets/`，按 `COMPOSER_PET_SPEC.md` 画齐待机 8 帧、巡游 8 帧、干活招手 8 帧、休眠/异常与 6 帧思考（含触角/尾巴轻摆和头顶 1→2→3 颗思考点），体积控制在 64 KiB 以内；
> 2. 在 `plugin.json` 里配置 `composerPet`（含专属配色、特效开关和中英文个性台词）；
> 3. 运行 `node scripts/build-registry.mjs --check` 确认全部校验通过，不要改动 `dist/`、`registry.json` 和 `README.md`。
