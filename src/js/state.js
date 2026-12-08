export const state = {
  currentType: 'ВСЕ',     // какая вкладка фильтра выбрана сейчас
  searchQuery: '',        // что написано в поиске
  selectedIds: [],        // массив ID услуг, которые клиент положил в смету (пока пустой)
  isEstimateOpen: false,  // развернут ли список в смете (пока закрыт)
};

// Функция-мутатор для смены активной вкладки
export function setType(newType) {
  state.currentType = newType;
}

// Функция-мутатор для обновления поискового запроса
export function setSearch(newQuery) {
  state.searchQuery = newQuery;
}

// Добавить или убрать услугу из сметы по её ID
export function toggleService(serviceId) {
  // Проверяем, есть ли уже такой ID в массиве выбранных
  const isAlreadySelected = state.selectedIds.includes(serviceId);

  if (isAlreadySelected) {
    // Если есть — перезаписываем массив, оставляя все ID, КРОМЕ нажатого
    state.selectedIds = state.selectedIds.filter((id) => id !== serviceId);
  } else {
    // Если нет — добавляем ID в конец массива
    state.selectedIds.push(serviceId);
  }
}

// Переключить состояние сметы (развернута / свернута)
export function toggleEstimateOpen() {
  // Восклицательный знак (!) превращает true в false, а false в true
  state.isEstimateOpen = !state.isEstimateOpen;
}