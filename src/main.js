import "../src/style/main.css";
import { services } from "./data/services.js";
import {
  state,
  setType,
  setSearch,
  toggleService,
  toggleEstimateOpen,
} from "./js/state.js";
import {
  formatPrice,
  filterServices,
  formatEstimateForClipboard,
} from "./js/utils.js";

const catalogGrid = document.querySelector(".catalog__grid");
const filterTabsContainer = document.querySelector(".filters__tabs");
const searchInput = document.querySelector(".filters__input");

const estimateBody = document.querySelector(".estimate__body");
const estimateList = document.querySelector(".estimate__list");
const estimateToggleBtn = document.querySelector(".estimate__toggle");
const estimateCount = document.querySelector(".estimate__count");
const estimateTotal = document.querySelector(".estimate__total");
const estimateSendBtn = document.querySelector(".estimate__send-btn");

const MANAGER_EMAIL = "rssamagin@itsvsem.ru";

function renderCatalog(items) {
  if (items.length === 0) {
    catalogGrid.innerHTML =
      '<p class="catalog__empty">По вашему запросу услуг не найдено</p>';
    return;
  }

  const cardsHTML = items
    .map((service) => {
      // Проверяем, лежит ли эта услуга уже в смете
      const isSelected = state.selectedIds.includes(service.id);
      // Выбираем нужный класс-модификатор и текст для кнопки
      const btnClass = isSelected
        ? "service-card__btn service-card__btn--added"
        : "service-card__btn";
      const btnText = isSelected ? "В смете ✓" : "Добавить";
      return `
        <article class="catalog__item service-card">
          <span class="service-card__badge">${service.type}</span>
          <h2 class="service-card__title">${service.title}</h2>
          <p class="service-card__desc">${service.description}</p>
          <div class="service-card__value">${service.value}</div>
          <div class="service-card__footer">
            <span class="service-card__price">${formatPrice(service.price, service.isPriceFrom)}</span>
            <button type="button" class="${btnClass}" data-id="${service.id}">${btnText}</button>
          </div>
        </article>
      `;
    })
    .join("");

  catalogGrid.innerHTML = cardsHTML;
}
function renderEstimate() {
  // 1. Находим полные объекты выбранных услуг по их ID из state.selectedIds
  const selectedServices = services.filter((service) =>
    state.selectedIds.includes(service.id),
  );

  // 2. Считаем общую сумму через метод .reduce() (аккумулятор sum копит сумму)
  const totalSum = selectedServices.reduce(
    (sum, service) => sum + service.price,
    0, // начальное значение суммы = 0
  );

  // 3. Проверяем через .some(), есть ли среди выбранных хоть одна услуга с ценой "от"
  const hasPriceFrom = selectedServices.some((service) => service.isPriceFrom);

  // 4. Обновляем счетчик и итоговую сумму в подвале сметы
  estimateCount.textContent = `Выбрано услуг: ${selectedServices.length}`;
  estimateTotal.textContent =
    selectedServices.length > 0
      ? `Итого: ${formatPrice(totalSum, hasPriceFrom)}`
      : "Итого: 0 ₽";

  // 5. Управляем сворачиванием/разворачиванием списка
  if (state.isEstimateOpen) {
    estimateBody.classList.remove("estimate__body--collapsed");
    estimateToggleBtn.textContent = "Свернуть";
  } else {
    estimateBody.classList.add("estimate__body--collapsed");
    estimateToggleBtn.textContent = "Развернуть";
  }

  // 6. Отрисовываем сам список выбранных позиций внутри <ul>
  if (selectedServices.length === 0) {
    estimateList.innerHTML =
      '<li class="estimate__empty">Список пуст. Выберите услуги из каталога</li>';
    return;
  }

  estimateList.innerHTML = selectedServices
    .map(
      (service) => `
      <li class="estimate__item">
        <span class="estimate__item-name">${service.title}</span>
        <span class="estimate__item-price">${formatPrice(service.price, service.isPriceFrom)}</span>
        <button type="button" class="estimate__item-remove" data-id="${service.id}">×</button>
      </li>
    `,
    )
    .join("");
}

function render() {
  // 1. Получаем отфильтрованный список на основе текущего state
  const filteredServices = filterServices(services, state);
  // 2. Передаем его на отрисовку
  renderCatalog(filteredServices);
  renderEstimate();
}

// Событие 1: Клик по вкладкам категорий (Делегирование событий)
filterTabsContainer.addEventListener("click", (event) => {
  // event.target — это конкретный элемент, по которому кликнули.
  // .closest('.filters__tab') ищет ближайшую кнопку-таб (на случай, если кликнули мимо кнопки, в пустоту между ними)
  const clickedTab = event.target.closest(".filters__tab");

  // Если кликнули не по кнопке — ничего не делаем, выходим
  if (!clickedTab) return;

  // Находим кнопку, которая была активна до этого, и снимаем с неё модификатор
  const currentActiveTab = filterTabsContainer.querySelector(
    ".filters__tab--active",
  );
  if (currentActiveTab) {
    currentActiveTab.classList.remove("filters__tab--active");
  }

  // Делаем активной ту кнопку, по которой кликнули сейчас
  clickedTab.classList.add("filters__tab--active");

  // Достаем значение из атрибута data-type="..." и обновляем state
  const selectedType = clickedTab.dataset.type;
  setType(selectedType);

  // Перерисовываем интерфейс с учетом нового фильтра
  render();
});

// Событие 2: Ввод текста в строку поиска
// Событие 'input' срабатывает мгновенно при вводе или удалении каждой буквы
searchInput.addEventListener("input", (event) => {
  // event.target.value — это текущий текст внутри поля ввода
  setSearch(event.target.value);
  render();
});
// Клик по кнопке "Добавить / В смете" внутри каталога (Делегирование!)
catalogGrid.addEventListener("click", (event) => {
  const btn = event.target.closest(".service-card__btn");
  if (!btn) return;

  // Number() превращает строку из data-id="1" в число 1
  const serviceId = Number(btn.dataset.id);
  toggleService(serviceId);
  render(); // Перерисует И кнопку на карточке, И блок сметы справа!
});

// Клик по крестику удаления внутри списка сметы (Делегирование!)
estimateList.addEventListener("click", (event) => {
  const removeBtn = event.target.closest(".estimate__item-remove");
  if (!removeBtn) return;

  const serviceId = Number(removeBtn.dataset.id);
  toggleService(serviceId);
  render(); // Уберет из сметы И вернет кнопке в карточке вид "Добавить"
});

// Кнопка "Развернуть / Свернуть"
estimateToggleBtn.addEventListener("click", () => {
  toggleEstimateOpen();
  renderEstimate(); // Тут достаточно перерисовать только смету
});

// Кнопка "Отправить на почту" (не забудь поменять текст кнопки в index.html)
estimateSendBtn.addEventListener("click", () => {
  // 1. Защита от пустой отправки: если ничего не выбрано — выходим
  if (state.selectedIds.length === 0) return;

  // 2. Собираем выбранные услуги и считаем итоги (как и раньше)
  const selectedServices = services.filter((s) =>
    state.selectedIds.includes(s.id),
  );
  const totalSum = selectedServices.reduce((sum, s) => sum + s.price, 0);
  const hasPriceFrom = selectedServices.some((s) => s.isPriceFrom);

  // 3. Формируем тему и готовый текст письма
  const subject = "Предварительная смета доработок 1С:УНФ";
  const body = formatEstimateForClipboard(
    selectedServices,
    totalSum,
    hasPriceFrom,
  );

  // 4. Собираем ссылку mailto:
  // encodeURIComponent() безопасно кодирует русские буквы, пробелы и переносы строк для адресной строки
  const mailtoLink = `mailto:${MANAGER_EMAIL}?subject=${encodeURIComponent(
    subject,
  )}&body=${encodeURIComponent(body)}`;

  // 5. Команда браузеру "перейти по этой ссылке" — это запустит почтовый клиент с готовым черновиком
  window.location.href = mailtoLink;
});

// Первичная отрисовка при открытии страницы
render();
