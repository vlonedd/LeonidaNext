[LeonidaNext](../README.md) · [По-русски](../README.ru.md) · [Gallery](GALLERY.md)

# Build history · История сборок

**Last documented checkpoint · 28 December 2026**  
Selected runs on a physical iPad Pro M5. Build numbers cover both game runs and component tests. A later number may describe a different experiment.

[Latest on M5 · Первое управление на M5](#through-439)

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

<a id="madeira"></a>

## 152–157 · Madeira on Metal / Madeira и Metal

We kept the VODKA executable from build 139 and changed the D3D12 renderer. These runs used the same iPad Pro M5 with iPadOS 26.2. The MacBox tests above used a separate graphics path.

| Build | Milestone | What stopped the run or remains to check |
| --- | --- | --- |
| 152 | Five GPU checks passed. The game selected the M5 and created a D3D12 device. | A call to `supportsPlacementSparse` failed on iPadOS 26.2 before the first frame. |
| 153 | A standard Metal heap passed all 12 readbacks. The game progressed to 8,993 completed storage requests. | Metal Shader Converter stopped the run after 123 s. |
| 154 | With `LARP_PLAIN_INTS=1`, the game passed PLAYER A and reached [dialogue and credits](GALLERY.md#05--subtitle). | Scenery disappeared. The OS ended the process at its memory limit after 128,908 requests. |
| 155 | Support for longer root signatures let D3D12 accept all 201 previously failing compute requests in the matched batch. | The game watchdog ended the run after 913 s. The cause of the preceding stall remains open. |
| 156 | The M5 passed five GPU checks, all 12 test frames and the memory checks. The test verified 13 pipeline records and 16 shader containers in 97 ms. | Standalone replay stopped at the first game compute pipeline. The test skipped initialization of the shader replacement directory. The game was never launched. |
| 157 · Replay | Standalone replay opened the shader replacement directory and created nine compute, two mesh and two vertex pipelines on the M5. All 13 returned Metal objects. | Replay took 37.46 s. It did not issue the game draws or reproduce the command queue that stalled in 155. |
| 157 · Game | The game passed the point where 155 stalled. A [street scene](GALLERY.md#07--street) shows a character, a red sedan, palm trees and a building. A [second angle](GALLERY.md#08--driver) shows the driver and a subtitle. | The first comparable frame logged 26 skipped indirect compute commands, down from 641 in 154. Three cutscene intervals averaged about 14 seconds per frame. The run reached the opening credits with city lights visible behind them. [Two silhouettes](GALLERY.md#09--after-credits) appeared in the next shot. iPadOS ended the process at its memory limit. |

### What failed in the standalone test

The 13 selected records included eight earlier failures and the last compute request before the stall. The 97 ms measured input validation only. The test stopped before it could replay the first of those game pipelines. All 197 shader replacement files matched the local set. The test had skipped opening their directory.

In 157 the same 13 records and 16 containers passed validation in 90.29 ms. Opening the verified replacement set let replay reach the driver. All eight compute requests previously rejected in 154 succeeded with 34–40 root parameters. The last compute request seen before the stall in 155 took 2.62 s in isolation. This leaves queue contention, surrounding work and game timing open.

### Why a ready pipeline can still stall

In 155, VODKA could mark a D3D12 object ready while Madeira still had to build its Metal pipeline. In one batch, four workers compiled 37 pipelines. The run did not record the duration. About 30 seconds elapsed between the last logged compute wait ending and the watchdog report. We still need to account for that interval.

Build 156 separates queue waits, compilation and execution. It also tests earlier compute compilation and checks whether Wine actually maps the requested buffers to a file. The earlier driver counter covered 251 MiB of buffers that Metal accepted. It could not establish how much physical memory this saved.

### Что изменилось на iPad

В 152 запуск прервал вызов Metal, недоступный на iPadOS 26.2. В 153 перешли на обычную графическую кучу и дошли до ошибки конвертера шейдеров. В 154 после изменения целочисленных вычислений игра прошла выбор игрока, показала [диалог и титры](GALLERY.md#05--subtitle). За текстом оставался чёрный фон. При пике 12 288 МиБ система завершила процесс по лимиту памяти.

В первой тяжёлой серии 154 мы насчитали 201 отказ. В 155 создание объектов D3D12 удалось во всех этих случаях. При первом обращении Madeira ещё могла компилировать конвейер Metal. В одном пакете четыре потока собрали 37 конвейеров. Сколько это заняло, журнал 155 не показывает. Примерно через 30 с после окончания последнего зарегистрированного ожидания compute сработал игровой таймер зависания. Причина самой паузы пока неизвестна.

В 156 раздельно измеряем ожидание очереди, компиляцию и исполнение команд. Для пробы на M5 выбрали 13 конвейеров из кэша, включая восемь прежних отказов и последний запрос compute перед остановкой. На M5 прошли все пять графических проверок, 12 тестовых кадров и проверки памяти. Сверка 13 записей и 16 контейнеров заняла 97 мс. Проба остановилась на первом игровом конвейере compute. Все 197 файлов замен шейдеров совпали с локальными, но проба не открыла их каталог. Игру в 156 не запускали.

В 157 проверка тех же 13 записей и 16 контейнеров заняла 90,29 мс. После открытия каталога замен M5 за 37,46 с создал девять вычислительных и четыре графических конвейера Metal. Два графических конвейера используют mesh-шейдеры, ещё два используют вершинные. Все восемь прежних отказов 154 прошли с 34–40 параметрами. Последний запрос compute перед остановкой 155 отдельно занял 2,62 с. Повтор не воспроизводит состояние очередей, исполнение игровых команд и нагрузку остальных потоков.

В игровом запуске 157 удалось пройти место остановки 155. На первом сопоставимом кадре число пропущенных косвенных команд compute снизилось с 641 до 26. На [снимке с iPad](GALLERY.md#07--street) видны персонаж, красный седан, пальмы и дом с освещёнными окнами. В [следующем ракурсе](GALLERY.md#08--driver) видны водитель и субтитры. На трёх интервалах получилось около 14 секунд на кадр. Игра дошла до вступительных титров. За ними появились силуэт, небо и огни города. К этому моменту пик памяти достиг 11 219 МиБ. [После титров](GALLERY.md#09--after-credits) видны силуэты двух персонажей и новая реплика.

### End of run 157 / Завершение 157

The last completed presentation command buffer was 14,858. The guest had started frame 14,859. The last DirectStorage sample exceeded the 154 total by 20,985 requests. The system recorded a per-process memory termination. Independent system records matched the same process and time. There was no separate JetsamEvent report for that time in the device archive.

Последний завершённый командный буфер показа относится к кадру 14 858. Игра начала кадр 14 859. По последнему замеру DirectStorage завершено на 20 985 запросов больше, чем в 154. Записи launchd и ReportSystemMemory совпали по процессу и моменту завершения. Причина — лимит памяти процесса. Отдельного файла JetsamEvent для этого момента в архиве устройства не было.

Отдельно проверяем, какие буферы Wine действительно разместил в файле. Счётчик 154 учёл 251 МиБ принятых Metal буферов. Реальную экономию памяти ещё нужно измерить.

[Measurements / Замеры](MEASUREMENTS.md#madeira) · [CSV](../data/madeira.csv)

## 158 · Loading and memory / Загрузка и память

The first frame sample after 4,200 timed storage operations arrived in 6.04 s, down from 146.27 s. The car scene still took about 15 seconds per frame. The game reached the city credits, then iPadOS stopped it at the process memory limit. The last sample showed 125,923 completed requests, down from 149,893 in build 157. Build 157 remains the reference for scene progress. Cache contents differed between runs.

Build 158 kept the 139 guest and the Madeira renderer. File backing for the watched CPU window was off. The separate upload, readback and default buffer options stayed on. The first comparable frame logged 10,237 draws and 26 skipped indirect compute calls. All 201 requests rejected in 154 reached ready status. Lighting and geometry remain incomplete. No player control was demonstrated.

Первый замер с ненулевым номером кадра после 4 200 операций загрузки пришёл через 6,04 с вместо 146,27 с. В эпизоде у машины на кадр всё ещё уходило около 15 секунд. Игра дошла до титров на фоне города, затем iPadOS завершила процесс по лимиту памяти. В последнем замере завершено 125 923 запроса против 149 893 в сборке 157. Сборка 157 остаётся контрольной по прохождению сцены. Содержимое кэша в двух запусках отличалось.

В 158 сохранены гостевая программа 139 и графический модуль Madeira. Файловое размещение области CPU с отслеживанием записи отключили. Настройки отдельных буферов загрузки, чтения и основной памяти GPU остались включены. На первом сопоставимом кадре зарегистрировано 10 237 отрисовок и 26 пропусков косвенных команд compute. Готовы все 201 запроса, отклонённые в 154. Часть геометрии и освещения отсутствует. Управление персонажем пока не подтверждено.

## 159 · WriteWatch and command timing / WriteWatch и время обработки команд

On iPad Pro M5 the first sample after 4,200 timed operations came at 6.05 s, down from 146.27 s in build 157. The characters reached the car. An indoor shot followed the credits. Lighting still drops out on some frames. Inside the car, two visible changes took 32.68 s with no new guest pipeline requests. iPadOS stopped the process at its memory limit. The last sample showed 122,073 completed storage requests, compared with 149,893 in reference build 157. Cache state and loading order varied.

На iPad Pro M5 первый замер после 4 200 операций пришёл через 6,05 с. В 157 на это ушло 146,27 с. Видны оба персонажа у машины. После титров появилось помещение со стойкой. Освещение временами пропадает. В автомобиле две смены кадра без новых запросов конвейеров заняли 32,68 с. iPadOS завершила процесс по лимиту памяти. Последний замер показал 122 073 завершённых запроса DirectStorage против 149 893 в контрольной 157. Кэши и порядок загрузки различались.

The 26 skipped indirect compute calls cover the first heavy frame. Across 151 recorded reports we counted 1,608 such skips. We also found a shader compilation error during ray tracing setup. Two changes passed GPU checks on a Mac. Their effect on the iPad image and memory use remains untested.

На первом тяжёлом кадре пропущено 26 косвенных вызовов compute. Во всей серии из 151 отчёта таких пропусков 1 608. Нашли и ошибку компиляции шейдера при подготовке трассировки лучей. Две правки прошли проверки на GPU Mac. Влияние на картинку и память iPad ещё предстоит измерить.

Two consecutive frames by the car in build 159 involved about two million Wine memory checks. Timings can overlap across threads. In build 157, three threads kept polling the same queue during the 191.67 s DirectStorage stall. Neither later run reached that request.

За два соседних кадра у автомобиля в 159 Wine выполнил около двух миллионов проверок памяти. Время работы потоков может пересекаться. В 157 во время задержки DirectStorage на 191,67 с три потока опрашивали одну и ту же очередь. В 158 и 159 до этого запроса не дошли.

In 39 heavy frame intervals across builds 157–159, the submitting thread spent 254.47 of 257.27 cumulative seconds waiting for command lists. With one or two background workers allowed, it picked up no lists itself. A scheduling change passed tests on the Mac. Its effect on iPad frame times is still unknown.

В 39 тяжёлых интервалах сборок 157–159 поток отправки провёл в ожидании командных списков 254,47 из 257,27 с суммарного времени подготовки префикса. При лимите в один или два фоновых потока он сам не взял ни одного списка. Поправка к планировщику прошла проверку на Mac. Её влияние на время кадра на iPad пока неизвестно.

## 160 · Command preparation / Подготовка команд

In build 160, two intervals by the car took 30.30 s. The guest recorded no new pipeline work. Obtaining ready commands took 22.41 s. The game returned to the launcher with a breakpoint exception. A separate CPU profile covered a different shot.

В 160 два интервала у автомобиля заняли 30,30 с. Новых запросов конвейеров в журнале гостя не было. На получение готовых команд ушло 22,41 с. Игра вернулась в лаунчер с исключением точки останова. Отдельный профиль CPU снят на другом плане.

## 161 · City view / Панорама города

Build 161 reached the storage checkpoint in 392.83 s. A dark rectangle covered part of the city view. iPadOS later stopped the app at its memory limit. The monitor saw 190,882 completed storage requests. File-backed memory and GPU allocations can overlap in the process totals.

Сборка 161 дошла до контрольной точки за 392,83 с. На панораме города часть кадра перекрывал тёмный прямоугольник. Позже iPadOS завершила процесс по лимиту памяти. Последний замер показал 190 882 завершённых запроса. Файловые отображения и графические выделения могут учитывать одни и те же страницы.

## 162 · Overlapping storage requests / Параллельные запросы DirectStorage

Two overlapping DirectStorage operations spent almost all their time in decompression, including output writes. The game later returned to the launcher while a third request was still active. A guest exception ended the run. In the final recorded frame, three threads polled the same pending request. Its last recorded wait was 98.31 s. Whether it triggered the exception is still unknown.

Две операции DirectStorage шли параллельно. Почти всё время заняли распаковка и запись результата. Позже игра вернулась в лаунчер во время третьего запроса. Игра завершилась с исключением. На последнем кадре три потока опрашивали один незавершённый запрос. Последняя длительность ожидания составила 98,31 с. Причинная связь с исключением пока не доказана.

All 118,193 inspected audio blocks matched immediately after copying into the ring buffer. The input already contained 24,837 repeated non-silent blocks. Audio quality remains unverified.

Все 118 193 проверенных звуковых блока совпали сразу после копирования в кольцевой буфер. На входе уже было 24 837 повторов ненулевых блоков. Качество воспроизведения ещё предстоит проверить.

## 163 · Short display test / Проверка показа

The short test lacked confirmation of a displayed image. There was no game run. Build 164 retained the same executables and repeated the display check under its own build number.

В короткой пробе не удалось подтвердить вывод изображения на экран. Игрового запуска не было. В 164 сохранили тот же набор исполняемых файлов и провели отдельную проверку показа.

## 164 · Loading checkpoint / Контрольная точка загрузки

Build 164 passed 65,485 completed storage requests in 366.81 seconds. The guest later stopped at a breakpoint. The process had reached 12,091.47 MiB on its memory ledger. The available evidence does not identify the condition that triggered the breakpoint.

Сборка 164 прошла отметку в 65 485 завершённых запросов за 366,81 с. Позже сработала точка останова в гостевой программе. К тому времени системный счётчик пика памяти процесса достиг 12 091,47 МиБ. По доступным данным нельзя определить, какое условие вызвало остановку.

## 165 · Street lighting / Освещение улицы

For the first 23 frames with at least 120 draws each, skipped compute dispatches fell from 479 in 164 to zero in 165. The car body disappeared later. With both ray tracing helpers enabled, the driver recorded nonempty acceleration structures. All 49 reports together covered 72,808 draws with no recorded skips. Camera positions and run lengths differ. The last task ledger sample in 165 was 12,254.05 MiB. The system termination report recorded 12,288 MiB. These readings were taken at different times.

В первых 23 кадрах со 120 и более отрисовками число пропущенных вызовов compute упало с 479 в сборке 164 до нуля в 165. Позднее из кадра пропал кузов машины. При включении двух вспомогательных шейдеров трассировки драйвер зарегистрировал непустые структуры ускорения. Во всех 49 отчётах насчитали 72 808 отрисовок без пропусков. Ракурсы и длительность запусков различались. В 165 последний замер пика памяти задачи показал 12 254,05 МиБ. В момент завершения система зафиксировала 12 288 МиБ. Замеры сделаны в разное время.

## 166 · Longer street sequence / Больше кадров улицы

The M5 rendered the lit street, red car and moving characters. The camera turned toward the city before multiple objects disappeared. The run reached 41 frames with at least 120 draws each, up from 23 in 165. Three visible transitions took 26.33 seconds, compared with 24.70 seconds in 165. The camera and draw counts differed. The process again reached its memory limit.

На M5 видны освещённая улица, красная машина и движущиеся персонажи. После поворота камеры к городу часть объектов исчезла. Получили 41 кадр со 120 и более отрисовками. В 165 было 23. Три видимые смены кадра заняли 26,33 с против 24,70 с в 165. Ракурс и число команд различались. Процесс снова достиг лимита памяти.

## 167 · Opening cutscene / Первая катсцена

The M5 displayed the driver, red car and street. Image detail decreased after this sequence. We excluded a later frame with incomplete scenery. iPadOS ended the process at its memory limit. The last sampled headroom of 751.66 MiB preceded the system decision.

The probe used thread-local slot 9, while the game used 72. The driver verified standard access to the extended slot. The probe exercised all four combinations of batching and state deduplication. Heavy frames did not provide a full matched comparison across the four modes.

На M5 в первой катсцене появились водитель, красная машина и улица. Затем изображение потеряло часть деталей. Более поздний кадр с неполным окружением в замер не вошёл. iPadOS завершила процесс при достижении лимита памяти. Последний замер запаса 751,66 МиБ предшествовал этому решению.

В пробе драйвер получил слот 9, в игре 72. Штатное чтение расширенного слота прошло проверку. В пробе проверили четыре сочетания пакетирования и устранения повторов состояния. Для сравнения всех четырёх вариантов на тяжёлых кадрах сопоставимых данных не хватило.

## 168 · Upload preparation / Подготовка отправки

The iPad Pro M5 displayed the street, the car and its passengers. Four consecutive changes took 36.435 s. Later near-white frames were excluded. The process memory ledger peaked at 12,147.41 MiB before iPadOS ended the run. The first 23 heavy reports contained 85,809 draws with no reported compute skips.

На iPad Pro M5 видны улица, автомобиль и пассажиры. Четыре последовательные смены кадра заняли 36,435 с. Последующие почти белые кадры исключены. Пик памяти процесса достиг 12 147,41 МиБ. iPadOS завершила запуск по лимиту процесса. В первых 23 тяжёлых отчётах было 85 809 отрисовок без зарегистрированных пропусков compute.

## 169 · Five changes in the car scene / Пять смен кадра в сцене с автомобилем

The opening scene on iPad Pro M5 showed the street, car and passengers. Five consecutive changes took 39.705 seconds. A later daylight shot still had a dark foreground. Across 40 complete reports the game recorded 98,928 draws with no reported skips. The first 23 heavy reports contained 73,747 draws. The process ledger peaked at 11,996.78 MiB and iPadOS ended the process at its memory limit.

На iPad Pro M5 видны улица, автомобиль и пассажиры. Пять последовательных смен кадра заняли 39,705 с. В последующей дневной сцене остался тёмный передний план. В 40 полных отчётах игра зарегистрировала 98 928 отрисовок без пропусков. Из них 73 747 пришлись на первые 23 тяжёлых отчёта. Пик памяти процесса составил 11 996,78 МиБ. iPadOS завершила процесс по индивидуальному лимиту.

## 170 · Night street / Ночная улица

On iPad Pro M5, five visible changes in the opening scene took 31.890 seconds. This run grouped more descriptor accesses and used wider writes. No new pipeline work or draw skips were recorded in the sample. The characters and car were visible. A dark area remained in the next exterior shot. The OS confirmed the process memory limit after frame 16165.

На iPad Pro M5 пять видимых смен кадра первой сцены заняли 31,890 с. В этой версии расширена группировка обращений к дескрипторам и применены широкие записи. На измеренном участке нет зарегистрированных компиляций и пропусков отрисовки. Видны персонажи и автомобиль. На следующем общем плане осталась тёмная область. После кадра 16165 система подтвердила завершение по лимиту памяти процесса.

Starting one frame earlier gave six changes in 38.486 seconds, or 0.156 FPS. [Both samples](MEASUREMENTS.md#metal-170) come from the same run. The last city view still had a dark lower region. Two system records for the same process, from ReportSystemMemory and launchd, confirmed the memory limit. No separate JetsamEvent file was available.

Если начать на кадр раньше, получим шесть переходов за 38,486 с, или 0,156 FPS. [Оба замера](MEASUREMENTS.md#metal-170) относятся к одному запуску. На последнем городском плане нижняя часть изображения осталась тёмной. Завершение по лимиту памяти подтвердили записи ReportSystemMemory и launchd для одного процесса. Отдельного файла JetsamEvent в выгрузке не было.

## 171 · Timing the night street / Замер ночной сцены

On iPad Pro M5, build 171 reached the night street and a close-up inside the car. Glare and dark areas remain. Four changes in the scene took 32.08 s. We counted 13,166 draws and zero recorded skips in that interval. The process reached the iPadOS memory limit after frame 15695. The run did not establish playable performance or entry into the open world.

На iPad Pro M5 сборка 171 показала ночную улицу и крупный план в салоне машины. Остались засветка и тёмные участки. Четыре смены кадра заняли 32,08 с. В этом отрезке зафиксированы 13 166 отрисовок и ноль пропусков. После кадра 15695 iPadOS завершила процесс по лимиту памяти. Выход в открытый мир и пригодную для игры скорость подтвердить не удалось.

## 172 · Queue residency on M5 / Резидентность на очереди M5

Build 172 kept the residency set on the Metal queue and committed changes without another explicit request on every update. The guest and D3D12 binaries matched 171. The night street, car interior and a daylight shot were visible. Glare and unexpectedly dark regions remain. iPadOS ended the process at its memory limit after the last complete frame record, 14961. The peak footprint was 12,269.44 MiB. The lowest sampled headroom was 24.61 MiB.

В 172 набор резидентности остался на очереди Metal. Изменения публиковались без отдельного запроса резидентности при каждом обновлении. Бинарные файлы гостя и D3D12 совпали с 171. На экране появились ночная улица, салон и дневной ракурс. Остались пересвет и тёмные участки. После последней полной записи кадра 14961 iPadOS завершила процесс по лимиту памяти. Пик достиг 12 269,44 МиБ, минимальный измеренный запас составил 24,61 МиБ.

## 173 · What delayed the street scene / Задержки уличной сцены

On iPad Pro M5 the camera showed a person, a car and a building. Captures confirmed six changes in the scene outside the controls and subtitles. Lighting still alternated between excessive glare and dark areas. The 38 complete scene records contained 103,315 draws with zero reported skips. iPadOS ended the process at its memory limit after the last complete record for frame 15740. The ledger peak reached 12,120.36 MiB. The lowest sampled headroom was 222.22 MiB. The last sample preceded termination.

На iPad Pro M5 видны человек, машина и фасад. Снимки подтвердили шесть смен самой сцены вне кнопок и субтитров. Сохраняются пересвет и тёмные участки. В 38 полных записях сцены зафиксировано 103 315 отрисовок без зарегистрированных пропусков. После последней полной записи кадра 15740 iPadOS завершила процесс по лимиту памяти. Пик по счётчику процесса составил 12 120,36 МиБ. Минимальный измеренный запас 222,22 МиБ относится к выборке до завершения.

## 174 · Nine changes near the car / Девять смен изображения у автомобиля

The same graphics, memory policy and translation limits as in 173 ran on iPad Pro M5. The new descriptor path accepted none of the 8,012 groups that reached it. It will stay off in the control run. A character, a red car and a building remained visible. Highlights still clip and shadows remain too dark. Screen captures confirmed nine changes outside the controls and subtitles. The 41 scene records contained 111,841 draws, no reported skips and no failed pipelines. iPadOS ended the process at its memory limit after frame 17164. A different camera angle and incomplete timing data rule out a speedup claim.

На iPad Pro M5 сохранены графика, политика памяти и лимиты переводчиков 173. В новую ветку поступило 8 012 групп дескрипторов, ни одна не подошла. В контрольном запуске она останется выключенной. На снимках видны персонаж, красный автомобиль и фасад. Есть пересвет и слишком тёмные тени. Подтверждено девять изменений изображения вне управления и субтитров. В 41 записи сцены 111 841 отрисовка без зарегистрированных пропусков и отказов конвейеров. После кадра 17164 iPadOS завершила процесс по лимиту памяти. Различия ракурсов и неполные данные о времени не позволяют утверждать, что игра ускорилась.

## 175 · Tracking waits in the street scene / Ожидания в уличной сцене

The control run on iPad Pro M5 kept the graphics settings and disabled the descriptor experiment from 174. Five screen captures showed four scene changes. The interval contained 13,219 recorded draws and no reported skips. The frame rate was 0.126–0.132 FPS. Shorter list retrieval in a separate four-frame sample did not shorten the total interval. The process reached its memory limit after frame 15949.

В контрольном запуске на iPad Pro M5 сохранили параметры графики и отключили эксперимент с дескрипторами из 174. На пяти снимках видны четыре смены сцены. За этот отрезок зарегистрировано 13 219 отрисовок без пропусков и 0,126–0,132 FPS. На другом участке получение списков заняло меньше времени. Общее время четырёх кадров выросло. После кадра 15949 процесс достиг лимита памяти.

[Measurements / Замеры](MEASUREMENTS.md#metal-175)

## 176 · One semaphore on the frame path / Один семафор на пути кадра

Build 176 kept the graphics settings and added timing for thread waits. Seven screen captures confirmed six changes in the street scene. The sample contained 18,430 draws with no recorded skips or new guest pipelines. Two nearly white images later in the run were excluded. The last confirmed frame was 16358. The process reached its memory limit. No speedup was established.

В 176 сохранены настройки графики и добавлено измерение ожиданий. Семь снимков подтвердили шесть смен уличной сцены. В выборке 18 430 отрисовок без зарегистрированных пропусков и новых гостевых конвейеров. Два почти белых изображения позднее в запуске исключены. Последний подтверждённый кадр 16358. Система завершила процесс по лимиту памяти. Ускорение не установлено.

[Measurements / Измерения](MEASUREMENTS.md#metal-176)

## 177 · Heap reads and visible changes / Чтение кучи и смены изображения

The same code and graphics settings as in 176 were used with one change to the preliminary descriptor check. The street scene reached the credits. Eight captures showed seven changes, with some parts of the scene still dark. The system ended the run at the process memory limit after frame 16431. The reduced check count did not establish a frame rate improvement. The next control will use the original setting.

В 177 при том же коде и графических настройках изменили только режим предварительной проверки дескрипторов. В уличной сцене появились титры. Восемь снимков показали семь смен изображения, местами сцена осталась тёмной. После кадра 16431 система завершила процесс по лимиту памяти. Число проверок уменьшилось, ускорение не доказано. Для следующего контроля выбран прежний режим.

[Measurements / Измерения](MEASUREMENTS.md#metal-177)

## 178 · Tracing the frame thread / Ожидания потока показа

Build 178 restored the heap settings from 176. Frame 17138 showed the steering wheel and car interior. Frame 17140 showed the street, a character and a car. The capture series missed 17139, so we did not calculate FPS across that gap. The trace identified the thread that ended 17 long waits. Later, Metal reported one command buffer error. iPadOS ended the process at its memory limit.

В 178 вернули настройки графической кучи из 176. На кадре 17138 видны руль и салон, на 17140 — улица, персонаж и машина. Снимка 17139 нет, поэтому через этот разрыв FPS не считали. Во всех 17 длинных ожиданиях удалось установить поток, который подавал сигнал. Позже Metal сообщил об ошибке одного командного буфера. iPadOS завершила процесс по лимиту памяти.

[Measurements / Измерения](MEASUREMENTS.md#metal-178)

<a name="through-355"></a>
## 179–355 · Opening scene on M5 / Первая сцена на M5

**34 game runs with terminal records.** The [CSV](../data/madeira.csv) covers builds 179, 180, 181, 182, 183, 184, 185, 186, 187, 188, 189, 190, 191, 192, 193, 194, 197, 198, 210, 218, 219, 222, 233, 249, 258, 268, 275, 278, 307, 315, 324, 340, 344, 355. The gaps include component changes and isolated workloads. The operating system recorded a per-process memory limit in 31 runs and a memory high-water termination in 184, 190 and 324.

**34 игровых запуска с подтверждённым завершением.** В [CSV](../data/madeira.csv) вынесены замеры каждого запуска из списка выше. Промежуточные номера также присваивались отдельным компонентам и коротким пробам. В 31 запуске система указала лимит процесса. Сборки 184, 190 и 324 завершились с причиной HIGHWATER.

| Builds / Сборки | What the device showed | Что подтверждено на устройстве |
| --- | --- | --- |
| 179–190 | Seven changes in 179 gave a USB range of 0.146–0.152 FPS. Build 184 had no continuous visible interval. | В 179 семь смен дали 0,146–0,152 FPS по USB. В 184 непрерывной видимой серии нет. |
| 191–194 | The 191 reference averaged 0.25725 FPS. The selected 192 and 194 intervals averaged 0.21454 and 0.19713 FPS. | Контроль 191 дал 0,25725 FPS. На выбранных участках 192 и 194 получены 0,21454 и 0,19713 FPS. |
| 197–249 | Captures isolated parts of command translation and XMem. The 210 game interval took 60.21 s for ten visible changes. | Захваты позволили разобрать часть перевода команд и обращений XMem. В игре 210 десять смен заняли 60,21 с. |
| 258–278 | The street, headlights and subtitles were visible in 258. The lit façade disappeared in a later view in 278. | В 258 видны улица, свет фар и субтитры. В одном из ракурсов 278 пропал освещённый фасад. |
| 307–340 | Twenty changes in 324 took 69.88 s. A shorter interval in 340 took 42.95 s for eleven. Both ended under memory pressure. | В 324 двадцать смен заняли 69,88 с. В 340 одиннадцать смен заняли 42,95 с. Обе сборки завершились по памяти. |
| 344 | Seventeen changes in 60.75 s. The lowest rolling eight-change USB bound was 0.24615 FPS. | Семнадцать смен за 60,75 с. Минимальная нижняя граница USB на восьми сменах составила 0,24615 FPS. |
| 355 | Thirteen changes in 51.31 s. The run reached the lit street, then lost background detail and ended at the memory limit. | Тринадцать смен за 51,31 с. После освещённой улицы пропала часть окружения, затем система завершила процесс по лимиту памяти. |

[Frame timing, graphics, XMem and Jetsam / Время кадра, графика, XMem и Jetsam](MEASUREMENTS.md#metal-355)

<a name="through-439"></a>
## 364–439 · First player input / Первое управление

| Build | Observation | Наблюдение |
| --- | --- | --- |
| 364 | The sender waited 9.22 seconds for a worker. FEX did not change generations during this interval. | Поток отправки ждал рабочий поток 9,22 с. За это время поколение FEX не сменилось. |
| 405 | The full sample averaged 0.225 FPS. Eleven transitions without recorded pipeline work averaged 0.241 FPS. | На всём отрезке получили 0,225 FPS. На 11 переходах без зарегистрированной работы над конвейерами получили 0,241 FPS. |
| 412 | Six of 16 visible changes took more than four seconds each. The sample averaged 0.267 FPS. | Шесть из 16 смен заняли больше четырёх секунд каждая. Средняя частота на участке составила 0,267 FPS. |
| 418 | The interior appeared after missing street geometry. Seven guest breakpoints were recorded. | После пропадания части уличной геометрии появился интерьер. В гостевом коде семь раз сработал INT3. |
| 424 | GPU recovery preceded the memory termination by about 125 seconds. Eight changes took 32.90 seconds on the verified interval. | Между восстановлением GPU и завершением по памяти прошло около 125 с. На проверенном участке восемь смен заняли 32,90 с. |
| 430 | The car dialogue ran at 0.763 FPS. FEX kept the same generation throughout the interval. | Диалог в машине шёл с частотой 0,763 FPS. За этот отрезок FEX ни разу не сменил поколение. |
| 436 | The car dialogue reached 0.941 FPS. The log recorded 36,794 draws and no skips in this interval. | В диалоге в машине получили 0,941 FPS. На этом отрезке журнал зафиксировал 36 794 отрисовки без пропусков. |
| 439 | The player walked and turned the camera indoors. Jetsam ended the run before five minutes of control. | В помещении удалось пройти несколько шагов и повернуть камеру. До пяти минут управления iPadOS завершила игру по лимиту памяти. |

**439 · FAUST-001.** The experimental profile requested half scale, disabled ray tracing effects and set a 256 px cap for eligible streamed textures. The filter matched zero textures. The courtyard still showed gaps in the ground. The reason the filter missed active textures remains unresolved.

**439 · FAUST-001.** В экспериментальном профиле задали масштаб ½, отключили эффекты трассировки лучей и ограничили подходящие потоковые текстуры до 256 пикселей. Под фильтр не попала ни одна текстура. Во дворе оставались провалы в покрытии. Причину пропуска активных текстур установить не удалось.

[Measurements / Замеры](MEASUREMENTS.md#metal-439) · [CSV](../data/madeira.csv)

<a id="baremetalvi"></a>

## BareMetalVI · 28 Dec 2026

**LeonidaNext is closed indefinitely.** The following results cover a separate experiment on iPad Pro M5. Indoor movement and camera control were confirmed in the earlier Madeira build 439.

- **BM-010** reached a recorded peak of 12,268 MiB during loading. The system confirmed termination at the process memory limit. Only a loading or black screen was reported.
- **BM-012** crashed after 119.4 seconds with `EXC_BAD_ACCESS` (`SIGSEGV`). The last capture was black. Metal reported memory pressure despite about 5.2 GiB of process headroom. The cause of the crash remains unresolved.
- **BM-013** enabled prewarming of recorded graphics pipelines and lowered the system wired-memory threshold for texture reclamation from 8 to 7 GiB. Eighteen checks passed on Mac. No M5 result was confirmed before closure.

**Проект LeonidaNext закрыт на неопределённый срок.** Ниже приведены результаты отдельного эксперимента на iPad Pro M5. Управление персонажем и камерой в помещении удалось подтвердить в сборке 439 на Madeira.

- **BM-010** во время загрузки достигла зарегистрированного пика в 12 268 МиБ. Система подтвердила завершение по лимиту памяти процесса. На экране видели только загрузку или чёрный фон.
- **BM-012** завершилась через 119,4 секунды с ошибкой `EXC_BAD_ACCESS` (`SIGSEGV`). Последний снимок был чёрным. Metal сообщил о нехватке памяти при запасе процесса около 5,2 ГиБ. Причина сбоя осталась неустановленной.
- **BM-013** включила прогрев записанных графических конвейеров. Порог системной wired-памяти для начала освобождения текстур снизили с 8 до 7 ГиБ. На Mac прошли 18 проверок. К моменту закрытия подтверждённых результатов на M5 не было.
