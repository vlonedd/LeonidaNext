# LeonidaNext — GTA 6 on iPad Pro M5

**GTA VI on iPad Pro M5** · Local execution on iPadOS · Experimental

[Project website](https://vlonedd.github.io/LeonidaNext/) · [Русская версия](README.ru.md)  ·  [Frame gallery](docs/GALLERY.md)  ·  [Build history](docs/BUILDS.md)  ·  [Measurements](docs/MEASUREMENTS.md)

> **Project scope**  
> This is a public research log. There is no playable release, IPA, game executable or source distribution here. All measurements are project observations pending independent reproduction.

## 24 December 2026 · Build 159

**Fast loading with WriteWatch restored.** On iPad Pro M5 the first sample after 4,200 timed operations came at 6.05 s, down from 146.27 s in build 157. The characters reached the car. An indoor shot followed the credits. Lighting still drops out on some frames. Inside the car, two visible changes took 32.68 s with no new guest pipeline requests. iPadOS stopped the process at its memory limit. The last sample showed 122,073 completed storage requests, compared with 149,893 in reference build 157. Cache state and loading order varied.

The 26 skipped indirect compute calls cover the first heavy frame. Across 151 recorded reports we counted 1,608 such skips. We also found a shader compilation error during ray tracing setup. Two changes passed GPU checks on a Mac. Their effect on the iPad image and memory use remains untested.

Two consecutive frames by the car in build 159 involved about two million Wine memory checks. Timings can overlap across threads. In build 157, three threads kept polling the same queue during the 191.67 s DirectStorage stall. Neither later run reached that request.

In 39 heavy frame intervals across builds 157–159, the submitting thread spent 254.47 of 257.27 cumulative seconds waiting for command lists. With one or two background workers allowed, it picked up no lists itself. A scheduling change passed tests on the Mac. Its effect on iPad frame times is still unknown.

## 24 December 2026 · Build 158

**Faster loading, earlier memory limit.** The first frame sample after 4,200 timed storage operations arrived in 6.04 s, down from 146.27 s. The car scene still took about 15 seconds per frame. The game reached the city credits, then iPadOS stopped it at the process memory limit. The last sample showed 125,923 completed requests, down from 149,893 in build 157. Build 157 remains the reference for scene progress. Cache contents differed between runs.

## 24 December 2026 · Build 157 renders the street scene

**For the first time in our Madeira runs, a character and the street are visible together.** The camera moves to the driver. After the credits, two silhouettes appear against the sky. The iPad Pro M5 rendered all three views locally.

| 157 · Street view | 157 · Driver and dialogue | 157 · After the credits |
| --- | --- | --- |
| [![Build 157 on iPad Pro M5. A character seen from behind stands beside a red sedan, with palm trees and lit windows across the street.](assets/captures/157-scene.webp)](assets/captures/157-scene.webp) | [![Build 157. A close view through the side window of the red sedan shows the driver at the wheel. A subtitle appears below.](assets/captures/157-driver.webp)](assets/captures/157-driver.webp) | [![Two dark silhouettes against a pink and blue sky after the credits, with a subtitle across the bottom.](assets/captures/157-after-credits.webp)](assets/captures/157-after-credits.webp) |

**[Drag to compare builds 154 and 157](https://vlonedd.github.io/LeonidaNext/#compare)** · Watch the night skyline appear behind the same opening credits.

Select any capture for the original **2048 × 1411** image.

**About 14 seconds per frame (0.071 FPS)** in the sequence by the car. We matched four captures to the log across three consecutive intervals without new pipeline compilation. Player control remains unverified.

**iPadOS ended the run at the per-process memory limit.** The last DirectStorage snapshot showed 149,893 completed requests, up from 128,908 in 154. The highest recorded process footprint was 12,270.44 MiB. One 17 MiB output took 191.67 s to decompress while the scene continued to render.

### What changed since build 154

**Build 154 reached five lines of dialogue and the opening credits.** We kept the VODKA executable from 139 and switched the D3D12 renderer to Madeira. The text advanced, but the palms and fragments of scenery visible in 139 disappeared. The background stayed black. We have no reliable scene FPS for this run.

| 154 · First subtitle | 154 · Opening credits |
| --- | --- |
| [![A subtitle appears at the bottom of a black screen.](assets/captures/154-dialogue.webp)](assets/captures/154-dialogue.webp) | [![Pink credits appear on the right. Characters and scenery are missing.](assets/captures/154-credits.webp)](assets/captures/154-credits.webp) |

| Build | What we observed on the M5 |
| --- | --- |
| 154 | iPadOS ended the process at its memory limit after 128,908 DirectStorage requests. Peak process footprint reached 12,288 MiB. |
| 155 | All 201 compute pipelines that failed in the first heavy batch of 154 reached `ready` in D3D12. Metal could still compile them on first use. The game's watchdog stopped the run after 913 seconds, before a confirmed 3D frame. |
| 156 | All five graphics checks and the memory tests passed on M5. Standalone replay stopped at the first game compute pipeline because the test skipped shader replacement setup. No game run. |
| 157 | Standalone replay built 13 Metal pipelines in 37.46 s. In the separate game run, skipped indirect compute commands fell from 641 in 154 to 26 in the first comparable frame. The scene appeared on screen. |
| 158 | Three intervals by the car took 43.81 s. The first comparable frame still had 26 skipped indirect compute calls. The highest recorded process footprint was 12,223.73 MiB. |
| 159 | 87,502 mesh commands encoded. All 793 pipeline requests completed. The first heavy frame still had 26 indirect compute skips. |

[Build notes](docs/BUILDS.md#madeira) · [What ready means](docs/MEASUREMENTS.md#madeira) · [Run data (CSV)](data/madeira.csv)

## 23 December · The scene in builds 136 and 139

On **23 December 2026**, a physical iPad Pro M5 reached the opening cutscene of *Grand Theft Auto VI*. Two lines of dialogue appeared. The camera moved and the lighting changed. The iPad ran the game and rendered the frames locally, without a video stream from a PC, console or cloud service.

**The opening scene rendered only in part.** Characters and much of the environment are missing, bright areas are blown out, and individual frames can take seconds. We have yet to demonstrate free movement in the game world.

| Build 136 · First line of dialogue | Build 139 · A later camera angle |
| --- | --- |
| [![Build 136. A subtitle and palm trees are visible, but the foreground is mostly dark.](assets/captures/136-dialogue.webp)](assets/captures/136-dialogue.webp) | [![Build 139. The subtitle changes, with disconnected shapes above a dark foreground.](assets/captures/139-dialogue.webp)](assets/captures/139-dialogue.webp) |

*Select either frame for the full 2048 × 1411 capture. These are two separate runs at different points in the dialogue. The [gallery](docs/GALLERY.md) includes the earlier overexposed frames.*

## What works on the device?

| Stage | Result | Evidence |
| --- | --- | --- |
| Game startup | Reached | The x64 game advanced to the player selection screen. |
| Controller input | Reached | Build 139 accepted one press of A. The loading artwork appeared 15.077 seconds later. |
| Asset loading | Reached | At least 107,063 DirectStorage requests completed in 139 and 128,908 in 154. |
| Opening cutscene | Partial | Build 157 shows a character, a red sedan, palms and a building with lit windows. |
| Mesh rendering | Separate test passed | MacBox 140 and 141 passed the device tests. Direct and indirect mesh draws matched in the baseline pixel check. |
| Complete characters and scenery | Open | We need more camera angles to check geometry and lighting. |
| Player-controlled gameplay | Open | No verified sequence of free movement yet. |

## What changed between builds 136 and 139?

At the same loading checkpoint, build 139 arrived **2 minutes 38.5 seconds earlier**. The memory readings around that checkpoint overlapped. These two runs show a shorter load to that point, with no clear reduction in memory usage there.

![At 65,485 completed DirectStorage requests, elapsed time fell from 667.1 s to 508.6 s, a 23.8 percent reduction.](assets/loading.svg)

[Loading data (CSV)](data/loading.csv) · [How the checkpoint was matched](docs/MEASUREMENTS.md#loading)

### Why does the scene still look broken?

On frame **13,777** in build 139, all **933 direct draw failures** involved mesh pipelines. The graphics path reported mesh support as unavailable. A later review linked 3,206 of 3,218 skipped indirect commands to missing mesh support. The other 12 had a different cause. A single object can require several draws, so these counters cannot tell us how many objects are missing.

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
| Graphics | The baseline reaches dialogue. The separate MacBox path demonstrated Metal mesh draws. Builds 152–157 pair the existing startup path with Madeira for D3D12 on Metal. |

### What happened after the cutscene?

- **136** ended after 104,753 completed requests. The OS recorded `MEMORY_HIGHWATER`. The largest sampled footprint was 12,257.72 MiB. The exact value at termination is unknown.
- **139** passed that checkpoint. Metal later failed to grow a graphics heap and a 32 MiB upload allocation failed. The game returned to the launcher. The available system logs did not establish a Jetsam termination for this run.

The [build history](docs/BUILDS.md) covers the earlier memory experiments, the CPU scaling tests and the separate Metal work through build 157.

## What counts as progress next?

1. **Locate the stall.** Time Metal compilation, queue waits and command execution separately on the M5.
2. **Check geometry in motion.** Compare the same camera angle across runs. Check the character silhouette, nearby objects, depth and lighting alongside direct and indirect draw outcomes.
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

В сборке 157 на iPad Pro M5 видны персонаж и улица из вступительной сцены. В [русской версии](README.ru.md) собраны кадры, история экспериментов, причины остановок и результаты проверки Madeira.

---

LeonidaNext is an independent compatibility research project. It is unaffiliated with Rockstar Games or Take-Two Interactive. Game imagery appears in device captures to document rendering defects. All trademarks belong to their respective owners.
