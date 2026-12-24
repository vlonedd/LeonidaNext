[LeonidaNext](../README.md) · [По-русски](../README.ru.md) · [Measurements](MEASUREMENTS.md)

# Opening scene · Первая сцена

**iPad Pro M5 / 23–24 December 2026 / VODKA + Madeira**  
Six 2048 × 1411 WebP captures, preserved as supplied. Select a frame for the original. The overlay, touch controls and exposure defects are part of the captures.

Шесть кадров с iPad без обрезки и коррекции цвета. Первые три относятся к сборке 136. Четвёртый сделан в отдельном запуске 139. Два последних сняты 24 декабря в 154. Интервалы между снимками нельзя использовать для расчёта FPS.

[01 · Exposure](#01--exposure) · [02 · Horizon](#02--horizon) · [03 · Dialogue](#03--dialogue) · [04 · Camera](#04--camera) · [05 · Subtitle](#05--subtitle) · [06 · Credits](#06--credits)

## 01 · Exposure

[![Build 136. Pale blue-white field with a bright central shape. The controls and overlay are visible.](../assets/captures/136-exposure.webp)](../assets/captures/136-exposure.webp)

**136 · 1,150 pipelines ready.** The overlay remains legible while the center is nearly white. This frame alone cannot establish that a cutscene has started.

Панель и кнопки видны, почти всё остальное пересвечено. По одному этому кадру начало катсцены установить нельзя.

## 02 · Horizon

[![Build 136. A line of palms appears on the right, along with two vertical trunks and a dark foreground.](../assets/captures/136-horizon.webp)](../assets/captures/136-horizon.webp)

**136 · 1,220 pipelines ready.** A horizontal boundary, distant palms and two vertical trunks are now visible. The near-black foreground still lacks recognizable surfaces.

Справа видны пальмы, ближе к центру — два ствола. В нижней части изображения почти нет различимых поверхностей.

## 03 · Dialogue

[![Build 136. The first subtitle is visible below disconnected fragments of the scene.](../assets/captures/136-dialogue.webp)](../assets/captures/136-dialogue.webp)

**136 · 1,221 pipelines ready, 2 building.** The game displays a subtitle. The bright foreground fragments and isolated dark shapes are useful landmarks for a future comparison at this camera angle.

Появилась первая реплика. При повторном запуске в том же ракурсе стоит проверить, восстановились ли поверхности вокруг светлых фрагментов и тёмных объектов вверху справа.

## 04 · Camera

[![Build 139. A different subtitle, a suspended foreground fragment and the line of trees on the right.](../assets/captures/139-dialogue.webp)](../assets/captures/139-dialogue.webp)

**139 · 1,307 pipelines ready.** The camera and subtitle differ from capture 03. Floating shapes and missing foreground geometry remain visible. This later moment cannot establish a quality improvement over 136.

Ракурс и реплика сменились. Передний план по-прежнему почти пустой. Для оценки улучшения графики нужны снимки в одной и той же точке диалога.

## 05 · Subtitle

[![Build 154. A white subtitle at the bottom of a black frame with the touch controls and performance overlay.](../assets/captures/154-dialogue.webp)](../assets/captures/154-dialogue.webp)

**154 · 24 December · 04:49:35 device time.** Madeira displayed the first subtitle. The overlay reported 1,657 pipelines ready. No characters or environment are visible behind the text.

На iPad появилась первая реплика. На панели видно 1 657 готовых конвейеров. Фон за субтитрами остаётся чёрным.

## 06 · Credits

[![Build 154. Pink character art credits on the right over a black background.](../assets/captures/154-credits.webp)](../assets/captures/154-credits.webp)

**154 · 24 December · 04:55:41 device time.** After five lines of dialogue, pink credits appeared on the right. The overlay reported 1,772 pipelines ready. The game continued loading after this capture.

После пяти реплик справа появились розовые титры. На панели видно 1 772 готовых конвейера. После этого снимка загрузка продолжалась.

## Reading the overlay · Как читать панель

The ready count describes pipelines available at the instant of capture. It says little about whether the pipelines required for a particular draw succeeded. The rounded FPS display can read zero during long intervals. The [timing table](MEASUREMENTS.md#frames) uses separate run measurements.

Число готовых конвейеров не показывает, сколько команд реально исполнилось. При длинных паузах на панели виден ноль FPS. Замер 0,09 кадра/с сделан отдельно по серии кадров.

[SHA-256 for the six published files](../data/captures.sha256) · [Build history](BUILDS.md)

The hashes identify these published copies. They cannot independently establish when or where a frame was captured.
