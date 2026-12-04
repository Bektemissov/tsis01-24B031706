---
id: 3
date: 2026-12-05
tool: Claude desktop app, Code tab (Claude Code agent mode with files, terminal and browser)
model: claude-opus-5-5 (Claude Opus 5.5, as shown by the app)
stage: debugging
---
## Prompt summary

The author opened the site in Safari on a MacBook and sent a screenshot: the bottom of the big name on the
first screen was cut off. The assistant found the cause, changed the CSS and asked the author to re-check
in Safari (the assistant could not see the Safari window itself).

## Exact prompt

Screenshot attached: `docs/evidence/df01-safari-name-cut.png` (cropped to the page; the browser bar was removed).

> имя обрезано

## Complete response

(Verbatim. Clickable file links are shown as plain file names.)

Исправил: имя больше не обрезается.

**В чём была причина:** Safari рисует узкий шрифт (на Mac это DIN Condensed) ниже внутри строки, чем Chrome. А строки имени были с обрезкой краёв, чтобы буквы «выезжали» снизу при загрузке. Поэтому в Safari низ букв «ISKANDER» срезало, а в Chrome всё выглядело нормально.

**Что поменял в css/style.css:**
- убрал обрезку у строк имени и чуть увеличил межстрочный интервал;
- анимацию «выезда снизу» заменил на плавное появление со сдвигом, ей обрезка не нужна.

**Проверь, пожалуйста:** обнови страницу в Safari с очисткой кэша, **Cmd + Shift + R**. Я хотел посмотреть сам, но окно Safari на другом рабочем столе, и я вижу только пустое окно.

```text
Готово:        убрал обрезку имени, заменил анимацию появления.
Проверено:     что правка применилась в файле; в Safari — не проверено.
Осталось:      твоя проверка в Safari, ответы на вопросы 1–5 из прошлого сообщения, потом репозиторий и документы TSIS.
От тебя сейчас нужно: обновить страницу в Safari (Cmd+Shift+R) и сказать, видно ли имя целиком.
```

Имя в Safari после обновления видно целиком или всё ещё обрезано?

**Follow-up from the author (verbatim):** «Да, целиком»

## Output used

The CSS change in `src/css/style.css`:

```diff
-  font: 700 clamp(2.9rem, 12.5vw, 9.5rem)/.88 var(--display);
+  font: 700 clamp(2.9rem, 12.5vw, 9.5rem)/.92 var(--display);
-.hero__line { display: block; overflow: hidden; padding-bottom: .04em; }
+.hero__line { display: block; padding-block: .02em .06em; }
-@keyframes rise { from { transform: translateY(105%); } to { transform: none; } }
+@keyframes rise { from { opacity: 0; transform: translateY(.3em); } to { opacity: 1; transform: none; } }
```

## Problems found

- DF-01: the defect appeared only in Safari; the assistant's own checks used Chromium, so it was missed in exchange 2.
- The assistant could not verify the fix itself (Safari window was on another macOS Space); the author verified it.
- Automated tests still do not run in WebKit (listed as a known limitation).

## Changes made

`src/css/style.css` as shown above. Recorded as DF-01 in `docs/04_testing.md` and test T-28 in `docs/tests.csv`.

## Verification sources

- The author's Safari screenshot before the fix.
- The author's confirmation after a hard reload: «Да, целиком».
