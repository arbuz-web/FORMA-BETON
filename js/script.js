'use strict';

const header = document.querySelector('.header');
const menu = document.querySelector('#main-nav');
const menuButton = document.querySelector('.menu-toggle');
const narrowHeader = matchMedia('(max-width: 900px)');

function setMenu(open) {
  menu.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
}

header.classList.add('menu-ready');
menuButton.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || !narrowHeader.matches) return;
  setMenu(false);
  const destination = document.querySelector(link.hash);
  destination.tabIndex = -1;
  destination.focus({ preventScroll: true });
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});
document.addEventListener('pointerdown', event => {
  if (!header.contains(event.target)) setMenu(false);
});
header.addEventListener('focusout', event => {
  if (!header.contains(event.relatedTarget)) setMenu(false);
});
narrowHeader.addEventListener('change', () => setMenu(false));

// Условная модель: постоянная стоимость формы плюс материал на сантиметр ширины.
const products = {
  table:   { base: 18000, perCm: 320, image: 'dining' },
  basin:   { base: 10000, perCm: 240, image: 'basin' },
  coffee:  { base: 12000, perCm: 210, image: 'coffee' },
  outdoor: { base: 22000, perCm: 380, image: 'terrace' }
};
const toneFactors = [1, 1.04, 1.02, 1.08];
const currency = new Intl.NumberFormat('ru-RU', {
  style: 'currency', currency: 'RUB', maximumFractionDigits: 0
});
const controls = document.querySelector('.config-controls');
const productType = document.querySelector('#product-type');
const itemWidth = document.querySelector('#item-width');
const configImage = document.querySelector('#config-image');
const requestProduct = document.querySelector('#request-product');
const comment = document.querySelector('#comment');
let previousSummary = '';

function selectedOption(group) {
  return controls.querySelector('input[name="' + group + '"]:checked');
}

function updateEstimate() {
  const product = products[productType.value];
  const width = Number(itemWidth.value);
  const tone = toneFactors[Number(selectedOption('tone').value)];
  const finish = selectedOption('finish').value === 'polished' ? 1.15 : 1;
  const price = Math.round((product.base + product.perCm * width) * tone * finish / 100) * 100;
  document.querySelector('#price').value = currency.format(price);
  document.querySelector('#width-value').value = width + ' см';
  itemWidth.setAttribute('aria-valuetext', width + ' см');
  const label = productType.selectedOptions[0].text;
  const imagePath = 'images/' + product.image + '.webp';
  if (configImage.getAttribute('src') !== imagePath) configImage.src = imagePath;
  configImage.alt = label;
  document.querySelector('#config-caption').textContent = label;
}
controls.addEventListener('input', updateEstimate);
document.querySelectorAll('[data-product]').forEach(link => {
  link.addEventListener('click', () => {
    productType.value = link.dataset.product;
    updateEstimate();
  });
});
document.querySelector('#use-config').addEventListener('click', () => {
  requestProduct.value = productType.value;
  const tone = selectedOption('tone').labels[0].textContent.trim();
  const finish = selectedOption('finish').labels[0].textContent.trim();
  const summary = 'Ширина — ' + itemWidth.value + ' см. Цвет — ' + tone.toLowerCase()
    + '. Обработка — ' + finish.toLowerCase() + '.';
  if (!comment.value.trim() || comment.value === previousSummary) comment.value = summary;
  previousSummary = summary;
  statusMessage.textContent = '';
});
updateEstimate();

const form = document.querySelector('#inquiry');
const phone = document.querySelector('#phone');
const clientName = document.querySelector('#client-name');
const statusMessage = document.querySelector('#form-status');
form.querySelector('button').disabled = false;
phone.addEventListener('input', () => {
  const digits = phone.value.replace(/\D/g, '').slice(0, 11);
  if (phone.value !== digits) phone.value = digits;
});
function validateFields() {
  const digits = phone.value.replace(/\D/g, '');
  const validPhone = /^[+]?\d[\d\s()\-]*$/.test(phone.value.trim())
    && /^(?:[78]\d{10}|\d{10})$/.test(digits);
  phone.setCustomValidity(phone.value && !validPhone ? 'Введите номер из 10 цифр или из 11 цифр с 7 или 8 в начале.' : '');
  clientName.setCustomValidity(clientName.value && !clientName.value.trim() ? 'Введите имя.' : '');
}
form.addEventListener('input', () => {
  statusMessage.textContent = '';
  validateFields();
});
form.addEventListener('submit', event => {
  event.preventDefault();
  validateFields();
  if (!form.reportValidity()) return;
  statusMessage.textContent = 'Демонстрационный режим. Форма заполнена, данные остались в вашем браузере. Реальная отправка заявки не подключена.';
});

// Секции видимы по умолчанию. Анимируем только первый вход в область просмотра.
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('arrive');
      observer.unobserve(entry.target);
    });
  });
  document.querySelectorAll('main > .section').forEach(section => observer.observe(section));
}
