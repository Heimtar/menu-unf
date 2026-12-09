export function formatPrice(price, isPriceFrom) {
  const priceString = price.toLocaleString("ru-RU");
  return isPriceFrom ? `от ${priceString} р` : `${priceString} р`;
}

export function filterServices(services, state) {
  // Приводим поисковый запрос к нижнему регистру и отрезаем случайные пробелы по краям
  const query = state.searchQuery.toLowerCase().trim();

  // Метод .filter() создает новый массив только из тех услуг, для которых мы вернем true
  return services.filter((service) => {
    // 1. Проверяем категорию:
    // Если выбрано 'ВСЕ' — подходит любая услуга (true).
    // Иначе проверяем, совпадает ли тип услуги с выбранной вкладкой.
    const matchesType =
      state.currentType === "ВСЕ" ||
      (state.currentType === "popular" && service.isPopular) ||
      service.type === state.currentType;

    // 2. Проверяем поиск:
    // Ищем введенное слово И в названии (title), И в ценности (value).
    // Символ || (логическое ИЛИ) значит: достаточно совпадения хотя бы в одном поле.
    const matchesSearch =
      service.title.toLowerCase().includes(query) ||
      service.value.toLowerCase().includes(query);

    // 3. Символ && (логическое И) значит: услуга попадет в результат,
    // ТОЛЬКО если совпала и категория, и поисковый запрос одновременно.
    return matchesType && matchesSearch;
  });
}

export function formatEstimateForClipboard(selectedServices, totalSum, hasPriceFrom) {
  // 1. Формируем нумерованный список услуг (1. Название — от 36 000 ₽)
  const lines = selectedServices.map((service, index) => {
    const priceText = formatPrice(service.price, service.isPriceFrom);
    return `${index + 1}. ${service.title} — ${priceText}`;
  });

  // 2. Форматируем общую сумму с учетом флага "от"
  const totalText = formatPrice(totalSum, hasPriceFrom);

  // 3. Собираем финальное сообщение из нескольких строк (\n — это перенос строки)
  return [
    'Предварительная смета доработок 1С:УНФ:',
    '', // пустая строка для воздуха
    ...lines, // разворачиваем все строки списка услуг сюда (оператор spread ...)
    '',
    `Итого: ${totalText} (услуг: ${selectedServices.length})`,
  ].join('\n');
}