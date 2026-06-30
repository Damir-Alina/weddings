# Дамир & Алина — Свадебное приглашение

Премиальный одностраничный сайт-приглашение. Чистый HTML5 / CSS3 / Vanilla JS
(GSAP, ScrollTrigger, Lenis, SplitType — подключены через CDN в `index.html`).

## Структура проекта

```
index.html
css/
  style.css         — токены дизайна, базовые стили, все секции
  animations.css     — keyframes (fade, blur, zoom, particles, glow)
  responsive.css     — брейкпоинты (mobile-first → tablet → desktop)
js/
  main.js            — preloader, меню, RSVP-форма, видео-модалка, anchor-scroll
  animations.js       — Lenis, ScrollTrigger, reveal-система, parallax, hero-анимации
  timer.js            — логика обратного отсчёта
  music.js             — play/pause фоновой музыки
assets/
  images/             — фотографии (см. список замены ниже)
  music/              — фоновый трек
  icons/              — (зарезервировано под доп. иконки)
  fonts/              — (зарезервировано; сейчас шрифты грузятся с Google Fonts)
```

## ⚠️ Placeholder-ассеты — обязательно заменить

У среды разработки не было доступа в интернет, поэтому ниже подставлены
сгенерированные градиентные заглушки. Замените файлы по тем же путям —
вёрстка и анимации уже настроены под `object-fit: cover`, размеры менять не нужно.

| Файл | Где используется | Рекомендуемый размер |
|---|---|---|
| `assets/images/hero-couple.jpg` | Hero, полноэкранный фон | ≥1200×1600px, портретная ориентация |
| `assets/images/story-hands.jpg` | Наша история | ≥1000×1250px |
| `assets/images/thankyou-bg.jpg` | Финальная секция | ≥1000×1300px |
| `assets/images/love-story.mp4` | Видео в модалке (по кнопке play) | любой mp4, 16:9 или 4:5 |
| `assets/music/wedding-theme.mp3` | Фоновая музыка | mp3, тихий/лёгкий трек, loop-friendly |

Совет: сожмите фото (WebP/JPEG q≈80) перед заменой, чтобы сохранить
заявленную в ТЗ производительность и быструю загрузку.

## Карта / RSVP

- Карта подключена как Google Maps Embed (без API-ключа) по запросу
  «Rixos Water World Aktau» — при необходимости замените `src` iframe в
  секции `#map` на точные координаты.
- RSVP-форма сейчас не подключена к бэкенду: отправка имитируется
  (`setTimeout` в `initRsvpForm()` в `main.js`). Чтобы сохранять реальные
  ответы, замените `setTimeout` на `fetch()` к вашему endpoint/Google Sheets/Formspree.

## Доступность и производительность

- Поддержка `prefers-reduced-motion`: отключаются частицы, slow-zoom,
  parallax и Lenis smooth-scroll для пользователей, которым это важно.
- Skip-link, видимые focus-стили, скрытые `<label>` на полях формы,
  `aria-live` на RSVP success-блоке.
- Hero-фото — `fetchpriority="high"` + `<link rel="preload">`; остальные
  изображения — `loading="lazy"`.
- Мета-тег `robots: noindex, nofollow` — приглашение приватное, не для
  поисковой индексации. Уберите этот тег, если сайт всё же должен
  индексироваться.

## Запуск

Статический сайт, бэкенд не требуется — достаточно открыть `index.html`
через любой локальный сервер (например, `npx serve .` или Live Server в
VS Code). Открытие напрямую через `file://` может заблокировать загрузку
шрифтов/iframe в некоторых браузерах — рекомендуется локальный сервер.
