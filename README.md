# Slidev Theme — Институт iSpring

Локальная переиспользуемая тема Slidev по гайдлайну 2025 и предоставленным шаблонам. Не содержит материалов конкретного доклада. Публикация в npm не нужна.

## Разработка и демонстрация

```sh
npm install
npm run dev
# или npm run showcase
npm run build
```

`showcase.md` — семь видов макетов, Mermaid, каталог символов и примеры настройки метаданных. Для заголовков используется установленный локально Stem, иначе Manrope. Manrope подключается средствами Slidev; файлы шрифтов не включены. Для публичного распространения проверьте разрешение на использование фирменных материалов.

## Подключение в другой репозиторий

В корне презентации (URL замените фактическим):

```sh
git submodule add "$THEME_REPO_URL" theme
```

В headmatter `slides.md`:

```md
---
theme: ./theme
layout: brand-cover
symbol: forward
---

# Название доклада
```

В проекте-потребителе должны быть установлены `@slidev/cli`, `@slidev/types` (для настройки Mermaid) и `vue`, см. версии в `package.json` темы. Вложенный `npm install` в `theme/` для потребителя не нужен. Дефолты (`canvasWidth`, `aspectRatio`, шрифты, цветовая схема) находятся в `slidev.defaults` и могут быть переопределены в конкретном докладе. Локальные `layouts/`, `components/` и стили проекта не должны дублировать тему.

## Макеты

| layout | Слоты | Назначение |
|---|---|---|
| brand-cover | default, footer, symbol | Графитовая обложка; `author` задаёт подпись, `symbol` — любой знак из каталога |
| brand-default | default | Обычный белый слайд |
| brand-split | default, right, symbol | Две колонки; `symbol` выбирает знак, `arrows: true` также поддерживается |
| brand-diagram | default, diagram, caption | Диаграмма или изображение |
| brand-accent | default, accent | Белая основа, оранжевая полоса |
| brand-section | default, symbol | Графитовый разделитель; `number` задаёт номер |
| brand-end | default, right, symbol | Заключение |

```md
---
layout: brand-split
---

# Заголовок

- Первый тезис
- Второй тезис

::right::

<BrandMetric value="42" label="Пример показателя" />
```

### Год, подпись и номер

У всех семи фирменных макетов одна верхняя и нижняя строки. Настройте каждый слайд прямо во frontmatter рядом с `layout`:

```md
---
layout: brand-default
year: 2026
footerTitle: Архитектура программного обеспечения
slideNumber: true
---

# Заголовок
```

| Поле | Значение |
|---|---|
| `year` | Число или строка; `false` скрывает год. По умолчанию текущий год |
| `showYear` | `false` скрывает год независимо от значения `year` |
| `footerTitle` | Название предмета/презентации слева внизу; `false` или пустая строка скрывают подпись |
| `slideNumber` | `true` — автоматический номер текущего слайда; число или строка — свой номер (для ведущих нулей используйте кавычки); `false` — скрыть |

Можно необязательно задать общие значения в первом frontmatter, в `themeConfig`. Настройки отдельного слайда имеют приоритет:

```yaml
themeConfig:
  year: 2026
  footerTitle: Название курса
  slideNumber: true
```

У `brand-section` поле `number` по-прежнему задаёт отдельный крупный номер раздела.

### Символы

`BrandSymbol` можно вставить в содержимое любого слайда:

```html
<BrandSymbol name="computer" :size="100" />
<BrandSymbol name="heart" size="5rem" color="var(--brand-graphite)" />
```

Доступные имена: `arrow`, `arrows`, `forward`, `canoe`, `tipi`, `bird`, `campfire`, `computer`, `guitar`, `globe`, `flag`, `target`, `heart`, `faith`, `growth`. Иконки на основе гайдлайна 2025 (стр. 31–33) приведены к одноцветному SVG. Цвет по умолчанию — фирменный оранжевый, `size` задаёт ширину, `label` задаёт доступное описание.

На макетах `brand-cover`, `brand-section`, `brand-end`, `brand-split` используйте `symbol: computer` во frontmatter, `symbol: false` для отключения или слот `::symbol::` для собственного SVG/компонента. На обложке знак выводится только при явном выборе `symbol` или заполнении слота. Например, `symbol: forward` — стрелка с кольцом, `symbol: computer` — компьютер. Старое имя `cover-mark` поддерживается как псевдоним `forward`. На разделителе и заключении без настройки сохраняются двойные стрелки; на split — только при `arrows: true`.

`BrandHeader` и `BrandFooter` — общие служебные строки, `BrandArrows` — совместимый компонент двойной стрелки, `BrandMetric` — крупный показатель.

## Изменение темы

- `styles/index.css` — токены, типографика, сетки и оформление Markdown.
- `layouts/` и `components/` — общая композиция и переиспользуемые элементы.
- `setup/mermaid.ts` — глобальная конфигурация Mermaid.
- `assets/brand/` — векторные логотипы и графика, извлечённые из предоставленных шаблонов.
- `package.json` — значения по умолчанию Slidev.

Растровые изображения и готовые SVG конкретных презентаций не перекрашиваются автоматически от изменения темы. Для Mermaid не задавайте жёсткие цвета в конкретных диаграммах, если нужна общая палитра.

## Проверка

Выполните `npm run build` и просмотрите `showcase.md`. Зависимости сохранены на версии Slidev 53.1.0.
