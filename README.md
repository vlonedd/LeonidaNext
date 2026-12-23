# LeonidaNext

**GTA VI on iPad Pro M5 · On-device compatibility research**

[English](#english) · [Русский](#русский)

## English

On **23 December 2026**, build **139** reached the opening cutscene of Grand Theft Auto VI on a physical iPad Pro M5. The game ran locally through Playport, Wine, FEX and VODKA. The iPad rendered the frames. No console, PC or cloud video stream was involved.

**Status — partial rendering.** The game accepted the PLAYER A input, displayed the loading artwork and advanced through two different lines of dialogue. The camera angle and lighting changed. Palm trees and isolated objects appeared, but large parts of the scene were missing and the image was overexposed. Playable free movement has yet to be demonstrated.

### Build 139 · Observations

| Measurement | Result | Scope |
| --- | --- | --- |
| Frame rate | 0.09 FPS | Three consecutive frames, 13,778–13,780, with no new pipeline builds recorded. The scene was incomplete. |
| Command lists | 74.5% of elapsed time | Includes both processing and waiting over the same three frames. |
| Direct draw failures | 933 | All direct failures on frame 13,777 involved mesh pipelines. |
| Process memory | 11,051.3 MiB | One `phys_footprint` sample at 91,645 completed DirectStorage requests. The peak was higher. |

The game later returned to the launcher. Metal had failed to grow a graphics heap, followed by a failed 32 MiB upload buffer allocation. The system logs reviewed for this run did not establish a Jetsam termination.

### Next milestone

Separate MacBox tests on the M5 produced matching pixels for direct and indirect mesh draws. The next step is to evaluate Madeira’s D3D12-to-Metal path with the working build 139 runtime. The comparison will use the same dialogue sequence, checking visible geometry, displayed frame intervals and peak process memory.

This repository is a development log. The measurements come from project runs and have not been independently reproduced. It contains no game files, executable builds, source code or installation package. LeonidaNext is an independent project unaffiliated with Rockstar Games or Take-Two Interactive.

---

## Русский

**23 декабря 2026 года** сборка **139** дошла до вступительной катсцены Grand Theft Auto VI на физическом iPad Pro M5. Игра работала локально через Playport, Wine, FEX и VODKA. Кадры отрисовывал сам iPad. Трансляция с консоли, ПК или облачного сервиса не использовалась.

**Статус — частичная отрисовка.** Игра приняла нажатие на экране PLAYER A, показала загрузочную иллюстрацию и дошла до двух разных реплик. Менялись ракурс камеры и освещение. На экране появились пальмы и отдельные объекты, но большая часть окружения отсутствовала, а изображение было пересвечено. Свободное перемещение по игровому миру пока не подтверждено.

### Сборка 139 · Наблюдения

| Показатель | Результат | Условия измерения |
| --- | --- | --- |
| Частота кадров | 0,09 кадра/с | Три последовательных кадра 13 778–13 780 без зарегистрированных новых сборок конвейеров. Сцена неполная. |
| Командные списки | 74,5% времени | Обработка и ожидание за те же три кадра. |
| Отказы прямой отрисовки | 933 | Все прямые отказы на кадре 13 777 были связаны с конвейерами mesh-шейдеров. |
| Память процесса | 11 051,3 МиБ | Один замер `phys_footprint` после 91 645 завершённых запросов DirectStorage. Пик был выше. |

Позже игра вернулась в лаунчер. Сначала Metal не смог расширить графическую кучу, затем не удалось выделить буфер загрузки на 32 МиБ. В изученных системных журналах этого запуска нет подтверждения завершения процесса через Jetsam.

### Следующий этап

В отдельных тестах MacBox на M5 прямая и косвенная отрисовка mesh дали одинаковые пиксели. Теперь планируем проверить реализацию D3D12 через Metal из Madeira на базе рабочего окружения сборки 139. На том же участке диалога сравним видимую геометрию, интервалы между показанными кадрами и пиковое потребление памяти процесса.

Это дневник разработки. Результаты получены в ходе собственных запусков проекта и пока не воспроизведены независимо. Репозиторий не содержит игровых файлов, исполняемых сборок, исходников или установочного пакета. LeonidaNext — независимый проект, не связанный с Rockstar Games или Take-Two Interactive.
