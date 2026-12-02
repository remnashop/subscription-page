<div align="center" markdown>

<p align="center">
    <a href="https://github.com/remnashop/subscription-page/blob/main/README.md"><b>ENGLISH</b></a> •
    <u><b>РУССКИЙ</b></u>
</p>

![remnashop subscription page](.github/banner.webp)

**Страница подписки для Remnawave в стиле веб-кабинета Remnashop.**
**Клиенты видят свою подписку, подключают устройства по шагам и продлевают её в кабинете или боте.**

[![Static Badge](https://img.shields.io/badge/public_group-white?style=social&logo=Telegram&logoColor=blue&logoSize=auto&labelColor=white&link=https%3A%2F%2Ft.me%2Fsn0ups)](https://t.me/remna_shop)
[![Static Badge](https://img.shields.io/badge/remnawave-white?style=social&logo=Telegram&logoColor=blue&logoSize=auto&labelColor=white&link=https%3A%2F%2Ft.me%2Fsnoups)](https://t.me/+xQs17zMzwCY1NzYy)
![GitHub Repo stars](https://img.shields.io/github/stars/remnashop/subscription-page)

<p align="center">
    <br />
    <p align="center">
        <a href="#установка">
            <img src="https://img.shields.io/badge/Get%20Started-%E2%86%92-0969da?style=for-the-badge&labelColor=0969da&color=0969da" alt="Get Started" width="200" height="auto">
        </a>
    </p>
    <a href="https://github.com/remnashop/subscription-page/releases">
        <img src="https://img.shields.io/github/v/release/remnashop/subscription-page?label=Latest%20release&style=social" alt="Latest release">
    </a>
</p>
</div>

## О проекте

Фронтенд для [remnawave/subscription-page](https://github.com/remnawave/subscription-page) в стиле веб-кабинета Remnashop. Стандартный бэкенд остаётся: он выбирает конфиг приложений по внешнему скваду пользователя, отдаёт подписку VPN-приложениям и показывает эту страницу в браузере.

Проверено с `remnawave/subscription-page` **8.0.1**.

## Установка

Оба способа запускают один и тот же стандартный бэкенд с этой страницей, поэтому страница работает одинаково; разница в том, кто следит, чтобы версии подходили друг к другу. В обоих случаях странице подписки нужен свой домен: её файлы отдаются из `/assets` в корне.

**Образ**: стандартный образ со встроенной страницей, выпущенный парой, проверенной вместе. Замените образ в compose-файле страницы подписки:

```yaml
services:
  remnawave-subscription-page:
    image: ghcr.io/remnashop/subscription-page:latest
```

**Только страница**: оставьте стандартный образ и подключите эту страницу поверх его фронтенда. Скачайте `remnashop-subpage-<версия>.zip` из Releases и распакуйте рядом с compose-файлом:

```yaml
services:
  remnawave-subscription-page:
    image: remnawave/subscription-page:8.0.1
    volumes:
      - ./remnashop-subpage:/opt/app/frontend:ro
```

Затем `docker compose up -d`. Чтобы вернуть стандартную страницу, уберите строку `volumes`.

Здесь за версией стандартного образа следите вы: страница зависит от того, что отдаёт её бэкенд (переменные шаблона, маршрут `/assets`, формат конфига приложений), поэтому переходите на новую версию стандартного образа только когда в релизе этой страницы сказано, что она с ней проверена. Обновления тоже вручную: скачайте новый zip и замените папку.

## Содержимое

- Приложения и шаги берутся из конфига страницы подписки в панели Remnawave; Remnashop записывает их туда из своей инструкции подключения.
- Название, логотип и ссылка на поддержку — из настроек брендинга конфига, если оформление ниже не задаёт другие.
- Всё остальное — в `assets/remnashop.json` рядом со страницей (только страница: в распакованной папке; образ: смонтируйте файл в `/opt/app/frontend/assets/remnashop.json`). Каждый ключ необязателен:

```json
{
  "renewUrl": "https://cabinet.example.com/purchase",
  "botUrl": "https://t.me/your_bot",
  "supportUrl": "https://t.me/your_support",
  "cabinetUrl": "https://cabinet.example.com",
  "appearance": {
    "brandName": "My VPN",
    "logoUrl": "https://example.com/logo.svg",
    "faviconUrl": "https://example.com/favicon.png",
    "themeColor": "#12101a",
    "primaryColor": "#22d3ee",
    "shaderEnabled": true,
    "shaderBase": "#12101a",
    "shaderTones": ["#172028", null, null]
  }
}
```

- `renewUrl`: кнопка продления у истёкшей или исчерпавшей трафик подписки; без неё — страница покупки в кабинете (`cabinetUrl` + `/purchase`), а без кабинета — бот.
- `botUrl`, `supportUrl`: кнопка бота под подпиской и кнопка поддержки в шапке. Без них — ссылки магазина (Панель управления → Настройки: бот и ссылка на поддержку), а для поддержки затем ссылка из конфига панели.
- `cabinetUrl`: адрес веб-кабинета. Добавляет кнопку «Открыть кабинет», и через него страница берёт оформление и контакты магазина (Панель управления → Настройки → Оформление → Кабинет): название, логотип, акцент, цвета и включение шейдера. Клиентам виден только публичный адрес кабинета, никогда — адрес панели управления. Добавьте адрес страницы подписки в `APP_ORIGINS` магазина, иначе браузер отклонит запрос и страница останется с оформлением по умолчанию. Браузер, уже видевший оформление кабинета, показывает его сразу и обновляет в фоне; при первом визите страница ждёт кабинет не дольше 2 секунд, а если `appearance` задаёт название, логотип, акцент и основу шейдера (или выключает шейдер) — не ждёт вовсе: кабинет тогда в фоне дополняет только недостающее. Пока кабинет недоступен, вернувшийся браузер сохраняет оформление и контакты с прошлого визита, новый получает остальное из этого списка. Магазин с ограниченным доступом (Панель управления → Доступ) скрывает кнопки бота, кабинета и продления, даже заданные здесь, и оставляет поддержку; выключенные платежи скрывают продление.
- `appearance`: те же поля, заданные вручную; каждое заданное здесь главнее кабинетного. Логотипы пробуются по порядку (ваш, кабинета, из конфига панели), пока один не загрузится. Название бренда также становится заголовком вкладки, favicon заменяет иконку вкладки, полоса браузера на телефоне берёт `themeColor`, иначе основу шейдера. Поле с неверным цветом, ссылкой или флагом игнорируется. Недостающий тон шейдера выводится из основы, недостающая основа — из акцента.

## Разработка

```bash
npm install
npm run dev     # выдуманная подписка; ?status=EXPIRED|LIMITED|DISABLED|none
npm test
npm run build   # dist/ — папка фронтенда
```
