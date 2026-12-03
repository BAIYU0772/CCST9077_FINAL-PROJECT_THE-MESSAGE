# The Message / 消息

A short bilingual interactive story about quantum communication, quantum measurement, and the difference between a physical signal and the meaning people assign to it.

《消息》是一部关于量子通信、量子测量，以及“物理信号”与“人为解释”之间区别的中英双语互动叙事游戏。

---
# Note on Git history/ 关于git迭代历史

This repository was initialised at the final integration stage.
Earlier iterations are preserved in `ai_chat_history/`:

- DeepSeek Harness export
- ChatGPT conversation links
- Doubao image-generation records
- Translation records

No Git history was rewritten or backdated.
The root commit `5db76ca` represents the submitted build.

由于个人疏忽，我直到提交前才使用 Git。
更早的迭代记录保留在 `ai_chat_history/` 中：

- DeepSeek Harness 导出记录
- ChatGPT 对话链接
- 豆包图像生成记录
- 翻译记录

Git 历史未被改写，也未回填日期。根提交 `5db76ca` 即提交的正式版本（submitted build）。


## Run / 运行
Extract the zip file instead of clicking it directly.
先解压zip文件夹，然后点进解压好的独立的文件夹里的html文件。

Open the game by double-clicking:

```text
index.html
```

- `index.html` — 中文版（默认）
- `index.en.html` — English version

No server, package manager, or build step is required. Use a current version of Chrome, Edge, or Firefox.

无需服务器、依赖安装或构建步骤。使用较新版本的 Chrome、Edge 或 Firefox 打开即可。

---


---

## Chapters / 章节

1. **Chapter 1 — BB84**
   Lucy's encrypted message must be decrypted with a quantum-distributed key. The player measures 12 qubits, compares bases, samples the sifted key, and estimates the QBER.

2. **Chapter 2 — An Ordinary Day**
   Lucy returns from a trip. The player spends an ordinary evening with her, walks through the city, and is then assigned to an emotional-assessment experiment at the Bureau.

3. **Chapter 3 — NV Assessment**
   The player uses an NV-centre magnetometer: optical initialization, pulsed ODMR, resonance locking, calibration, magnetic-field calculation, and the Bureau's affection report.

4. **Two endings**
   - **The Ordinary World**: refuse to let the report decide the relationship.
   - **Brave New World**: accept the report and the world that trusts it.

---



---

## Project structure / 文件结构

```text
index.html              Chinese entry point
index.en.html           English entry point

game.js                 Chinese BB84 chapter
game.en.js              English BB84 chapter
chapter.js              Chinese Chapter 2
chapter.en.js           English Chapter 2
chapter3.html           Chinese Chapter 3, including endings
chapter3.en.html        English Chapter 3, including endings

audio.js                Music manager and track switching
start.js                Start screen, settings, language selector, notes hint
start.css               Start screen and settings styles
styles.css              Shared styles
chapter.css             Chapter 2 styles
chapter2-images.css     Chapter 2 image overlay styles

assets/                 Backgrounds and chapter images
assets/music/           Seven music tracks, looped per story section
docs/ai-history/        Complete AI conversation records (to be added)
```

---

## Music / 音乐

Seven tracks are mapped to story sections:

| Track | Section |
|---|---|
| `opening.m4a` | Opening until BB84 |
| `bb84.m4a` | BB84 terminal and puzzle |
| `chapter2.m4a` | Lucy's return through the hand-hold |
| `bureau.m4a` | Bureau and Chapter 3 introduction |
| `nv.m4a` | NV assessment |
| `endingA.m4a` | The Ordinary World |
| `endingB.m4a` | Brave New World |

Each track loops until the story enters the next section. Music starts only after the player presses **Start**, because browsers block unsolicited autoplay.

---

## AI disclosure / AI 使用说明

This project was developed with AI assistance. The full disclosure is in:

```text
AI_USAGE.md
```

The complete conversation records are in:

```text
docs/ai_chat_history/
```

---

## Reflections & Design Notes / 项目感悟与设计手记

I greatly enjoyed this course this semester. Its topics are exactly what I’m passionate about and easy to follow, making exam preparation an enjoyable process. I was especially fascinated by quantum communication protocols and quantum measurement — they are brilliantly clever. When preparing for the second quiz, I explored more detailed quantum measurement methods mentioned in the slides with the help of AI, which gave me the idea to build an interactive decryption game for my final project.

As this is my first game development attempt, I unfortunately failed to reach the immersive interactivity and playability of *Rusty Lake*.

I designed the gameplay first and then created the story. Inspired by my love for sci-fi, cyberpunk and dystopian media, I built a narrative of this genre. For the bureau, the subject of measurement is irrelevant; they only intend to run a compliance test on the protagonist.

Would you believe an omniscient, seemingly objective verdict claiming your lover does not love you?

As depicted in *Brave New World*, authentic love and inner emotions are devalued. Citizens are pushed to dissociate from themselves and unquestioningly accept authority-shaped models labelled as rational and logical.

这门课一学期学下来我很享受，授课内容全是我感兴趣的方向，而且讲得通俗易懂，就连备考都变成了一件轻松愉快的事。我个人最喜欢量子通讯协议和量子测量这两块，设计非常精妙。准备第二次小测的时候，我借助 AI，额外了解到 PPT 里只简单提到的、更多利用量子特性实现的测量方法，于是决定把期末项目做成一款交互式解密作品。

有点遗憾，这是我第一次做游戏，没能实现我向往的《锈湖》那种交互效果和游玩体验。

我是先确定游戏玩法内容，再围绕玩法构思剧情。我平时看得比较多的就是科幻、赛博朋克、反乌托邦题材的电影和小说，所以自然而然写了同风格的故事。对这个机构来说，测量的对象本身是什么并不重要，他们本质上只是在对男主进行一场服从性测试。

如果有一个以上帝视角自居、打着客观旗号的声音告诉你，你的爱人不爱你了，你会选择相信吗？

《美丽新世界》不需要爱，不需要发自内心的真实感受。相反，它鼓励人自我解离，一味去信奉所谓的理性与逻辑 —— 一套由权威塑造出来的模型。
