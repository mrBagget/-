document.addEventListener('DOMContentLoaded', () => {

    // ========== БУРГЕР-МЕНЮ ==========
    const burgerBtn = document.querySelector('.topbar__icon--burger');
    const burgerMenu = document.getElementById('burgerMenu');
    const closeBtn = document.querySelector('.burger-menu__close');
    const overlay = document.querySelector('.burger-menu__overlay');

    if (burgerBtn && burgerMenu && closeBtn) {
        const openMenu = () => {
            burgerMenu.classList.add('burger-menu--open');
            document.body.classList.add('menu-open');
        };

        const closeMenu = () => {
            burgerMenu.classList.remove('burger-menu--open');
            document.body.classList.remove('menu-open');
        };

        burgerBtn.addEventListener('click', openMenu);
        closeBtn.addEventListener('click', closeMenu);

        if (overlay) {
            overlay.addEventListener('click', closeMenu);
        }
    }

    // ========== КАРУСЕЛЬ HERO ==========
    const slides = document.querySelectorAll('.hero__slide');
    const prevBtn = document.querySelector('.hero__arrow--prev');
    const nextBtn = document.querySelector('.hero__arrow--next');

    if (slides.length > 0 && prevBtn && nextBtn) {
        let currentSlide = 0;

        const showSlide = (index) => {
            slides.forEach((slide, i) => {
                slide.classList.toggle('hero__slide--active', i === index);
            });
        };

        nextBtn.addEventListener('click', () => {
            currentSlide = (currentSlide + 1) % slides.length;
            showSlide(currentSlide);
        });

        prevBtn.addEventListener('click', () => {
            currentSlide = (currentSlide - 1 + slides.length) % slides.length;
            showSlide(currentSlide);
        });

        // показываем первый слайд при загрузке
        showSlide(0);
    }
});

// ========== КАРУСЕЛЬ ИНФО ==========
const infoSlides = document.querySelectorAll('.info-carousel__slide');
const infoPrevBtn = document.querySelector('.info-carousel__arrow--prev');
const infoNextBtn = document.querySelector('.info-carousel__arrow--next');

if (infoSlides.length > 0 && infoPrevBtn && infoNextBtn) {
    let currentInfoSlide = 0;

    const showInfoSlide = (index) => {
        infoSlides.forEach((slide, i) => {
            slide.classList.toggle('info-carousel__slide--active', i === index);
        });
    };

    infoNextBtn.addEventListener('click', () => {
        currentInfoSlide = (currentInfoSlide + 1) % infoSlides.length;
        showInfoSlide(currentInfoSlide);
    });

    infoPrevBtn.addEventListener('click', () => {
        currentInfoSlide = (currentInfoSlide - 1 + infoSlides.length) % infoSlides.length;
        showInfoSlide(currentInfoSlide);
    });
}



// ============================================
// ЗАГРУЗКА ТОВАРОВ ИЗ API
// ============================================

const API_URL = 'http://localhost:8080/api/products';

// Функция загрузки товаров из бэкенда
async function loadProductsFromAPI() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error('Ошибка загрузки товаров');
        }

        const products = await response.json();
        console.log('✅ Товары загружены из API:', products);

        displayProductsInCatalog(products);
    } catch (error) {
        console.error('❌ Ошибка загрузки товаров:', error);
    }
}

// Функция отображения товаров в каталоге
function displayProductsInCatalog(products) {
    const catalogGrid = document.querySelector('.catalog__grid');

    if (!catalogGrid) {
        console.log('⚠️ Контейнер .catalog__grid не найден (не на странице каталога)');
        return;
    }

    // Очищаем контейнер от статичных карточек
    catalogGrid.innerHTML = '';

    // Если товаров нет
    if (products.length === 0) {
        catalogGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center;">Товары не найдены</p>';
        return;
    }

    // Создаем карточки товаров из API
    products.forEach(product => {
        const productCard = document.createElement('article');
        productCard.className = 'product-card';

        productCard.innerHTML = `
            <img 
                src="${product.imageUrl || 'images/placeholder.jpg'}" 
                alt="${product.name}" 
                class="product-card__image"
            >
            <div class="product-card__info">
                <h3 class="product-card__title">${product.name}</h3>
                
                <p class="product-card__price">цена - ${product.price.toLocaleString('ru-RU')}</p>
                
                <a href="product.html?id=${product.id}" class="product-card__button">смотреть товар</a>
            </div>
        `;

        catalogGrid.appendChild(productCard);
    });

    console.log(`✅ Отображено ${products.length} товаров`);
}

// Добавляем загрузку товаров в существующий DOMContentLoaded
// Находим ваш существующий addEventListener и добавляем туда вызов
document.addEventListener('DOMContentLoaded', () => {
    // Если мы на странице каталога - загружаем товары из API
    if (document.querySelector('.catalog__grid')) {
        console.log('📦 Загружаем товары из API...');
        loadProductsFromAPI();
    }
});

// ============================================
// СТРАНИЦА ОТДЕЛЬНОГО ТОВАРА
// ============================================

// Функция получения ID товара из URL
function getProductIdFromURL() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('id');
}

// Функция загрузки одного товара
async function loadSingleProduct() {
    const productId = getProductIdFromURL();

    if (!productId) {
        console.error('❌ ID товара не найден в URL');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${productId}`);

        if (!response.ok) {
            throw new Error('Товар не найден');
        }

        const product = await response.json();
        console.log('✅ Товар загружен:', product);

        displaySingleProduct(product);
    } catch (error) {
        console.error('❌ Ошибка загрузки товара:', error);
        displayProductError();
    }
}

// Функция отображения товара на странице
function displaySingleProduct(product) {
    // Обновляем фото
    const productImage = document.querySelector('.product__image');
    if (productImage) {
        productImage.src = product.imageUrl || 'images/placeholder.jpg';
        productImage.alt = product.name;
    }

    // Обновляем название
    const productTitle = document.querySelector('.product__title');
    if (productTitle) {
        productTitle.textContent = product.name;
    }

    // Обновляем описание
    const productDescription = document.querySelector('.product__description');
    if (productDescription) {
        productDescription.textContent = product.description || 'Описание отсутствует';
    }

    // Обновляем цену
    const productPrice = document.querySelector('.product__price');
    if (productPrice) {
        productPrice.textContent = `${product.price.toLocaleString('ru-RU')} ₽`;
    }

    // Обновляем размеры
    // Обновляем размеры
    const sizeContainer = document.querySelector('.product__sizes');
    if (sizeContainer && product.sizes && product.sizes.length > 0) {
        sizeContainer.innerHTML = '';

        product.sizes.forEach(sizeObj => {
            const sizeBtn = document.createElement('button');
            sizeBtn.className = 'product__size-btn'; // ← ваш старый класс!
            sizeBtn.textContent = sizeObj.size;

            // Если закончился - делаем disabled
            if (sizeObj.stock === 0) {
                sizeBtn.disabled = true;
                sizeBtn.classList.add('product__size-btn--disabled'); // ← доп класс
            }

            sizeBtn.addEventListener('click', () => {
                document.querySelectorAll('.product__size-btn').forEach(btn =>
                    btn.classList.remove('product__size-btn--active'));
                sizeBtn.classList.add('product__size-btn--active'); // ← ваш класс активности
                selectedSize = sizeObj.size;
            });

            sizeContainer.appendChild(sizeBtn);
        });
    }


    // Обновляем заголовок страницы
    document.title = `${product.name} - SolinoJew`;

    // Обновляем кнопку "Добавить в корзину"
    const addToCartBtn = document.querySelector('.product__add-to-cart');
    if (addToCartBtn) {
        // Проверяем есть ли хоть один размер в наличии
        const hasStock = product.sizes && product.sizes.some(size => size.stock > 0);

        if (hasStock) {
            addToCartBtn.textContent = 'Добавить в корзину';
            addToCartBtn.disabled = false;
            addToCartBtn.style.background = ''; // сброс стиля
            addToCartBtn.style.cursor = '';
            addToCartBtn.onclick = () => {
                const selectedSizeBtn = document.querySelector('.product__size-btn--active');

                // Проверяем выбран ли размер (если размеры есть)
                if (product.sizes && product.sizes.length > 0 && !selectedSizeBtn) {
                    alert('Пожалуйста, выберите размер');
                    return; // останавливаем выполнение
                }

                const selectedSize = selectedSizeBtn ? selectedSizeBtn.textContent : 'без размера';
                addToCart(product.id, product.name, product.price, product.imageUrl, selectedSize);
                console.log('Выбранный размер:', selectedSize);
            };

        } else {
            addToCartBtn.textContent = 'Нет в наличии';
            addToCartBtn.disabled = true;
            addToCartBtn.style.background = '#ccc';
            addToCartBtn.style.cursor = 'not-allowed';
        }
    }

    console.log('✅ Товар отображен на странице');
}



// Функция отображения ошибки
function displayProductError() {
    const productContainer = document.querySelector('.product__container');
    if (productContainer) {
        productContainer.innerHTML = `
            <div style="text-align: center; padding: 40px;">
                <h2 style="color: #4C4444; font-family: 'Share Tech Mono Cyr', monospace;">
                    Товар не найден
                </h2>
                <p style="color: #4C4444; font-family: 'Share Tech Mono Cyr', monospace; margin-top: 16px;">
                    Возможно товар был удален или ID указан неверно
                </p>
                <a href="catalog.html" style="
                    display: inline-block;
                    margin-top: 24px;
                    padding: 12px 24px;
                    background: #ff7f7f;
                    color: white;
                    text-decoration: none;
                    border-radius: 999px;
                    font-family: 'Share Tech Mono Cyr', monospace;
                ">Вернуться в каталог</a>
            </div>
        `;
    }
}

// Добавляем в существующий DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
    // Если мы на странице каталога
    if (document.querySelector('.catalog__grid')) {
        console.log('📦 Загружаем товары из API...');
        loadProductsFromAPI();
    }

    // Если мы на странице отдельного товара
    if (document.querySelector('.product__container')) {
        console.log('📦 Загружаем информацию о товаре...');
        loadSingleProduct();
    }
});

// Генерируем уникальный sessionId для пользователя
function getSessionId() {
    let sessionId = localStorage.getItem('sessionId');
    if (!sessionId) {
        sessionId = 'session_' + Math.random().toString(36).substr(2, 9) + Date.now();
        localStorage.setItem('sessionId', sessionId);
    }
    return sessionId;
}

const sessionId = getSessionId();
console.log('Session ID:', sessionId); // для отладки

// Добавить в корзину
function addToCart(productId, productName, price, imageUrl, size) {
    fetch(`http://localhost:8080/api/cart/add?sessionId=${sessionId}&productId=${productId}&size=${size}&quantity=1`, {
        method: 'POST'
    })
        .then(response => response.json())
        .then(data => {
            console.log('Товар добавлен:', data);
            alert(`${productName} (размер ${size}) добавлен в корзину!`);
        })
        .catch(error => {
            console.error('Ошибка:', error);
            alert('Ошибка добавления в корзину');
        });
}

// Загрузить корзину
function loadCart() {
    fetch(`http://localhost:8080/api/cart?sessionId=${sessionId}`)
        .then(response => response.json())
        .then(cart => {
            console.log('Корзина:', cart);
            displayCart(cart);
        })
        .catch(error => {
            console.error('Ошибка загрузки корзины:', error);
            displayEmptyCart();
        });
}

// Отобразить корзину
function displayCart(cart) {
    const cartTable = document.querySelector('.cart__table');
    const summaryTotal = document.querySelector('.cart__summary-total');

    if (!cart.items || cart.items.length === 0) {
        displayEmptyCart();
        return;
    }

    cartTable.innerHTML = '';
    let totalSum = 0;

    cart.items.forEach(item => {
        const itemTotal = item.product.price * item.quantity;
        totalSum += itemTotal;

        const cartItemHTML = `
            <div class="cart-item" data-item-id="${item.id}">
                <div class="cart__col cart__col--image">
                    <img src="${item.product.imageUrl}" alt="${item.product.name}" class="cart-item__image">
                </div>
                <div class="cart__col cart__col--name">
                    <span class="cart-item__title">${item.product.name}</span>
                </div>
                <div class="cart__col cart__col--size">
                    <span class="cart-item__label">размер</span>
                    <span>${item.size}</span>
                </div>
                <div class="cart__col cart__col--price">
                    <span class="cart-item__label">цена</span>
                    <span>${item.product.price}</span>
                </div>
                <div class="cart__col cart__col--qty">
                    <button class="cart-item__qty-btn" onclick="changeQuantity(${item.id}, ${item.quantity - 1})" aria-label="Уменьшить">−</button>
                    <span class="cart-item__qty">${item.quantity}</span>
                    <button class="cart-item__qty-btn" onclick="changeQuantity(${item.id}, ${item.quantity + 1})" aria-label="Увеличить">+</button>
                </div>
                <div class="cart__col cart__col--total">
                    <span class="cart-item__label">сумма</span>
                    <span class="cart-item__total">${itemTotal}</span>
                </div>
            </div>
        `;

        cartTable.innerHTML += cartItemHTML;
    });

    summaryTotal.textContent = `${totalSum.toLocaleString('ru-RU')} ₽`;
}

// Пустая корзина
function displayEmptyCart() {
    const cartTable = document.querySelector('.cart__table');
    if (cartTable) {
        cartTable.innerHTML = '<p style="text-align: center; padding: 40px; font-family: Share Tech Mono Cyr, monospace; color: #4C4444;">Корзина пуста</p>';
    }
    const summaryTotal = document.querySelector('.cart__summary-total');
    if (summaryTotal) {
        summaryTotal.textContent = '0 ₽';
    }
}

// Изменить количество
function changeQuantity(itemId, newQuantity) {
    fetch(`http://localhost:8080/api/cart/items/${itemId}?sessionId=${sessionId}&quantity=${newQuantity}`, {
        method: 'PATCH'
    })
        .then(response => response.json())
        .then(cart => {
            displayCart(cart);
        })
        .catch(error => console.error('Ошибка:', error));
}

// Загружаем корзину при открытии страницы cart.html
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('cart.html')) {
        loadCart();
    }
});
