[LeonidaNext](../README.md) · [По-русски](../README.ru.md) · [Build history](BUILDS.md) · [Gallery](GALLERY.md)

# Measurement notes · Методика замеров

These tables transcribe selected observations from the project’s runs. The CSV files contain summary values. Raw device logs are kept private. Unless a row says otherwise, a value describes one run on the test iPad Pro M5.

## Loading

We compared elapsed times at **65,485 completed DirectStorage requests**. This common point avoids matching records by line number when different counters are sampled at different rates.

| Build | Elapsed | Nearby process footprint |
| --- | ---: | ---: |
| 136 | 667.1 s | 8,868–8,965 MiB |
| 139 | 508.6 s | 8,838–8,928 MiB |

The difference is 667.1 − 508.6 = **158.5 seconds**. Dividing by 667.1 gives a **23.8%** reduction in elapsed time to this checkpoint. Request counts do not guarantee identical cache conditions or precisely the same set of assets. The two memory intervals overlap.

**По-русски.** Время сравнивается на общей отметке очереди. Диапазоны памяти взяты из соседних замеров. Разница относится к одному участку загрузки, а не ко всей игре.

[Download loading.csv](../data/loading.csv)

## Frames

| Build and window | Measurement | Interpretation |
| --- | --- | --- |
| 136 · 13,979 | 16.605 s between two calls to `Present` | 14.671 s in the deferred command-list counter. Work and waits overlap with other threads. A previously started pipeline finished within this frame. |
| 136 · 13,982 | 107.55 s pause | At least one thread was waiting for a pipeline during 96.30 s. The figure covers intervals with any waiter. |
| 139 · 13,777 | 933 direct mesh failures and 3,206 indirect mesh requests | Outcomes for the indirect requests were not established. Adding both counts would exaggerate confirmed failures. |
| 139 · 13,778–13,780 | 0.090 FPS and 74.5% in deferred command processing and waiting | Three partial frames with no new pipeline builds recorded. This is too short to estimate sustained performance. |
| 139 · 13,785 | 109.88 s frame | Pipeline waits appeared in 210 of 214 observations. A sample count does not directly measure seconds of blocking. |

**Why keep the overlay in the images?** It provides the rendering context as seen on the device. Its whole-number FPS readout can show zero for a slowly advancing scene. A single frame-time value on the overlay cannot describe an entire sequence.

**По-русски.** Вызов `Present`, завершение команд на GPU и фактический показ кадра на экране — три разных события. Кадры из разных запусков сопоставляем по сцене и ракурсу. Номер кадра имеет смысл только внутри своего запуска.

[Download scene.csv](../data/scene.csv)

## Memory

- **Process footprint** is the process charge reported by `phys_footprint`. One MiB is 1,048,576 bytes. A virtual address reservation alone does not show how much physical memory was used.
- **Headroom** is the operating system’s estimate of what the process can still allocate at the sampling instant. An earlier reading cannot guarantee that a later buffer allocation will succeed.
- **Guest graphics budget** is the game’s view of graphics memory. On a unified-memory device, adding the overlay’s RAM and VRAM figures can count some pages twice.

In build 136 the largest sampled footprint was 12,257.72 MiB. Subtracting this from the 12,288 MiB reference limit gives 30.28 MiB. The lowest directly sampled headroom was 37.14 MiB. The two values come from different observations. Neither measures the instant of termination.

In build 139 the sample at 91,645 completions was 11,051.3 MiB. Comparing this one sample to the peak of 136 would overstate the evidence for a memory improvement.

**По-русски.** Замер запаса на одной стадии нельзя переносить на момент следующего выделения памяти. Причину отказа буфера на 32 МиБ нужно устанавливать по данным непосредственно до и после запроса.

## Next run

For the next graphics comparison, record the following together.

| Record | Reason |
| --- | --- |
| Build, renderer, device, resolution, texture quality and cache state | Make differences between runs visible. |
| Dialogue cue, camera angle and an unedited frame | Check that the same surfaces and characters are visible. |
| Direct and indirect mesh outcomes with pipeline status | Identify which work actually reached the GPU. |
| CPU submission, GPU completion and display timestamps | Separate command preparation, GPU execution and display pacing. |
| Footprint and headroom around allocations | Identify short-lived peaks and allocation failures. |
| Dropped, repeated, blank and incomplete frames | Report them alongside timings so missing work cannot masquerade as a speedup. |

Отдельно сохраняем исходные интервалы показа и причины пропусков. Для сравнения нужны одинаковый участок диалога, близкие настройки и явно указанное состояние кэша.
