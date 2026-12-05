# Modal Container

Универсальный контейнер модального окна для React с поддержкой глобального управления через Context API, вкладок-разделов, пошаговых экранов, динамического изменения содержимого и адаптивной вёрстки.

## Основные возможности

- **Единый экземпляр на всё приложение** — управление из любого компонента через хук `useModal()` без прокидывания пропсов.
- **Рендер через Portal** — монтируется напрямую в `document.body`, исключая конфликты с `overflow: hidden` и `z-index` родительских блоков.
- **Унифицированный формат данных** — одинаковый синтаксис `{ id?, label?, content }` как для одного экрана, так и для списка вкладок.
- **Гибкие режимы шапки (`headerMode`)** — автоматический выбор, кнопки-переключатели, текстовый заголовок или полное скрытие шапки.
- **Динамическое управление разделами** — добавление, удаление, замена и программное переключение вкладок прямо изнутри открытого окна.
- **Адаптивность и кастомизация** — Bottom Sheet на мобильных устройствах (до `480px`), масштабирование под 2K/4K экраны (от `1600px`) и настройка палитры через CSS-переменные.
- **Доступность и UX** — закрытие по клавише `Escape` и клику на оверлей, автоматическая блокировка прокрутки `body`.

---

## Структура файлов

```text
src/containers/modal/
├── Modal.jsx    # Компонент Modal, провайдер ModalProvider и хук useModal
├── Modal.css    # Изолированные стили, анимации, адаптив и CSS-переменные
└── README.md    # Документация
```

---

## Установка и подключение

Оберните корневой компонент приложения в `ModalProvider` (например, в `src/index.js`):

```jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ModalProvider } from './containers/modal/Modal';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <ModalProvider>
      <App />
    </ModalProvider>
  </React.StrictMode>
);
```

---

## Как работает архитектура

1. **Нормализация входных данных (`normalizeItems`)**  
   При вызове `openModal`, `addTab` или `replaceTab` входные данные (одиночный объект или массив объектов) приводятся к единому массиву. Если у элемента не указан `id`, он генерируется автоматически для корректной навигации и удаления.
2. **Управление состоянием (`ModalProvider`)**  
   Провайдер хранит объект `modalState` (`{ items, activeId, headerMode }`). Когда `modalState === null`, окно размонтировано.
3. **Разрешение режима шапки (`resolvedMode`)**  
   - `auto` (по умолчанию): если передан 1 элемент — рендерится текстовый заголовок (`title`); если элементов 2 и более — рендерятся кнопки переключения (`tabs`).
   - `title`: всегда выводится текстовый `label` активного элемента, даже если в окне несколько экранов.
   - `tabs`: принудительно отображает панель вкладок.
   - `none`: полностью скрывает шапку окна.

---

## Примеры использования

### 1. Несколько разделов (кнопки вкладок)

```jsx
import { useModal } from './containers/modal/Modal';
import { Login, Register } from './components/AuthForm/AuthForm';

function Header() {
  const { openModal } = useModal();

  const handleOpenAuth = () => {
    openModal([
      { id: 'login', label: 'Вход', content: <Login /> },
      { id: 'register', label: 'Регистрация', content: <Register /> },
    ]);
  };

  return <button type="button" onClick={handleOpenAuth}>Аккаунт</button>;
}
```

### 2. Один раздел с текстовым заголовком

```jsx
openModal({
  label: 'Подтверждение действия',
  content: <p>Вы уверены, что хотите продолжить?</p>,
});
```

### 3. Окно без шапки

```jsx
openModal(
  { content: <p>Уведомление без заголовка</p> },
  { headerMode: 'none' }
);
```

### 4. Пошаговый мастер (переключение экранов с текстовым `label`)

```jsx
function StepOne() {
  const { nextTab } = useModal();
  return (
    <div>
      <p>Шаг 1: Ввод данных</p>
      <button type="button" onClick={nextTab}>Далее</button>
    </div>
  );
}

function StepTwo() {
  const { prevTab, closeModal } = useModal();
  return (
    <div>
      <p>Шаг 2: Готово</p>
      <button type="button" onClick={prevTab}>Назад</button>
      <button type="button" onClick={closeModal}>Закрыть</button>
    </div>
  );
}

// Вызов:
openModal(
  [
    { id: 'step-1', label: 'Этап 1 из 2', content: <StepOne /> },
    { id: 'step-2', label: 'Этап 2 из 2', content: <StepTwo /> },
  ],
  { headerMode: 'title' }
);
```

### 5. Динамическое добавление, замена и удаление разделов изнутри окна

```jsx
function Login() {
  const { addTab, removeTab, replaceTab } = useModal();

  // Добавить новую вкладку и переключиться на неё
  const openResetTab = () => {
    addTab({
      id: 'reset',
      label: 'Сброс пароля',
      content: (
        <div>
          <p>Введите email</p>
          <button type="button" onClick={() => removeTab('reset')}>
            Убрать вкладку
          </button>
        </div>
      ),
    });
  };

  // Или заменить текущий экран без добавления новой кнопки вкладки
  const switchToResetScreen = () => {
    replaceTab({
      label: 'Сброс пароля',
      content: <p>Экран восстановления доступа</p>,
    });
  };

  return (
    <div>
      <button type="button" onClick={openResetTab}>Добавить вкладку сброса</button>
      <button type="button" onClick={switchToResetScreen}>Заменить экран на сброс</button>
    </div>
  );
}
```

---

## API хука `useModal()`

| Метод | Параметры | Описание |
| :--- | :--- | :--- |
| `openModal(items, options?)` | `items`: `Item \| Item[]`<br>`options`: `{ headerMode?, initialTabId?, showLabel? }` | Открывает модальное окно с переданным содержимым. |
| `closeModal()` | — | Закрывает модальное окно и очищает состояние. |
| `addTab(item, options?)` | `item`: `Item`<br>`options`: `{ activate?: boolean }` (по умолчанию `true`) | Добавляет новый раздел в список (или обновляет существующий по `id`). Если окно закрыто — открывает его. |
| `removeTab(id)` | `id`: `string` | Удаляет раздел по `id`. Если удалён последний раздел — закрывает окно. |
| `replaceTab(item)` | `item`: `Item` | Заменяет текущий активный раздел новым объектом `{ label, content }`. |
| `setActiveTab(id)` | `id`: `string` | Переключает активный раздел на указанный `id`. |
| `nextTab()` | — | Переключает на следующий раздел по кругу. |
| `prevTab()` | — | Переключает на предыдущий раздел по кругу. |

### Структура объекта `Item`

| Поле | Тип | Обязательное | Описание |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Нет | Уникальный идентификатор раздела (генерируется автоматически, если не задан). |
| `label` | `string` | Нет | Текст кнопки вкладки или заголовка в шапке окна. |
| `content` | `ReactNode` | Да | JSX-элемент, компонент или строка для отображения внутри окна. |

---

## Кастомизация стилей

Все основные цвета, отступы, тени и скругления вынесены в CSS-переменные внутри класса `.modal-overlay` в файле `Modal.css`:

```css
.modal-overlay {
  /* Фоны и поверхности */
  --modal-overlay-bg: rgba(15, 23, 42, 0.65);
  --modal-bg: #f5f2f2;
  --modal-header-bg: #e4e0e0;
  --modal-tab-hover-bg: #ebe7e7;

  /* Текст и акценты */
  --modal-text-primary: #0f172a;
  --modal-text-body: #1e293b;
  --modal-text-muted: #64748b;
  --modal-accent: #0f172a;

  /* Границы и скроллбар */
  --modal-border-color: #d6d1d1;
  --modal-outline-color: #e2e8f0;
  --modal-scrollbar-thumb: #cbd5e1;
  --modal-scrollbar-thumb-hover: #94a3b8;

  /* Геометрия и анимации */
  --modal-radius: 26px;
  --modal-mobile-radius: 24px;
  --modal-blur: 4px;
  --modal-shadow: 0 24px 48px -12px rgba(15, 23, 42, 0.45);
  --modal-transition-speed: 0.2s;
}
```

### Адаптивные брейкпоинты
- **До `480px` (мобильные устройства):** окно прижимается к нижней границе экрана (`border-radius` только сверху), учитывает `env(safe-area-inset-bottom)` и выезжает снизу вверх.
- **От `481px` до `1599px` (планшеты и стандартные мониторы):** центрируется по экрану с шириной `min(460px, 100%)`.
- **От `1600px` (2K / 4K дисплеи):** ширина увеличивается до `540px`, пропорционально возрастают внутренние отступы и шрифты.