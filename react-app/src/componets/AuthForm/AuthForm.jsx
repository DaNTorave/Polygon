import React from 'react';
import { useModal } from '../../containers/modal/Modal';

function ResetPassword() {
  const { removeTab } = useModal();

  return (
    <div>
      <p>Введите почту для сброса пароля</p>
      <button type="button" onClick={() => removeTab('reset')}>
        Готово (убрать этот раздел)
      </button>
    </div>
  );
}

export function Login() {
  const { addTab } = useModal();

  const handleOpenReset = () => {
    // Добавляем раздел прямо в текущую открытую модалку и переключаемся на него
    addTab({
      id: 'reset',
      label: 'Сброс пароля',
      content: <ResetPassword />,
    });
  };

  return (
    <div>
      <p>Типа вход</p>
      <button type="button" onClick={handleOpenReset}>
        Забыли пароль?
      </button>
    </div>
  );
}

export function Register() {
  return <p>Типа рега</p>;
}