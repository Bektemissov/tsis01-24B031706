---
id: 6
date: 2026-12-05
tool: Claude desktop app, Code tab (Claude Code agent mode with files, terminal and browser)
model: claude-opus-5-5 (Claude Opus 5.5, as shown by the app)
stage: review
---
## Prompt summary

The author asked the assistant to review the site's code for bugs, security and accessibility and to give a list of
findings. The assistant read every file in `src/`, checked suspected problems in a browser (local copy and the live
site) and returned 8 findings with evidence and a suggested decision for each. The author then decided on each finding
(see "Output used").

## Exact prompt

> Проверь код сайта на ошибки, безопасность и доступность, дай список замечаний

## Complete response

(Verbatim.)

Проверил весь код сайта: `index.html`, `404.html`, `style.css`, три JS-файла и `.htaccess`. Нашёл **8 замечаний**: серьёзных дыр в безопасности нет, главные проблемы в доступности и в кэше хостинга. Каждое подозрение я проверил в браузере, кроме R-06 (там нужен VoiceOver).

### Замечания (от важного к мелкому)

**R-01. Меню на телефоне неудобно с клавиатуры.** *Доступность, важно.*
В коде ссылки меню стоят раньше кнопки меню. Поэтому после открытия меню клавиша Tab ведёт не в меню, а в текст страницы за ним («See projects», «GitHub profile»…), а меню остаётся открытым поверх.
Проверено: на экране 375 px открыл меню и нажал Tab 9 раз. Фокус ни разу не попал на пункты меню.
Как исправить: при открытии меню переводить фокус на первый пункт, а Tab с последнего пункта возвращать на кнопку.
Мой совет: **принять**.

**R-02. Хостинг кэширует CSS и JS на 30 дней.** *Ошибка после обновлений.*
InfinityFree отдаёт `style.css` и все `.js` с заголовком `Cache-Control: max-age=2592000` (30 дней), а HTML — без кэша. Если обновить сайт, посетитель может получить новый HTML со старым `i18n.js`: новые тексты останутся на английском, а вёрстка поедет.
Проверено: заголовки ответа на живом сайте.
Как исправить: добавить к ссылкам на файлы номер версии (`css/style.css?v=2`) и менять его при каждом обновлении.
Мой совет: **принять**.

**R-03. Имя кнопок языков не совпадает с надписью.** *Доступность (WCAG 2.5.3).*
На кнопках написано «KK / RU / EN», а экранный диктор и голосовое управление видят «Қазақша / Русский / English». Человек, который управляет голосом и говорит «нажми KK», кнопку не найдёт.
Проверено: дерево доступности в Chromium.
Как исправить: имя вида «KK — Қазақша», чтобы видимый текст был в начале.
Мой совет: **принять**.

**R-04. Зелёная точка «Online demo» мигает даже при «уменьшить движение».** *Доступность.*
Правило для `prefers-reduced-motion` сокращает длительность анимации почти до нуля, но повтор остаётся бесконечным, и анимация продолжает работать.
Проверено: в Chromium с включённым «reduce motion» точка отдаёт `animation-iteration-count: infinite`, состояние `running`.
Как исправить: добавить в то же правило `animation-iteration-count: 1 !important`.
Мой совет: **принять**.

**R-05. Ссылки открываются в новой вкладке без предупреждения.** *Доступность.*
Три ссылки (GitHub ×2, демо) имеют `target="_blank"`. Стрелка ↗ скрыта от диктора, поэтому незрячий пользователь не узнает, что открылась новая вкладка.
Как исправить: я предлагаю добавить скрытый текст «(открывается в новой вкладке)» на трёх языках. Есть и другой вариант: просто убрать `target="_blank"`, чтобы ссылки открывались в той же вкладке, тогда предупреждать не нужно.
Мой совет: **решать тебе**. Это вопрос вкуса, и тут уместно поправить моё предложение.

**R-06. Safari может не объявлять списки списками.** *Доступность, не проверено.*
У списков стоит `list-style: none`. Известная особенность Safari + VoiceOver: такие списки читаются как обычный текст, без «список, 6 элементов».
Проверено: нет, VoiceOver я не запускал. Это известное поведение WebKit, а не наблюдение.
Как исправить: добавить `role="list"` к спискам с убранными маркерами.
Мой совет: **принять** или отложить. Правка безопасная, проверить можно на твоём Mac через VoiceOver.

**R-07. Если `main.js` не загрузится, язык страницы будет указан неверно.** *Мелочь.*
`boot.js` сразу ставит `<html lang="kk">` (или `ru`), а перевод делает `main.js`. Если `main.js` не загрузится, текст останется английским с пометкой «казахский», и диктор будет читать английский с казахским произношением.
Как исправить: ставить `lang` только после перевода.
Мой совет: **отклонить** или принять, на твой выбор. Случай очень редкий: перевод и язык ломаются одновременно, и пометка — не главная беда.

**R-08. Нет заголовка HSTS (`Strict-Transport-Security`).** *Безопасность.*
Обычно этот заголовок советуют, чтобы браузер никогда не открывал сайт по `http://`.
Мой совет: **отклонить**. Весь домен `.app` внесён в список HSTS preload, встроенный в браузеры, поэтому `bektemissov.freedev.app` в Chrome, Safari и Firefox и так открывается только по HTTPS. Плюс в `.htaccess` уже есть переадресация с http на https (проверено на живом сайте). Заголовок ничего не добавит.

### Что проверил и где проблем нет
- **Внедрение кода:** текст вставляется только через `textContent`, `innerHTML` нигде нет; `?lang=` принимает только `kk`, `ru`, `en`.
- **CSP** строгий (`default-src 'self'`): нет встроенных скриптов и стилей, нет внешних запросов.
- **Внешние ссылки** с `rel="noopener"`.
- **Защитные заголовки** на живом сайте есть все, кроме HSTS (см. R-08).
- **Секреты:** паролей, ключей и личных данных в коде нет.
- **Доступность:** контраст текста от 4.5:1; заголовки идут по порядку (h1 → h2 → h3); есть ссылка «Перейти к содержимому» и видимая рамка фокуса; у кнопок понятные имена; Escape закрывает меню.
- **Страница 404** отдаёт код 404 и работает по любому адресу.

### Что дальше
Реши по каждому замечанию: **принять**, **исправить** (взять с поправкой) или **отклонить** (и почему). По заданию нужно минимум 3 принятых, 1 исправленное и 1 отклонённое. Если согласен с моими советами, напиши, например:
«R-01, R-02, R-03, R-04, R-06 — принять; R-05 — исправить: убрать target=_blank; R-07, R-08 — отклонить».
После этого сделаю рефакторинг по принятым замечаниям: это будет запись 7.

```text
Готово:        обзор всего кода, 8 замечаний с проверкой и советом.
Проверено:     R-01–R-04 и R-08 — в браузере (локально и на живом сайте); R-05 и R-07 — по коду; R-06 — не проверено.
Осталось:      твоё решение по замечаниям → правки и тесты (запись 7) → 05_ai_review.md; T-29; рефлексия; v1.0; файлы для сдачи.
От тебя сейчас нужно: решение по каждому замечанию R-01…R-08.
```

## Output used

The author's reply (verbatim): «Согласен с советами» — he accepted the assistant's suggested decisions, including
the example answer line: R-01, R-02, R-03, R-04, R-06 accepted; R-05 corrected (remove `target="_blank"` instead of
adding hidden text); R-07 and R-08 rejected. Table with reasons: `docs/05_ai_review.md`. The fixes are in exchange 7.

## Problems found

- The suggested decisions came from the assistant; the author approved them rather than writing his own reasons.
- R-06 is based on known Safari/VoiceOver behaviour, not on an observation: VoiceOver was not run.
- R-08's rejection relies on the `.app` HSTS preload list, a known browser fact; it was not re-checked in the preload list during this review.
- The same AI that wrote the code did the review, so it may miss its own blind spots.

## Changes made

None in this exchange (review only). Fixes were made in exchange 7.

## Verification sources

- Chromium checks during the review: Tab order with the mobile menu open, accessibility names of the language buttons,
  computed animation style with reduced motion (local copy of `src/`).
- Live site response headers (`Cache-Control: max-age=2592000` for CSS/JS, no HSTS, http → https redirect).
