<div align="center">

<img src="icons/icon-192.png" width="96" height="96" alt="啱啱好" />

# 啱啱好 · NgaamNgaamHou

**Hong Kong personal transit assistant — never miss a train, bus, or green light.**

[**Live App →**](https://hkpt.pages.dev)

[简体中文](#中文) · English

</div>

---

A single-page PWA for daily commuting in Hong Kong. Pin your usual MTR lines, KMB/LWB
bus stops, and self-recorded traffic-light cycles, then glance at live countdowns so you
can pace your walk and arrive *just in time* (啱啱好).

## Features

- **MTR** — Next-train countdown by line / station / direction, refreshed every 10s.
- **Bus** — KMB / LWB ETA by route number, direction and stop, refreshed every 30s.
- **Traffic Lights** — Record one red→green→red cycle once; the app then computes the
  current phase and countdown fully offline, no network needed.
- **PWA** — Installable to the home screen on Android & iOS, works offline for the
  shell and traffic-light page.
- **Privacy-first** — No backend, no account, no location permission. All config lives
  in your browser's `localStorage`. Anonymous, cookieless analytics via Cloudflare.

## Tech

Pure static front-end — vanilla HTML / CSS / JS, no framework, no build step.

| Concern | Choice |
| --- | --- |
| MTR data | [Next Train API](https://data.gov.hk) (`rt.data.gov.hk`) |
| Bus data | [KMB Open Data](https://data.etabus.gov.hk) (`data.etabus.gov.hk`) |
| Storage | Browser `localStorage` |
| Hosting | Cloudflare Pages |
| Font | MiSans (digits / Latin) + system font (Traditional Chinese) |

## Project layout

```
index.html            App shell — 3 sections + bottom tab bar
css/app.css           Mintlify-style design tokens & layout
js/app.js             Entry, tab routing, refresh timers, install prompt
js/storage.js         localStorage wrappers
js/mtr.js             MTR API + render
js/bus.js             KMB/LWB API + render
js/light.js           Traffic-light state machine + cycle math
data/mtr-stations.js  Built-in MTR line / station codes
manifest.json         PWA manifest
service-worker.js     Offline shell caching
```

## Run locally

```bash
python -m http.server 8000
# open http://localhost:8000
```

> A Service Worker needs `https` or `localhost`, so test via `localhost`, not a `file://` path.

## License

MIT

---

<a name="中文"></a>

<div align="center">

## 中文说明

</div>

**啱啱好** 是一个香港日常通勤用的单页 PWA。把常用的港铁线路、九巴/龙运站点、以及自己录制的
红绿灯周期固定下来，打开即看实时倒数，方便调整步速，啱啱好赶得切。

### 功能

- **港铁** — 按线路 / 车站 / 方向显示下一班到站倒数，每 10 秒刷新。
- **巴士** — 仅九巴 / 龙运，按路线号 / 方向 / 站点显示 ETA，每 30 秒刷新。
- **红绿灯** — 录制一次「红→绿→红」周期后，纯本地计算当前状态与倒数，完全离线可用。
- **PWA** — 可安装到 Android / iOS 主屏，应用壳与红绿灯页支持离线。
- **隐私优先** — 无后端、无账号、无定位权限，配置全部存在浏览器 `localStorage`，
  统计采用 Cloudflare 无 Cookie 匿名分析。

### 本地运行

```bash
python -m http.server 8000
# 浏览器打开 http://localhost:8000
```

### 许可

MIT
