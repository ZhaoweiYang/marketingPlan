# 市场部规划 · TrafficTalking

A high-tech, dark-themed presentation slide deck for the **TrafficTalking 市场部规划 (Marketing Department Plan)**, built as a self-contained static website and deployed to GitHub Pages.

## 🌐 Live

Once deployed, the slides are available at:

> **https://zhaoweiyang.github.io/marketingPlan/**

## 🎞 Slides

1. **封面** — 市场部规划 · 2026 战略蓝图
2. **愿景** — 把 TrafficTalking 从「获客工具」变成「持续盈利的品牌和产品」
3. **目标 3 + 40** — 每年至少 3 场 30%+ 利润的线下活动 / 40 次盈利的线上快闪
4. **方法论** — 策划 → 执行 → 复盘 → 创新（闭环增长飞轮）
5. **代表作** — 把 TrafficTalking 及快闪打造成一个自己的代表作

## ⌨️ Controls

| Action | Keys |
| --- | --- |
| Next slide | `→` · `Space` · `PageDown` · scroll down · swipe left |
| Previous slide | `←` · `PageUp` · scroll up · swipe right |
| Jump | click the dots / nav buttons |
| First / last | `Home` / `End` |

## 🛠 Tech

- Pure HTML / CSS / JS — no build step, no dependencies
- Animated particle-network canvas background, neon grid, glassmorphism cards
- Fully responsive, with `prefers-reduced-motion` support

## 🚀 Deployment

Pushing to the development branch (or `main`) triggers the
`.github/workflows/deploy.yml` GitHub Actions workflow, which publishes the
site to GitHub Pages automatically.

## 📁 Structure

```
index.html              # markup for all 5 slides
assets/css/style.css    # high-tech dark theme
assets/js/app.js        # slide engine + particle background
.github/workflows/      # GitHub Pages deploy workflow
```
