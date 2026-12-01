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
    classDef accent fill:#FA5D20,stroke:#24272A,color:#24272A
    class B accent
```

::caption::

Mermaid использует общую палитру темы; класс accent выделяет ключевой узел.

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
layout: brand-default
---

# Нумерованные списки

<BrandColumns>
  <template #col1>
    <h2>Квадратные скобки</h2>
    <BrandNumberedList :items="['Собрать требования', 'Выбрать архитектуру', 'Проверить решение']" />
  </template>
  <template #col2>
    <h2>Фигурные скобки</h2>
    <BrandNumberedList brackets="curly" :start="4" padded>
      <li><strong>Прототип</strong> — проверить сценарии</li>
      <li>Обсудить результаты</li>
      <li>Запланировать итерацию</li>
    </BrandNumberedList>
  </template>
</BrandColumns>

---
layout: brand-default
footerTitle: Каталог · стрелки из гайдлайна
---

# Направленные стрелки

<div class="brand-symbol-gallery">
  <div v-for="name in ['rays-right', 'rays-stairs', 'rays-double', 'arrow-right', 'arrow-stairs', 'arrow-double', 'rays-ring', 'rays-arch', 'rays-brackets', 'arrow-ring', 'arrow-arch', 'arrow-brackets']" :key="name">
    <div class="brand-symbol-preview"><BrandSymbol :name="name" /></div>
    <code>{{ name }}</code>
  </div>
</div>

---
layout: brand-default
footerTitle: Каталог · иллюстрации из гайдлайна
---

# Иллюстрации с человечками

<div class="brand-symbol-gallery brand-people-gallery">
  <div v-for="name in ['person-canoe', 'person-goal', 'person-camp', 'person-progress', 'person-stairs', 'person-heart']" :key="name">
    <div class="brand-symbol-preview"><BrandSymbol :name="name" color="original" /></div>
    <code>{{ name }}</code>
  </div>
</div>

---
layout: brand-media
dark: true
---

# Заголовок в 1–2 строки

::lead::

Короткое описание исследования, проекта или ключевой идеи. Изображение занимает основную часть слайда.

::media::

<BrandMedia label="Широкое фото / иллюстрация" />

---
layout: brand-split
symbol: rays-right
align: start
---

# Текст и фотография

Кратко представьте проект, команду или спикера. В левой колонке помещается описание, в правой — фотография или иллюстрация.

::right::

<BrandMedia label="Фото спикера / проекта" />

---
layout: brand-split
leftWidth: 32%
align: start
---

# Три этапа

<BrandNumberedList padded :items="['Определить задачу и ограничения', 'Разработать прототип решения', 'Проверить гипотезу на практике']" />

::right::

<BrandMedia label="Фото / визуальный материал" />

---
layout: brand-grid
columns: 3
---

::col1::

<BrandNumberedList padded :start="4" :items="['Исследование контекста и потребностей']" />

::col2::

<BrandNumberedList padded :start="5" :items="['Проектирование нового решения']" />

::col3::

<BrandNumberedList padded :start="6" :items="['Оценка качества результата']" />

::media::

<BrandMedia label="Общее изображение" />

---
layout: brand-grid
columns: 2
---

::col1::

<BrandNumberedList padded :items="['Лекции и семинары дают фундаментальные знания и инженерную базу.']" />

::col2::

<BrandNumberedList padded :start="2" :items="['Практические проекты помогают применять полученные знания.']" />

::media1::

<BrandMedia label="Фото учебного процесса" />

::media2::

<BrandMedia label="Фото командной работы" />

---
layout: brand-media
---

# Заголовок и широкое изображение

::media::

<BrandMedia label="Фото / схема / скриншот" />

---
layout: brand-statement
---

# <mark>Главная идея</mark><br>в 1–3 строки

---
layout: brand-split
leftWidth: 28%
align: start
---

# Ключевые пункты

- Исследование
- Проектирование
- Реализация
- Проверка
- Внедрение
- Сопровождение

::right::

<BrandMedia label="Изображение справа" />

---
layout: brand-bands
---

# Первый тезис

::top-right::

На графитовом фоне можно разместить развёрнутое описание, определение или аргумент, связанный с заголовком слева.

::bottom-left::

# Второй тезис

::bottom-right::

Оранжевая полоса подходит для альтернативного подхода, вывода или сравнения с первым тезисом.

---
layout: brand-gallery
---

::one::

<BrandMedia label="Фото 1" />

::two::

<BrandMedia label="Фото 2" />

::three::

<BrandMedia label="Фото 3" />

::four::

<BrandMedia label="Фото 4" />

::large::

<BrandMedia label="Основное фото" />

---
layout: brand-grid
columns: 2
align: end
---

# Сравнение подходов

::col1::

## Первый подход

- Низкий порог входа.
- Простота эксплуатации.
- Единая точка ответственности.

::col2::

## Второй подход

- Независимое масштабирование.
- Изоляция компонентов.
- Дополнительная инфраструктура.

---
layout: brand-default
---

# Развёрнутый текст

Подходит для определения, объяснения сложного понятия и последовательного раскрытия аргумента.

**Контекст.** Перед выбором решения необходимо выяснить требования и ограничения системы. Стоимость реализации зависит от масштаба, ресурсов команды и особенностей эксплуатации.

**Решение.** Сравнение нескольких вариантов позволяет выбрать наиболее подходящий способ реализации. Критерии оценки следует сформулировать заранее.

**Результат.** Обоснованное решение фиксируется вместе с ограничениями и условиями, при которых его необходимо пересмотреть.

---
layout: brand-grid
columns: 2
align: end
---

# Цель и план доклада

Показать, как требования определяют архитектурные решения и их компромиссы.

::col1::

## Основные тезисы

- Архитектура зависит от требований.
- Решения требуют проверки.
- Компромиссы нужно фиксировать.

::col2::

<BrandNumberedList brackets="curly" padded :items="['Контекст задачи', 'Критерии выбора', 'Варианты архитектуры', 'Сравнение и выводы']" />

---
layout: brand-accent
---

# Определения

**Архитектурное решение** — выбор способа организации системы с учётом требований и ограничений.

<BrandColumns>
  <template #col1>
    <h2>Требование</h2>
    <p>Условие, которое должна выполнять система.</p>
  </template>
  <template #col2>
    <h2>Компромисс</h2>
    <p>Баланс между конкурирующими характеристиками.</p>
  </template>
</BrandColumns>

::accent::

**Вывод:** решения следует оценивать в контексте требований.

---
layout: brand-default
---

# Таблица характеристик

| Характеристика | Описание |
|---|---|
| Назначение | Выполняет конкретную бизнес-функцию |
| Интерфейс | Публичный контракт взаимодействия |
| Ограничения | Доступные ресурсы и требования к задержкам |
| Проверка | Интеграционные тесты и наблюдаемость |

---
layout: brand-diagram
---

# Диаграмма последовательности

::diagram::

```mermaid
sequenceDiagram
    participant C as Клиент
    participant G as API
    participant S as Сервис
    C->>G: Запрос
    G->>S: Выполнить операцию
    S-->>G: Результат
    G-->>C: Ответ
```

::caption::

Единое оформление участников, сообщений и линий связи.

---
layout: brand-end
symbol: heart
---

# Вопросы?

::right::

<BrandMedia label="Контакты / QR-код" />

