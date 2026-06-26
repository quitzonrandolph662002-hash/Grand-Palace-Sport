# Grand Palace Sport

Премиальный спортивный клуб во Всеволожске — лендинг (статический сайт, без сборки).

## Деплой на Netlify

1. Залить содержимое этой папки в репозиторий GitHub (файл `index.html` должен лежать в корне репозитория).
2. В Netlify: **Add new site → Import an existing project → GitHub**, выбрать репозиторий.
3. Настройки сборки оставить пустыми:
   - **Build command:** *(пусто)*
   - **Publish directory:** `/` (корень)
4. Deploy.

Альтернатива без Git: на netlify.com просто перетащить эту папку в окно **Sites** (drag & drop).

## Структура
```
index.html
css/styles.css
js/main.js
assets/img/        — фото клуба, логотип, тренеры
assets/img/gallery — изображения галереи
```

## Перед публикацией
Заменить ссылки на соцсети (сейчас стоят заглушки `grandpalacesport`) в `index.html` —
встречаются в шапке, секции контактов, мобильном меню и футере:
- VK: `https://vk.com/grandpalacesport`
- Telegram: `https://t.me/grandpalacesport`
- Instagram: `https://instagram.com/grandpalacesport`
