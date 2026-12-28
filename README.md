[![LeonidaNext · GTA 6 · iPad Pro M5](assets/leonida.svg)](https://vlonedd.github.io/LeonidaNext/)

# LeonidaNext — GTA 6 on iPad Pro M5

> [!IMPORTANT]
> **Project closed indefinitely · 28 Dec 2026**
>
> Development of LeonidaNext has stopped. There is no scheduled return. Build notes, measurements and screenshots remain available. Thank you to everyone who followed the project and helped with testing.

[Final BareMetalVI notes · BM-010–013](docs/BUILDS.md#baremetalvi)　 / 　[**Interactive site ↗**](https://vlonedd.github.io/LeonidaNext/)　 / 　[Русский](README.ru.md)

**Build 439 confirmed player movement and camera control on iPad Pro M5.** The player walked a few steps and turned the camera in a room with bunk beds. iPadOS ended the run at the **12,288 MiB** process limit before five minutes of control elapsed. Free roaming outdoors remains unverified.

### Measurements on iPad Pro M5

| Build | Frames | Changes | Time, s | FPS | Check |
| --- | --- | ---: | ---: | ---: | --- |
| 430 | 10962–10984 | 22 | 28.817 | 0.763 | Car dialogue, USB 0.753–0.779 FPS |
| 436 | 9635–9646 | 11 | 11.69 | 0.941 | USB lower bound 0.922 FPS |
| 439 | 9503–9506 | 3 | — | 0.79 | First short sample |
| 439 | 9516–9523 | 7 | — | 0.76 | Second short sample |

Build 436 reached **0.941 FPS** over 11.69 seconds. The two samples from 439 cover different parts of the 3D scene. We did not measure a separate frame rate during player input.

[Build history](docs/BUILDS.md#through-439) · [Measurements and limits](docs/MEASUREMENTS.md#metal-439) · [CSV data](data/madeira.csv)

**Device captures · Build 157** — Select a frame to open the full image.

| 157 · Street view | 157 · Driver and dialogue | 157 · After the credits |
| --- | --- | --- |
| [![Build 157 on iPad Pro M5. A character seen from behind stands beside a red sedan, with palm trees and lit windows across the street.](assets/captures/157-scene.webp)](assets/captures/157-scene.webp) | [![Build 157. A close view through the side window of the red sedan shows the driver at the wheel. A subtitle appears below.](assets/captures/157-driver.webp)](assets/captures/157-driver.webp) | [![Two dark silhouettes against a pink and blue sky after the credits, with a subtitle across the bottom.](assets/captures/157-after-credits.webp)](assets/captures/157-after-credits.webp) |

[**Slide between 154 and 157 →**](https://vlonedd.github.io/LeonidaNext/#compare) · [All captures](docs/GALLERY.md) · [Build history](docs/BUILDS.md) · [Measurements](docs/MEASUREMENTS.md)

> Independent compatibility research. No playable release, game files, IPA or source distribution.

<a name="m5-171-177"></a>

## Opening cutscene on M5 · 171–177

| Build | Frames | Visible changes | Draws | FPS from captures |
| ---: | ---: | ---: | ---: | ---: |
| [177](docs/MEASUREMENTS.md#metal-177) | 16406–16413 | 7 | 24,366 | 0.137–0.140 |
| [176](docs/MEASUREMENTS.md#metal-176) | 16334–16340 | 6 | 18,430 | 0.141–0.146 |
| [175](docs/MEASUREMENTS.md#metal-175) | 15941–15945 | 4 | 13,219 | 0.126–0.132 |
| [174](docs/MEASUREMENTS.md#metal-174) | 17150–17159 | 9 | 19,979 | 0.132–0.136 |
| [173](docs/MEASUREMENTS.md#metal-173) | 15715–15721 | 6 | 19,183 | 0.140–0.146 |
| [172](docs/MEASUREMENTS.md#metal-172) | 14933–14937 | 4 | 12,155 | 0.136–0.147 |
| [171](docs/MEASUREMENTS.md#metal-171) | 15669–15673 | 4 | 13,166 | 0.123–0.131 |

The ranges reflect uncertainty in when the screen changed between captures. Camera angles and workloads varied. Two new pipelines appeared during steps 10–13 in build 178, so those steps are excluded from the warmed-up comparison.

<a name="m5-165-170"></a>

## Opening cutscene on M5 · 165–170

| Build | Visible changes | Total, s | Seconds per change | FPS |
| ---: | ---: | ---: | ---: | ---: |
| 170 | 5 | 31.890 | 6.38 | 0.157 |
| 169 | 5 | 39.705 | 7.94 | 0.126 |
| 168 | 4 | 36.435 | 9.11 | 0.110 |
| 167 | 3 | 20.559 | 6.85 | 0.146 |
| 166 | 3 | 26.330 | 8.78 | 0.114 |
| 165 | 3 | 24.699 | 8.23 | 0.121 |

Starting at frame 16138 instead of 16139 gives **0.156 FPS** across six changes in build 170. Both samples end at frame 16144 in the same run. Sustained 5 FPS remains a goal.

**Where the time went in 170.** Obtaining lists averaged 3.88 seconds per change, including 2.34 seconds of processing on the calling thread. Submission preparation averaged another 0.79 seconds. Across all five changes, two Metal calls accounted for 768 of the 778 ms spent on early copy queue signals. Those 768 ms are already included in the timings.

[Build history](docs/BUILDS.md) · [Compare on the site](https://vlonedd.github.io/LeonidaNext/#performance)

## What changed in 165

Two helper shaders enabled the driver to build ray tracing acceleration structures. The scene contained **1,605 instances**. Across the first 23 frames with at least 120 draws each, skipped compute dispatches fell **from 479 to zero**. Those frames contained 73,295 draws in 164 and 72,531 in 165. Over the full run of 165, 49 reports covered 72,808 draws with no recorded skips. Visual defects remain.

| Same iPad Pro M5 | 164 | 165 |
| :--- | ---: | ---: |
| Time to 65,485 DirectStorage requests | 366.81 s | 418.58 s |
| Footprint at that checkpoint | 8,383.23 MiB | 8,956.72 MiB |
| Footprint at 100,000 requests | 10,902.58 MiB | 11,846.72 MiB |
| Peak budget sample | 12,047.20 MiB | 12,221.67 MiB |
| Compute skips in the first 23 heavy frames | 479 | **0** |
| Visible changes without compilation | 8 in 37.78 s | 3 in 24.70 s |
| FPS in those samples | 0.212 | 0.121 |
| Run ended with | `0x80000003` | Memory limit |

**Memory.** At the first sample past 100,000 requests, build 165 used **944.14 MiB more** and reached the checkpoint 157.27 s later. The contents of those requests may differ. At termination, iPadOS recorded 12,288 MiB. The table shows the peak observed during periodic sampling.

### 165 · Where the 8.23 seconds per frame went

The game clock recorded three visible frame changes in 24.699 s in build 165. Preparing command lists took **19.827 s (80.3%)**. Within that time, the submission thread spent 16.409 s processing commands itself.

Screen captures confirmed the visible changes. We excluded two intervals affected by overexposure and missing geometry. Camera angles and sample sizes differ between builds 164 and 165, so the effect of ray tracing on FPS remains unknown.

[Measurement notes](docs/MEASUREMENTS.md#madeira) · [Run data (CSV)](data/madeira.csv) · [Interactive comparison](https://vlonedd.github.io/LeonidaNext/#performance)

<details>
<summary><b>Earlier builds · 157–164 and CPU profile</b></summary>

- **164 · A faster checkpoint.** Build 164 passed 65,485 completed storage requests in 366.81 seconds. The guest later stopped at a breakpoint.
- **163 · Display check incomplete.** The short test lacked confirmation of a displayed image. There was no game run.
- **162 · Two requests took 181 seconds together.** Two overlapping DirectStorage operations spent almost all their time in decompression, including output writes. The game later returned to the launcher while a third request was still active.
- **161 · A faster loading checkpoint.** Build 161 reached the storage checkpoint in 392.83 s. A dark rectangle covered part of the city view. iPadOS later stopped the app at its memory limit.
- **160 · Reached the loading checkpoint 37.11 s sooner.** The first sample past 65,485 DirectStorage completions came at 420.09 s, down from 457.20 s in 159. We captured a CPU profile during the cutscene on the M5.
- **159 · Two characters and a new interior.** Both characters appear by the car. After the credits, the camera reveals a person behind a counter. Lighting still drops out.
- **158 · Faster early loading.** The first 4,200 storage operations took about 6 seconds, down from 146. The car scene still took about 15 seconds per frame.
- **157 · The street comes into view.** In build 154 the credits sat on black. Now the street, car and palms are visible, and the city lights shine through the credits.

### Builds 160–162 on iPad Pro M5

| Metric | 160 | 161 | 162 |
| :--- | ---: | ---: | ---: |
| Time at checkpoint, s | 420.09 | 392.83 | 401.10 |
| Footprint there, MiB | 8,329.76 | 8,389.00 | 8,418.92 |
| Peak sampled footprint, MiB | 11,556.77 | 12,230.94 | 11,905.81 |
| Last request count | 157,381 | 190,882 | 158,367 |
| Run ended with | 0x80000003 | Memory limit | 0xc0000005 |

First sample at or above 65,485 completed DirectStorage requests. Peak values here use frequent process samples. The task high-water mark is reported separately. Cache state, camera angles and run length varied.

In one shot of the palms, two visible frame changes took **14.32 seconds**. Obtaining commands took 12.27 seconds. Recorded GPU spans totalled 167 ms and may overlap. The two changes by the palms measured 0.134–0.143 visible changes per second. This is one short sample. The denser car shot in build 160 is a different workload.

### On the same iPad Pro M5 · 157–160

| Metric | 157 | 158 | 159 | **160** |
| :--- | ---: | ---: | ---: | ---: |
| Time to 65,485 requests¹ | 701.85 s | 427.00 s | 457.20 s | **420.09 s** |
| Footprint at that point, MiB | 8,398 | 8,697 | 8,425 | **8,330** |
| Cutscene FPS² | 0.071 | 0.068 | 0.061 | **0.066** |
| Peak footprint, MiB | 12,270 | 12,224 | 12,149 | **11,716** |
| Run ended with | Memory limit | Memory limit | Memory limit | **`0x80000003`** |

¹ First sample past 65,485 completed DirectStorage requests. Build 160 used 8,329.76 MiB at that point, 95.32 MiB below 159. Cache state and stopping points varied. Peak values alone cannot establish memory savings.

² Short samples by the car in 157, 158 and 160, inside it in 159. The street in 159 measured 0.068 FPS. Camera angles differ, so a frame rate improvement remains unconfirmed.

### Where the 30.30 seconds went by the car

Across two frame intervals without new pipeline compilation, build 160 spent **22.41 s obtaining ready commands**. Recorded GPU spans totalled 299 ms. These spans can overlap and do not measure total GPU time.

In a 15-second Time Profiler recording, about **45% of CPU samples** landed in a wait in `enter_jit` and **14%** in the FEX allocator lock. These percentages cover all threads. Which waits delayed the frame remains unresolved.

</details>

<details>
<summary><b>Technical notes · Builds 154–165</b></summary>

## 24 December 2026 · Builds 163–165

**165.** With both ray tracing helpers enabled, the driver recorded nonempty acceleration structures. All 49 reports together covered 72,808 draws with no recorded skips. Camera positions and run lengths differ.

**164.** The process had reached 12,091.47 MiB on its memory ledger. The available evidence does not identify the condition that triggered the breakpoint.

**163.** Build 164 retained the same executables and repeated the display check under its own build number.

The last task ledger sample in 165 was 12,254.05 MiB. The system termination report recorded 12,288 MiB. These readings were taken at different times. Both runs filled all 16 mixer slots during an interruption. Subsequent requests failed. Audio recovery remains open.

## 24 December 2026 · Builds 161 and 162

**Build 162 rendered the opening cutscene on iPad Pro M5. The car and city came into view, then the picture barely moved during a long loading stall.** The game ended with a guest exception. Lighting and missing objects are still visible problems. This build did not confirm player control.

Build 161 reached the storage checkpoint in 392.83 s. A dark rectangle covered part of the city view. iPadOS later stopped the app at its memory limit. The monitor saw 190,882 completed storage requests. File-backed memory and GPU allocations can overlap in the process totals.

The two completed operations lasted 180.65 s and 173.38 s. Their combined span was 181.01 s after accounting for overlap. They spent 2.28 ms reading data in total. Both wrote decompressed data directly to the destination. The same pairs of input and output sizes used a temporary buffer in build 161. Matching lengths alone cannot establish identical contents or a speedup. A guest exception ended the run. In the final recorded frame, three threads polled the same pending request. Its last recorded wait was 98.31 s. Whether it triggered the exception is still unknown.

All 118,193 inspected audio blocks matched immediately after copying into the ring buffer. The input already contained 24,837 repeated non-silent blocks. Audio quality remains unverified.

## 24 December 2026 · Build 160

On iPad Pro M5, **build 160 rendered the opening cutscene of GTA VI locally and reached the credits**. The character, car and building are visible. Two frame intervals by the car averaged **15.15 seconds per frame**. Lighting flickers and parts of the scene disappear when the camera moves. This build did not confirm player control.

- **Frames.** The game log recorded two frame intervals by the red car in 30.30 s. Capture timing gave 0.065–0.072 FPS. A separate sample without new pipeline compilation took 37.59 s for three intervals (about 0.080 FPS).
- **Graphics.** All 1,940 recorded compute skips occurred while binding an unavailable ray tracing acceleration structure. Before the scene began, the compiler rejected `Load4` in the position copy shader and VODKA disabled construction of those structures. A fix passed a standalone test but was disabled in the game run. Its effect on lighting remains unverified.
- **Audio.** RemoteIO opened at 48 kHz. After all 16 mixer slots filled, the log recorded 5,851 further registration failures. The source of the buzz at startup remains unknown.
- **Exit.** After the credits appeared, the game returned to the launcher with exception `0x80000003` in the game module. The cause and any connection to audio remain unknown.

## 24 December 2026 · Build 159

**Fast loading with WriteWatch restored.** On iPad Pro M5 the first sample after 4,200 timed operations came at 6.05 s, down from 146.27 s in build 157. The characters reached the car. An indoor shot followed the credits. Lighting still drops out on some frames. Inside the car, two visible changes took 32.68 s with no new guest pipeline requests. The submission thread spent 24.78 s waiting for command lists. iPadOS stopped the process at its memory limit. The last sample showed 122,073 completed storage requests, compared with 149,893 in reference build 157. Cache state and loading order varied.

The 26 skipped indirect compute calls cover the first heavy frame. Across 151 recorded reports we counted 1,608 such skips. We also found a shader compilation error during ray tracing setup. Two changes passed GPU checks on a Mac. Their effect on the iPad image and memory use remains untested.

Two consecutive frames by the car in build 159 involved about two million Wine memory checks. Timings can overlap across threads. In build 157, three threads kept polling the same queue during the 191.67 s DirectStorage stall. Neither later run reached that request.

In 39 heavy frame intervals across builds 157–159, the submitting thread spent 254.47 of 257.27 cumulative seconds waiting for command lists. With one or two background workers allowed, it picked up no lists itself. A scheduling change passed tests on the Mac. Its effect on iPad frame times is still unknown.

## 24 December 2026 · Build 158

**Faster loading, earlier memory limit.** The first frame sample after 4,200 timed storage operations arrived in 6.04 s, down from 146.27 s. The car scene still took about 15 seconds per frame. The game reached the city credits, then iPadOS stopped it at the process memory limit. The last sample showed 125,923 completed requests, down from 149,893 in build 157. Build 157 remains the reference for scene progress. Cache contents differed between runs.

## 24 December 2026 · Build 157 renders the street scene

**For the first time in our Madeira runs, a character and the street are visible together.** The camera moves to the driver. After the credits, two silhouettes appear against the sky. The iPad Pro M5 rendered all three views locally.

**About 14 seconds per frame (0.071 FPS)** in the sequence by the car. We matched four captures to the log across three consecutive intervals without new pipeline compilation. This build did not confirm player control.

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
| 160 | The cutscene reached the credits. CPU profiling showed waits in FEX. The game returned to the launcher with `0x80000003`. |

[Build notes](docs/BUILDS.md#madeira) · [What ready means](docs/MEASUREMENTS.md#madeira) · [Run data (CSV)](data/madeira.csv)

</details>

<details>
<summary><b>Archive · Early VODKA runs 136 and 139</b></summary>

## 23 December · The scene in builds 136 and 139

On **23 December 2026**, a physical iPad Pro M5 reached the opening cutscene of *Grand Theft Auto VI*. Two lines of dialogue appeared. The camera moved and the lighting changed. The iPad ran the game and rendered the frames locally, without a video stream from a PC, console or cloud service.

**The opening scene rendered only in part.** Characters and much of the environment are missing, bright areas are blown out, and individual frames can take seconds. We have yet to demonstrate free movement in the game world.

| Build 136 · First line of dialogue | Build 139 · A later camera angle |
| --- | --- |
| [![Build 136. A subtitle and palm trees are visible, but the foreground is mostly dark.](assets/captures/136-dialogue.webp)](assets/captures/136-dialogue.webp) | [![Build 139. The subtitle changes, with disconnected shapes above a dark foreground.](assets/captures/139-dialogue.webp)](assets/captures/139-dialogue.webp) |

*Select either frame for the full 2048 × 1411 capture. These are two separate runs at different points in the dialogue. The [gallery](docs/GALLERY.md) includes the earlier overexposed frames.*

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

### What happened after the cutscene?

- **136** ended after 104,753 completed requests. The OS recorded `MEMORY_HIGHWATER`. The largest sampled footprint was 12,257.72 MiB. The exact value at termination is unknown.
- **139** passed that checkpoint. Metal later failed to grow a graphics heap and a 32 MiB upload allocation failed. The game returned to the launcher. The available system logs did not establish a Jetsam termination for this run.


</details>

## How the experiment is put together

| Layer | Role |
| --- | --- |
| Playport on iPadOS | Hosts the process, presents the image and receives controller input. |
| Wine and FEX | Provide the Windows runtime environment and translate x86-64 CPU instructions for Arm. |
| VODKA | Handles the game-facing compatibility layer in the build 139 baseline. |
| DirectStorage and XMem | Stream assets and manage how memory pages are mapped and shared. |
| Graphics | Madeira translates D3D12 commands to Metal. In build 165 the driver built ray tracing acceleration structures. |

## Questions

**Can I install this on my iPad?**  
There is no public build or installation package. The results here cover a development setup on the M5.

**Does local execution mean the game was compiled for Arm?**  
Build 139 used FEX to translate x86-64 instructions on the device. A native Metal graphics path still leaves CPU translation in the picture.

**Can I compare these numbers with another device?**  
Please include the build, hardware, scene, cache state, number of displayed frames and memory metric. The [measurement notes](docs/MEASUREMENTS.md) explain why those details matter. If you open an issue, share only anonymized measurements. Keep game files, credentials, device identifiers and raw logs private.

---

LeonidaNext is an independent compatibility research project. It is unaffiliated with Rockstar Games or Take-Two Interactive. Game imagery appears in device captures to document rendering defects. All trademarks belong to their respective owners.
