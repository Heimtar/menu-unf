import "../src/style/main.css";
import { services } from "./data/services.js";
import { state } from "./js/state.js";
import { formatPrice } from "./js/utils.js";

const catalogGrid = document.querySelector(".catalog__grid");

function renderCatalog(items) {
  const cardsHTML = items
    .map((service) => {
      return `
        <article class="catalog__item service-card">
          <span class="service-card__badge">${service.type}</span>
          <h2 class="service-card__title">${service.title}</h2>
          <p class="service-card__desc">${service.description}</p>
          <div class="service-card__value">${service.value}</div>
          <div class="service-card__footer">
            <span class="service-card__price">${formatPrice(service.price, service.isPriceFrom)}</span>
            <button type="button" class="service-card__btn" data-id="${service.id}">Добавить</button>
          </div>
        </article>
      `;
    })
    .join('');

  catalogGrid.innerHTML = cardsHTML;
}

renderCatalog(services);