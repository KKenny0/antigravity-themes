<h1 align="center">Antigravity Themes</h1>

<p align="center">
  这里收录了 Antigravity App 的社区主题。你可以在 <a href="https://github.com/yuzhiqiang1993/antigravity-studio">Antigravity Studio</a> 里预览，也可以直接下载主题包。
</p>

<p align="center">
  <a href="#主题画廊">主题画廊</a> ·
  <a href="#安装主题">安装主题</a> ·
  <a href="#创作者">创作者</a> ·
  <a href="#分享你的主题">分享主题</a> ·
  <a href="#english">English</a>
</p>

<p align="center">
  <img src="themes/antigravity-studio/assets/home-light.svg" width="49%" alt="Antigravity Studio 浅色版，阳光照进浅海珊瑚礁，像素章鱼在上方游动"/>
  <img src="themes/antigravity-studio/assets/home-dark.svg" width="49%" alt="Antigravity Studio 暗色版，夜潜发光海底遗迹，像素章鱼在上方游动"/>
  <br/>
  <sub><a href="themes/antigravity-studio">Antigravity Studio</a> 的主页壁纸（左为浅色，右为暗色）</sub>
</p>

<a name="中文"></a>

## 安装主题

1. 打开 [Antigravity Studio](https://github.com/yuzhiqiang1993/antigravity-studio)，进入 **应用定制 → 外观主题 → 主题广场**。
2. 选好主题，点 **安装**。Studio 会校验主题包的 SHA-256 并检查文件内容。
3. 在 **已安装** 里点 **立即应用**，也可以到 Antigravity App 的 **设置 → 外观 → 预设** 里切换。

想先看代码高亮，点 **预览编辑 → 对话与代码**。改完配色或壁纸，可以选 **另存为自定义主题**。

<details>
<summary>手动安装 .agtheme</summary>

1. 从[主题画廊](#主题画廊)下载 `.agtheme`。如果 GitHub 打开了文件页，点 **Download raw file**。
2. 在 [registry.json](registry.json) 里搜完整文件名，找到对应的 `sha256`。以[初雪极境](dist/nordic-snow-1ad724f4.agtheme)为例，在 macOS 的下载目录运行下面的命令，比对输出的校验值。**如果不一致，停止安装。**

   ```sh
   shasum -a 256 nordic-snow-1ad724f4.agtheme
   ```

3. 把 `.agtheme` 当作 ZIP 解压到 `~/.gemini/config/plugins/<id>/`。`<id>` 是去掉扩展名的完整文件名，保留末尾的 8 位字符。解压后，配置文件的路径应为 `~/.gemini/config/plugins/nordic-snow-1ad724f4/plugin.json`。
4. 打开 Antigravity App 的 **设置 → 外观 → 预设**，选中刚装好的主题。

</details>

<details>
<summary>让 AI 助手帮你挑选和安装</summary>

把第一句换成自己的偏好。仓库里的 [AGENTS.md](AGENTS.md) 写了怎么下载、校验和安装主题包。

```text
我晚上写代码，想要暗色背景，注释看得清，聊天区的壁纸淡一点。
请从 https://github.com/yuzhiqiang1993/antigravity-themes 推荐两套主题，给我看预览图。
等我选好，再按仓库里的 AGENTS.md 校验 SHA-256 并安全解压。
校验失败就停止。装好后告诉我在哪儿切换主题。
```

</details>

## 主题画廊

<!-- AUTO:GALLERY_ZH:START -->
共 **11** 套主题。点壁纸看原图，点主题名看配置。[如何安装](#安装主题)

<table>
  <tr>
    <td width="50%" valign="top"><a href="themes/sakura-washi/assets/home.webp"><img src="themes/sakura-washi/assets/home.webp" width="420" alt="樱雪和纸"/></a><br/><strong><a href="themes/sakura-washi">樱雪和纸</a></strong> · 浅色 <img src="https://placehold.co/12x12/faf5f2/faf5f2.png" width="12" height="12" alt="#faf5f2"/> <img src="https://placehold.co/12x12/a83e58/a83e58.png" width="12" height="12" alt="#a83e58"/> <img src="https://placehold.co/12x12/3c2d31/3c2d31.png" width="12" height="12" alt="#3c2d31"/><br/>暖白宣纸底色，顶部垂着两枝水彩樱花，配色偏柔，参考了 Rosé Pine Dawn。<br/><a href="dist/sakura-washi-ca7795f4.agtheme">下载 v1.0.1</a> · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a></td>
    <td width="50%" valign="top"><a href="themes/latte-cloud/assets/home.webp"><img src="themes/latte-cloud/assets/home.webp" width="420" alt="拿铁云窗"/></a><br/><strong><a href="themes/latte-cloud">拿铁云窗</a></strong> · 浅色 <img src="https://placehold.co/12x12/eff1f5/eff1f5.png" width="12" height="12" alt="#eff1f5"/> <img src="https://placehold.co/12x12/4f5bd5/4f5bd5.png" width="12" height="12" alt="#4f5bd5"/> <img src="https://placehold.co/12x12/383b52/383b52.png" width="12" height="12" alt="#383b52"/><br/>Catppuccin Latte 风格的雾灰底色，配晴天积云插画，白天看着不刺眼。<br/><a href="dist/latte-cloud-4fc6a70a.agtheme">下载 v1.0.1</a> · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="themes/matcha-mist/assets/home.webp"><img src="themes/matcha-mist/assets/home.webp" width="420" alt="抹茶晨雾"/></a><br/><strong><a href="themes/matcha-mist">抹茶晨雾</a></strong> · 浅色 <img src="https://placehold.co/12x12/f5f2e6/f5f2e6.png" width="12" height="12" alt="#f5f2e6"/> <img src="https://placehold.co/12x12/3f6f46/3f6f46.png" width="12" height="12" alt="#3f6f46"/> <img src="https://placehold.co/12x12/364035/364035.png" width="12" height="12" alt="#364035"/><br/>米白纸底配晨雾竹林，走 Everforest Light 路子，适合长时间看代码。<br/><a href="dist/matcha-mist-0c0fa1f6.agtheme">下载 v1.0.1</a> · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a></td>
    <td width="50%" valign="top"><a href="themes/nordic-snow/assets/home-light.webp"><img src="themes/nordic-snow/assets/home-light.webp" width="420" alt="初雪极境"/></a><br/><strong><a href="themes/nordic-snow">初雪极境</a></strong> · 日夜双模式 <img src="https://placehold.co/12x12/141b26/141b26.png" width="12" height="12" alt="#141b26"/> <img src="https://placehold.co/12x12/7cc4e6/7cc4e6.png" width="12" height="12" alt="#7cc4e6"/> <img src="https://placehold.co/12x12/e7eef7/e7eef7.png" width="12" height="12" alt="#e7eef7"/> <img src="https://placehold.co/12x12/f6f8fb/f6f8fb.png" width="12" height="12" alt="#f6f8fb"/><br/>日夜双模式：白天是浅灰蓝的北欧雪岭，晚上切到深蓝极夜，带动态极光和落雪。<br/><a href="dist/nordic-snow-1ad724f4.agtheme">下载 v1.0.1</a> · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="themes/floating-greenhouse/assets/greenhouse-daylight.svg"><img src="themes/floating-greenhouse/assets/greenhouse-daylight.svg" width="420" alt="浮空温室"/></a><br/><strong><a href="themes/floating-greenhouse">浮空温室</a></strong> · 日夜双模式 <img src="https://placehold.co/12x12/0a151c/0a151c.png" width="12" height="12" alt="#0a151c"/> <img src="https://placehold.co/12x12/34d399/34d399.png" width="12" height="12" alt="#34d399"/> <img src="https://placehold.co/12x12/e3f4ec/e3f4ec.png" width="12" height="12" alt="#e3f4ec"/> <img src="https://placehold.co/12x12/eaf2ea/eaf2ea.png" width="12" height="12" alt="#eaf2ea"/><br/>像素风浮空玻璃温室，自带日夜两套配色：白天晴空流云，夜里星空萤火。<br/><a href="dist/floating-greenhouse-a5df1555.agtheme">下载 v1.0.0</a> · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a></td>
    <td width="50%" valign="top"><a href="themes/porcelain-ink/assets/porcelain-day.svg"><img src="themes/porcelain-ink/assets/porcelain-day.svg" width="420" alt="青花山岚"/></a><br/><strong><a href="themes/porcelain-ink">青花山岚</a></strong> · 日夜双模式 <img src="https://placehold.co/12x12/0b1018/0b1018.png" width="12" height="12" alt="#0b1018"/> <img src="https://placehold.co/12x12/60a5fa/60a5fa.png" width="12" height="12" alt="#60a5fa"/> <img src="https://placehold.co/12x12/e8edf5/e8edf5.png" width="12" height="12" alt="#e8edf5"/> <img src="https://placehold.co/12x12/f5f3ec/f5f3ec.png" width="12" height="12" alt="#f5f3ec"/><br/>水墨青花日夜双模式，白天是宣纸釉青，夜里是月下墨山，比较素净。<br/><a href="dist/porcelain-ink-ee73972c.agtheme">下载 v1.0.0</a> · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="themes/iron-pink/assets/home-light.svg"><img src="themes/iron-pink/assets/home-light.svg" width="420" alt="猛男粉"/></a><br/><strong><a href="themes/iron-pink">猛男粉</a></strong> · 日夜双模式 <img src="https://placehold.co/12x12/0f0c12/0f0c12.png" width="12" height="12" alt="#0f0c12"/> <img src="https://placehold.co/12x12/ff4d94/ff4d94.png" width="12" height="12" alt="#ff4d94"/> <img src="https://placehold.co/12x12/f5eef3/f5eef3.png" width="12" height="12" alt="#f5eef3"/> <img src="https://placehold.co/12x12/f8f4f7/f8f4f7.png" width="12" height="12" alt="#f8f4f7"/><br/>硬核反差猛男粉日夜双模式：暗夜钛黑与冷瓷白骨架配高纯度电光猛男粉与冰青撞色，附机甲棱晶动态壁纸。<br/><a href="dist/iron-pink-90adab86.agtheme">下载 v1.0.1</a> · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a></td>
    <td width="50%" valign="top"><a href="themes/kyoto-midnight-rain/assets/kyoto-rain.svg"><img src="themes/kyoto-midnight-rain/assets/kyoto-rain.svg" width="420" alt="京都夜雨"/></a><br/><strong><a href="themes/kyoto-midnight-rain">京都夜雨</a></strong> · 暗色 <img src="https://placehold.co/12x12/0c0e17/0c0e17.png" width="12" height="12" alt="#0c0e17"/> <img src="https://placehold.co/12x12/f59e0b/f59e0b.png" width="12" height="12" alt="#f59e0b"/> <img src="https://placehold.co/12x12/ece7df/ece7df.png" width="12" height="12" alt="#ece7df"/><br/>深夜雨幕配暖黄灯笼和飘落的樱花，暗色偏温润，晚上看屏幕很舒服。<br/><a href="dist/kyoto-midnight-rain-0f63387e.agtheme">下载 v1.0.0</a> · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="themes/abyssal-biolume/assets/abyssal-biolume.svg"><img src="themes/abyssal-biolume/assets/abyssal-biolume.svg" width="420" alt="深渊荧光"/></a><br/><strong><a href="themes/abyssal-biolume">深渊荧光</a></strong> · 暗色 <img src="https://placehold.co/12x12/040d18/040d18.png" width="12" height="12" alt="#040d18"/> <img src="https://placehold.co/12x12/22d3ee/22d3ee.png" width="12" height="12" alt="#22d3ee"/> <img src="https://placehold.co/12x12/e2f5fb/e2f5fb.png" width="12" height="12" alt="#e2f5fb"/><br/>深海青蓝暗底，背景有游动的荧光水母和光束，整体偏冷色调。<br/><a href="dist/abyssal-biolume-dc40e06a.agtheme">下载 v1.0.0</a> · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a></td>
    <td width="50%" valign="top"><a href="themes/sunken-dragon/assets/sunken-dragon.svg"><img src="themes/sunken-dragon/assets/sunken-dragon.svg" width="420" alt="沉渊火龙"/></a><br/><strong><a href="themes/sunken-dragon">沉渊火龙</a></strong> · 暗色 <img src="https://placehold.co/12x12/131117/131117.png" width="12" height="12" alt="#131117"/> <img src="https://placehold.co/12x12/f97316/f97316.png" width="12" height="12" alt="#f97316"/> <img src="https://placehold.co/12x12/f4f1ea/f4f1ea.png" width="12" height="12" alt="#f4f1ea"/><br/>偏 Monokai 风格的深炭黑配色，熔岩橙红做高亮，背景画着古堡和喷火巨龙。<br/><a href="dist/sunken-dragon-e141d72c.agtheme">下载 v1.0.0</a> · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="themes/antigravity-studio/assets/home-light.svg"><img src="themes/antigravity-studio/assets/home-light.svg" width="420" alt="Antigravity Studio"/></a><br/><strong><a href="themes/antigravity-studio">Antigravity Studio</a></strong> · 日夜双模式 <img src="https://placehold.co/12x12/080f20/080f20.png" width="12" height="12" alt="#080f20"/> <img src="https://placehold.co/12x12/5adfff/5adfff.png" width="12" height="12" alt="#5adfff"/> <img src="https://placehold.co/12x12/e8f4ff/e8f4ff.png" width="12" height="12" alt="#e8f4ff"/> <img src="https://placehold.co/12x12/f4faff/f4faff.png" width="12" height="12" alt="#f4faff"/><br/>Studio 标志化身像素章鱼，四条电路触手轮流划水，四芒星偶尔眨眼。白天游过浅海珊瑚，夜里穿行于发光的海底遗迹。<br/><a href="dist/antigravity-studio-4a215d63.agtheme">下载 v1.2.1</a> · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a></td>
    <td width="50%"></td>
  </tr>
</table>
<!-- AUTO:GALLERY_ZH:END -->

### 热门主题

榜单每天更新。热度取 Studio 安装次数和 jsDelivr 近一年下载次数中的较大值。热度相同时，日夜双模式优先，再按主题目录名排序。

<!-- AUTO:HOT_ZH:START -->
| 排名 | 主题包下载 | 热度 |
| :---: | :--- | ---: |
| 1 | [Antigravity Studio](dist/antigravity-studio-4a215d63.agtheme) | 9 |
| 2 | [浮空温室](dist/floating-greenhouse-a5df1555.agtheme) | 1 |
| 3 | [猛男粉](dist/iron-pink-90adab86.agtheme) | 1 |
| 4 | [初雪极境](dist/nordic-snow-1ad724f4.agtheme) | 1 |
| 5 | [京都夜雨](dist/kyoto-midnight-rain-0f63387e.agtheme) | 1 |
<!-- AUTO:HOT_ZH:END -->

<a name="创作者贡献墙与排行榜"></a>

## 创作者

每收录一套主题，作者得 100 分。浅色和暗色都做了，额外加 25 分。每点热度再加 1 分。总分相同时，作品总热度高的作者排在前面。维护者不参与排名。

<!-- AUTO:CREATORS_ZH:START -->
目前收录的主题都来自维护者。欢迎[分享你的主题](#分享你的主题)。

### 维护者

<table><tr>
  <td align="center" width="150"><a href="https://github.com/yuzhiqiang1993"><img src="https://avatars.githubusercontent.com/yuzhiqiang1993?s=128" width="58" height="58" alt="@yuzhiqiang1993"/><br/><sub><b>@yuzhiqiang1993</b></sub></a><br/><sub>11 套主题 · 热度 17</sub></td>
</tr></table>
<!-- AUTO:CREATORS_ZH:END -->

## 分享你的主题

在 Studio 里做好主题后，可以直接[提个 Issue](https://github.com/yuzhiqiang1993/antigravity-themes/issues/new?template=submit-theme.yml)，附上导出的 `.agtheme` 或公开仓库链接。最好再贴一张带代码块的对话截图，方便大家看清正文和代码的配色。

### 提交 Pull Request

1. Fork 并克隆仓库，把主题放在 `themes/<github-handle>/<theme-slug>/` 下。目录名用小写字母、数字和短横线。
2. 在 `plugin.json` 的 `author.url` 填上你的 GitHub 主页。更新已有主题时，记得调高 `version`，Studio 会提示用户更新。
3. 在仓库根目录用 Node.js 18 或更高版本运行校验。通过后，只提交自己的主题目录。

```sh
node scripts/build-registry.mjs --check
```

主题包遵循 Antigravity 的 `/theme` 规范，只包含配置和可选的壁纸，不含脚本。目录示例和图片限制见[投稿指南](CONTRIBUTING.md)。

提 PR 后，可以在 GitHub Actions 的校验报告里查看色卡和文字对比度。合并后，主题会自动打包，出现在本页画廊和 Studio 的主题广场里。

<a name="ai-助手使用与贡献指南"></a>

<details>
<summary>让 AI 助手帮你设计一套主题</summary>

克隆仓库后，可以像这样把想法告诉 AI 助手。

```text
帮我做一套海边灯塔主题。浅色版是清晨的薄雾，暗色版只留一束暖黄的灯光。
灯塔放在主页右上角。对话区只保留海面的底色，让正文和注释都看得清。

先读 AGENTS.md，参考 themes/nordic-snow/ 的目录结构和语法配色。
在 themes/<我的 GitHub 用户名>/ 下新建 lighthouse 目录，写好中英文说明和两套配色。
检查正文、按钮和代码的对比度，再运行 node scripts/build-registry.mjs --check。
只改新主题目录，完成后给我看两种模式的预览。
```

</details>

---

## English

[Install a theme](#install-a-theme) · [Gallery](#theme-gallery) · [Creators](#creators) · [Share a theme](#share-a-theme) · [中文](#中文)

These community themes change the colors, syntax highlighting and wallpapers in Antigravity App. Preview them in Antigravity Studio or download a package from the [gallery](#theme-gallery).

### Install a theme

1. In [Antigravity Studio](https://github.com/yuzhiqiang1993/antigravity-studio), open **Customize → Themes → Discover**.
2. Choose a theme and click **Install to App**. Studio checks the SHA-256 digest and the contents of the package.
3. Open **Installed** and click **Apply Now**, or switch themes in Antigravity App under **Settings → Appearance → Preset**.

To see how code looks before you install, open **Preview & Tune → Chat & Code**. If you change the palette or wallpaper, choose **Save as Custom** to keep your own copy.

<details>
<summary>Install a .agtheme file manually</summary>

1. Download a `.agtheme` from the [gallery](#theme-gallery). If GitHub opens a file page, click **Download raw file**.
2. Find the filename in [registry.json](registry.json) and compare its `sha256` with the digest of your download. **Stop if they differ.** For [Nordic Snow](dist/nordic-snow-1ad724f4.agtheme) on macOS, run this command in your download directory.

   ```sh
   shasum -a 256 nordic-snow-1ad724f4.agtheme
   ```

3. Extract the ZIP archive to `~/.gemini/config/plugins/<id>/`. Use the full filename without `.agtheme`, including the eight-character suffix. For Nordic Snow, the manifest should be at `~/.gemini/config/plugins/nordic-snow-1ad724f4/plugin.json`.
4. Select the theme in Antigravity App under **Settings → Appearance → Preset**.

</details>

You can also ask a coding assistant to follow [AGENTS.md](AGENTS.md) to find a theme, verify the download and install it.

### Theme gallery

<!-- AUTO:GALLERY_EN:START -->
Browse **11** themes. Click a wallpaper to view the image or a theme name to see its files. [How to install](#install-a-theme)

<table>
  <tr>
    <td width="50%" valign="top"><a href="themes/sakura-washi/assets/home.webp"><img src="themes/sakura-washi/assets/home.webp" width="420" alt="Sakura Washi"/></a><br/><strong><a href="themes/sakura-washi">Sakura Washi</a></strong> · Light <img src="https://placehold.co/12x12/faf5f2/faf5f2.png" width="12" height="12" alt="#faf5f2"/> <img src="https://placehold.co/12x12/a83e58/a83e58.png" width="12" height="12" alt="#a83e58"/> <img src="https://placehold.co/12x12/3c2d31/3c2d31.png" width="12" height="12" alt="#3c2d31"/><br/>Warm washi paper with soft sakura branches overhead, inspired by Rosé Pine Dawn.<br/><a href="dist/sakura-washi-ca7795f4.agtheme">Download v1.0.1</a> · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a></td>
    <td width="50%" valign="top"><a href="themes/latte-cloud/assets/home.webp"><img src="themes/latte-cloud/assets/home.webp" width="420" alt="Latte Cloud"/></a><br/><strong><a href="themes/latte-cloud">Latte Cloud</a></strong> · Light <img src="https://placehold.co/12x12/eff1f5/eff1f5.png" width="12" height="12" alt="#eff1f5"/> <img src="https://placehold.co/12x12/4f5bd5/4f5bd5.png" width="12" height="12" alt="#4f5bd5"/> <img src="https://placehold.co/12x12/383b52/383b52.png" width="12" height="12" alt="#383b52"/><br/>Soft misty grey palette inspired by Catppuccin Latte with sunny clouds, easy on the eyes.<br/><a href="dist/latte-cloud-4fc6a70a.agtheme">Download v1.0.1</a> · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="themes/matcha-mist/assets/home.webp"><img src="themes/matcha-mist/assets/home.webp" width="420" alt="Matcha Mist"/></a><br/><strong><a href="themes/matcha-mist">Matcha Mist</a></strong> · Light <img src="https://placehold.co/12x12/f5f2e6/f5f2e6.png" width="12" height="12" alt="#f5f2e6"/> <img src="https://placehold.co/12x12/3f6f46/3f6f46.png" width="12" height="12" alt="#3f6f46"/> <img src="https://placehold.co/12x12/364035/364035.png" width="12" height="12" alt="#364035"/><br/>Warm cream paper with misty bamboo groves, following Everforest Light for long reading sessions.<br/><a href="dist/matcha-mist-0c0fa1f6.agtheme">Download v1.0.1</a> · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a></td>
    <td width="50%" valign="top"><a href="themes/nordic-snow/assets/home-light.webp"><img src="themes/nordic-snow/assets/home-light.webp" width="420" alt="Nordic Snow"/></a><br/><strong><a href="themes/nordic-snow">Nordic Snow</a></strong> · Light & Dark <img src="https://placehold.co/12x12/141b26/141b26.png" width="12" height="12" alt="#141b26"/> <img src="https://placehold.co/12x12/7cc4e6/7cc4e6.png" width="12" height="12" alt="#7cc4e6"/> <img src="https://placehold.co/12x12/e7eef7/e7eef7.png" width="12" height="12" alt="#e7eef7"/> <img src="https://placehold.co/12x12/f6f8fb/f6f8fb.png" width="12" height="12" alt="#f6f8fb"/><br/>Light &amp; Dark pair: pale Nordic snow ridges by day, animated aurora and snowfall by night.<br/><a href="dist/nordic-snow-1ad724f4.agtheme">Download v1.0.1</a> · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="themes/floating-greenhouse/assets/greenhouse-daylight.svg"><img src="themes/floating-greenhouse/assets/greenhouse-daylight.svg" width="420" alt="Floating Greenhouse"/></a><br/><strong><a href="themes/floating-greenhouse">Floating Greenhouse</a></strong> · Light & Dark <img src="https://placehold.co/12x12/0a151c/0a151c.png" width="12" height="12" alt="#0a151c"/> <img src="https://placehold.co/12x12/34d399/34d399.png" width="12" height="12" alt="#34d399"/> <img src="https://placehold.co/12x12/e3f4ec/e3f4ec.png" width="12" height="12" alt="#e3f4ec"/> <img src="https://placehold.co/12x12/eaf2ea/eaf2ea.png" width="12" height="12" alt="#eaf2ea"/><br/>16-bit pixel floating greenhouse in Light and Dark: drifting clouds by day, fireflies by night.<br/><a href="dist/floating-greenhouse-a5df1555.agtheme">Download v1.0.0</a> · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a></td>
    <td width="50%" valign="top"><a href="themes/porcelain-ink/assets/porcelain-day.svg"><img src="themes/porcelain-ink/assets/porcelain-day.svg" width="420" alt="Porcelain Ink"/></a><br/><strong><a href="themes/porcelain-ink">Porcelain Ink</a></strong> · Light & Dark <img src="https://placehold.co/12x12/0b1018/0b1018.png" width="12" height="12" alt="#0b1018"/> <img src="https://placehold.co/12x12/60a5fa/60a5fa.png" width="12" height="12" alt="#60a5fa"/> <img src="https://placehold.co/12x12/e8edf5/e8edf5.png" width="12" height="12" alt="#e8edf5"/> <img src="https://placehold.co/12x12/f5f3ec/f5f3ec.png" width="12" height="12" alt="#f5f3ec"/><br/>Porcelain-blue ink wash in Light and Dark: glazed paper daylight and moonlit ink peaks.<br/><a href="dist/porcelain-ink-ee73972c.agtheme">Download v1.0.0</a> · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="themes/iron-pink/assets/home-light.svg"><img src="themes/iron-pink/assets/home-light.svg" width="420" alt="Iron Pink"/></a><br/><strong><a href="themes/iron-pink">Iron Pink</a></strong> · Light & Dark <img src="https://placehold.co/12x12/0f0c12/0f0c12.png" width="12" height="12" alt="#0f0c12"/> <img src="https://placehold.co/12x12/ff4d94/ff4d94.png" width="12" height="12" alt="#ff4d94"/> <img src="https://placehold.co/12x12/f5eef3/f5eef3.png" width="12" height="12" alt="#f5eef3"/> <img src="https://placehold.co/12x12/f8f4f7/f8f4f7.png" width="12" height="12" alt="#f8f4f7"/><br/>High-contrast tactical pink in Light and Dark: obsidian &amp; cool porcelain shells paired with electric hot pink, icy cyan accents, and an animated mecha prism wallpaper.<br/><a href="dist/iron-pink-90adab86.agtheme">Download v1.0.1</a> · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a></td>
    <td width="50%" valign="top"><a href="themes/kyoto-midnight-rain/assets/kyoto-rain.svg"><img src="themes/kyoto-midnight-rain/assets/kyoto-rain.svg" width="420" alt="Kyoto Midnight Rain"/></a><br/><strong><a href="themes/kyoto-midnight-rain">Kyoto Midnight Rain</a></strong> · Dark <img src="https://placehold.co/12x12/0c0e17/0c0e17.png" width="12" height="12" alt="#0c0e17"/> <img src="https://placehold.co/12x12/f59e0b/f59e0b.png" width="12" height="12" alt="#f59e0b"/> <img src="https://placehold.co/12x12/ece7df/ece7df.png" width="12" height="12" alt="#ece7df"/><br/>Midnight shrine rain with warm amber lanterns and drifting petals on a soft dark canvas.<br/><a href="dist/kyoto-midnight-rain-0f63387e.agtheme">Download v1.0.0</a> · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="themes/abyssal-biolume/assets/abyssal-biolume.svg"><img src="themes/abyssal-biolume/assets/abyssal-biolume.svg" width="420" alt="Abyssal Biolume"/></a><br/><strong><a href="themes/abyssal-biolume">Abyssal Biolume</a></strong> · Dark <img src="https://placehold.co/12x12/040d18/040d18.png" width="12" height="12" alt="#040d18"/> <img src="https://placehold.co/12x12/22d3ee/22d3ee.png" width="12" height="12" alt="#22d3ee"/> <img src="https://placehold.co/12x12/e2f5fb/e2f5fb.png" width="12" height="12" alt="#e2f5fb"/><br/>Deep-sea blue-teal dark theme with glowing jellyfish and drifting caustic light beams.<br/><a href="dist/abyssal-biolume-dc40e06a.agtheme">Download v1.0.0</a> · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a></td>
    <td width="50%" valign="top"><a href="themes/sunken-dragon/assets/sunken-dragon.svg"><img src="themes/sunken-dragon/assets/sunken-dragon.svg" width="420" alt="Sunken Dragon"/></a><br/><strong><a href="themes/sunken-dragon">Sunken Dragon</a></strong> · Dark <img src="https://placehold.co/12x12/131117/131117.png" width="12" height="12" alt="#131117"/> <img src="https://placehold.co/12x12/f97316/f97316.png" width="12" height="12" alt="#f97316"/> <img src="https://placehold.co/12x12/f4f1ea/f4f1ea.png" width="12" height="12" alt="#f4f1ea"/><br/>Monokai-inspired charcoal dark palette with lava-orange accents, citadel silhouettes, and dragon fire.<br/><a href="dist/sunken-dragon-e141d72c.agtheme">Download v1.0.0</a> · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><a href="themes/antigravity-studio/assets/home-light.svg"><img src="themes/antigravity-studio/assets/home-light.svg" width="420" alt="Antigravity Studio"/></a><br/><strong><a href="themes/antigravity-studio">Antigravity Studio</a></strong> · Light & Dark <img src="https://placehold.co/12x12/080f20/080f20.png" width="12" height="12" alt="#080f20"/> <img src="https://placehold.co/12x12/5adfff/5adfff.png" width="12" height="12" alt="#5adfff"/> <img src="https://placehold.co/12x12/e8f4ff/e8f4ff.png" width="12" height="12" alt="#e8f4ff"/> <img src="https://placehold.co/12x12/f4faff/f4faff.png" width="12" height="12" alt="#f4faff"/><br/>The Studio logo swims through a sunlit reef by day and a bioluminescent sea by night. Its four circuit arms and star eye animate in pixel art.<br/><a href="dist/antigravity-studio-4a215d63.agtheme">Download v1.2.1</a> · <a href="https://github.com/yuzhiqiang1993">@yuzhiqiang1993</a></td>
    <td width="50%"></td>
  </tr>
</table>
<!-- AUTO:GALLERY_EN:END -->

#### Popular themes

The rankings refresh daily. Popularity is the higher of the Studio install count and the number of jsDelivr downloads over the past year. Ties favor themes with both light and dark modes, then go by folder name.

<!-- AUTO:HOT_EN:START -->
| Rank | Download | Popularity |
| :---: | :--- | ---: |
| 1 | [Antigravity Studio](dist/antigravity-studio-4a215d63.agtheme) | 9 |
| 2 | [Floating Greenhouse](dist/floating-greenhouse-a5df1555.agtheme) | 1 |
| 3 | [Iron Pink](dist/iron-pink-90adab86.agtheme) | 1 |
| 4 | [Nordic Snow](dist/nordic-snow-1ad724f4.agtheme) | 1 |
| 5 | [Kyoto Midnight Rain](dist/kyoto-midnight-rain-0f63387e.agtheme) | 1 |
<!-- AUTO:HOT_EN:END -->

### Creators

Creators earn 100 points per theme and another 25 for each theme with both light and dark modes. The combined popularity of their themes counts toward the score and breaks ties. Maintainers are listed separately.

<!-- AUTO:CREATORS_EN:START -->
So far, all themes come from the maintainers. [Share a theme](#share-a-theme) to add yours.

#### Maintainers

<table><tr>
  <td align="center" width="150"><a href="https://github.com/yuzhiqiang1993"><img src="https://avatars.githubusercontent.com/yuzhiqiang1993?s=128" width="58" height="58" alt="@yuzhiqiang1993"/><br/><sub><b>@yuzhiqiang1993</b></sub></a><br/><sub>11 themes · Popularity 17</sub></td>
</tr></table>
<!-- AUTO:CREATORS_EN:END -->

### Share a theme

[Open an issue](https://github.com/yuzhiqiang1993/antigravity-themes/issues/new?template=submit-theme.yml) with your `.agtheme` export or a link to a public repository. A screenshot of a conversation with a code block helps others see how the colors work together.

To submit a pull request, add your theme under `themes/<github-handle>/<theme-slug>/` and set `author.url` in `plugin.json` to your GitHub profile. Bump `version` when you update a theme so Studio can notify users.

Run the check from the repository root with Node.js 18 or later. Include only your theme directory in the pull request.

```sh
node scripts/build-registry.mjs --check
```

Packs follow the Antigravity `/theme` format and contain only configuration files and optional wallpapers. See [AGENTS.md](AGENTS.md) for the schema and [CONTRIBUTING.md](CONTRIBUTING.md) for examples.

The GitHub Actions report shows palette swatches and text contrast ratios. Once the pull request merges, the theme appears in the gallery and in Studio.

## License

[![MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-red?style=flat-square)](LICENSE)

本仓库采用 [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE)。第 2 条列出了对 Anthropic 等主体的授权限制。

Section 2 of the [license](LICENSE) specifies the exclusions that apply to Anthropic and other covered parties.
