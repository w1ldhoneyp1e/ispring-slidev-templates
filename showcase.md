---
theme: ./
layout: brand-cover
symbol: forward
year: 2026
footerTitle: Институт iSpring · Slidev
slideNumber: true
author: Макеты Slidev
themeConfig:
  year: 2026
  footerTitle: Демонстрация темы
  slideNumber: true
---

# Заголовок доклада

Подзаголовок и контекст

---
layout: brand-default
---

# Информационный слайд

Обычная Markdown-разметка, без ручной вёрстки.

- Первый тезис
- Второй тезис

| Альтернатива | Компромисс |
|---|---|
| Модульный монолит | Простота эксплуатации |
| Микросервисы | Независимое масштабирование |

---
layout: brand-split
symbol: computer
---

# Две колонки

## Задача исследования

Проверить, насколько удобно пользователям работать с новой версией приложения.

- Изучить основные сценарии работы.
- Найти затруднения в интерфейсе.
- Определить приоритеты улучшений.

::right::

## Результаты пилота

<BrandMetric value="42" label="Участника тестирования" />

Собраны отзывы и наблюдения по ключевым сценариям.

- Выделены повторяющиеся проблемы.
- Подготовлен план следующих итераций.

---
layout: brand-accent
---

# Смысловой акцент

- Основной тезис
- Подтверждающий аргумент

::accent::

**Главная мысль** в контрастной полосе.

---
layout: brand-diagram
---

# Диаграмма

::diagram::

```mermaid
flowchart LR
    A[Входные данные] --> B[Обработка]
    B --> C[(Хранилище)]
```

::caption::

Mermaid использует общую палитру темы.

---
layout: brand-section
symbol: target
number: '01'
---

# Новый раздел

---
layout: brand-default
year: 2026
footerTitle: Каталог компонентов
slideNumber: true
---

# Фирменные символы

<div class="brand-symbol-gallery">
  <div v-for="name in ['canoe', 'tipi', 'bird', 'campfire', 'computer', 'guitar', 'globe', 'flag', 'target', 'heart', 'faith', 'growth']" :key="name">
    <div class="brand-symbol-preview"><BrandSymbol :name="name" /></div>
    <code>{{ name }}</code>
  </div>
</div>

---
layout: brand-default
year: 2025
footerTitle: Настройки конкретного слайда
slideNumber: 'A–01'
---

# Стрелки и варианты оформления

<div class="brand-symbol-gallery brand-arrow-gallery">
  <div v-for="name in ['arrow', 'arrows', 'forward']" :key="name">
    <div class="brand-symbol-preview"><BrandSymbol :name="name" /></div>
    <code>{{ name }}</code>
  </div>
  <div>
    <div class="brand-symbol-preview"><BrandSymbol name="heart" color="var(--brand-graphite)" /></div>
    <code>color</code>
  </div>
</div>

<BrandSymbol name="flag" :size="28" /> Компонент можно разместить прямо в тексте.

---
layout: brand-cover
symbol: computer
author: Пример альтернативного оформления
---

# Обложка с другим символом

Любой знак из каталога можно выбрать в настройках слайда.

---
layout: brand-default
year: false
footerTitle: false
slideNumber: false
---

# Слайд без служебных подписей

Год, нижняя подпись и номер отключены в настройках этого слайда.

---
layout: brand-end
symbol: heart
---

# Вопросы?
