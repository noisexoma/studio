# [Інтерактивна студія схем](https://noisexoma.github.io/studio/)

[Українська](#українська) · [English](#english)

## Українська

Безкоштовний вебзастосунок без залежностей для створення схем, діаграм і геометричних побудов просто в браузері. Працює повністю на клієнті: без реєстрації, збірки та сторонніх бібліотек.

### Можливості

- **Фігури:** трикутник, трапеція, лінія, коло, овал і прямокутник.
- **Редагування:** переміщення фігур, зміна вершин і розмірів за допомогою ручок.
- **Стилі:** колір заливки, колір і товщина контуру, прозорість, порядок шарів.
- **Полотно:** білий залитий фон (можна зробити прозорим або змінити колір), розміри від 100×100 до 1000×1000 px, довільний неквадратний розмір за габаритами фігур.
- **Масштаб і навігація:** візуальний масштаб 10–300% із кроком 10%, скидання на 100%, панорамування, повноекранний режим.
- **Примагнічування:** вершини й кути притягуються до орієнтирів інших фігур.
- **Експорт:** PNG у подвійній роздільності та XML-схема для збереження й повторного імпорту.
- **Інтерфейс:** українська мова, адаптивність до комп'ютера, планшета й телефона, керування мишею, пальцем і клавіатурою.

### Запуск

Потім перейдіть на `https://noisexoma.github.io/studio/`.

### Керування

| Дія | Як зробити |
| --- | --- |
| Додати фігуру | Кнопки на панелі |
| Обрати / зняти вибір | Клік по фігурі / клік по порожньому місцю або `Escape` |
| Рухати фігуру | Перетягнути або стрілки (`Shift` — дрібний крок) |
| Змінити форму | Перетягнути ручки на фігурі |
| Масштабувати полотно | Кнопки `-` / `+` у верхньому правому кутку |
| Повернути масштаб 100% | Натиснути показник масштабу між `-` і `+` |
| Панорамувати | Перетягнути порожнє місце, коли полотно більше за видиму область |
| Видалити | Кнопка «Видалити» або `Delete` / `Backspace` |
| Скинути сцену | Кнопка «Скинути» |

### Структура

- `index.html` — розмітка інтерфейсу.
- `styles.css` — стилі та адаптивність.
- `app.js` — логіка полотна, фігур, масштабування й експорту.
- `favicon.svg` — іконка.

## English

A free, dependency-free web app for creating diagrams, schematics, and geometric drawings right in the browser. It runs entirely client-side: no sign-up, build step, or third-party libraries.

### Features

- **Shapes:** triangle, trapezoid, line, circle, ellipse, and rectangle.
- **Editing:** move shapes and resize them via vertices and handles.
- **Styling:** fill color, stroke color and width, opacity, and layer order.
- **Canvas:** white filled background by default (transparent or any color is available), sizes from 100×100 to 1000×1000 px, plus custom non-square dimensions based on shape bounds.
- **Zoom and navigation:** visual zoom from 10% to 300% in 10% steps, reset to 100%, panning, and fullscreen mode.
- **Snapping:** vertices and corners snap to guides from other shapes.
- **Export:** 2× resolution PNG and XML schemas for saving and re-importing diagrams.
- **Interface:** Ukrainian UI, responsive layout for desktop, tablet, and phone, with mouse, touch, and keyboard controls.

### Run

Then open `https://noisexoma.github.io/studio/`.

### Controls

| Action | How to |
| --- | --- |
| Add a shape | Buttons on the panel |
| Select / deselect | Click a shape / click empty space or press `Escape` |
| Move a shape | Drag it or use arrow keys (`Shift` for fine steps) |
| Reshape | Drag the handles on the shape |
| Zoom canvas | `-` / `+` buttons in the top-right corner |
| Reset zoom to 100% | Click the zoom percentage between `-` and `+` |
| Pan | Drag empty space when the canvas is larger than the visible area |
| Delete | "Видалити" button or `Delete` / `Backspace` |
| Reset scene | "Скинути" button |

### Project structure

- `index.html` — interface markup.
- `styles.css` — styles and responsive layout.
- `app.js` — canvas, shapes, zoom, and export logic.
- `favicon.svg` — icon.
