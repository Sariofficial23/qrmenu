# Meta Pixel и заявки Umra Consulting

Статус: код подготовлен и проверен локально. В production не опубликован.
Поступление событий в Meta Events Manager не подтверждено.

## Что обнаружено

- Vercel: `umra-consulting`, production commit `e466fdf9a5d2df9e112d5f64e13038afeeac83de`.
- GitHub: `Sariofficial23/qrmenu`, ветка `claude/wizardly-babbage-rooz7q`.
  Изменения подготовлены от её актуального head `019011b`.
- Приложение в `umra/`: HTML/CSS/JavaScript, Vercel Node.js Functions.
- Одна форма `#form` в `index.html`; кнопки тарифов и модальные окна ведут к ней.
- Раньше сервер только отправлял Telegram, базы не было. Honeypot возвращал HTTP 200,
  и прежний клиент ошибочно мог считать его Lead. Клиент также отправлял тариф в Meta.
- Pixel loader существовал в `main.js`, но `metaPixel` был пустым. CAPI в коде нет;
  пользователь подтвердил отсутствие внешней серверной отправки.
- В подключённом Vercel проверены только имена переменных: есть Telegram и DIAG_KEY;
  META_* и Redis отсутствуют. Существующие секреты не читались и не менялись.

## Поведение после установки

`POST /api/lead` проверяет ввод, Origin, honeypot и лимит 5 новых заявок за 10 минут
на IP. Атомарная Redis Lua-команда сохраняет заявку, ключ идемпотентности и outbox.
Повтор того же request_id возвращает прежний event_id. Изменённое содержимое при
том же ключе даёт HTTP 409. Срок хранения заявки и идемпотентности — 30 дней;
для эксплуатации согласуйте этот срок с вашей политикой хранения данных.

Только ответ `{ok:true, saved:true, event_id, tracking_allowed:true}` позволяет
браузеру отправить `fbq('track', 'Lead', {}, {eventID: eventId, ...})`.
Клиент дополнительно проверяет согласие на момент отправки и на момент ответа.
Флаг in-flight блокирует параллельный submit; память и sessionStorage защищают
от повторного browser Lead. Сетевой повтор сохраняет request_id.

Для новой заявки после успешной отправки нужно отредактировать поля формы.
Идемпотентность различает попытки отправки по ключу: сознательный новый запрос
с новым ключом считается новой заявкой, даже если введён тот же телефон.

В Meta отправляются:

| Событие | Условие | Данные |
| --- | --- | --- |
| PageView | Один раз за загрузку документа, после согласия | Без параметров заявки |
| ViewContent | Не менее 50% карточки в viewport; один раз на карточку | Без названий и идентификаторов тарифов |
| Contact | Нажатие телефона или Telegram | channel=phone / telegram; это клик, не состоявшийся звонок |
| Lead, browser | Только подтверждённое сохранение + согласие | Пустой custom payload, eventID |
| Lead, CAPI | После сохранения, если META_CAPI_ENABLED=true + согласие | Тот же event_id, исходный event_time, website, корневой URL, UA, разрешённые fbp/fbc |

Реальной SPA-маршрутизации здесь нет: якоря, скролл, переключение UZ/RU и модальные
окна не порождают дополнительные PageView. SDK грузится асинхронно и только после
opt-in. Checkbox рекламной аналитики находится в footer, по умолчанию выключен,
с текстами UZ/RU. Это единственный добавленный элемент интерфейса.

UTM и fbclid сохраняются в sessionStorage только с согласием; при отказе очищаются.
После сохранения атрибуции query string удаляется из URL до загрузки Meta SDK:
SDK сам читает адрес страницы, одного event_source_url недостаточно.
Параметры атрибуции идут в серверное хранилище и Telegram, но не в Meta custom_data.
В Telegram не отправляются fbp/fbc, UA и служебные токены.

Автоконфигурация Pixel отключена до init, advanced matching с именем/телефоном не
добавлялся. Сайт посвящён религиозным поездкам: отсутствие названия тарифа само
по себе не доказывает допустимость всей передачи. Перед включением проверьте
категорию источника и ограничения Meta Business Tools для этого бизнеса, а также
разрешённые данные в фактических запросах. В Events Manager отключите automatic
advanced matching и автоматические события/Event Setup Tool для этого сайта;
иначе настройки аккаунта могут создать дополнительный путь событий.

## Vercel: обязательная настройка до публикации

Сохраните проект, домены, Root Directory `umra` и существующие Telegram-секреты.
Файл `vercel.json` задаёт `npm run build`, output `public`, Functions до 60 секунд.
Не направляйте Root Directory на весь репозиторий: там есть другое приложение.

В Settings → Environment Variables добавьте из `.env.example`:

| Переменная | Значение / назначение |
| --- | --- |
| META_PIXEL_ID | 2580421955780064 |
| NEXT_PUBLIC_META_PIXEL_ID | Не нужна для plain JS; необязательный alias ID |
| SITE_ORIGIN | https://umra-consulting.vercel.app, без завершающего слеша |
| UPSTASH_REDIS_REST_URL | HTTPS REST endpoint постоянной Redis DB |
| UPSTASH_REDIS_REST_TOKEN | Серверный read/write token этой DB |
| TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID | Оставить существующие production значения |
| META_ACCESS_TOKEN | Серверный CAPI token для указанного dataset |
| META_CAPI_ENABLED | true после проверки токена и допустимости интеграции |
| META_GRAPH_API_VERSION | v25.0, параметризована; поддерживаемую версию сверять при обновлении |
| META_TEST_MODE | false для обычной production работы |
| META_TEST_EVENT_CODE | Пусто в production |
| CRON_SECRET | Случайный длинный секрет для outbox worker |

Redis требуется с постоянным хранением, без eviction заявок; ограничьте доступ и
включите необходимые резервные копии. Новый сторонний аккаунт/DB автоматически не
создавался. Стоимость и выбранный тариф остаются на настройку владельцу.
Без Redis `/api/lead` возвращает 503 и не создаёт ложного события успеха.
Поэтому не публикуйте этот пакет раньше настройки Redis.

Публичный `/api/analytics-config` возвращает только ID. Access token не попадает в
браузер, GitHub, public/, Telegram и логи. Это обычный JavaScript, поэтому сборка
не подставляет NEXT_PUBLIC_* автоматически как Next.js.

Для preview используйте отдельные Redis и Telegram test-chat и точный preview
origin в SITE_ORIGIN. Не подключайте preview к чату реальных менеджеров.

## Повторы и ограничения доставки

После сохранения выполняется попытка отправки Telegram и CAPI. Ошибка внешнего API
не превращает сохранённую заявку в неуспех; задача остаётся в Redis outbox.
Обычный повтор POST также запускает обработку. Запросы обработки защищены Redis
lock; для CAPI сохраняются исходные event_id и event_time.

Для автоматического восстановления обязательно настройте планировщик:
GET `/api/retry-leads` с `Authorization: Bearer <CRON_SECRET>` каждые 1–5 минут.
Endpoint читает только существующие записи outbox, не принимает произвольные
данные конверсий. За вызов обрабатывается до 3 записей; увеличивайте частоту/worker
при росте нагрузки и контролируйте размер outbox в Redis.
Расписание намеренно не включено автоматически: ограничения Vercel зависят от
тарифа. На подходящем тарифе добавьте `crons` в vercel.json, например:

```json
"crons": [{"path": "/api/retry-leads", "schedule": "*/5 * * * *"}]
```

Требуется обычная настройка Vercel CRON_SECRET для авторизации вызовов.
После 47 часов неуспешный CAPI больше не повторяется, чтобы не выйти за окно
browser/server deduplication. Такая запись помечается meta_expired: контролируйте
её отдельно; не считайте её доставленной в Meta. Ошибки/ответы Meta и Telegram
не выводятся в публичные логи, чтобы не раскрывать содержимое или секреты.

Telegram не поддерживает наш idempotency key. При редком сбое между фактической
отправкой сообщения и записью telegram_sent повторное уведомление возможно.
Ariza ID в сообщении позволяет менеджеру распознать дубль. Для сохранённой заявки
и Meta используются стабильный ID и дедупликация; обещания exactly-once Telegram нет.

Согласие фиксируется на момент события. Ранее поставленные в очередь события
могут отправиться позже; если ваша политика требует отзыва также отложенных
событий, перед запуском добавьте процедуру удаления записей по запросу пользователя.

## Проверки перед выпуском

Из `umra/`: `npm test`, `npm run lint`, `npm run build`.
Lint здесь означает проверку синтаксиса всех JS через Node --check, не ESLint.
Production build собирает статические файлы по allowlist; Vercel-компиляцию
серверных функций ещё нужно подтвердить на preview. Секретные файлы и lib/ не
копируются в public/.

Локально прошли 13 Node-тестов с mocks Redis/Telegram/Meta и браузерные проверки
Edge 1440×1000 и 390×844: consent, PageView, Contact, ошибки API, honeypot,
валидация, идемпотентность, повторный submit, UTM, блокировка SDK, отсутствие
переполнения и JS runtime ошибок. Реальные заявки/Meta события не отправлялись.
Поведение Lua-команд и настройки Redis на настоящей DB ещё не проверены.

1. Создайте preview с отдельными тестовыми Redis и Telegram-чатом.
2. В Meta Events Manager выберите dataset 2580421955780064 → «Тестирование событий».
3. Для контролируемой проверки CAPI задайте META_TEST_MODE=true и тестовый код
   из этого раздела, META_CAPI_ENABLED=true. Убедитесь, что на preview нет реальных
   лидов. Откройте preview через браузерный инструмент Test Events.
4. До согласия запросов к Meta и событий быть не должно. После согласия ожидается
   один PageView. Якоря/языки не должны создавать новые PageView.
5. Посмотрите карточку: один ViewContent на карточку. Повторный скролл не добавляет
   события. Телефон и Telegram дают Contact с соответствующим channel.
6. Сохраните одну тестовую заявку в тестовое хранилище. Проверьте ответ saved:true,
   event_id; в Test Events browser и server Lead должны иметь один event ID и
   учитываться как одна дедуплицированная конверсия, без value/currency/тарифа/PII.
7. Повторите POST с тем же request_id: event_id прежний, новая запись не создана.
   Двойной клик, 400/503, открытие формы и honeypot не должны давать browser Lead.
8. Заблокируйте SDK: заявка сохраняется, серверный CAPI независим. При отказе от
   аналитики заявка сохраняется, но Meta Lead не отправляется ни по одному каналу.
9. Отключите Meta в mocks/тестовой среде: сохранение не ломается, запись остаётся
   в outbox; worker повторяет с тем же event_id. Проверьте авторизацию worker.
10. Для production верните META_TEST_MODE=false, удалите META_TEST_EVENT_CODE,
    настройте расписание и проведите preview smoke-test реального Redis/Functions.
    Только затем выполните production deployment.

Приём в Test Events и статус дедупликации нельзя подтвердить этими локальными
тестами. Предоставленный скриншот показывал «пиксель не получил никаких данных»;
это не является подтверждением работающего трекинга.

## Файлы

Изменены main.js, config.js, index.html, i18n.js, api/lead.js.
Добавлены analytics.js, api/analytics-config.js, api/retry-leads.js, lib/leads.js,
.env.example, .gitignore, package.json, vercel.json, scripts/check.cjs,
scripts/build.cjs, tests/tracking.test.cjs и эта инструкция.
CSS, фотографии, анимации, контакты и существующие тексты UZ/RU не изменены;
добавлены только два текста согласия.

Источники: [Meta Pixel advanced](https://developers.facebook.com/documentation/meta-pixel/advanced),
[Meta CAPI parameters](https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/v25.0/),
[Graph API versions](https://developers.facebook.com/docs/graph-api/changelog/versions/),
[Upstash REST API](https://upstash.com/docs/redis/features/restapi),
[Vercel cron limits](https://vercel.com/docs/schedules/cron-jobs/usage-and-pricing).
Документация Meta частично не открывалась; v25.0 подтверждена результатами поиска
официальной документации, но не заявляется последней выпущенной версией.
