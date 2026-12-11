// Main Express server for the Bean & Brew coffee store
// Главный сервер Express для магазина кофе Bean & Brew

const express = require('express');
const exphbs = require('express-handlebars');

// Load the product list from JSON once when the server starts
// Загружаем список товаров из JSON один раз при запуске сервера
const products = require('./data/products.json');

const app = express();
const PORT = process.env.PORT || 3000;

// In-memory prototype accounts: includes one preset demo login and any new registrations while the server runs
// Учебные аккаунты в памяти сервера: один готовый демо-логин и новые регистрации на время работы сервера
const demoUsers = [
  {
    fullName: 'Demo Barista',
    email: 'barista@beanandbrew.ie',
    password: 'Coffee2026!',
  },
];

// Set up Handlebars with a default layout, partials folder, and euro price helper
// Настраиваем Handlebars: основной макет, папку партиалов и хелпер для цены в евро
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
    },
  })
);

app.set('view engine', 'hbs');
app.set('views', 'views');

// Serve static files (CSS, JS, images) from the public folder with a 1-day browser cache
// Раздаём статические файлы (CSS, JS, картинки) из папки public с кэшированием на 1 день
app.use(express.static('public', { maxAge: '1d' }));

// Parse form data sent through HTML POST requests
// Разбираем данные, отправленные из HTML-форм методом POST
app.use(express.urlencoded({ extended: true }));

// Home page: pass featured products for the home showcase
// Главная страница: передаём избранные товары для витрины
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

// Shop page: render all products from data/products.json
// Страница магазина: выводит все товары из data/products.json
app.get('/shop', (req, res) => {
  const state = { shop: true };
  const head = {
    title: 'Shop Coffee & Brewing Gear — Bean & Brew',
    description:
      'Browse our full catalogue of freshly roasted coffee beans, pour-over drippers, grinders, kettles, and barista accessories.',
  };

  res.render('shop', { state, head, products });
});

// Product detail page: look up one product by :id or return HTTP 404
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

  const state = { shop: true };
  const head = {
    title: `${product.name} — Bean & Brew`,
    description: product.description,
  };

  res.render('product', { state, head, product });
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

// Contact page (GET shows the form, POST checks required fields and shows confirmation)
// Страница контактов (GET показывает форму, POST проверяет поля и выводит подтверждение)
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

// Login page (GET renders form, POST checks credentials against demoUsers)
// Страница входа (GET показывает форму, POST проверяет логин и пароль в массиве demoUsers)
app.get('/login', (req, res) => {
  const state = { login: true };
  const head = {
    title: 'Sign In — Bean & Brew',
    description: 'Sign in to your Bean & Brew demo account.',
  };

  res.render('login', { state, head });
});

app.post('/login', (req, res) => {
  const email = (req.body.email || '').trim().toLowerCase();
  const password = req.body.password || '';
  const state = { login: true };
  const head = {
    title: 'Sign In — Bean & Brew',
    description: 'Sign in to your Bean & Brew demo account.',
  };

  const user = demoUsers.find(
    (u) => u.email.toLowerCase() === email && u.password === password
  );

  if (!user) {
    return res.status(400).render('login', {
      state,
      head,
      formError: 'Incorrect email or password. Use the demo credentials shown below.',
      email,
    });
  }

  res.render('login', { state, head, loggedInUser: user });
});

// Registration page (GET renders form, POST validates fields and adds a prototype account)
// Страница регистрации (GET показывает форму, POST проверяет поля и добавляет демо-аккаунт)
app.get('/register', (req, res) => {
  const state = { register: true };
  const head = {
    title: 'Create Account — Bean & Brew',
    description: 'Register a Bean & Brew demo account to save your delivery details.',
  };

  res.render('register', { state, head });
});

app.post('/register', (req, res) => {
  const { fullName = '', email = '', password = '', address = '' } = req.body;
  const state = { register: true };
  const head = {
    title: 'Create Account — Bean & Brew',
    description: 'Register a Bean & Brew demo account to save your delivery details.',
  };

  if (!fullName.trim() || !email.trim() || password.length < 6) {
    return res.status(400).render('register', {
      state,
      head,
      formError: 'Please enter your full name, a valid email, and a password of at least 6 characters.',
      formData: { fullName, email, address },
    });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = demoUsers.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (!existing) {
    demoUsers.push({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password,
    });
  }

  res.render('register', {
    state,
    head,
    registered: true,
    formData: { fullName: fullName.trim(), email: normalizedEmail },
  });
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
