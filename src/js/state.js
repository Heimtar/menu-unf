export const state = {
  currentType: 'all',     // какая вкладка фильтра выбрана сейчас
  searchQuery: '',        // что написано в поиске
  selectedIds: [],        // массив ID услуг, которые клиент положил в смету (пока пустой)
  isEstimateOpen: false,  // развернут ли список в смете (пока закрыт)
};