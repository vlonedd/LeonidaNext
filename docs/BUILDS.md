[LeonidaNext](../README.md) · [По-русски](../README.ru.md) · [Gallery](GALLERY.md)

# Build history · История сборок

**Last documented checkpoint · 24 December 2026**  
Selected runs on a physical iPad Pro M5. Build numbers cover both game runs and component tests. A later number may describe a different experiment.

## 126–128 · Storage and memory

| Build | Test | Observed result |
| --- | --- | --- |
| 126 | DirectStorage reference | Median unaligned 1 MiB write of 520.33 ms in the matched sample. |
| 127 | File-backed writes | The same case rose to 43,258.63 ms. The run was stopped after 164 of 318 measurements. |
| 128 | Keep new writes in memory, move idle data later | The matching median returned to 520.73 ms. All 318 operations and 15 negative controls completed. |

In a separate 128 MiB XMem test on 128, the measured footprint increase after readback was 256.19 MiB with standard cleanup and 0.06 MiB with idle migration. Both values describe changes from the respective test baselines. The later game runs still encountered memory pressure.

**Вывод.** В 127 запись на 1 МиБ по невыровненному адресу замедлилась примерно в 83 раза. После возврата новых записей в обычную память 128 восстановила скорость. Результат отдельной пробы с переносом после простоя нельзя вычитать из игрового пика.

## 136 · First visible scene

The game progressed from an overexposed image to a recognizable horizon and dialogue. Frame 13,979 took 16.605 s between calls to `Present`. Deferred-list processing and waiting occupied 14.671 s of that interval. A pipeline that had started earlier finished inside the interval.

Frame 13,982 showed another type of delay. During a 107.55 s pause, at least one thread waited for a pipeline over a combined 96.30 s. The frame eventually advanced.

The final log recorded 104,753 completed DirectStorage requests. System records identified a process memory high-water termination.

**Вывод.** Диалог и смена камеры подтверждены. Паузы различались по причине, а процесс в конце остановила iPadOS. Для проверки прогрева этого запуска недостаточно.

## 137–138 · CPU translation

Build 137 compared maximum JIT buffer sizes of 64 and 128 MiB inside a fixed 640 MiB pool. Raising the maximum reduced generation changes from 125 to 53 on cold runs and from 125 to 64 on warm runs. Peak process footprint increased by 240.4 and 259.9 MiB respectively. The game retained the 64 MiB limit.

Build 138 ran a fixed amount of work with different thread counts. Each large-set entry below is the total time for **five repeats**. The small-set row is the time for **one pass** and uses milliseconds.

| Workload with a 64 MiB limit | 1 thread | 2 threads | 4 threads |
| --- | ---: | ---: | ---: |
| Large set, cold start | 9.56 s | 16.47 s | 24.36 s |
| Large set, partially warm start | 12.87 s | 19.29 s | 25.58 s |
| Small set fitting in JIT, approximate | 8.4 ms | 4.5 ms | 4.0 ms |

**Вывод.** На большом наборе дополнительные потоки замедляли тест. На малом наборе, который помещался в JIT, помогали. По этому тесту нельзя выбрать число переводчиков команд в игре или предсказать FPS.

## 139 · Reference game run

After the player prompt appeared, the automation waited 2.08 s and held A for 182 ms. The loading image appeared 15.077 s later. Automatic input then stopped.

The run reached the opening dialogue again and passed the final recorded request count of 136. Mesh failures remained visible in the instrumentation. Later, a graphics heap failed to grow and a 32 MiB upload allocation failed with `0x8007000E`. The game returned to the launcher.

**Вывод.** На этой сборке загрузка шла быстрее и удалось разделить отказы прямых вызовов и косвенные запросы. Выход в лаунчер и системное завершение 136 учитываем отдельно.

[Scene measurements](MEASUREMENTS.md) · [Original frame](../assets/captures/139-dialogue.webp)

## 140–151 · Separate MacBox experiments

| Build | What the run established | Remaining question |
| --- | --- | --- |
| 140 | Six MacBox checks, ten mesh variants and two negative controls passed on M5. Direct and indirect draws matched in the reference case. | How do the actual game shaders behave? |
| 141 | The device checks passed again. The game reached its startup code, then a 16 GiB virtual reservation failed before the first frame. | The requested upper address exceeded the active Wine address range. |
| 142 | Eleven allocations succeeded, including four simultaneous 16 GiB reservations. WriteWatch reported four guest pages after writes to two. | Can the runtime distinguish 4 KiB guest pages inside a 16 KiB host page? |
| 143 | The two-page test returned two pages. Three mappings showed consistent data. | Does that hold under other write patterns? |
| 145 | About 19 frames per second were reported while the screen was black. | Visible game content was missing. |
| 150 | A GPU test wrote to 1,025 disjoint XMem pages. A separate one-byte CPU write marked four pages instead of one. | The one-byte case needs a separate fix. |
| 151 | A follow-up check was being prepared in the latest report reviewed here. | Device result pending in this record. |

**Вывод.** В 143 прошёл конкретный тест записи в две страницы. В 150 проверялся другой случай. Чёрный экран в 145 не входит в сравнение производительности катсцены.

## Next comparison · Следующее сравнение

The proposed Madeira experiment keeps 139 as the reference. The first comparison should cover the same dialogue, camera angle, visible geometry, process footprint and time between displayed frames. A successful game run through this path has yet to be documented.

План — сравнить графический путь Madeira с контрольной 139 на том же фрагменте диалога. Результат интеграции пока открыт.
