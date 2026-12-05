import { Login, Register } from './componets/AuthForm/AuthForm';
import { Modal, useModal } from './containers/modal/Modal';
import './App.css';

function StepOne() {
  const { nextTab } = useModal();
  return (
    <div>
      <p>Содержимое первого шага</p>
      <button type="button" onClick={nextTab}>
        Перейти к шагу 2
      </button>
    </div>
  );
}

function StepTwo() {
  const { prevTab, closeModal } = useModal();
  return (
    <div>
      <p>Содержимое второго шага</p>
      <button type="button" onClick={prevTab}>
        Назад
      </button>
      <button type="button" onClick={closeModal}>
        Завершить
      </button>
    </div>
  );
}

function App() {
  const { openModal } = useModal();

  // 1. Несколько разделов -> сверху кнопки
  const handleOpenMulti = () => {
    openModal([
      { label: 'Логин', content: <Login /> },
      { label: 'Рега', content: <Register /> },
    ]);
  };

  // 2. Один раздел -> сверху текст (headerMode: 'title' сработает автоматически)
  const handleOpenSingle = () => {
    openModal(
      { label: 'Вход в аккаунт', content: <Login /> },
      { headerMode: 'title' }
    );
  };

  // 3. Без заголовка -> шапка скрыта
  const handleOpenNoLabel = () => {
    openModal(
      { content: <Login /> },
      { headerMode: 'none' }
    );
  };

  // 4. Несколько экранов с текстовым заголовком вместо кнопок (пошаговый режим)
  const handleOpenSteps = () => {
    openModal(
      [
        { id: 'step1', label: 'Шаг 1. Выбор параметров', content: <StepOne /> },
        { id: 'step2', label: 'Шаг 2. Подтверждение', content: <StepTwo /> },
      ],
      { headerMode: 'title' }
    );
  };

  return (
    <div>
      <button type="button" onClick={handleOpenMulti}>
        Несколько разделов (кнопки)
      </button>
      <button type="button" onClick={handleOpenSingle}>
        Один раздел (текст)
      </button>
      <button type="button" onClick={handleOpenNoLabel}>
        Без заголовка
      </button>
      <button type="button" onClick={handleOpenSteps}>
        Пошаговое окно (переключение с текстом)
      </button>
      хуй
    </div>
  );
}

export default App;