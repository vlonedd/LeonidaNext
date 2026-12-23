# LeonidaNext — GTA 6 on iPad Pro M5

**GTA VI on iPad Pro M5** · Local execution on iPadOS · Experimental

[Project website](https://vlonedd.github.io/LeonidaNext/) · [Русская версия](README.ru.md)  ·  [Frame gallery](docs/GALLERY.md)  ·  [Build history](docs/BUILDS.md)  ·  [Measurements](docs/MEASUREMENTS.md)

On **23 December 2026**, a physical iPad Pro M5 reached the opening cutscene of *Grand Theft Auto VI*. Two lines of dialogue appeared. The camera moved and the lighting changed. The iPad ran the game and rendered the frames locally, without a video stream from a PC, console or cloud service.

**The opening scene renders only in part.** Characters and much of the environment are missing, bright areas are blown out, and individual frames can take seconds. We have yet to demonstrate free movement in the game world.

| Build 136 · First line of dialogue | Build 139 · A later camera angle |
| --- | --- |
| [![Build 136. A subtitle and palm trees are visible, but the foreground is mostly dark.](assets/captures/136-dialogue.webp)](assets/captures/136-dialogue.webp) | [![Build 139. The subtitle changes, with disconnected shapes above a dark foreground.](assets/captures/139-dialogue.webp)](assets/captures/139-dialogue.webp) |

*Select either frame for the full 2048 × 1411 capture. These are two separate runs at different points in the dialogue. The [gallery](docs/GALLERY.md) includes the earlier overexposed frames.*

> **Project scope**  
> This is a public research log. There is no playable release, IPA, game executable or source distribution here. All measurements are project observations pending independent reproduction.

## What works on the device?

| Stage | Result | Evidence |
| --- | --- | --- |
| Game startup | Reached | The x64 game advanced to the player selection screen. |
| Controller input | Reached | Build 139 accepted one press of A. The loading artwork appeared 15.077 seconds later. |
| Asset loading | Reached | At least 107,063 DirectStorage requests completed in 139. |
| Opening cutscene | Partial | Two different subtitles, changed camera angle, palm trees and fragments of foreground objects. |
| Mesh rendering | Separate test passed | MacBox 140 and 141 passed the device tests. Direct and indirect mesh draws matched in the baseline pixel check. |
| Complete characters and scenery | Open | Missing geometry and exposure errors remain visible. |
| Player-controlled gameplay | Open | No verified sequence of free movement yet. |

## What changed between builds 136 and 139?

At the same loading checkpoint, build 139 arrived **2 minutes 38.5 seconds earlier**. The memory readings around that checkpoint overlapped. These two runs show a shorter load to that point, with no clear reduction in memory usage there.

![At 65,485 completed DirectStorage requests, elapsed time fell from 667.1 s to 508.6 s, a 23.8 percent reduction.](assets/loading.svg)

[Loading data (CSV)](data/loading.csv) · [How the checkpoint was matched](docs/MEASUREMENTS.md#loading)

### Why does the scene still look broken?

On frame **13,777** in build 139, all **933 direct draw failures** involved mesh pipelines. The graphics path reported mesh support as unavailable. We also counted 3,206 indirect mesh requests. Their outcomes need separate tracking. A single object can require several draws, so these counters cannot tell us how many objects are missing.

The next question is whether a working mesh pipeline passes the right geometry, materials and depth information to the rest of the frame. A pixel match in a small device test only answers part of that question.

### How fast is it?

Build 139 displayed **0.090 FPS** across frames **13,778–13,780**, about 11 seconds per frame. We recorded no new pipeline builds during that short window. The scene was incomplete. A longer run with all required geometry is needed for a useful gameplay benchmark.

| Observation | What it tells us |
| --- | --- |
| 74.5% of the three-frame interval covered deferred command-list processing and waits | We need separate measurements of translation work and waiting on workers. |
| Frame 13,785 took 109.88 s | Workers waited on graphics pipelines in 210 of 214 samples. This stall needs its own investigation. |
| Process footprint reached 11,051.3 MiB at 91,645 completed requests | This is one sample. The peak was higher. Guest VRAM counters and process footprint can describe overlapping memory. |

[Frame data (CSV)](data/scene.csv) · [Timing and memory notes](docs/MEASUREMENTS.md)

## How the experiment is put together

| Layer | Role |
| --- | --- |
| Playport on iPadOS | Hosts the process, presents the image and receives controller input. |
| Wine and FEX | Provide the Windows runtime environment and translate x86-64 CPU instructions for Arm. |
| VODKA | Handles the game-facing compatibility layer in the build 139 baseline. |
| DirectStorage and XMem | Stream assets and manage how memory pages are mapped and shared. |
| Graphics | The baseline reaches dialogue. The separate MacBox path demonstrated Metal mesh draws. The planned Madeira experiment will test D3D12 on Metal with the existing game startup path. |

### What happened after the cutscene?

- **136** ended after 104,753 completed requests. The OS recorded `MEMORY_HIGHWATER`. The largest sampled footprint was 12,257.72 MiB. The exact value at termination is unknown.
- **139** passed that checkpoint. Metal later failed to grow a graphics heap and a 32 MiB upload allocation failed. The game returned to the launcher. The available system logs did not establish a Jetsam termination for this run.

The [build history](docs/BUILDS.md) covers the earlier memory experiments, the CPU scaling tests and the separate Metal work through build 151.

## What counts as progress next?

1. **Preserve startup.** Reach the same player prompt, loading artwork and dialogue with the candidate renderer on the M5.
2. **Restore geometry.** Compare the same camera angle across runs. Check the character silhouette, nearby objects, depth and lighting alongside direct and indirect draw outcomes.
3. **Stay within memory limits.** Track process footprint, remaining headroom and allocation failures through the end of the scene. Check whether moving cold data to storage introduces stalls.
4. **Measure displayed frames.** Report sustained intervals, missing draws and compilation stalls separately. Keep black frames and loading screens out of gameplay FPS.
5. **Demonstrate player control.** Record a continuous sequence from the end of the opening scene to a visible response to movement and camera input.

## Questions

**Can I install this on my iPad?**  
There is no public build or installation package. The results here cover a development setup on the M5.

**Does local execution mean the game was compiled for Arm?**  
Build 139 used FEX to translate x86-64 instructions on the device. A native Metal graphics path still leaves CPU translation in the picture.

**Can I compare these numbers with another device?**  
Please include the build, hardware, scene, cache state, number of displayed frames and memory metric. The [measurement notes](docs/MEASUREMENTS.md) explain why those details matter. If you open an issue, share only anonymized measurements. Keep game files, credentials, device identifiers and raw logs private.

## Русский

23 декабря 2026 года на iPad Pro M5 удалось дойти до первых реплик вступительной сцены. В [русской версии](README.ru.md) собраны кадры, история экспериментов, причины остановок и план проверки Metal.

---

LeonidaNext is an independent compatibility research project. It is unaffiliated with Rockstar Games or Take-Two Interactive. Game imagery appears in device captures to document rendering defects. All trademarks belong to their respective owners.
