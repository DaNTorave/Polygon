import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import { createPortal } from 'react-dom';
import './Modal.css';

const ModalContext = createContext(null);

// Приведение одиночного объекта или массива к единому списку с гарантированными id
const normalizeItems = (rawItems) => {
  const list = Array.isArray(rawItems)
    ? rawItems
    : rawItems && typeof rawItems === 'object'
    ? [rawItems]
    : [];

  return list.map((item, idx) => ({
    ...item,
    id:
      item.id ??
      `tab-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
  }));
};

export const Modal = ({
  isOpen,
  onClose,
  items = [],
  activeId,
  onTabChange,
  headerMode = 'auto', // 'auto' | 'title' | 'tabs' | 'none'
}) => {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen || items.length === 0) {
    return null;
  }

  const currentItem = items.find((item) => item.id === activeId) || items[0];

  const handleContentClick = (event) => {
    event.stopPropagation();
  };

  // Определяем, в каком виде выводить шапку
  const resolvedMode =
    headerMode === 'auto'
      ? items.length > 1
        ? 'tabs'
        : 'title'
      : headerMode;

  const renderHeader = () => {
    if (resolvedMode === 'none') {
      return null;
    }

    // Режим текстового заголовка (для 1 элемента или при принудительном headerMode: 'title')
    if (resolvedMode === 'title') {
      return currentItem.label ? (
        <span className="modal-single-title">{currentItem.label}</span>
      ) : null;
    }

    // Режим кнопок-переключателей
    return (
      <div className="modal-tabs-list">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            className={
              item.id === currentItem.id
                ? 'modal-tab-button-active'
                : 'modal-tab-button'
            }
            onClick={() => onTabChange(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
    );
  };

  const headerContent = renderHeader();

  return createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-wrapper" onClick={handleContentClick}>
        {headerContent ? (
          <div className="modal-header">{headerContent}</div>
        ) : null}

        <div className="modal-body">{currentItem.content}</div>
      </div>
    </div>,
    document.body
  );
};

export const ModalProvider = ({ children }) => {
  const [modalState, setModalState] = useState(null);

  // Открыть модалку
  const openModal = useCallback((rawItems, options = {}) => {
    const items = normalizeItems(rawItems);
    if (items.length === 0) return;

    // Поддержка обратной совместимости со старым флагом showLabel
    const mode =
      options.headerMode ??
      (options.showLabel === false ? 'none' : 'auto');

    setModalState({
      items,
      activeId: options.initialTabId ?? items[0].id,
      headerMode: mode,
    });
  }, []);

  const closeModal = useCallback(() => {
    setModalState(null);
  }, []);

  // Переключиться на конкретный раздел по id
  const setActiveTab = useCallback((id) => {
    setModalState((prev) => (prev ? { ...prev, activeId: id } : null));
  }, []);

  // Переключиться на следующий раздел по списку
  const nextTab = useCallback(() => {
    setModalState((prev) => {
      if (!prev || prev.items.length <= 1) return prev;
      const currentIndex = prev.items.findIndex((i) => i.id === prev.activeId);
      const nextIndex = (currentIndex + 1) % prev.items.length;
      return { ...prev, activeId: prev.items[nextIndex].id };
    });
  }, []);

  // Переключиться на предыдущий раздел по списку
  const prevTab = useCallback(() => {
    setModalState((prev) => {
      if (!prev || prev.items.length <= 1) return prev;
      const currentIndex = prev.items.findIndex((i) => i.id === prev.activeId);
      const prevIndex =
        (currentIndex - 1 + prev.items.length) % prev.items.length;
      return { ...prev, activeId: prev.items[prevIndex].id };
    });
  }, []);

  // Заменить текущий активный раздел новым (удобно для одиночных экранов с label)
  const replaceTab = useCallback((newItem) => {
    const [normalized] = normalizeItems(newItem);
    if (!normalized) return null;

    setModalState((prev) => {
      if (!prev) {
        return {
          items: [normalized],
          activeId: normalized.id,
          headerMode: 'auto',
        };
      }

      const nextItems = prev.items.map((item) =>
        item.id === prev.activeId ? normalized : item
      );

      return {
        ...prev,
        items: nextItems,
        activeId: normalized.id,
      };
    });

    return normalized.id;
  }, []);

  // Добавить раздел в список
  const addTab = useCallback((newItem, { activate = true } = {}) => {
    const [normalized] = normalizeItems(newItem);
    if (!normalized) return null;

    setModalState((prev) => {
      if (!prev) {
        return {
          items: [normalized],
          activeId: normalized.id,
          headerMode: 'auto',
        };
      }

      const exists = prev.items.some((item) => item.id === normalized.id);
      const nextItems = exists
        ? prev.items.map((item) =>
            item.id === normalized.id ? normalized : item
          )
        : [...prev.items, normalized];

      return {
        ...prev,
        items: nextItems,
        activeId: activate ? normalized.id : prev.activeId,
      };
    });

    return normalized.id;
  }, []);

  // Удалить раздел по id
  const removeTab = useCallback((idToRemove) => {
    setModalState((prev) => {
      if (!prev) return null;

      const nextItems = prev.items.filter((item) => item.id !== idToRemove);
      if (nextItems.length === 0) {
        return null;
      }

      const nextActiveId =
        prev.activeId === idToRemove ? nextItems[0].id : prev.activeId;

      return {
        ...prev,
        items: nextItems,
        activeId: nextActiveId,
      };
    });
  }, []);

  return (
    <ModalContext.Provider
      value={{
        openModal,
        closeModal,
        addTab,
        removeTab,
        replaceTab,
        setActiveTab,
        nextTab,
        prevTab,
      }}
    >
      {children}
      <Modal
        isOpen={Boolean(modalState)}
        onClose={closeModal}
        items={modalState?.items}
        activeId={modalState?.activeId}
        onTabChange={setActiveTab}
        headerMode={modalState?.headerMode}
      />
    </ModalContext.Provider>
  );
};

export const useModal = () => {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error('Хук useModal должен использоваться внутри ModalProvider');
  }
  return context;
};