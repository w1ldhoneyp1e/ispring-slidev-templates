# Slidev — тема Института iSpring

Готовые макеты слайдов, фирменные символы, компоненты и оформление диаграмм для презентаций на Slidev.

## Быстрый старт

Понадобятся Git и Node.js 22.12 или новее.

1. Создайте проект презентации (если он уже есть, перейдите в его корень):

   ```bash
   mkdir my-presentation
   cd my-presentation
   git init
   npm init -y
   ```

2. Установите Slidev и подключите тему как Git-сабмодуль:

   ```bash
   npm install -D @slidev/cli@53.1.0 @slidev/types@53.1.0 vue@^3.5.0
   git submodule add https://github.com/w1ldhoneyp1e/ispring-slidev-templates.git theme
   ```

   Устанавливать зависимости отдельно в папке `theme/` не нужно.

3. Создайте в корне проекта файл `slides.md`:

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

   # Название доклада

   Подзаголовок

   ---
   layout: brand-split
   ---

   # Две колонки

   - Первый тезис
   - Второй тезис

   ::right::

   <BrandMetric value="42" label="Участника" />
   ```

4. Запустите презентацию:

   ```bash
   npx slidev slides.md
   ```

   Для сборки статического сайта: `npx slidev build slides.md`.

При клонировании проекта на другой компьютер выполните `git submodule update --init --recursive` и `npm install`.

## Как создавать слайды

Слайды разделяются строками `---`. Между двумя такими строками можно указать настройки слайда, например `layout: brand-split`. Обычный текст, заголовки, списки и таблицы оформляются Markdown.

Именованные области макета заполняются через `::имя::` (например, `::right::`). Компоненты можно вставлять прямо в Markdown, импортировать их вручную не нужно.

### Настройки слайда

| Параметр | Значение |
|---|---|
| `layout` | Имя макета |
| `year` | Год справа вверху; `false` скрывает |
| `footerTitle` | Подпись слева внизу; `false` скрывает |
| `slideNumber` | `true` — автоматический номер, `'03'` — свой, `false` — скрыть |
| `symbol` | Имя символа или `false` для отключения (на макетах с декором) |

Год, подпись и нумерацию можно задать один раз в `themeConfig`, как в примере выше. Настройки конкретного слайда имеют приоритет. Без общих настроек выводится текущий год, подпись и номер скрыты.

### Макеты

| `layout` | Назначение | Дополнительные области и настройки |
|---|---|---|
| `brand-cover` | Обложка | `footer`, `symbol`; `author`, `symbol` |
| `brand-default` | Обычный белый слайд | — |
| `brand-split` | Две колонки | `right`, `symbol`; `leftWidth: 32%`, `align: start/center/end`, `symbol` |
| `brand-section` | Разделитель | `symbol`; `number` — номер раздела, `symbol` |
| `brand-accent` | Оранжевая полоса снизу | `accent` |
| `brand-diagram` | Диаграмма или схема | `diagram`, `caption` |
| `brand-media` | Широкое изображение | `lead`, `media`; `dark: true` — тёмный фон |
| `brand-grid` | Две или три колонки | `col1`–`col3`, `media` или `media1`–`media3`; `columns: 2/3`, `align: start/center/end/stretch` |
| `brand-statement` | Крупный тезис на оранжевом фоне | `<mark>` выделяет текст графитовым |
| `brand-bands` | Две цветные полосы | `top-right`, `bottom-left`, `bottom-right` |
| `brand-gallery` | Фотомозаика | `one`, `two`, `three`, `four`, `large` |
| `brand-end` | Заключительный слайд | `right`, `symbol`; `symbol` |

У всех макетов есть основная область для обычного Markdown. Полные примеры разметки — в [demo.md](demo.md).

## Компоненты

**Символы** — `BrandSymbol`:

```html
<BrandSymbol name="computer" :size="100" />
<BrandSymbol name="person-stairs" :size="150" color="original" />
```

`size` — ширина в пикселях или CSS-единицах, `color` — цвет (по умолчанию оранжевый), `original` сохраняет исходные цвета SVG. Все имена есть в каталоге на демонстрационных слайдах и в [assets/brand/symbols](assets/brand/symbols); двойная стрелка — `arrows`.

**Нумерованный список** — `BrandNumberedList`:

```html
<BrandNumberedList brackets="square" :start="1" padded>
  <li>Первый пункт</li>
  <li>Второй пункт</li>
</BrandNumberedList>
```

`brackets="curly"` — фигурные скобки, `padded` — ведущий ноль, `start` — начальный номер. Вместо `li` можно передать `:items="['Первый', 'Второй']"`.

**Изображения и показатели:**

```html
<BrandMedia src="/images/photo.jpg" alt="Фото" fit="contain" />
<BrandMetric value="42" label="Участника" />
```

Изображения положите в `public/images/` своего проекта. `BrandMedia` заполняет выделенную область: `cover` (по умолчанию) обрезает края, `contain` сохраняет изображение целиком. Без `src` выводится плейсхолдер.

Для колонок внутри любого макета используйте `BrandColumns` с параметром `:columns="2"` или `:columns="3"` и Vue-слотами `#col1`, `#col2`, `#col3`. Пример есть в [demo.md](demo.md).

## Диаграммы

Mermaid автоматически использует фирменные цвета и плоский стиль без теней. Например, на слайде `brand-diagram` в области `::diagram::`:

```mermaid
flowchart LR
    A[Запрос] --> B[Обработка] --> C[(Хранилище)]
    classDef accent fill:#FA5D20,stroke:#24272A,color:#24272A
    class B accent
```

Для отдельных диаграмм можно использовать `classDef`, `style` и `linkStyle`. Общие настройки находятся в [setup/mermaid.ts](setup/mermaid.ts).


### Большие sequence-диаграммы

Оборачивайте обычный блок Mermaid в `BrandSequence`. Компонент использует клики Slidev, показывает текущий этап и позволяет менять масштаб.

````md
<BrandSequence :messagesPerStep="3">

```mermaid
sequenceDiagram
    A->>B: Request
    B-->>A: Response
```

</BrandSequence>
````

Вместо автоматических групп можно задать `:steps="[{from:1,to:4,title:'Проверка'}]"`. Номера начинаются с 1 и обозначают сообщения, а не строки исходника.

| Параметр | Назначение |
|---|---|
| `mode` | `focus` (по умолчанию), `reveal`, `overview`, `manual` |
| `messagesPerStep` | Размер автоматической группы, по умолчанию 5 |
| `steps` | Явные диапазоны сообщений и заголовки |
| `overview`, `intro`, `outro` | Общий обзор в начале и конце; начало и конец можно настроить отдельно |
| `stickyActors` | Закрепление участников в режиме focus |
| `duration` | Длительность перехода в миллисекундах |
| `controls` | Кнопки масштабирования и ручная навигация |
| `at` | Первый дополнительный клик Slidev (по умолчанию +1) |
| `maxZoom` | Предел ручного приближения |

Для сложных вложенных блоков задавайте этапы явно. Автоматическая разбивка старается не разрывать короткие логические блоки. В режиме focus длинный блок может быть показан частями. При экспорте без кликов отображается последний этап (по умолчанию общий обзор); с `--with-clicks` экспортируются промежуточные состояния.

## Демонстрация темы

Чтобы посмотреть все макеты и компоненты, в корне репозитория темы выполните:

```bash
npm install
npm run demo
```

[demo.md](demo.md) — презентация-инструкция: от обложек и подключения темы до макетов, компонентов, диаграмм и каталога символов с их значениями по гайдлайну. Разметку примеров можно копировать в свои презентации. Для заголовков используется Stem, если он установлен в системе, иначе Manrope. Файлы шрифтов не входят в тему. Некоторые фирменные символы воссозданы по гайдлайну; фотографии в демонстрации заменены плейсхолдерами.
