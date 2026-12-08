// Main Express server for the Bean & Brew coffee store
// Главный сервер Express для магазина кофе Bean & Brew

const express = require('express');
const exphbs = require('express-handlebars');

// Load the product list from JSON once when the server starts
// Загружаем список товаров из JSON один раз при запуске сервера
const products = require('./data/products.json');

const app = express();
const PORT = process.env.PORT || 3000;

// Allowed categories for filtering on the shop page
// Доступные категории для фильтрации на странице магазина
const CATEGORIES = ['Coffee', 'Brewing', 'Accessories'];

// Set up Handlebars with layouts, partials, and small template helpers
// Настраиваем Handlebars: основной макет, партиалы и хелперы для шаблонов
app.engine(
  'hbs',
  exphbs.engine({
    extname: '.hbs',
    defaultLayout: 'default',
    layoutsDir: 'views/layouts',
    partialsDir: 'views/partials',
    helpers: {
      // Format a number as euros, e.g. 12.5 -> "€12.50"
      // Форматирует число в евро, например 12.5 -> "€12.50"
      euro: (amount) => '€' + Number(amount).toFixed(2),

      // Check if two values match (used to mark the active category button)
      // Проверяет равенство двух значений (нужно для подсветки активной категории)
      eq: (a, b) => a === b,
    },
  })
);

app.set('view engine', 'hbs');
app.set('views', 'views');

// Serve static files (CSS, JS, images) from the public folder
// Раздаём статические файлы (CSS, JS, картинки) из папки public
app.use(express.static('public'));

// Parse form data sent through HTML POST requests
// Разбираем данные, отправленные из HTML-форм методом POST
app.use(express.urlencoded({ extended: true }));

// Home page: pass only featured products for the home showcase
// Главная страница: передаём только избранные товары для витрины
app.get('/', (req, res) => {
  const state = { home: true };
  const head = {
    title: 'Bean & Brew — Artisan Coffee & Brewing Gear',
    description:
      'Freshly roasted specialty coffee beans, manual brewing gear, and everyday barista accessories delivered across Ireland.',
  };
  const featuredProducts = products.filter((p) => p.featured);

  res.render('index', { state, head, featuredProducts });
});

// Shop page: show all products or filter by the ?category= query parameter
// Страница магазина: показывает все товары или фильтрует по параметру ?category=
app.get('/shop', (req, res) => {
  const requestedCategory = req.query.category || 'All';
  const activeCategory = CATEGORIES.includes(requestedCategory)
    ? requestedCategory
    : 'All';

  const filteredProducts =
    activeCategory === 'All'
      ? products
      : products.filter((p) => p.category === activeCategory);

  const state = { shop: true };
  const head = {
    title:
      activeCategory === 'All'
        ? 'Shop Coffee & Brewing Gear — Bean & Brew'
        : `${activeCategory} — Bean & Brew Shop`,
    description:
      'Browse our full catalogue of freshly roasted coffee beans, pour-over drippers, grinders, kettles, and barista accessories.',
  };

  res.render('shop', {
    state,
    head,
    products: filteredProducts,
    categories: CATEGORIES,
    activeCategory,
  });
});

// Product detail page: look up one product by :id or render a 404 page
// Страница товара: ищем товар по :id, а если не найден — отдаём 404
app.get('/product/:id', (req, res) => {
  const product = products.find((p) => p.id === req.params.id);

  if (!product) {
    const head = {
      title: 'Product Not Found — Bean & Brew',
      description: 'The coffee or brewing product you requested could not be found.',
    };
    return res.status(404).render('404', { state: {}, head });
  }

  // Pick up to 3 other products from the same category
  // Выбираем до 3 похожих товаров из той же категории
  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 3);

  const state = { shop: true };
  const head = {
    title: `${product.name} — Bean & Brew`,
    description: product.description,
  };

  res.render('product', { state, head, product, relatedProducts });
});

// About Us page
// Страница «О нас»
app.get('/about', (req, res) => {
  const state = { about: true };
  const head = {
    title: 'About Us — Bean & Brew Roastery',
    description:
      'Learn about Bean & Brew, our small-batch coffee roasting process in Sligo, and our commitment to ethical sourcing.',
  };

  res.render('about', { state, head });
});

// Contact page (GET shows the page, POST checks the submitted form fields)
// Страница контактов (GET открывает страницу, POST проверяет поля отправленной формы)
app.get('/contact', (req, res) => {
  const state = { contact: true };
  const head = {
    title: 'Contact Us — Bean & Brew',
    description:
      'Get in touch with Bean & Brew for coffee recommendations, order questions, or wholesale enquiries.',
  };

  res.render('contact', { state, head });
});

app.post('/contact', (req, res) => {
  const { fullName = '', email = '', topic = 'General Enquiry', message = '' } = req.body;
  const state = { contact: true };
  const head = {
    title: 'Contact Us — Bean & Brew',
    description: 'Contact Bean & Brew specialty coffee roastery.',
  };

  if (!fullName.trim() || !email.trim() || !message.trim()) {
    return res.status(400).render('contact', {
      state,
      head,
      formError: 'Please complete your name, email address, and message before sending.',
      formData: { fullName, email, topic, message },
    });
  }

  res.render('contact', {
    state,
    head,
    submitted: true,
    formData: { fullName: fullName.trim(), email: email.trim(), topic },
  });
});

// Shopping cart page: rendered in the browser by public/js/cart.js using localStorage
// Страница корзины: заполняется в браузере скриптом public/js/cart.js из localStorage
app.get('/cart', (req, res) => {
  const state = { cart: true };
  const head = {
    title: 'Your Shopping Cart — Bean & Brew',
    description: 'Review your selected coffee beans and brewing equipment before checkout.',
  };

  res.render('cart', { state, head });
});

// Demo checkout page (does not collect real payment card details)
// Демо-страница оформления заказа (реальные данные банковских карт не запрашиваются)
app.get('/checkout', (req, res) => {
  const state = { cart: true };
  const head = {
    title: 'Checkout — Bean & Brew',
    description: 'Complete your Bean & Brew delivery details with our safe demo checkout.',
  };

  res.render('checkout', { state, head });
});

// Login and registration pages for the prototype account flow
// Страницы входа и регистрации для прототипа личного кабинета
app.get('/login', (req, res) => {
  const state = { login: true };
  const head = {
    title: 'Sign In — Bean & Brew',
    description: 'Sign in to your Bean & Brew demo account for faster delivery checkout.',
  };

  res.render('login', { state, head });
});

app.get('/register', (req, res) => {
  const state = { register: true };
  const head = {
    title: 'Create Account — Bean & Brew',
    description: 'Register a Bean & Brew demo account to save your delivery details and coffee preferences.',
  };

  res.render('register', { state, head });
});

// JSON API endpoint so cart.js can fetch current product names and prices
// JSON API, откуда cart.js получает актуальные названия и цены товаров
app.get('/api/products', (req, res) => {
  res.json(products);
});

// Catch-all 404 handler for any URL that did not match a route above
// Обработчик 404 для любых адресов, которые не совпали с маршрутами выше
app.use((req, res) => {
  const head = {
    title: 'Page Not Found (404) — Bean & Brew',
    description: 'Sorry, the page you requested could not be found on Bean & Brew.',
  };
  res.status(404).render('404', { state: {}, head });
});

// Start the HTTP server and report cleanly if the port is already busy
// Запускаем HTTP-сервер и выводим понятную ошибку, если порт уже занят
app.listen(PORT, (error) => {
  if (error) {
    if (error.code === 'EADDRINUSE') {
      console.error(
        `Port ${PORT} is already in use. Is the app already running in another terminal?`
      );
    } else {
      console.error('Server failed to start:', error.message);
    }
    process.exit(1);
  }

  console.log(`Bean & Brew server is running on http://localhost:${PORT}`);
});
