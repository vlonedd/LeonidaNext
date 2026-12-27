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
| 139 · 13,777 | 933 direct mesh failures and 3,218 skipped indirect commands | A later review attributed 3,206 indirect skips to missing mesh support. The other 12 had a different cause. |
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

<a id="madeira"></a>

## Madeira · 24 December 2026

| Build | Process footprint near 65,485 requests | First heavy batch of deferred compute requests | Run outcome |
| --- | ---: | --- | --- |
| 139 | 8,872.88 MiB at 65,584 | No matched sample | Partial scenery |
| 154 | 8,511.19 MiB at 65,586 | 201 failed out of 654 | Text over black, then Jetsam |
| 155 | 8,404.47 MiB at first crossing | 680 ready out of 680 | Game watchdog before first confirmed 3D frame |
| 157 | 8,398.09 MiB at 65,585 | All 680 requests from 155 became ready across multiple frames | Street, dialogue and credits, then Jetsam |
| 158 | 8,697.40 MiB at 65,559 | 679 requests on the first heavy frame, all 680 from 155 ready across the run | City credits, then process memory limit |

**Matching requests.** We matched pipeline descriptions by content across builds. All 201 requests rejected in the 154 batch were ready in 155. These 201 are part of the 680. Madeira may compile a native pipeline later, so this count alone cannot show whether a dispatch ran or a pixel changed.

**Skipped commands.** Frame 16,015 in 154 recorded 641 skipped indirect compute commands. Of these, 615 lacked a ready pipeline. The remaining 26 are unresolved. One pipeline can serve many commands. Build 155 stopped before finishing the corresponding work. Build 157 completed it.

**Timing and memory.** The roughly 30 presentations per second in 154 came from loading artwork. The dialogue captures lack reliable display timestamps. The 12,288 MiB peak in 154 and 11,068 MiB in 155 describe runs that ended at different stages. The 106.72 MiB difference near the loading checkpoint predates the memory changes in 156.

**Как читать сравнение.** У 155 на близкой отметке загрузки процесс занимал на 106,72 МиБ меньше, чем у 154. Изменения памяти 156 в этих запусках ещё не участвовали. Пики сравнивать напрямую нельзя, поскольку 155 завершилась раньше по ходу сцены. Около 30 показов в секунду в 154 относятся к иллюстрации загрузки. У кадров с репликами нет надёжных меток показа.

На кадре 16 015 сборки 154 мы насчитали 641 пропуск косвенных команд compute. В 615 случаях отсутствовал готовый конвейер. Ещё 26 случаев требуют проверки. В 155 статус `ready` получили все 680 запросов первой тяжёлой серии, в том числе 201 ранее отклонённый запрос. Один конвейер может обслуживать много команд. В 155 этот кадр не завершился.

### 157 · Standalone pipeline replay / Автономная проверка конвейеров

The M5 built 13 pipelines from saved requests with the game closed. We counted one completed Metal object per request, even when two log channels reported the same completion. The replay timer includes input validation and setup. Each call timer includes work outside the driver. Neither timer measures GPU execution. No cache reset was performed for this test.

На M5 проверили 13 сохранённых запросов без запуска игры. Запись о готовом объекте Metal в двух каналах журнала учитывали один раз. Общее время включает проверку входных данных и подготовку. Отдельные вызовы включают работу за пределами драйвера. Эти интервалы нельзя складывать или использовать для оценки FPS. Перед пробой кэш не очищали.

| Measurement / Измерение | M5 |
| --- | ---: |
| Replay including validation / Повтор с проверкой входов | 37.460 s |
| Input validation / Проверка входов | 90.29 ms |
| Compute · mesh · vertex | 9 · 2 · 2 |
| Matched failures from 154 / Проверенные отказы 154 | 8 of 201 |
| Last compute request from 155 / Последний запрос compute из 155 | 2.619 s |
| Longest create call / Самый долгий вызов создания | 9.546 s |

### 157 · Game run / Игровой запуск

The game reached the first comparable frame after the stall in 155. All 201 previously rejected compute requests reached `ready`. Skipped indirect compute commands fell from **641 to 26**. The log recorded no skips for missing pipelines. The remaining 26 involve command setup or dispatch. The [street capture](GALLERY.md#07--street) documents the visual result separately. We cannot tie individual objects to specific commands from these counters.

В игре статус `ready` получил каждый из 201 ранее отклонённого запроса. На первом сопоставимом кадре число пропусков сократилось **с 641 до 26**. Все 615 пропусков из-за отсутствия готового конвейера исчезли. В оставшихся 26 случаях проверяем подготовку и отправку команд. По счётчикам нельзя определить, какие команды отвечали за отдельные объекты на [кадре с улицей](GALLERY.md#07--street).

**Cutscene timing.** Four captures matched to the run log showed changes outside the performance overlay, subtitles and touch controls. Three consecutive intervals without new pipeline compilation averaged about 14 seconds per frame (0.071 FPS). Metal returned zero presentation timestamps for these frames, so this estimate uses the capture sequence and log. Build 139 showed less geometry. The two short samples cannot isolate a speed change. At the opening credits the peak footprint so far was 11,219 MiB.

**Скорость катсцены.** Сверили четыре снимка с журналом и подтвердили изменение изображения за пределами счётчика, субтитров и кнопок. На трёх последовательных интервалах без новых компиляций получилось около 14 секунд на кадр (0,071 FPS). Метки показа Metal были нулевыми, поэтому оценка опирается на снимки и журнал. В 139 было видно меньше геометрии. По этим коротким отрезкам нельзя судить об изменении скорости при одинаковой нагрузке. К вступительным титрам пик памяти достиг 11 219 МиБ.

[Download madeira.csv / Скачать замеры](../data/madeira.csv)

### 157 · Timing and memory at exit / Время кадра и память к завершению

From frame 14,779 to 14,782, the guest reported three intervals of 14.185512, 14.581462 and 13.279538 s. The total was 42.046512 s. Four foreground captures showed changes in 2,908, 3,357 and 3,930 of 14,229 sampled points in the scene. We required a difference of at least eight levels in one color channel. The times between capture requests and responses put the sampled rate between 0.0708 and 0.0751 changes per second. There was no reliable display clock for this sequence.

The command-list prefix stage accounted for 22.73 s across those intervals and submission preparation for 15.51 s. Work can overlap other threads. These measurements do not isolate GPU execution. DirectStorage request 144,874 separately spent 191.663 s in decompression for 17 MiB of output. Source reading took 1.79 ms. Frames continued during that request.

The 11,219 MiB figure refers to the first credits checkpoint. The highest recorded process footprint later reached 12,270.44 MiB. The smallest sampled headroom was 39.87 MiB. The two extrema come from separate counters. Neither gives the exact amount in use at termination. The last periodic driver report recorded 81,380 encoded mesh commands and zero skips in its two mesh checks. It does not count all visible objects.

От кадра 14 779 до 14 782 три интервала заняли 42,046512 с. На сетке из 14 229 точек вне интерфейса и субтитров последовательно изменились 2 908, 3 357 и 3 930 точек. Для зачёта требовалось изменение хотя бы одного канала на восемь уровней. На получение готовой части командных списков пришлось 22,73 с, на подготовку отправки — 15,51 с. Работа других потоков может перекрываться с этими интервалами.

У запроса DirectStorage 144 874 чтение заняло 1,79 мс, распаковка 17 МиБ — 191,663 с. В это время игра продолжала формировать кадры. После первых титров максимум учёта процесса вырос до 12 270,44 МиБ. Минимальный измеренный запас равен 39,87 МиБ. Это разные показатели, точного замера в момент завершения нет. В последней сводке драйвера зафиксированы 81 380 закодированных mesh-команд без пропусков по двум проверкам mesh. Корректность каждого объекта требует отдельной проверки.

### 158 · Loading, cutscene and memory / Загрузка, катсцена и память

| iPad Pro M5 | 157 | 158 |
| --- | ---: | ---: |
| Initial storage cache, MiB | 7,035 | 8,243 |
| First nonzero guest frame sample, s | 146.270 | 6.044 |
| Time at first sample past 65,485 retired, s | 701.852 | 426.996 |
| Retired at that sample | 65,585 | 65,559 |
| Car scene, three guest intervals, s | 42.047 | 43.810 |
| Visible changes per second from capture timing | 0.0708–0.0750 | 0.0679–0.0701 |
| Command list prefix, s | 22.727 | 22.770 |
| Within prefix, waiting for list changes, s | 22.393 | 22.370 |
| Submission preparation, s | 15.510 | 17.279 |
| Nearby process CPU time across threads, s | 200.09 | 215.05 |
| Duration of process counter window, s | 42.445 | 43.689 |
| GPU durations summed across nearby completions, s | 0.401 | 0.448 |
| First comparable frame, indirect compute skips | 26 | 26 |
| Highest recorded process ledger peak, MiB | 12,270.44 | 12,223.73 |
| Lowest sampled headroom, MiB | 39.87 | 181.16 |
| Last observed completed storage requests | 149,893 | 125,923 |

The first samples had the same 275,150,733 output bytes across 4,200 timed operations. The queue head was 4,206 in both runs. File backing of the watched window was disabled in 158. Copy time summed across workers fell from 562.55 s to 0.33 s. Cache contents and capture timing also differed. Both runs ended at the process memory limit. Build 158 stopped before the 17 MiB request seen in 157. Its lower recorded peak cannot establish memory savings.

Four consecutive screen captures per run showed changes outside the interface. No guest pipeline work was recorded in those three intervals. The CPU counters cover the entire process. GPU durations can overlap and the counts cover 81 and 87 buffer completions. Neither measure can be added to frame time. The car sequences used different worker limits and contain different draws.

В первых замерах совпали объём вывода 275 150 733 байта, число операций с замерами времени 4 200 и номер головы очереди 4 206. В 158 отключили файловое размещение области с отслеживанием записи. Суммарное время копирования по потокам упало с 562,55 до 0,33 с. Отличались также состояние кэша и моменты замеров. Оба запуска завершились по лимиту памяти процесса. В 158 до запроса на 17 МиБ из 157 не дошли. Экономия памяти по разнице пиков не доказана.

В каждой серии на четырёх последовательных снимках менялись области за пределами интерфейса. За три интервала гостевой журнал не зарегистрировал работы компилятора конвейеров. Счётчики CPU относятся ко всему процессу. Времена GPU могут перекрываться, измерения охватили 81 и 87 завершений командных буферов. Складывать эти значения со временем кадра нельзя. В эпизодах у автомобиля отличались ограничения числа рабочих потоков и наборы команд.

### 159 · Command timing / Время обработки команд

| iPad Pro M5 | 157 | 158 | 159 |
|---|---:|---:|---:|
| Timed initial output, bytes | 275,150,733 | 275,150,733 | 275,150,733 |
| Time to queue head 4,206, s | 146.270 | 6.044 | 6.046 |
| Process footprint near 65,485 completions, MiB | 8,398.09 | 8,697.40 | 8,425.08 |
| Near 90,000 completions, MiB | 10,291.30 | 10,349.94 | 10,304.44 |
| Near 107,000 completions, MiB | 10,943.38 | 11,699.72 | 11,195.09 |
| Indirect compute skips on first heavy frame | 26 | 26 | 26 |
| Last sampled completions | 149,893 | 125,923 | 122,073 |
| Peak footprint in task ledger, MiB | 12,270.44 | 12,223.73 | 12,148.58 |
| Minimum sampled headroom, MiB | 39.87 | 181.16 | 266.11 |

Build 159 restored file backing for the watched window and changed the order of writes within pages. In the first sample, 3,676 transfers took that path. The 17 MiB job from 157 did not recur. The lower recorded peak does not establish a saving. All three runs hit the process memory limit at different stages.

В 159 вернули файловое размещение окна WriteWatch и изменили порядок записи внутри страниц. В первом срезе этим путём прошли 3 676 переносов. Запрос на 17 МиБ из 157 не повторился. Меньший зарегистрированный пик не доказывает экономию. Все три запуска достигли лимита памяти на разных стадиях.

| 159 · Two intervals per sample | Street 12675–12677 | Car 12678–12680 |
|---|---:|---:|
| Guest time, s | 29.469 | 32.677 |
| USB observation range, FPS | 0.0662–0.0696 | 0.0596–0.0620 |
| Command list prefix, s | 15.948 | 25.253 |
| Submission preparation, s | 10.186 | 5.135 |
| Process CPU across threads, s | 146.086 | 159.844 |
| Sum of completed GPU spans, ms | 238.05 | 249.00 |

Each row of measurements uses three distinct captures and two guest intervals free of recorded pipeline work. CPU deltas cover all threads between native encoding boundaries. GPU intervals can overlap. Short samples cover different camera angles. Of 5,944 recorded device interface queries, none requested the Madeira unified memory interface. There were no alias calls. One 174 MiB upload used the same storage at the Metal boundary.

Для каждого замера проверили три разных снимка и два интервала без зарегистрированной работы над конвейерами. Время CPU охватывает все потоки между соседними отметками кодирования. Интервалы GPU могут перекрываться. У коротких выборок разные ракурсы. Среди 5 944 запросов интерфейсов устройства нет запроса объединённой памяти Madeira. Вызовов создания таких отображений нет. Один буфер загрузки на 174 МиБ использовал ту же память на границе Metal.

### 154–159 · Indirect compute skips / Пропуски косвенных вызовов compute

| Build | Reports | Skips on first heavy frame | Skips across reports | Reports without recorded PSO activity | Skips in that subset |
| --- | ---: | ---: | ---: | ---: | ---: |
| 154 | 185 | 641 | 18,883 | 52 | 6,547 |
| 157 | 220 | 26 | 2,661 | 87 | 1,853 |
| 158 | 152 | 26 | 1,102 | 39 | 586 |
| 159 | 151 | 26 | 1,608 | 41 | 870 |

Each row covers a different length of gameplay. The subset requires consecutive frame and report numbers with no recorded pipeline work at either boundary and no starts, completions, failures or waits in the interval. Build 154 attributed 17,297 skips to pipeline creation failure. That reason disappeared from these reports in 157–159. In 157 the guest also skipped one mesh call before it reached the driver. Both driver checks still counted zero mesh skips.

All four runs logged a compiler error in the copy shader used to prepare ray tracing data. In 157–159 the first indirect compute warning followed the resource binding warning by 429, 451 and 5,134 microseconds respectively. Timing alone cannot tell us how many skips share this cause. On a Mac mini M4, replacing two unsupported operations produced six Metal pipelines. Eight readbacks across two test paths matched the reference. An independent triangle test also passed. Game performance, memory and lighting on M5 still need a device run.

У каждой сборки своя длительность наблюдения. Столбцы показывают число отчётов, пропуски на первом тяжёлом кадре и во всей серии, затем число отчётов без зарегистрированной работы с конвейерами и пропуски в этой выборке. Для неё требуются соседние номера кадров и отчётов, пустые границы интервала по PSO и отсутствие запусков, завершений, ошибок и ожиданий внутри него. В 154 на отказ создания конвейера пришлось 17 297 пропусков. В 157–159 эта причина исчезла из отчётов. В 157 один вызов mesh был пропущен до передачи драйверу. Обе проверки в самом драйвере по-прежнему показывают ноль пропусков mesh.

Во всех четырёх запусках компилятор отклонил шейдер копирования данных для трассировки лучей. В 157–159 первое предупреждение о пропуске compute следовало за ошибкой привязки ресурса через 429, 451 и 5 134 мкс соответственно. По времени нельзя установить число связанных пропусков. На Mac mini M4 после замены двух неподдерживаемых операций создались шесть конвейеров Metal. Восемь чтений с GPU на двух путях совпали с эталоном. Отдельная проверка пересечения луча с треугольником тоже прошла. Влияние на скорость, память и освещение в игре проверим на M5.

### 157 and 159 · Memory access during stalls / Обращения к памяти во время задержек

Build 159, two consecutive intervals with visible changes by the car. The lower and upper bounds use the nearest counter readings inside and outside each interval. These samples cover checks of the low address range in Wine. Durations can overlap across threads. The two frames differ in content, so the data do not isolate the effect of changing the worker count.

В 159 видны два последовательных изменения сцены у автомобиля. Нижнюю и верхнюю границы дали ближайшие замеры внутри и снаружи каждого интервала. Учтены проверки нижнего диапазона адресов в Wine. Длительности на разных потоках могут пересекаться. Содержимое кадров различается, поэтому по этой паре нельзя выбрать число рабочих потоков.

| Ending frame / Конечный кадр | Command-list prefix / Префикс, s | Low-range checks / Проверки | Sum of check durations / Сумма длительностей, s |
| --- | ---: | ---: | ---: |
| 12679 | 11.822 | 1,024,000–1,032,192 | 1.242–1.705 |
| 12680 | 13.431 | 987,136–995,328 | 0.679–1.111 |

In build 157, DirectStorage request 144,874 took 191.666 s for a 17 MiB output. The input read took 1.79 ms. Decompression included writing the destination. The output exceeded the 16 MiB fast-path limit. Three threads logged 374 polls with the same request at the front of the queue. In 94 of 95 observations it was the only active request. After excluding both neighboring large transfers and an extra observation interval on each side, 1,276 sampled stores advanced in address order across 14.82 MiB. Samples omit the thread ID and exact destination base. This pattern is consistent with repeated handling of writes, but cannot establish a cost for each individual write. No replay of this request on M5 has yet measured a speedup.

В 157 запрос DirectStorage 144 874 с выходом 17 МиБ занял 191,666 с. На чтение входа ушло 1,79 мс. Время распаковки включает запись результата. Размер превышал предел быстрого пути 16 МиБ. Три потока 374 раза опросили очередь с одним и тем же первым запросом. В 94 из 95 наблюдений он был единственным активным. Исключили две соседние крупные передачи и ещё по одному интервалу с каждой стороны. Осталось 1 276 выборочных записей по возраставшим адресам на протяжении 14,82 МиБ. В выборках нет номера потока и точного начала буфера. Картина согласуется с повторной обработкой записей, но по ней нельзя установить стоимость каждой операции. Ускорение этого запроса на M5 пока не измерено.

### 157–159 · When the submission thread can help / Когда поток отправки может взять список

The queue starts with four background workers. A per-frame limit can reduce the number allowed to translate command lists. In the default shortest-list path, the submitting thread checked how many workers were alive before helping. The background workers obeyed the lower limit. That can leave the submitter waiting even when it could translate a queued list.

Пул запускает четыре фоновых потока. В каждом кадре лимит одновременного перевода может снижаться. При выборе самого короткого списка отправитель ждал занятости всех живых работников. Фоновые потоки уже учитывали меньший лимит кадра. В таком состоянии отправитель мог продолжать ждать даже при наличии подходящего списка.

| Build / Сборка | Limit / Лимит | Intervals / Интервалы | Pending / Не завершено | Taken by submitter / Взято отправителем | Prefix, s / Префикс, с | Wait, s / Ожидание, с |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 157 | 1 | 11 | 1,420 | 0 | 77.436 | 76.627 |
| 157 | 2 | 12 | 1,016 | 0 | 65.920 | 65.690 |
| 157 | 4 | 8 | 300 | 239 | 44.676 | 37.935 |
| 158 | 1 | 6 | 796 | 0 | 39.683 | 39.073 |
| 158 | 2 | 5 | 425 | 0 | 34.208 | 33.684 |
| 158 | 4 | 4 | 96 | 67 | 17.709 | 15.800 |
| 159 | 1 | 2 | 267 | 0 | 14.214 | 14.209 |
| 159 | 2 | 3 | 321 | 0 | 25.803 | 25.187 |
| 159 | 4 | 4 | 111 | 84 | 24.364 | 9.303 |

iPad Pro M5. Consecutive intervals with an unchanged limit, at least 120 recorded draws, pending work and no recorded pipeline activity. Wait is included in prefix time. The totals sum submissions, which can overlap or cross a frame boundary. Pending includes lists already in progress. The samples do not show how many lists were available at each check. Workloads vary across rows. This comparison cannot predict an FPS gain or determine the best worker count.

На iPad Pro M5 отобраны последовательные интервалы с неизменным лимитом, как минимум 120 зарегистрированными отрисовками, незавершёнными списками и без зарегистрированной активности конвейеров. Ожидание входит во время получения префикса. Отправки могут пересекаться и переходить через границу кадра. Часть незавершённых списков уже обрабатывалась. Сколько из них в момент проверки можно было взять из очереди, неизвестно. Нагрузка различалась. По этой таблице нельзя предсказать прирост FPS или выбрать лучшее число потоков.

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

### 160–162 · iPad Pro M5

First sample at or above 65,485 completed DirectStorage requests. Peak values here use frequent process samples. The task high-water mark is reported separately. Cache state, camera angles and run length varied.

Берём первый замер после 65 485 завершённых запросов DirectStorage. Пик в таблице получен по частой выборке памяти процесса. Максимум из системного учёта задачи приведён отдельно. Состояние кэша, ракурсы и длительность запусков различались.

| Build | First count | Time, s | Footprint, MiB | Last count | Peak sample, MiB | Ledger peak, MiB | FEX changes |
|---|---:|---:|---:|---:|---:|---:|---:|
| 160 | 65,564 | 420.09 | 8,329.76 | 157,381 | 11,556.77 | 11,716.30 | 218 |
| 161 | 65,488 | 392.83 | 8,389.00 | 190,882 | 12,230.94 | 12,293.84 | 212 |
| 162 | 65,490 | 401.10 | 8,418.92 | 158,367 | 11,905.81 | 11,975.47 | 211 |

| Build | Logged rows | Draws | Indirect compute skips | Mesh skips | Direct failures |
|---|---:|---:|---:|---:|---:|
| 160 | 157 | 124,278 | 1,940 | 0 | 0 |
| 161 | 131 | 169,432 | 4,120 | 0 | 1 |
| 162 | 151 | 180,132 | 5,223 | 0 | 0 |

The table covers short samples with consecutive visible changes. No new pipeline work appeared in the guest records in these intervals. The views differ, so the rates describe those shots only. Each sample uses a host log, a guest log and timestamped foreground captures. GPU intervals may overlap. Draw counts alone cannot establish image quality.

В таблице представлены короткие серии последовательных изменений изображения. В этих интервалах журнал гостя не зарегистрировал новой работы с конвейерами. Мы сверили время снимков активного приложения с журналами процесса и игры. Ракурсы различаются. Интервалы GPU могут перекрываться. По числу отрисовок нельзя судить о качестве изображения.

| Build · shot | Frame range | Changes | Observed rate, Hz | Wall, s | Command prefix, s | GPU spans, ms |
|---|---|---:|---:|---:|---:|---:|
| 160 · car / машина | 13261–13263 | 2 | 0.065–0.072 | 30.303 | 22.411 | 299 |
| 161 · city / город | 12259–12262 | 3 | 0.134–0.141 | 21.502 | 14.671 | 321 |
| 162 · palms / пальмы | 12827–12829 | 2 | 0.134–0.143 | 14.317 | 12.272 | 167 |
| 162 · skyline / панорама | 12834–12836 | 2 | 0.212–0.230 | 9.215 | 8.242 | 168 |

The later sequence from 12885 to 12898 failed the visual change threshold. All 13 intervals were excluded. In 162 two completed requests accounted for most of the recorded service time. A third was still active when the game returned to the launcher.

В более поздней серии 12885–12898 изменения изображения оставались ниже порога. Все 13 интервалов исключены. В 162 на два завершённых запроса пришлось больше половины зарегистрированного времени обслуживания. Третий ещё выполнялся при возврате в лаунчер.

The two completed operations lasted 180.65 s and 173.38 s. Their combined span was 181.01 s after accounting for overlap. They spent 2.28 ms reading data in total. Both wrote decompressed data directly to the destination. The same pairs of input and output sizes used a temporary buffer in build 161. Matching lengths alone cannot establish identical contents or a speedup.

Две операции заняли 180,65 и 173,38 с. С учётом перекрытия прошло 181,01 с. Суммарно на чтение ушло 2,28 мс. Обе операции распаковывали данные сразу в память назначения. В 161 для тех же пар размеров входа и выхода использовался временный буфер. Совпадение размеров не доказывает идентичность данных или ускорение.

### 164–165 · iPad Pro M5

The checkpoint is the first sample at or above 65,485 completed DirectStorage requests. The peak covers the sampled run. We compared the first 23 recorded frames with at least 120 draws each. They contained 73,295 draws in 164 and 72,531 in 165.

Отметка соответствует первому замеру после 65 485 завершённых запросов DirectStorage. Пик взят за весь период наблюдения. Для сравнения взяли первые 23 кадра со 120 и более отрисовками в каждом. В 164 таких отрисовок было 73 295, в 165 — 72 531.

| Build | First count | Time, s | Footprint, MiB | Last count | Peak budget sample, MiB | Ledger peak, MiB | FEX changes |
|---|---:|---:|---:|---:|---:|---:|---:|
| 164 | 65,623 | 366.81 | 8,383.23 | 156,291 | 12,047.20 | 12,091.47 | 214 |
| 165 | 65,495 | 418.58 | 8,956.72 | 109,645 | 12,221.67 | 12,254.05 | 164 |

| Build | All logged rows | Draws | Indirect compute skips | Mesh skips | Direct failures | Compute skips in 23 frames |
|---|---:|---:|---:|---:|---:|---:|
| 164 | 107 | 140,915 | 2,700 | 0 | 0 | 479 |
| 165 | 49 | 72,808 | 0 | 0 | 0 | 0 |

The last task ledger sample in 165 was 12,254.05 MiB. The system termination report recorded 12,288 MiB. These readings were taken at different times.

В 165 последний замер пика памяти задачи показал 12 254,05 МиБ. В момент завершения система зафиксировала 12 288 МиБ. Замеры сделаны в разное время.

#### First sample after 100,000 completions / Первый замер после 100 000 запросов

| Build | First count | Elapsed, s | Nearby footprint, MiB |
|---|---:|---:|---:|
| 139 | 100,725 | 1,167.10 | 11,574.44 |
| 164 | 100,697 | 849.52 | 10,902.58 |
| 165 | 100,350 | 1,006.79 | 11,846.72 |

At this checkpoint 165 took 157.27 s longer than 164 and used 944.14 MiB more. Request counts identify a loading stage. They do not guarantee identical content.

На этой отметке 165 понадобилось на 157,27 с больше, чем 164. Расход памяти вырос на 944,14 МиБ. Число запросов указывает на стадию загрузки. Состав данных мог отличаться.

#### Visible changes / Видимые смены кадра

In windows without recorded pipeline work, eight changes in 164 took 37.78 s and three in 165 took 24.70 s. These give 0.212 and 0.121 frames/s on the guest clock. Different shots and sample sizes prevent attributing the difference to lighting.

На участках без зарегистрированной работы с конвейерами восемь смен кадра в 164 заняли 37,78 с, три в 165 — 24,70 с. По времени игры это 0,212 и 0,121 кадра/с. Разные ракурсы и объём выборки не позволяют приписать разницу освещению.

| Build | Intervals | Guest time, s | Command list prefix, s | Inline work inside prefix, s | Submit preparation, s | GPU duration sum, s |
|---|---:|---:|---:|---:|---:|---:|
| 164 | 8 | 37.784 | 31.819 | 20.577 | 3.914 | 0.772 |
| 165 | 3 | 24.699 | 19.827 | 16.409 | 3.899 | 0.718 |

The CSV lists the individual intervals confirmed by screen captures. Two changes around a white frame and missing geometry are excluded from the 165 timing. GPU spans can overlap and cannot be added to CPU time.

В CSV перечислены отдельные интервалы, проверенные по экрану. Из оценки 165 исключены два интервала с пересветом и исчезновением геометрии. Отрезки работы GPU могут перекрываться. Их нельзя складывать со временем CPU.

Both runs filled all 16 mixer slots during an interruption. Subsequent requests failed. Audio recovery remains open.

В обоих запусках во время приостановки звука заполнились все 16 слотов микшера. Следующие запросы получили отказ. Восстановление вывода звука ещё предстоит проверить.

### 166 · Three visible changes / Три смены изображения

| M5 · three intervals / три интервала | 165 | 166 |
|---|---:|---:|
| Guest time / Время по журналу, s | 24.699 | 26.330 |
| Getting lists ready / Получение списков, s | 19.827 | 20.404 |
| Calling thread within that step / Из них работа вызывающего потока, s | 16.409 | 15.830 |
| Submission preparation / Подготовка отправки, s | 3.899 | 5.168 |
| Sum of GPU spans / Сумма интервалов GPU, s | 0.718 | 0.532 |
| Draws / Отрисовки | 7,598 | 8,812 |
| Recorded skips / Зарегистрированные пропуски | 0 | 0 |
| Guest rate / Частота по журналу, FPS | 0.12146 | 0.11394 |
| Task high-water mark over the run / Максимум памяти за запуск, MiB | 12,254.05 | 12,275.30 |

Frames 12156–12159 in 166 had no recorded pipeline work. Independent USB captures put the visible rate between 0.11423 and 0.11714 Hz. We excluded 12169–12170 because the clocks disagreed, and the final panorama because pipelines were active and objects disappeared. CPU work on multiple threads and GPU intervals can overlap. The sample cannot establish a sustained frame rate, GPU limit or a speed change caused by the smaller position pool.

The first 23 frames with 120 or more draws contained 75,345 draws in 166 with no recorded compute skips. Across the log, 62 reports contained 96,554 draws. The first observation above 65,485 storage completions came at 388.92 s with 65,552 completions and 8,824.98 MiB of process footprint. The peak frequent sample was 12,213.20 MiB. System logs indicate a per-process memory termination. We have no matching standalone termination report for this run.

В 166 между кадрами 12156 и 12159 работа с конвейерами не зарегистрирована. Независимые снимки по USB дают 0,11423–0,11714 Гц. Участок 12169–12170 исключён из-за расхождения по времени. На финальной панораме шла работа с конвейерами и пропадали объекты. Время разных потоков CPU и интервалы GPU могут перекрываться. По трём переходам нельзя оценить длительный FPS, предел GPU или влияние уменьшенного пула координат на скорость.

В первых 23 кадрах со 120 и более отрисовками было 75 345 отрисовок без зарегистрированных пропусков compute. Всего 62 отчёта содержат 96 554 отрисовки. Первая отметка после 65 485 запросов получена за 388,92 с при 65 552 завершениях и 8 824,98 МиБ памяти процесса. Максимум частых замеров составил 12 213,20 МиБ. Системные журналы указывают на завершение по лимиту процесса. Отдельного итогового отчёта о завершении для этого запуска нет.

## 167 · Three visible changes / Три смены кадра

| M5 | 166 | 167 |
|---|---:|---:|
| Guest intervals, s / Интервалы игры, с | 26.330 | 20.559 |
| Command lists, s / Получение списков, с | 20.404 | 10.326 |
| Caller processing within lists, s / Работа вызывающего потока внутри получения, с | 15.830 | 4.764 |
| Submission preparation, s / Подготовка отправки, с | 5.168 | 7.507 |
| Sum of GPU spans, s / Сумма интервалов GPU, с | 0.532 | 0.622 |
| Draws / Отрисовки | 8,812 | 6,833 |
| Recorded skips / Зарегистрированные пропуски | 0 | 0 |

In 167, intervals ending at 13191–13193 took 8.716, 7.455 and 4.388 seconds. The mean was 6.853 seconds. Captures confirmed changes at 0.13881–0.14762 FPS. There was no recorded pipeline work in this sample. Two individual clock comparisons exceeded the tolerance. The aggregate met it, so GPU figures apply only to the group. Spans can overlap.

В 167 интервалы до кадров 13191–13193 заняли 8,716, 7,455 и 4,388 с. Среднее составило 6,853 с. Снимки подтвердили 0,13881–0,14762 FPS. В этом отрезке работа с конвейерами не зарегистрирована. У двух границ расхождение часов вышло за допуск. По всей группе допуск соблюдён, поэтому время GPU приведено только для трёх интервалов вместе. Интервалы могут пересекаться.

A separate comparison used matching worker limits and 8,812 vs 9,230 draws. The sampled low-memory handler range fell from 3.154–3.162 million in 166 to 1.597–1.606 million in 167. Only 167 counted full descriptor reads. These handler totals include other accesses.

Для отдельного сравнения с одинаковыми пределами числа переводчиков взяли 8 812 и 9 230 отрисовок. По меткам обработчика низкого окна количество обращений снизилось с 3,154–3,162 млн в 166 до 1,597–1,606 млн в 167. Счётчик полных чтений дескриптора был только в 167. В окно входят и другие обращения.

## 168 · Car sequence / Серия у автомобиля

| M5 | 167 | 168 |
|---|---:|---:|
| Visible changes / Смены кадра | 3 | 4 |
| Guest duration, s / Время игры, с | 20.559 | 36.435 |
| Mean interval, s / Среднее на кадр, с | 6.853 | 9.109 |
| Screen capture bounds, FPS / Границы по снимкам | 0.139–0.148 | 0.109–0.112 |
| Getting lists, s / Получение списков, с | 10.326 | 7.912 |
| Caller work within lists, s / Работа вызывающего внутри получения, с | 4.764 | 5.427 |
| Submission preparation, s / Подготовка отправки, с | 7.507 | 11.753 |
| GPU spans, s / Сумма интервалов GPU, с | 0.622 | 0.846 |
| Draws / Отрисовки | 6,833 | 12,359 |
| Recorded skips / Пропуски в журнале | 0 | 0 |
| Peak memory, MiB / Пик памяти, МиБ | 12,039.52 | 12,147.41 |

Times cover the whole sample except the mean. GPU work may overlap. Memory covers each full run. The game log showed no new pipeline work in either sample. Neither sample establishes sustained FPS. For equal scene steps 11–13, submission preparation took 5.168 s in 166 and 4.533 s in 167. The 7.507 s in 167 came from later steps 21–23. At these later steps in 168, upload block assembly occupied 5.833 s across 30 calls. Different workloads prevent isolating a single change.

Время приведено за всю серию, кроме среднего. Работа GPU может перекрываться. Пик памяти измерен за весь запуск. В обеих сериях игра не зарегистрировала новой работы с конвейерами. Устойчивую частоту пока не подтвердили. На одинаковых шагах 11–13 подготовка отправки заняла 5,168 с в 166 и 4,533 с в 167. Время 7,507 с в 167 относится к более поздним шагам 21–23. На тех же поздних шагах в 168 сборка блоков для загрузки заняла 5,833 с за 30 вызовов. Разная нагрузка не позволяет выделить эффект одного изменения.

## 169 · Opening cutscene on M5 / Первая катсцена на M5

| Metric / Показатель | 168 | 169 |
| --- | ---: | ---: |
| Visible changes / Смены кадра | 4 | 5 |
| Interval series / Серия, s | 36.435 | 39.705 |
| Frame rate from visible samples / По снимкам, FPS | 0.1091–0.1122 | 0.1228–0.1302 |
| Mean interval / Среднее, s | 9.11 | 7.94 |
| Command lists / Списки команд, s | 7.912 | 18.886 |
| Within lists, caller / Внутри списков, вызывающий поток, s | 5.427 | 13.201 |
| Submission preparation / Подготовка отправки, s | 11.753 | 9.089 |
| GPU spans / Сумма интервалов GPU, s | 0.846 | 1.160 |
| Draws / Отрисовки | 12,359 | 11,275 |
| Skips / Пропуски | 0 | 0 |
| Process peak / Пик памяти процесса, MiB | 12,147.41 | 11,996.78 |

Frames 14129–14134 changed visibly without new guest pipeline work. Guest timing gives 0.12593 FPS. The GPU spans may overlap. Both samples have different camera angles and workloads. The process peak covers the full run. At steps 11–13 the preparation time was 3.054 seconds. At steps 21–23 it was 3.692 seconds. Both groups included pipeline activity and are excluded from the frame rate estimate as complete groups.

Между кадрами 14129 и 14134 изображение менялось без новой работы гостевого компилятора. По времени гостя получилось 0,12593 FPS. Интервалы GPU могут перекрываться. В двух сериях различаются ракурсы и объём работы. Пик памяти измерен за весь запуск. На шагах 11–13 подготовка отправки заняла 3,054 с, на шагах 21–23 она заняла 3,692 с. В обеих тройках была активность конвейеров. Для оценки FPS взяты только последовательные интервалы без такой активности.

## 170 · Five observed changes / Пять видимых смен

| Metric / Показатель | 169 | 170 |
| --- | ---: | ---: |
| Frame range / Кадры | 14129–14134 | 16139–16144 |
| Time / Время, s | 39.705 | 31.890 |
| Capture bounds / По снимкам, FPS | 0.1228–0.1302 | 0.1496–0.1591 |
| Command lists / Получение списков, s | 18.886 | 19.410 |
| Caller work inside / Из них на вызывающем потоке, s | 13.201 | 11.719 |
| Submission preparation / Подготовка отправки, s | 9.089 | 3.963 |
| GPU span sum / Сумма интервалов GPU, s | 1.160 | 0.874 |
| Draws / Отрисовки | 11,275 | 15,474 |
| Recorded draw skips / Пропуски | 0 | 0 |
| Run ledger peak / Пик за запуск, MiB | 11,996.78 | 11,999.95 |

Camera angles and workloads differ. In 170 the time recorded after the submission lock and before preparation totalled 686 ms. Of 778 ms in early copy signals, 768 ms fell within the two Metal calls to commit the residency set and request residency. The timings are nested. GPU spans can overlap. Capture bounds describe observed image changes.

Ракурсы и нагрузка различаются. В 170 между захватом блокировки и началом подготовки отправки зарегистрировано 686 мс. Из 778 мс в ранних сигналах очереди копирования 768 мс пришлись на два вызова Metal для обновления набора ресурсов и запроса резидентности. Замеры вложены друг в друга. Интервалы GPU могут перекрываться. Границы FPS получены по видимым сменам изображения.

<a name="metal-170"></a>

### 170 · Checking the sample boundaries / Проверка границ замера

| Frames / Кадры | Changes / Смены | Time / Время, s | FPS | Captures / По снимкам, FPS | Draws / Отрисовки |
| --- | ---: | ---: | ---: | ---: | ---: |
| 16139–16144 | 5 | 31.890 | 0.157 | 0.150–0.159 | 15,474 |
| 16138–16144 | 6 | 38.486 | 0.156 | 0.152–0.160 | 18,775 |

The longer sample includes the entire shorter one. Count each visible transition once. Neither sample recorded a draw skip or new pipeline compilation. The comparison with 169 uses five changes per build.

Длинный отрезок включает короткий целиком. Переходы между кадрами учитываем один раз. На обоих отрезках журнал не показал пропусков отрисовки или новых компиляций конвейеров. Для сравнения с 169 берём по пять переходов.

### Metal residency · 170

| Scope / Выборка | Early copy signals / Ранние сигналы, ms | Timed work / Из них, ms |
| --- | ---: | ---: |
| 16139–16144 | 778 | 768 · `commit` + `requestResidency` |
| First 29 early signals / Первые 29 ранних сигналов | 1,634 | 1,621 · Residency update / Обновление резидентности |

The first row measures two Metal calls. The second covers the residency update as a whole across a separate selection of signals. The samples may overlap. In the five-change sample the calls account for 98.7% of signal time. Their combined duration is equivalent to 2.4% of elapsed time. Work on other threads can overlap, so the timings alone cannot predict an FPS gain.

В первой строке измерены два вызова Metal. Во второй учтено всё обновление резидентности на другой выборке сигналов. Выборки могут пересекаться. На отрезке из пяти переходов два вызова заняли 98,7% времени сигналов. Их суммарная длительность составляет 2,4% от времени всего отрезка. Работа других потоков может идти параллельно, поэтому по этим цифрам нельзя предсказать прирост FPS.

<a name="metal-171"></a>

## 171 · Same four steps on M5 / Четыре одинаковых шага на M5

The comparison uses cutscene steps 10–13. We shortened the earlier 170 sample by one change because the next interval in 171 included 113.6 ms of pipeline waiting. Captures confirmed four image changes outside the overlay, buttons and subtitles. Each sample has 36 batches. The workloads differ by 1,090 draws.

Сравнение охватывает шаги 10–13 катсцены. Серию 170 сократили на один переход, поскольку следующий интервал в 171 включал 113,6 мс ожидания конвейеров. Снимки подтверждают четыре изменения изображения вне интерфейса, кнопок и субтитров. В каждой серии 36 пакетов. Нагрузка отличается на 1 090 отрисовок.

| Metric / Метрика | 170 · 16139–16143 | 171 · 15669–15673 |
| --- | ---: | ---: |
| Scene intervals / Время серии, s | 26.547807 | 32.082437 |
| Log rate / По журналу, FPS | 0.150672 | 0.124679 |
| Capture bounds / По снимкам, Hz | 0.141639–0.153846 | 0.122559–0.130909 |
| Draws / Отрисовки | 12,076 | 13,166 |
| Recorded skips / Пропуски | 0 | 0 |
| Obtaining lists / Получение списков, s | 17.383838 | 19.103511 |
| Of which on caller / Из них работа вызывающего потока, s | 10.965023 | 14.435666 |
| Measured prep / Подготовка отправки, s | 2.912430 | 4.948830 |
| GPU span sum / Сумма интервалов GPU, s | 0.693122 | 0.877868 |
| Run peak / Пик процесса за запуск, MiB | 11,999.95 | 11,836.25 |

Build 171 measured 31.944164 s between the first and last matching Present entries. The four scene intervals use a different timestamp. Across 144 updates, lock acquisition totalled 5.34 µs and lock hold time totalled 1.15045 s. That includes 100.24 ms for set commits and 1.05003 s for explicit residency requests. CPU and GPU intervals can overlap. These measurements do not establish a speedup from changing residency policy. Additional instrumentation and draw count changed together.

Между первым и последним соответствующим входом в Present в 171 прошло 31,944164 с. Для четырёх интервалов сцены использована другая метка. За 144 обновления суммарное ожидание блокировки составило 5,34 мкс, а удержание 1,15045 с. Внутри этого времени публикация набора заняла 100,24 мс, явные запросы резидентности 1,05003 с. Интервалы CPU и GPU пересекаются. По этим цифрам нельзя предсказать выигрыш от изменения политики резидентности. Одновременно изменились объём диагностики и число отрисовок.

<a name="metal-172"></a>

## 172 · Metal timing across four changes / Четыре смены на M5

| Steps 10–13 · Шаги 10–13 | 171 | 172 |
|---|---:|---:|
| Guest time, s · Время гостя, с | 32.082 | 28.710 |
| Visible changes per second · Смен в секунду по снимкам | 0.123–0.131 | 0.136–0.147 |
| Recorded draws · Отрисовки | 13 166 | 12 155 |
| Recorded skips · Пропуски по журналу | 0 | 0 |
| Command lists, s · Получение списков, с | 19.104 | 15.192 |
| Of which inline, s · В том числе работа вызывающего потока, с | 14.436 | 12.734 |
| Submission prep, s · Подготовка отправки, с | 4.949 | 4.303 |
| GPU duration sum, s · Сумма интервалов GPU, с | 0.878 | 0.745 |
| Set updates · Обновления набора | 144 | 111 |
| Explicit request, ms · Явный запрос, мс | 1 050.03 | 0 |
| Set commit, ms · Публикация набора, мс | 100.24 | 84.27 |
| Command buffer commit, ms · Подача буферов, мс | 2.01 | 1.53 |
| Union of submission to GPU start, ms · До начала GPU с учётом перекрытий, мс | 215.80 | 1 167.64 |

The later run spent less time updating residency and more time between command submission and GPU start. These intervals overlap other work. The command mix and scene timing differ, so the figures do not isolate a causal gain. Four scene changes were confirmed outside the controls and subtitles in each run. A separate 172 sample covered six changes in 40.502 s. The sustained 5 FPS target remains open.

В 172 обновление резидентности заняло меньше времени, а интервал до старта GPU вырос. Эти интервалы перекрывают другую работу. Состав команд и момент сцены различались, поэтому выделить выигрыш от одного изменения по этой паре нельзя. В каждой сборке подтверждены четыре изменения изображения вне кнопок и субтитров. В отдельной выборке 172 шесть смен заняли 40,502 с. Устойчивые 5 FPS пока не достигнуты.

<a name="metal-173"></a>

## 173 · Six changes on screen and four diagnostic steps / Шесть видимых смен и четыре диагностических шага

Frames 15715–15721 covered six changes in 42.240649 s by the guest clock. Physical capture bounds were 41.067929–42.836925 s, or **0.140066–0.146099 FPS**. The sample contained 19,183 draws and zero recorded skips. The shorter 15716–15720 interval exceeded the corresponding capture bounds by 41.857 ms. We use it only for timing comparisons.

Кадры 15715–15721 охватывают шесть смен за 42,240649 с по часам гостя. По снимкам с iPad границы составили 41,067929–42,836925 с, или **0,140066–0,146099 FPS**. В этом отрезке 19 183 отрисовки без зарегистрированных пропусков. Для кадров 15716–15720 журнал вышел за границы по снимкам на 41,857 мс. Этот короткий отрезок используем только для сравнения таймеров.

| Steps 10–13 · Шаги 10–13 | 172 | 173 |
|---|---:|---:|
| Guest duration, s · Интервал гостя, с | 28.710261 | 28.453594 |
| Recorded draws · Отрисовки | 12 155 | 12 444 |
| Recorded skips · Пропуски | 0 | 0 |
| Command lists, s · Получение списков, с | 15.192398 | 10.459281 |
| Of which inline, s · В том числе работа вызывающего потока, с | 12.733945 | 7.598881 |
| Submission prep, s · Подготовка отправки, с | 4.303131 | 3.615686 |
| GPU duration sum, s · Сумма интервалов GPU, с | 0.745 | 0.701 |
| Set updates · Обновления набора | 111 | 121 |
| Explicit residency request, ms · Явный запрос резидентности, мс | 0 | 0 |
| Set commit, ms · Публикация набора, мс | 84.27 | 148.29 |

On steps 10–13 in 173, four incremental heap passes processed 12,578 slots. Exactly 8,185 views changed. The passes took 4.736 s across workers. Two waits for updates totalled 265 ms and overlapped work by the owners. GPU intervals and worker times can overlap other work. The change in the full interval was only 257 ms. Different command mixes and instrumentation prevent attributing that difference to a single cause.

На шагах 10–13 в 173 четыре прохода обработали 12 578 слотов без полного перебора кучи. Изменилось 8 185 представлений. Проходы заняли 4,736 с на рабочих потоках. Два ожидания обновлений заняли 265 мс и перекрывались с работой владельцев. Интервалы GPU и рабочих потоков могут пересекаться с другой работой. Весь отрезок сократился лишь на 257 мс. Состав команд и диагностика различались, поэтому объяснять разницу одной причиной пока нельзя.

<a name="metal-174"></a>

## 174 · Screen captures and process memory / Снимки и память процесса

**Frames 17150–17159.** Ten screen captures bracketed nine changes within 66.407991–68.364332 s, or **0.131648–0.135526 FPS**. The scene counter measured 68.047744 s. The log contained 19,979 draws with no recorded skips or new pipeline work. Seven of nine intervals have complete internal Present pairs. Display timestamps are unavailable. This is a range from observed screen changes.

**Steps 10–13.** The scene log measured 26.361126 s, with 14,886 draws and zero recorded skips. The matching Present entries span 26.447974 s. There is no screen capture for these four steps. Three new pipeline creations occurred in step 10. The command prefix took 21.206 s in the guest counters. The calling thread did 19.209 s of that work. Submission preparation took 2.385 s. GPU spans totalled 0.783 s and overlap other work. The four incremental heap passes touched 21,594 slots. Of these 16,175 changed. The retry test rejected 2,967 groups with gaps and 5,045 mixed groups. The counters cross some step boundaries.

**Correction for 165–174.** Use the fast_task_observer rows in the CSV for the latest peaks. The previous low-frequency observer reported only 12,120.36 MiB of lifetime peak in 173. Faster samples captured 12,295.74 MiB. Build 174 reached 12,276.70 MiB, with a highest instantaneous sample of 12,276.41 MiB and minimum observed headroom of 11.56 MiB. The last sample precedes the recorded exit by 22.109 ms. These measures overlap.

**Кадры 17150–17159.** По десяти снимкам девять смен заняли 66,407991–68,364332 с, или **0,131648–0,135526 FPS**. По счётчику сцены прошло 68,047744 с. Зафиксировано 19 979 отрисовок без пропусков и новой работы над конвейерами. Подробные пары Present есть у семи интервалов из девяти. Аппаратных меток показа нет. Диапазон получен по наблюдаемым изменениям изображения.

**Шаги 10–13.** Счётчик сцены показал 26,361126 с, 14 886 отрисовок и ноль пропусков. Между входами Present прошло 26,447974 с. Снимков этих четырёх шагов нет. На шаге 10 созданы три конвейера. По гостевым счётчикам получение списков заняло 21,206 с, в том числе работа вызывающего потока 19,209 с. Подготовка отправки заняла 2,385 с. Интервалы GPU суммарно составили 0,783 с и пересекались с другой работой. Четыре прохода обработали 21 594 слота, у 16 175 изменились представления. В повторном чтении отклонены 2 967 групп с разрывами и 5 045 смешанных групп. Часть интервалов счётчиков пересекает границы шагов.

**Уточнение для 165–174.** Для пиков используйте строки fast_task_observer в CSV. В 173 редкий опрос показал 12 120,36 МиБ за жизнь процесса. При частом опросе зафиксировано 12 295,74 МиБ. В 174 пик за жизнь процесса составил 12 276,70 МиБ, самая высокая мгновенная выборка 12 276,41 МиБ, наименьший наблюдавшийся запас 11,56 МиБ. Последнее измерение предшествует завершению процесса на 22,109 мс. Эти показатели нельзя суммировать.

<a name="metal-175"></a>

## 175 · A gap before binding / Пауза перед привязкой ресурсов

**Frames 15941–15945.** Five screen captures bracketed four changes within 30.199880–31.630242 s, or **0.126461–0.132451 FPS**. Guest intervals totaled 31.380593 s. Present entries were 31.254648 s apart overall. The process clock gave 31.257847 s. These totals fit the capture bounds. The late interval lacks independent native markers for a strict per-frame match. There were 13,219 recorded draws, zero reported skips and no new guest pipelines.

**Steps 10–13.** Use these for diagnostics only. Guest time rose from 26.361126 s in 174 to 26.554894 s in 175. Command list retrieval fell from 21.206163 to 14.242020 s. Preparation fell from 2.384990 to 1.750392 s. The balance outside both timers grew from 2.769973 to 10.562482 s. Draw counts changed from 14,886 to 10,970. Pipeline creation counts were three and four. Those differences limit attribution. A 5.103 s interval before binding overlapped a pipeline operation reported at 5.081 s. The records lack a matching signal and wake-up identity. Counting one against the other would overstate certainty.

**Memory.** The last of 3,625 samples came 6.075 ms before the system exit event. Peak sampled footprint reached 12,286.45 MiB. The lifetime ledger peaked at 12,288.03 MiB. The lowest sampled headroom was 1.55 MiB. The OS recorded a per-process limit exit.

**Кадры 15941–15945.** По пяти снимкам четыре смены изображения занимают от 30,199880 до 31,630242 с. Это **0,126461–0,132451 FPS**. По журналу гостя прошло 31,380593 с, между входами в Present прошло 31,254648 с, по часам процесса 31,257847 с. Все три значения укладываются в границы снимков. Для покадровой сверки не хватает нативных меток конца серии. Зафиксировано 13 219 отрисовок без зарегистрированных пропусков и новых гостевых конвейеров.

**Шаги 10–13.** Это отдельный диагностический отрезок. Время гостя выросло с 26,361126 с в 174 до 26,554894 с в 175. Получение списков сократилось с 21,206163 до 14,242020 с, подготовка отправки с 2,384990 до 1,750392 с. Вне этих двух таймеров осталось 10,562482 с против 2,769973 с. Число отрисовок изменилось с 14 886 до 10 970, новых конвейеров с трёх до четырёх. Вывод об ускорении по этим данным сделать нельзя. Во время паузы длиной 5,103 с перед привязкой ресурсов готовился конвейер с длительностью операции 5,081 с. Подтверждённой связи между сигналом и возвратом потока в этом журнале нет.

**Память.** Последний из 3 625 замеров сделан за 6,075 мс до системного события завершения. Пик по выборкам достиг 12 286,45 МиБ, пик за жизнь процесса составил 12 288,03 МиБ. Минимальный зарегистрированный запас снизился до 1,55 МиБ. Процесс завершён по лимиту памяти.

[CSV](../data/madeira.csv)

<a name="metal-176"></a>

## 176 · Two semaphore waits / Два ожидания семафора

**Frames 16334–16340.** Seven screen captures bracketed six changes within 41.094345–42.669367 s, or **0.140616–0.146005 FPS**. The guest recorded 18,430 draws, no skips and no new guest pipelines. The span between Present entries was 40.7470472 s, 347.298 ms below the lower capture bound. These measurements cannot confirm an improvement over 175.

**Frames 16335–16339.** The four overlapping control intervals contained 12,251 draws and took 30.144986 s between Present entries. On the frame thread, 18.498781 s went to obtaining command lists, 5.906915 s to submission preparation and 5.739290 s to the rest. The internal command-list timer recorded 18.469103 s with slightly different boundaries. GPU durations across 115 buffers summed to 0.800 s and can overlap.

Two gaps longer than 200 ms before command execution lasted 1,523.883 ms in total. The frame thread spent 1,516.778 ms inside two waits on one semaphore. One other thread released it both times. The two intervals from observed release to return totaled 29.042 µs. The work preceding release is still unknown. Four adjacent native reporting periods contained 22,368 thread-alert calls under 20 ms totaling 10.906 s. Those durations overlap the frame accounting. Earlier builds lack evidence to assign a signal source retrospectively.

The last confirmed frame was 16358. The high-frequency memory observer recorded a peak of 12,273.69 MiB and 14.31 MiB of headroom. The system reported the per-process memory limit.

**Кадры 16334–16340.** По семи снимкам шесть смен заняли 41,094345–42,669367 с, или **0,140616–0,146005 FPS**. Подтверждено 18 430 отрисовок без зарегистрированных пропусков и новых гостевых конвейеров. Между вызовами Present прошло 40,7470472 с, на 347,298 мс меньше нижней границы по снимкам. Ускорение относительно 175 не доказано.

**Кадры 16335–16339.** Четыре контрольных интервала внутри этой серии заняли 30,144986 с, зафиксирована 12 251 отрисовка. На получение списков пришлось 18,498781 с, на подготовку отправки 5,906915 с, на остальные действия 5,739290 с. Внутренний таймер списков с другими границами показал 18,469103 с. Сумма длительностей 115 буферов GPU составила 0,800 с. Эти интервалы могут пересекаться.

Две паузы длиннее 200 мс перед исполнением команд заняли 1 523,883 мс. Из них 1 516,778 мс поток показа ждал один семафор. В обоих случаях его освободил один и тот же поток. От двух отметок освобождения до возврата суммарно прошло 29,042 мкс. Работа отправителя до освобождения неизвестна. В четырёх смежных периодах нативной записи 22 368 вызовов ожидания уведомления короче 20 мс заняли 10,906 с. Они пересекаются с уже учтённым временем. В старых записях данных об источнике сигнала нет.

Последний подтверждённый кадр 16358. Частый наблюдатель зафиксировал пик 12 273,69 МиБ и остаток 14,31 МиБ. Система сообщила о достижении лимита процесса.

[CSV](../data/madeira.csv)

<a name="metal-177"></a>

## 177 · Four waits before execution / Четыре ожидания перед исполнением

**Frames 16406–16413.** Eight captures showed seven changes over 49.980943–51.181901 seconds, or **0.136767–0.140053 FPS**. The guest logged 24,366 draws, no skips and no new pipelines. Its interval was 1.207 seconds above the upper capture bound. Six complete Present pairs were available for these seven changes. The optical rate uses only the capture bounds.

**Frames 16406–16410.** Four intervals took 27.538124 seconds between Present entries. All four clocks agreed with the capture interval of 25.841213–28.322001 seconds. The guest logged 13,610 draws, compared with 12,251 in 176. In four long gaps before execution, waits for semaphores occupied 4.739801 seconds. The combined time from the release markers to the returns was 105.624 microseconds. The work done by the releasing thread is unknown.

Four incremental heap passes touched 18,125 slots. The trial omitted 13,516 preliminary reads. Protected reads remained in place. Total logical header reads fell from 27,014 to 22,730. Time per thousand processed slots rose from 164.26 to 176.55 ms. The workload changed and the longest sequence showed no reliable speedup. The highest direct sample was 12,287.02 MiB with 0.98 MiB of headroom. The system reported the per-process memory limit.

**Кадры 16406–16413.** На восьми снимках зафиксировано семь смен изображения за 49,980943–51,181901 с, или **0,136767–0,140053 FPS**. Журнал гостя содержит 24 366 отрисовок без пропусков и новых конвейеров. Время гостя превышает верхнюю границу по снимкам на 1,207 с. Из семи переходов для шести есть полные интервалы Present. Видимая частота рассчитана по снимкам.

**Кадры 16406–16410.** Четыре интервала между входами в Present заняли 27,538124 с. Все четыре способа измерения согласуются с границами по снимкам 25,841213–28,322001 с. Отрисовок 13 610 против 12 251 в 176. В четырёх длинных паузах перед исполнением команд поток показа ждал семафоры 4,739801 с. От отметок освобождения до возврата прошло в сумме 105,624 мкс. Работа потока до сигнала пока неизвестна.

В четырёх инкрементальных проходах обработано 18 125 слотов. Исключено 13 516 предварительных чтений. Чтения под защитой сохранены. Общее число логических чтений заголовка снизилось с 27 014 до 22 730. Время на тысячу слотов выросло со 164,26 до 176,55 мс. Состав работы изменился. На длинной серии ускорение не подтвердилось. Пик прямых замеров составил 12 287,02 МиБ при запасе 0,98 МиБ. Система сообщила о лимите процесса.

[CSV](../data/madeira.csv)

<a name="metal-178"></a>

## 178 · What woke the frame thread? / Кто разбудил поток показа?

**Thread trace.** In all 17 confirmed long semaphore waits, T264 called `NtReleaseSemaphore` and T268 returned from the wait. The waits totaled **21.769 s** across the trace. The time from the release markers to the returns totaled **0.841 ms**. These identifiers belong to this run. In the longest wait, T264 closed 14 of 32 command lists. When it signaled, 23 lists were still in progress. The frame thread could resume before the entire batch finished. The wait duration alone cannot tell us how much frame time we can save.

**Four transitions.** XMem handled an estimated 2.413–2.421 million accesses. Two descriptor readers recorded 441,480 full 32-byte reads. Binding temporary descriptors took about 2.55 s. These counters cover different operations and may overlap with the waits. Steps 10–13 included two new guest pipelines. The most recent published capture-based rate for a warmed-up sequence remains [build 177](#metal-177).

**Metal and memory.** All 106 command buffers in the control window completed before the error. Across the run, Metal reported `Internal` for buffer 499, one of 782 buffers. The next buffer waited 13.94 s to start on the GPU. The log listed 40 affected encoders without identifying a cause. The lowest sampled memory headroom was 37.06 MiB. iPadOS reported a per-process memory termination. The trace does not establish a causal link between the Metal error and termination.

**Ожидания.** Во всех 17 подтверждённых длинных ожиданиях семафора T264 вызывал `NtReleaseSemaphore`, после чего T268 выходил из ожидания. За всю запись ожидания заняли **21,769 с**, а от отметок освобождения до возврата суммарно прошло **0,841 мс**. Номера потоков относятся к этому запуску. За самое длинное ожидание T264 закрыл 14 из 32 командных списков. В момент сигнала ещё 23 списка находились в обработке. Поток показа мог продолжить работу до завершения всей группы. По длительности ожидания нельзя определить возможный выигрыш.

**Четыре перехода.** Окно XMem обслужило примерно 2,413–2,421 млн обращений. Две функции зарегистрировали 441 480 полных чтений дескрипторов по 32 байта. Привязки временных дескрипторов заняли около 2,55 с. Счётчики охватывают разные операции, которые могут пересекаться с ожиданиями. На шагах 10–13 появились два новых гостевых конвейера. Последний опубликованный замер по снимкам после прогрева относится к [сборке 177](#metal-177).

**Metal и память.** Все 106 командных буферов контрольного участка завершились до ошибки. Из 782 буферов за весь запуск Metal сообщил об ошибке `Internal` у буфера 499. Следующий буфер ждал начала работы GPU 13,94 с. В журнале отмечены 40 затронутых энкодеров, причину сбоя пока установить не удалось. Минимальный измеренный запас памяти составил 37,06 МиБ. iPadOS завершила процесс по индивидуальному лимиту памяти. Связь завершения с ошибкой Metal не установлена.

[CSV](../data/madeira.csv)

<a name="metal-355"></a>
## 179–355 · Visible scene changes / Смены изображения

A transition counts when adjacent captures show a changed scene. Process and guest FPS divide that count by their respective elapsed times. The USB range comes from capture timing uncertainty. One selected continuous interval per listed run is shown below. Camera angles, work per frame and pipeline creation vary. The rows do not isolate the effect of a single change.

Переход учитывается, когда на соседних снимках меняется сама сцена. Для расчёта FPS число переходов делится на время процесса и гостевой среды по отдельности. Диапазон USB учитывает неопределённость времени снимков. Для каждой указанной сборки выбран один непрерывный участок. Различаются ракурсы, нагрузка и число новых конвейеров. По таблице нельзя выделить эффект отдельной правки.

| Build | Frames | Changes | Process s | Guest s | Process FPS | Guest FPS | USB FPS | Draws | Skips | New PSO |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | --- | ---: | ---: | ---: |
| 191 | 11923–11934 | 11 | 42.759337 | 42.885720 | 0.25725 | 0.25650 | 0.25313–0.25896 | 51027 | 0 | 31 |
| 192 | 11912–11928 | 16 | 74.580021 | 74.383183 | 0.21453 | 0.21510 | 0.21344–0.21822 | 74492 | 0 | 46 |
| 194 | 11642–11654 | 12 | 60.874184 | 60.648721 | 0.19713 | 0.19786 | 0.19603–0.20096 | 51028 | 0 | 37 |
| 210 | 11224–11234 | 10 | 60.205497 | 60.220809 | 0.16610 | 0.16606 | 0.16136–0.16649 | 42667 | 0 | 37 |
| 258 | 10841–10858 | 17 | 58.978710 | 59.008405 | 0.28824 | 0.28809 | 0.28401–0.29003 | 67391 | 0 | 27 |
| 278 | 11703–11715 | 12 | 44.141291 | 44.218885 | 0.27185 | 0.27138 | 0.26412–0.27393 | 37514 | 0 | 11 |
| 307 | 10903–10912 | 9 | 40.375201 | 40.377423 | 0.22291 | 0.22290 | 0.21470–0.22340 | 43250 | 0 | 20 |
| 324 | 10353–10373 | 20 | 69.878392 | 69.930011 | 0.28621 | 0.28600 | 0.28392–0.28860 | 70435 | 0 | 37 |
| 340 | 10268–10279 | 11 | 42.948600 | 42.952328 | 0.25612 | 0.25610 | 0.24891–0.25727 | 46183 | 0 | 23 |
| 344 | 11113–11130 | 17 | 60.746736 | 60.801446 | 0.27985 | 0.27960 | 0.27746–0.28156 | 46885 | 0 | 15 |
| 355 | 12189–12202 | 13 | 51.314746 | 51.298927 | 0.25334 | 0.25342 | 0.25212–0.25549 | 40683 | 0 | 13 |

### 355 · Image and timing / Изображение и время

Frame 12148 shows the character, car and lit façade. A subtitle is visible at 12150. Parts of the environment are missing at 12203 and 12205–12207. Those views fall outside the selected interval. Across 69 guest summaries, the run recorded 207,484 draws and zero reported skips. The GPU trace contains 1,500 completions through issue frame 12204, another 36 records and one pending buffer. No GPU error was observed in the returned records. Visual parity with 165 across the scene remains open.

На 12148 видны героиня, автомобиль и освещённый фасад. На 12150 виден субтитр. На 12203 и 12205–12207 часть окружения отсутствует. Эти ракурсы исключены из выбранного интервала. В 69 сводках гостя учтены 207 484 отрисовки без зарегистрированных пропусков. Подтверждены 1 500 завершений GPU до отправок кадра 12204 включительно. Есть ещё 36 записей и один незавершённый буфер. В полученных записях ошибок GPU не обнаружено. Совпадение с графикой 165 на всей сцене не доказано.

Two pairs of transitions without logged pipeline creation still took 9.373 s at 12194–12196 and 8.483 s at 12197–12199 on the process clock. The lowest rolling eight-change USB bounds were 0.24278 FPS in 191, 0.24615 in 344 and 0.22195 in 355. Some shorter intervals disagree across clocks. Sustained 0.25 FPS remains unconfirmed.

Даже без зарегистрированного создания конвейеров две пары переходов заняли 9,373 с на 12194–12196 и 8,483 с на 12197–12199 по часам процесса. Минимальные нижние границы USB на восьми сменах составили 0,24278 FPS в 191, 0,24615 в 344 и 0,22195 в 355. На части коротких отрезков часы расходятся. Устойчивые 0,25 FPS не подтверждены.

### 355 · Memory and CPU / Память и CPU

| Process measurements / Замеры процесса | 344 | 355 |
| --- | ---: | ---: |
| Periodic peak / Пик редких замеров, MiB | 12,173.24 | 12,140.55 |
| Fast samples / Частые замеры | 1,871 | 1,859 |
| Fast peak / Пик частых замеров, MiB | 12,262.95 | 12,286.30 |
| Headroom at fast peak / Запас в момент пика, MiB | 25.05 | 1.70 |
| Last sample to launchd / От последнего замера до launchd, ms | 128.338 | 115.611 |

The last fast sample in 355 was also the highest. In 344 the peak preceded the last sample. Each series measures the same task on a different schedule. GPU allocations, resident bytes and compressed pages can overlap with the footprint. iPadOS reported a per-process limit in both runs.

Последний частый замер в 355 оказался максимальным. В 344 пик был раньше. Оба ряда измеряют один процесс с разной частотой. Показатели GPU, резидентной и сжатой памяти могут пересекаться с расходом процесса. В обеих сборках iPadOS указала лимит процесса.

In 355 the direct XMem path handled 47,643,812 of 47,912,568 counted accesses. A busy mapping sent 268,756 to the fallback. The 13-change interval included 30 JIT generation changes and 51 requests that joined an existing change. In 26 of the 30 changes, headroom fell below 768 MiB despite a free 128 MiB block.

В 355 прямой путь XMem обработал 47 643 812 из 47 912 568 учтённых обращений. Для 268 756 сработал резервный путь из-за занятой области. За 13 смен изображения произошли 30 смен поколения JIT. Ещё 51 запрос присоединился к уже начатой смене. В 26 случаях из 30 запас был меньше 768 МиБ при свободном блоке 128 МиБ.

The FEX sample at 12146–12193 covered 88.36% of the counter range. All 2,534,640 observed primary lookups read the cache file. On average, 53.7 of 71.7 µs elapsed inside the file call, including time the worker was descheduled. Overlapping worker times cannot be added to frame duration. Full-frame replay and an end-to-end gain from a different read path remain unverified.

Выборка FEX на 12146–12193 покрыла 88,36% диапазона счётчика. Все 2 534 640 первичных поисков обращались к файлу кэша. В среднем 53,7 из 71,7 мкс прошли внутри файлового вызова с учётом вытеснения потока. Пересекающиеся интервалы рабочих потоков нельзя прибавлять ко времени кадра. Полное воспроизведение кадра и выигрыш от изменения пути чтения пока не подтверждены.

[CSV](../data/madeira.csv) · [Build history / История сборок](BUILDS.md#through-355)

<a name="metal-439"></a>
## 364–439 · Timing and player input / Время кадра и управление

| Build | Frames | Changes | Seconds | FPS | Check / Проверка |
| --- | --- | ---: | ---: | ---: | --- |
| 405 | — | 17 | — | 0.225 | 17 visible changes / 17 смен изображения |
| 412 | 11061–11077 | 16 | 59.96 | 0.267 | Six intervals exceeded 4 s / Шесть интервалов дольше 4 с |
| 424 | 10538–10546 | 8 | 32.90 | 0.243 | USB agreed on each interval / Каждый интервал согласуется с USB |
| 430 | 10962–10984 | 22 | 28.817 | 0.763 | Car dialogue, USB 0.753–0.779 FPS / Диалог в машине, по USB 0,753–0,779 FPS |
| 436 | 9635–9646 | 11 | 11.69 | 0.941 | USB lower bound 0.922 FPS / Нижняя граница по USB 0,922 FPS |
| 439 | 9503–9506 | 3 | — | 0.79 | First short sample / Первый короткий отрезок |
| 439 | 9516–9523 | 7 | — | 0.76 | Second short sample / Второй короткий отрезок |

**Timing.** We count visible scene changes. A dash means the report did not give a value. In 430 the game clock gave 28.809 s against 28.817 s on the process clock. In 436 both clocks gave 0.941 FPS. Camera angles and sample lengths differ, so these runs cannot isolate the effect of faster memory copies. We excluded 0.324 FPS in 424 and 1.003 FPS in 439 because USB timing disagreed.

**Время кадра.** Считаем видимые смены изображения. Прочерк означает, что в отчёте нет значения. В 430 игровые часы показали 28,809 с, часы процесса — 28,817 с. В 436 по обоим источникам получили 0,941 FPS. Ракурсы и длина отрезков различались, поэтому вклад ускоренного копирования отдельно не установлен. Из-за расхождения с USB исключили 0,324 FPS в 424 и 1,003 FPS в 439.

### 439 · FAUST-001

**Control.** The player confirmed walking and turning the camera. Captures showed stick deflection, a change in character position and a new camera angle indoors. Neither FPS sample measures the entire period of manual input. Outdoor traversal and five minutes of continuous control remain unverified.

**Управление.** Игрок подтвердил движение и поворот камеры. На снимках видны отклонение стика, смена положения персонажа и ракурса в помещении. Ни один замер FPS не охватывает весь период ручного управления. Выход на улицу под управлением игрока и пять минут непрерывной игры ещё не подтверждены.

| Metric / Показатель | Result / Результат |
| --- | ---: |
| Process peak / Пик процесса | 12 288 MiB |
| Last sampled headroom / Запас в последнем замере | 23.86 MiB |
| Growth in final 0.5 s / Рост за последние 0,5 с | 240.52 MiB |
| DXGI budget across 83 samples / Бюджет DXGI по 83 замерам | 768–3 354 MiB |
| Textures reduced by the 256 px filter / Текстур уменьшено фильтром 256 пикселей | 0 |

The peak and last sample came from different counters. Both system reports attributed termination to the process memory limit. The graphics budget stayed below 10 GiB. Resource sharing was active, with 271 texture and 127 buffer placements and no refusals through step 63.

Пик и последний замер получены из разных счётчиков. Оба системных отчёта подтвердили завершение по лимиту памяти процесса. Графический бюджет оставался ниже 10 ГиБ. Совместное использование памяти работало. К шагу 63 удалось разместить 271 текстуру и 127 буферов без отказов.

[CSV](../data/madeira.csv) · [Build history / История сборок](BUILDS.md#through-439)
