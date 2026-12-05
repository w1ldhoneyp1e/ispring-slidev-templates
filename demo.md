---
theme: ./
layout: brand-cover
symbol: forward
author: Руководство по теме Slidev
themeConfig:
  year: 2026
  footerTitle: Тема Института iSpring
  slideNumber: true
---

# Презентации в стиле iSpring

Руководство по макетам, компонентам и фирменной графике

---
layout: brand-cover
symbol: computer
author: Пример титульного слайда
---

# Обложка для учебного доклада

`layout: brand-cover` · `symbol: computer`

В заголовке — тема выступления, ниже — контекст.

---
layout: brand-cover
symbol: false
author: Пример обложки без графики
---

# Обложка без символа

`symbol: false` убирает декоративный знак.

Подпись автора задаётся через `author` или область `::footer::`.

---
layout: brand-grid
columns: 2
align: start
---

# Что покажет эта презентация

Каждый макет здесь используется по назначению. Разметку можно скопировать из `demo.md`.

::col1::

## Начало работы

<BrandNumberedList padded :items="['Подключение темы', 'Настройки слайдов', 'Выбор макетов']" />

::col2::

## Оформление

<BrandNumberedList padded :start="4" :items="['Компоненты и диаграммы', 'Символы и их значения', 'Завершение презентации']" />

---
layout: brand-default
---

# Подключение темы

В корне своего Git-проекта с Node.js 22.12+ выполните:

```bash
npm install -D @slidev/cli@53.1.0 @slidev/types@53.1.0 vue@^3.5.0
git submodule add https://github.com/w1ldhoneyp1e/ispring-slidev-templates.git theme
```

Создайте `slides.md` с настройкой `theme: ./theme`.

```bash
npx slidev slides.md
npx slidev build slides.md
```

Первая команда запускает презентацию, вторая собирает статический сайт. Подробности — в README.md.

---
layout: brand-split
align: start
---

# Первый слайд

В начале `slides.md` задайте тему и общие настройки. `layout` определяет композицию слайда.

- `themeConfig` — значения для всей презентации.
- `defaults.layout` — макет следующих слайдов по умолчанию.
- Текст после настроек пишется в Markdown.

::right::

```md
---
theme: ./theme
layout: brand-cover
symbol: forward
author: Имя автора
themeConfig:
  year: 2026
  footerTitle: Название доклада
  slideNumber: true
defaults:
  layout: brand-default
---

# Тема доклада

Подзаголовок
```

---
layout: brand-split
align: start
year: 2025
footerTitle: Пример индивидуальной подписи
slideNumber: 'A–01'
---

# Настройки отдельного слайда

Параметры между разделителями `---` переопределяют общие значения.

- `year` — год справа сверху.
- `footerTitle` — подпись слева снизу.
- `slideNumber: true` — автоматический номер.
- Строка или число — собственный номер.

::right::

```yaml
year: 2025
footerTitle: Пример индивидуальной подписи
slideNumber: 'A–01'
```

Посмотрите на верхнюю и нижнюю строки этого слайда: они используют именно эти значения.

---
layout: brand-default
year: false
footerTitle: false
slideNumber: false
---

# Слайд без служебных подписей

Год, подпись и номер можно отключать независимо. Логотип остаётся.

Компоненты BrandHeader и BrandFooter уже встроены во все макеты.

```yaml
layout: brand-default
year: false
footerTitle: false
slideNumber: false
```

Для года также доступен параметр `showYear: false`.

---
layout: brand-section
symbol: target
number: '01'
---

# Макеты слайдов

`layout: brand-section` создаёт разделитель.

`number: '01'` — номер раздела, `symbol: target` — знак.

---
layout: brand-default
---

# Основной информационный слайд

`layout: brand-default` — универсальный макет для объяснений, тезисов и определений.

## Как оформить содержание

- Заголовки задаются через `#`, `##`, `###`.
- Обычные списки через `-` получают фирменные стрелки.
- **Полужирное начертание** выделяет важное.
- <mark>Маркер</mark> акцентирует ключевое слово или короткую фразу.

По гайдлайну не следует выделять маркером весь заголовок.

---
layout: brand-default
---

# Таблица

На `brand-default` можно сравнить варианты по единым критериям.

| Макет | Когда использовать |
|---|---|
| brand-split | Два взаимосвязанных блока |
| brand-grid | Равноправные колонки |
| brand-media | Фото или схема на большей части слайда |

```md
| Макет | Когда использовать |
|---|---|
| brand-split | Два взаимосвязанных блока |
```

---
layout: brand-split
symbol: computer
align: start
---

# Две колонки

`layout: brand-split`

Размещайте слева пояснение, а справа — связанный пример, код или показатель.

- `leftWidth` задаёт ширину левой части.
- `align: start/center/end` выравнивает правую часть.
- `symbol` добавляет знак снизу слева.

::right::

## Разметка слайда

```md
---
layout: brand-split
symbol: computer
---

# Две колонки

Текст слева.

::right::

Текст справа.
```

---
layout: brand-grid
columns: 2
align: end
---

# Цель и план доклада

`layout: brand-grid` · `columns: 2` · `align: end`

Сравнивайте равноправные идеи или разместите цели и план в двух колонках.

::col1::

## Цель

Научиться выбирать подходящий макет по характеру материала.

- Использовать понятные заголовки.
- Выстраивать логичную последовательность.

::col2::

## План

<BrandNumberedList brackets="curly" padded :items="['Выбрать композицию', 'Заполнить область col1', 'Заполнить область col2']" />

---
layout: brand-media
dark: true
---

# Медиа на тёмном фоне

::lead::

`layout: brand-media` · `dark: true`

Текст справа — `::lead::`, основное изображение — `::media::`.

::media::

<BrandMedia label="Широкое фото / иллюстрация — область media" />

---
layout: brand-media
---

# Медиа на светлом фоне

`layout: brand-media` — одна крупная иллюстрация с подписью или заголовком.

::media::

<BrandMedia label="::media:: — фото, схема или скриншот" />

---
layout: brand-split
leftWidth: 32%
align: start
---

# Текст и фото

`layout: brand-split` · `leftWidth: 32%`

Слева — краткая подпись, этапы или список. Справа — изображение.

<BrandNumberedList padded :items="['Выберите макет', 'Задайте ширину', 'Добавьте фото']" />

::right::

<BrandMedia label="::right:: — изображение через BrandMedia" />

---
layout: brand-grid
columns: 3
---

# Три колонки и общее фото

`layout: brand-grid` · `columns: 3`

::col1::

**`::col1::`**

Контекст и исходная задача.

::col2::

**`::col2::`**

Ход работы и решение.

::col3::

**`::col3::`**

Итог и выводы.

::media::

<BrandMedia label="::media:: — одно изображение под всеми колонками" />

---
layout: brand-grid
columns: 2
---

# Два изображения

`layout: brand-grid` · `columns: 2`

::col1::

**`::col1::`** — описание первого примера.

::col2::

**`::col2::`** — описание второго примера.

::media1::

<BrandMedia label="::media1:: — первое изображение" />

::media2::

<BrandMedia label="::media2:: — второе изображение" />

---
layout: brand-cols
columns: 2
align: start
---

# Потоковые колонки (`brand-cols`)

::col1::

1. Первый шаг в обычном Markdown
2. Второй шаг с <span v-click.fill="1">плавной заливкой</span>

::col2::

<BrandCallout>

Готовый акцентный блок в стиле темы.

</BrandCallout>

::full::

Полноширинный вывод между рядами, а ниже — ещё один ряд колонок.

::col1::

Левая второго ряда с <mark>меткой</mark>

::col2::

Правая второго ряда <span v-click.underline="2">с подчёркиванием</span>

::media::

<BrandMedia label="Изображение под всеми рядами" />

---
layout: brand-gallery
---

# Фотомозаика

`layout: brand-gallery` — подборка снимков мероприятия, проекта или портфолио.

::one::

<BrandMedia label="::one::" />

::two::

<BrandMedia label="::two::" />

::three::

<BrandMedia label="::three::" />

::four::

<BrandMedia label="::four::" />

::large::

<BrandMedia label="::large:: — основное фото" />

---
layout: brand-accent
---

# Смысловой акцент

`layout: brand-accent`

Используйте для определения, доказательства или объяснения, которое заканчивается главным выводом.

- Основной материал остаётся на белом фоне.
- Оранжевая полоса отделяет итог от аргументов.
- Содержание полосы задаётся через `::accent::`.

::accent::

**Вывод:** выделяйте одну главную мысль слайда.

---
layout: brand-bands
---

# Сравнить два тезиса

::top-right::

`layout: brand-bands`

Верхняя полоса — основной текст и область `::top-right::`. Подходит для двух подходов или противопоставления.

::bottom-left::

# Сделать вывод

::bottom-right::

Нижняя полоса — области `::bottom-left::` и `::bottom-right::`. Здесь можно показать альтернативу или итог сравнения.

---
layout: brand-statement
---

# Выделите <mark>главную мысль</mark>

`layout: brand-statement` · `<mark>…</mark>`

Одна сильная фраза на оранжевом фоне.

---
layout: brand-section
symbol: computer
number: '02'
---

# Компоненты и диаграммы

Готовые элементы можно вставлять в Markdown без импорта.

---
layout: brand-cols
align: start
class: text-sm
---

# Маркированные списки

::col1::

Обычный список `-` в Markdown автоматически получает фирменную оранжевую стрелку.

- Пункт с фирменной оранжевой стрелкой
- Второй пункт списка
- Акцент на важной мысли

### Стандартные маркеры (`.list-plain`)

<div class="list-plain">

- Классический маркер-диск без стрелок
- Подходит для нейтральных перечислений

</div>

### Без маркеров (`.list-none`)

<div class="list-none">

- Строка без маркера и отступа слева
- Удобно для ссылок, подписей и контактов

</div>

::col2::

```md
- Фирменная стрелка по умолчанию
- Второй пункт

<div class="list-plain">

- Стандартные точки браузера
- Второй пункт

</div>

<div class="list-none">

- Без маркеров и отступа
- Второй пункт

</div>
```

<div class="text-note">Классы <code>list-plain</code> и <code>list-none</code> можно вешать на обёртку <code>&lt;div&gt;</code>, напрямую на <code>&lt;ul&gt;</code> или на весь слайд через <code>class: list-plain</code> во frontmatter.</div>

---
layout: brand-grid
align: start
---

# Нумерованные списки

::col1::

`BrandNumberedList` — шаги, порядок действий или план.

<BrandNumberedList :items="['Собрать требования', 'Выбрать архитектуру', 'Проверить решение']" />

<BrandNumberedList brackets="curly" :start="4" padded>
  <li>Обсудить результат</li>
  <li>Запланировать итерацию</li>
</BrandNumberedList>

::col2::

```html
<BrandNumberedList
        :items="['Первый', 'Второй']" />

<BrandNumberedList
        brackets="curly" :start="4" padded>
    <li>Следующий этап</li>
</BrandNumberedList>
```

`brackets` — square/curly; `start` — первый номер; `padded` — ведущий ноль.

---
layout: brand-cols
align: start
class: text-sm
columns: 3
template: 2fr 1fr 1fr
---

# Нумерованные списки в Markdown

::col1::

Либо можно в стиле markdown:

1. Собрать требования
2. Выбрать архитектуру
3. Проверить решение

Начать можно с любого номера:

10. Обсудить результат
1. Запланировать итерацию

<span v-click.fill="1">Важно:</span>

<v-clicks>

1. По умолчанию есть ведущий ноль
2. Имеет значение только первый номер списка: `3. 1. 10.` превратится в `[03] [04] [05]`

</v-clicks>

::col2::

```html
1. Первый
2. Второй
<div class="ol-curly">

    5. Пятый
    123. Шестой
</div>
<div class="ol-unpadded">

    7. Седьмой
    2. Восьмой
</div>
<div class="list-plain">

    9. Девятый
    1. Десятый
</div>
```

::col3::

1. Первый
2. Второй

<div class="ol-curly">

5. Пятый
123. Шестой

</div>

<div class="ol-unpadded">

7. Седьмой
2. Восьмой

</div>

<div class="list-plain">

9. Девятый
1. Десятый

</div>

---
layout: brand-cols
leftWidth: 55%
align: start
class: text-sm
template: 3fr 2fr
---

# Выделение и линии по клику

::col1::

На белом фоне: <span v-click.fill.graphite="1">графитовая</span>, <span v-click.fill.gray="1">серая</span>, <span v-click.fill.muted="1">приглушённая</span> и <span v-click.fill="1">оранжевая</span>.

<BrandCard>

На сером фоне: <span v-click.fill.white="1">белая</span>, <span v-click.fill.graphite="1">графитовая</span>, <span v-click.fill.muted="1">приглушённая</span> и <span v-click.fill="1">оранжевая</span>.

</BrandCard>

<BrandCard color="graphite">

На графитовом фоне: <span v-click.fill.white="1">белая</span>, <span v-click.fill.gray="1">серая</span>, <span v-click.fill.muted="1">приглушённая</span> и <span v-click.fill="1">оранжевая</span>.

</BrandCard>

<BrandCard color="muted">

На приглушённом фоне: <span v-click.fill.white="1">белая</span>, <span v-click.fill.gray="1">серая</span>, <span v-click.fill.graphite="1">графитовая</span> и <span v-click.fill="1">оранжевая</span>.

</BrandCard>

<BrandCard color="orange">

На оранжевом фоне: <span v-click.fill.white="1">белая</span>, <span v-click.fill.gray="1">серая</span>, <span v-click.fill="1">графитовая</span> и <span v-click.fill.muted="1">приглушённая</span>.

</BrandCard>

::col2::

### Линии

На белом: <span v-click.underline="2">оранжевая</span>, <span v-click.underline.graphite="2">графитовая</span>, <span v-click.underline.muted="2">приглушённая</span> и <span v-click.underline.gray="2">серая</span>.

<BrandCard color="graphite">

На графитовом: <span v-click.underline.white="2">белая</span>, <span v-click.underline.gray="2">серая</span> и <span v-click.underline="2">оранжевая</span>.

</BrandCard>

<BrandCard color="orange">

На оранжевом: <span v-click.underline="2">графитовая</span>, <span v-click.underline.white="2">белая</span> и <span v-click.underline.gray="2">серая</span>.

</BrandCard>

<div class="text-note">Модификаторы <code>v-click.fill</code> и <code>v-click.underline</code>: <code>.orange</code>, <code>.graphite</code> (<code>.dark</code>), <code>.gray</code>, <code>.white</code>, <code>.muted</code>.</div>
---
layout: brand-cols
columns: 2
align: start
class: text-sm
---

# Карточки и callout

::col1::

<BrandCard>

**BrandCard** — базовая серая карточка.

</BrandCard>

<BrandCard color="graphite" text-color="orange">

Свой фон и текст (`color` + `text-color`).

</BrandCard>

<BrandCard outline.gray color="orange">

Заливка и рамка (`outline.gray`).

</BrandCard>

<BrandCard outline color="orange" text-color="orange">

Контур без заливки (`outline`).

</BrandCard>

::col2::

<BrandCallout>

**BrandCallout** — вывод с полосой слева.

</BrandCallout>

<BrandCallout color="graphite" border-color="orange">

Тёмный блок и оранжевая полоса.

</BrandCallout>

<BrandCallout color="orange" text-color="graphite" border-color="white">

Свои цвета фона, текста и `border-color`.

</BrandCallout>

<BrandCallout color="muted" border-color="gray">

Приглушённый фон и серая полоса.

</BrandCallout>

::full::

<div class="text-note">Палитра темы: <code>orange</code>, <code>graphite</code> (<code>dark</code>), <code>gray</code>, <code>white</code>, <code>muted</code>. То же работает через классы <code>.brand-*</code>, <code>.brand-text-*</code>, <code>.brand-border-*</code>, <code>.brand-accent-*</code>.</div>

---
layout: brand-cols
columns: 2
template: 1.1fr 1fr
align: start
class: text-sm
---

# Карточки и цитаты в Markdown

::col1::

> Базовая карточка через обычный `>`.

> {.orange .outline-gray}
> Карточка через `{.mod}` с фоном и рамкой.

> [!quote] Автор цитаты
> Серая цитата с подписью по умолчанию.

>[!quote graphite] Автор цитаты
> Цветная цитата на графитовом фоне.

::col2::

```md
> Базовая карточка

> {.orange .outline-gray}
> Модификаторы {.color}, {.text-*},
> {.outline} и {.outline-*}

> [!quote] Автор
> Цитата на сером фоне

>[!quote graphite] Автор
> Цветная цитата (любой цвет темы)
```

---
layout: brand-cols
columns: 2
template: 1.1fr 1fr
align: start
class: text-sm
---

# Callout в Markdown

::col1::

> [!note]
> `[!note]` — стандартный блок без заголовка.

> [!tip]
> `[!tip]` — графитовый акцент.

> [!important] Заголовок
> `[!important]` — оранжевый с заголовком.

> [!white text:graphite border:orange]
> Прямой выбор цвета, `text:` и `border:`.

::col2::

```md
> [!note]
> Пресет без заголовка и иконки

> [!important] Заголовок
> Свой заголовок на первой строке

> [!white text:graphite border:orange]
> Прямые цвета прямо в теге
```

<div class="text-note">Пресеты: <code>[!note]</code>, <code>[!tip]</code>, <code>[!important]</code>, <code>[!warning]</code>, <code>[!caution]</code>. Либо сразу любой цвет темы: <code>[!orange]</code>, <code>[!graphite]</code>, <code>[!muted]</code>.</div>

---
layout: brand-split
align: start
---

# Показатели

`BrandMetric` выделяет важное число и поясняет его смысл. Используйте для результатов, статистики и сравнения.

<BrandMetric value="42" label="Участника тестирования" />

<BrandMetric value="3" label="Сценария проверки" />

::right::

```html
<BrandMetric
        value="42"
        label="Участника тестирования" />
```

`value` — число или строка.

`label` — единица измерения или подпись.

Числа здесь условные, для демонстрации компонента.

---
layout: brand-accent
---

# Колонки внутри макета

`BrandColumns` позволяет добавить 2 или 3 колонки в любом макете, например здесь, в `brand-accent`.

<BrandColumns :columns="2">
  <template #col1>
    <h2>Левая колонка</h2>
    <p>Содержимое передаётся через Vue-слот <code>#col1</code>.</p>
  </template>
  <template #col2>
    <h2>Правая колонка</h2>
    <p>Для трёх колонок задайте <code>:columns="3"</code> и добавьте <code>#col3</code>.</p>
  </template>
</BrandColumns>

::accent::

Компонент удобен, когда менять весь макет слайда не требуется.

---
layout: brand-split
align: start
---

# Изображения

`BrandMedia` заполняет область макета.

```html
<BrandMedia
        src="/images/photo.jpg"
        alt="Фото проекта"
        fit="contain" />
```

- Файлы положите в `public/images/`.
- `fit="cover"` — заполнить область с обрезкой.
- `fit="contain"` — показать целиком.
- Без `src` — плейсхолдер.

::right::

<BrandMedia label="Пример плейсхолдера BrandMedia" />

---
layout: brand-diagram
---

# Блок-схемы Mermaid

`layout: brand-diagram` — схема в `::diagram::`, пояснение в `::caption::`.

::diagram::

```mermaid
flowchart LR
    A[Входные данные] --> B[Обработка]
    B --> C[(Хранилище)]
    classDef accent fill:#FA5D20,stroke:#24272A,color:#24272A
    class B accent
```

::caption::

Оформление применяется автоматически; `classDef` и `class` выделяют отдельные узлы.

---
layout: brand-diagram
---

# Диаграммы последовательности

Mermaid поддерживает разные виды диаграмм. Для обмена сообщениями используйте `sequenceDiagram`.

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

Общие цвета и типографика настроены в setup/mermaid.ts. Можно переопределять их командами Mermaid.

---
layout: brand-split
align: start
---

# Как написать диаграмму

В области `::diagram::` используйте блок кода Mermaid. Подпись можно добавить через `::caption::`.

- `flowchart LR` — направление слева направо.
- `classDef` — оформление группы узлов.
- `style` и `linkStyle` — отдельные узлы и связи.

::right::

````md
---
layout: brand-diagram
---

# Обработка запроса

::diagram::

```mermaid
flowchart LR
  A[Запрос] --> B[Ответ]
```

::caption::

Пояснение к схеме.
````

---
layout: brand-diagram
---

# Большие sequence-диаграммы

::diagram::

<BrandSequence :steps="[{from:1,to:4,title:'Проверка данных'},{from:5,to:7,title:'Ветвление'},{from:8,to:9,title:'Ответ клиенту'}]">

```mermaid
sequenceDiagram
    participant C as Клиент
    participant G as Gateway
    participant A as Auth
    participant I as Identity
    participant S as Session
    C->>G: POST /login
    G->>A: Authenticate
    activate A
    A->>I: Check credentials
    I-->>A: Valid
    alt Credentials valid
        A->>S: Create session
        S-->>A: Token
    else Rejected
        A-->>G: Unauthorized
    end
    A-->>G: Result
    deactivate A
    G-->>C: HTTP response
```

</BrandSequence>

::caption::

Режим focus: листайте обычными клавишами Slidev. Камера приближается, перемещается и возвращается к обзору; мини-карта справа показывает положение.

---
layout: brand-diagram
---

# Автоматическое раскрытие

::diagram::

<BrandSequence mode="reveal" :messagesPerStep="3" :intro="false" :showControls="false" :showStepTitle="false">

```mermaid
sequenceDiagram
    participant C as Клиент
    participant G as Gateway
    participant A as Auth
    participant I as Identity
    participant S as Session
    C->>G: POST /login
    G->>A: Authenticate
    activate A
    A->>I: Check credentials
    I-->>A: Valid
    alt Credentials valid
        A->>S: Create session
        S-->>A: Token
    else Rejected
        A-->>G: Unauthorized
    end
    A-->>G: Result
    deactivate A
    G-->>C: HTTP response
```

</BrandSequence>

::caption::

Режим reveal: сообщения раскрываются группами. Кнопки и название скрыты через showControls и showStepTitle; номер этапа остаётся.

---
layout: brand-diagram
---

# Свободная навигация

::diagram::

<BrandSequence mode="manual">

```mermaid
sequenceDiagram
    participant C as Клиент
    participant G as Gateway
    participant A as Auth
    participant I as Identity
    participant S as Session
    C->>G: POST /login
    G->>A: Authenticate
    activate A
    A->>I: Check credentials
    I-->>A: Valid
    alt Credentials valid
        A->>S: Create session
        S-->>A: Token
    else Rejected
        A-->>G: Unauthorized
    end
    A-->>G: Result
    deactivate A
    G-->>C: HTTP response
```

</BrandSequence>

::caption::

Приближайте колёсиком или кнопками, перемещайте диаграмму мышью. Обзор возвращает полный вид.

---
layout: brand-diagram
---

# Общая схема

::diagram::

<BrandSequence mode="overview" :controls="false" :showControls="false" :showStepTitle="false" :showStepNumber="false">

```mermaid
sequenceDiagram
    participant C as Клиент
    participant G as Gateway
    participant A as Auth
    participant I as Identity
    participant S as Session
    C->>G: POST /login
    G->>A: Authenticate
    activate A
    A->>I: Check credentials
    I-->>A: Valid
    alt Credentials valid
        A->>S: Create session
        S-->>A: Token
    else Rejected
        A-->>G: Unauthorized
    end
    A-->>G: Result
    deactivate A
    G-->>C: HTTP response
```

</BrandSequence>

::caption::

Режим overview: вся диаграмма без верхней панели и дополнительных кликов. Все три параметра отображения отключены.

---
layout: brand-section
symbol: faith
number: '03'
---

# Фирменная графика

Стрелки, тематические знаки и иллюстрации по гайдлайну 2025.

---
layout: brand-split
align: start
symbol: forward
---

# Как использовать символы

`BrandSymbol` — графический элемент в любой части слайда.

```html
<BrandSymbol name="heart" :size="80" />
<BrandSymbol name="heart" color="#24272A" />
<BrandSymbol name="person-stairs" color="original" />
```

`name` — имя из каталога; `size` — ширина; `color` — цвет.

::right::

<div style="display:flex;align-items:center;gap:32px;margin:12px 0 22px">
  <BrandSymbol name="heart" :size="80" />
  <BrandSymbol name="heart" :size="80" color="#24272A" />
  <BrandSymbol name="person-stairs" :size="110" color="original" />
</div>

На обложке, разделителе, двухколоночном и заключительном слайде можно задать `symbol: heart` в настройках.

`::symbol::` — свой компонент или SVG. `symbol: false` — отключить декор.

---
layout: brand-default
footerTitle: Гайдлайн 2025 · стр. 28–29
---

# Стрелки: направление и акцент

Стрелки создают вектор движения и усиливают внимание к главному. Используйте их рядом с текстом, фото или на обложке.

<div class="brand-symbol-gallery" style="grid-template-columns:repeat(3,minmax(0,1fr));gap:18px 12px;margin-top:18px">
  <div v-for="item in [['arrow','Диагональное направление'],['arrows','Двойная стрелка'],['forward','Движение вперёд']]" :key="item[0]">
    <div class="brand-symbol-preview" style="height:100px"><BrandSymbol :name="item[0]"  /></div>
    <code>{{ item[0] }}</code>
    <div style="font-size:15px;line-height:1.3;margin-top:7px">{{ item[1] }}</div>
  </div>
</div>

По гайдлайну: фирменные цвета, без скруглений.

---
layout: brand-default
footerTitle: Гайдлайн 2025 · стр. 28
---

# Каталог направленных стрелок

Формы с лучами и без них. Имена используются в `symbol` или `BrandSymbol`.

<div class="brand-symbol-gallery" style="gap:10px 12px;margin-top:10px">
  <div v-for="name in ['rays-right','rays-stairs','rays-double','rays-ring','rays-arch','rays-brackets','arrow-right','arrow-stairs','arrow-double','arrow-ring','arrow-arch','arrow-brackets']" :key="name">
    <div class="brand-symbol-preview" style="height:86px"><BrandSymbol :name="name" /></div>
    <code>{{ name }}</code>
  </div>
</div>

---
layout: brand-default
footerTitle: Гайдлайн 2025 · стр. 31
---

# Иконки: образы

Гайдлайн называет эти четыре образа без фиксированной расшифровки. Выбирайте их по контексту.

<div class="brand-symbol-gallery" style="grid-template-columns:repeat(4,minmax(0,1fr));gap:18px 12px;margin-top:18px">
  <div v-for="item in [['canoe','Каноэ'],['tipi','Типи'],['bird','Птица'],['campfire','Костёр']]" :key="item[0]">
    <div class="brand-symbol-preview" style="height:100px"><BrandSymbol :name="item[0]"  /></div>
    <code>{{ item[0] }}</code>
    <div style="font-size:15px;line-height:1.3;margin-top:7px">{{ item[1] }}</div>
  </div>
</div>

Например, каноэ может сопровождать рассказ о совместной работе, костёр — о встрече сообщества. Это примеры использования, а не предписанные значения.

---
layout: brand-default
footerTitle: Гайдлайн 2025 · стр. 32–33
---

# Иконки: направления и события

Значения по гайдлайну — под каждым символом.

<div class="brand-symbol-gallery" style="grid-template-columns:repeat(4,minmax(0,1fr));gap:18px 12px;margin-top:18px">
  <div v-for="item in [['computer','Обучение · ПС'],['guitar','Культурные мероприятия'],['globe','Глобальность · ИО'],['flag','Победа, достижение цели · ПБ']]" :key="item[0]">
    <div class="brand-symbol-preview" style="height:100px"><BrandSymbol :name="item[0]"  /></div>
    <code>{{ item[0] }}</code>
    <div style="font-size:15px;line-height:1.3;margin-top:7px">{{ item[1] }}</div>
  </div>
</div>

Компьютер подходит для учебных материалов, гитара — для событий, глобус — для международного контекста, флаг — для достижений.

---
layout: brand-default
footerTitle: Гайдлайн 2025 · стр. 33
---

# Иконки: ценности

Значения по гайдлайну — под каждым символом.

<div class="brand-symbol-gallery" style="grid-template-columns:repeat(4,minmax(0,1fr));gap:18px 12px;margin-top:18px">
  <div v-for="item in [['target','Целеустремлённость'],['heart','Отзывчивость · МК'],['faith','Вера'],['growth','Рост']]" :key="item[0]">
    <div class="brand-symbol-preview" style="height:100px"><BrandSymbol :name="item[0]"  /></div>
    <code>{{ item[0] }}</code>
    <div style="font-size:15px;line-height:1.3;margin-top:7px">{{ item[1] }}</div>
  </div>
</div>

Используйте знак рядом с соответствующей мыслью: цели проекта, поддержка людей, убеждения или развитие.

---
layout: brand-default
footerTitle: Гайдлайн 2025 · стр. 34
---

# Иллюстрации с персонажами

Персонаж может представлять студента, абитуриента, родителя или преподавателя. Подписи ниже — предлагаемые сюжеты, а не фиксированные значения.

<div class="brand-symbol-gallery brand-people-gallery" style="grid-template-columns:repeat(3,minmax(0,1fr));gap:8px 12px;margin-top:4px">
  <div v-for="item in [['person-canoe','Командное действие'],['person-goal','Движение к цели'],['person-camp','Сообщество'],['person-progress','Развитие'],['person-stairs','Последовательные шаги'],['person-heart','Поддержка']]" :key="item[0]">
    <div class="brand-symbol-preview" style="height:82px"><BrandSymbol :name="item[0]" color="original" style="height:76px" /></div>
    <code>{{ item[0] }}</code>
    <div style="font-size:14px;line-height:1.2">{{ item[1] }}</div>
  </div>
</div>

---
layout: brand-default
footerTitle: Гайдлайн 2025 · стр. 16, 21–25, 31
---

# Цвет и типографика

<div style="display:flex;gap:16px;margin:10px 0 24px">
  <div v-for="item in [['#FA5D20','Оранжевый'],['#24272A','Графитовый'],['#F2F2F2','Серый'],['#FFFFFF','Белый']]" :key="item[0]" style="flex:1">
    <div :style="{background:item[0],height:'55px',border:'1px solid #d6d6d6'}"></div>
    <div style="font-size:15px;margin-top:7px">{{ item[1] }} · {{ item[0] }}</div>
  </div>
</div>

Stem Medium — для заголовков; Manrope Regular — для основного текста. В теме при отсутствии Stem используется Manrope.

- На светлом и графитовом фоне маркер оранжевый; на оранжевом — графитовый (для заголовков).
- Иконки можно окрашивать в фирменные цвета. `color="original"` сохраняет цвета SVG; отдельная настройка лучей пока не предусмотрена.

---
layout: brand-default
---

# Перед выступлением

<BrandNumberedList padded :items="['Выберите обложку и задайте общие настройки.', 'Разделите материал на главы через brand-section.', 'Подберите макеты по характеру содержания.', 'Используйте символы осмысленно и проверьте читаемость.', 'Завершите доклад выводом и контактами.']" />

```bash
npx slidev slides.md
npx slidev build slides.md
```

Все примеры доступны в `demo.md`; краткая инструкция подключения — в `README.md`.

---
layout: brand-end
symbol: heart
---

# Спасибо!

`layout: brand-end`

Заключительный слайд: вывод, вопросы или контакты.

::right::

<BrandMedia label="::right:: — контакты / QR-код" />

---
layout: brand-diagram
---

# Сворачивание промежуточных участников

::diagram::

<BrandSequence collapseInactive :steps="[{from:1,to:2,title:'Начало обработки'},{from:3,to:4,title:'Дальняя связь'},{from:5,to:6,title:'Возврат к исходным участникам'}]">

```mermaid
sequenceDiagram
    participant A as Client
    participant B as Gateway
    participant C as Auth
    participant D as Identity
    participant E as Storage
    participant F as Notifications
    A->>B: Request
    B->>C: Authenticate
    A->>F: Notify user
    F-->>A: Notification accepted
    C->>D: Find account
    D->>E: Read profile
```

</BrandSequence>

::caption::

Клики показывают исходную диаграмму, затем фокус с сокращением промежуточных вертикалей и их плавным восстановлением.

---
layout: brand-default
class: text-sm
---

# Уменьшенный слайд

Весь слайд (текст, таблицы, списки) пропорционально уменьшается.
