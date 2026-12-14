// Единый справочник категорий электроники TEXNO SHOP
// Подготовлено к управлению через будущую админ-панель и таблицу public.categories в Supabase

export const categories = [
  {
    id: 1,
    slug: 'apple-iphone',
    name: 'Apple iPhone',
    shortName: 'iPhone',
    group: 'Apple',
    icon: 'Smartphone',
    tagline: 'Вся линейка от iPhone 11 до iPhone 18 Pro Max с выбором памяти и цвета',
    bannerImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5c/IPhone_17%2C_Air%2C_17_Pro%2C_and_Pro_max.jpg/960px-IPhone_17%2C_Air%2C_17_Pro%2C_and_Pro_max.jpg',
    sortOrder: 1,
  },
  {
    id: 2,
    slug: 'macbook',
    name: 'MacBook',
    shortName: 'MacBook',
    group: 'Apple',
    icon: 'Laptop',
    tagline: 'MacBook Air и MacBook Pro с процессорами Apple Silicon M1, M2, M3, M4',
    bannerImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c0/MacBook_Air_%2815-inch%2C_M4%2C_Silver%29.jpg/960px-MacBook_Air_%2815-inch%2C_M4%2C_Silver%29.jpg',
    sortOrder: 2,
  },
  {
    id: 3,
    slug: 'samsung',
    name: 'Samsung',
    shortName: 'Samsung',
    group: 'Samsung',
    icon: 'Smartphone',
    tagline: 'Смартфоны Galaxy S, складные Z Fold, Z Flip и популярная A-серия',
    bannerImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b0/Samsung_Galaxy_S25_Ultra.jpg/960px-Samsung_Galaxy_S25_Ultra.jpg',
    sortOrder: 3,
  },
  {
    id: 4,
    slug: 'ipad',
    name: 'iPad',
    shortName: 'iPad',
    group: 'Apple',
    icon: 'Tablet',
    tagline: 'Планшеты iPad Pro, iPad Air, iPad и компактный iPad mini',
    bannerImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/70/Apple_iPad_Pro_11.jpg/960px-Apple_iPad_Pro_11.jpg',
    sortOrder: 4,
  },
  {
    id: 5,
    slug: 'apple-watch',
    name: 'Apple Watch',
    shortName: 'Apple Watch',
    group: 'Apple',
    icon: 'Watch',
    tagline: 'Умные часы Apple Watch Ultra 2, Series 10 и Series 9',
    bannerImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Apple_Watch_Ultra_2.jpg/960px-Apple_Watch_Ultra_2.jpg',
    sortOrder: 5,
  },
  {
    id: 6,
    slug: 'airpods',
    name: 'AirPods',
    shortName: 'AirPods',
    group: 'Apple',
    icon: 'Headphones',
    tagline: 'Беспроводные наушники AirPods Pro 2, AirPods 4 и AirPods Max',
    bannerImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2f/AirPods_Pro_%282nd_generation%29.jpg/960px-AirPods_Pro_%282nd_generation%29.jpg',
    sortOrder: 6,
  },
  {
    id: 7,
    slug: 'samsung-galaxy-watch',
    name: 'Samsung Galaxy Watch',
    shortName: 'Galaxy Watch',
    group: 'Samsung',
    icon: 'Watch',
    tagline: 'Смарт-часы Galaxy Watch Ultra, Watch 6 Classic и Watch 6',
    bannerImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/Samsung_Galaxy_Watch_6.jpg/960px-Samsung_Galaxy_Watch_6.jpg',
    sortOrder: 7,
  },
  {
    id: 8,
    slug: 'samsung-tablets',
    name: 'Планшеты Samsung',
    shortName: 'Galaxy Tab',
    group: 'Samsung',
    icon: 'Tablet',
    tagline: 'Флагманские планшеты Galaxy Tab S9, S8 Ultra и S7+ со стилусом S Pen',
    bannerImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/Samsung_Galaxy_Tab_S9.png/960px-Samsung_Galaxy_Tab_S9.png',
    sortOrder: 8,
  },
  {
    id: 9,
    slug: 'headphones',
    name: 'Наушники',
    shortName: 'Наушники',
    group: 'Аудио',
    icon: 'Headphones',
    tagline: 'Накладные и TWS-наушники с шумоподавлением: Sony, Bose, Galaxy Buds',
    bannerImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Bose_QuietComfort_35_II_Wireless_Headphones.jpg/960px-Bose_QuietComfort_35_II_Wireless_Headphones.jpg',
    sortOrder: 9,
  },
  {
    id: 10,
    slug: 'apple-accessories',
    name: 'Аксессуары Apple',
    shortName: 'Аксессуары Apple',
    group: 'Аксессуары',
    icon: 'Sparkles',
    tagline: 'Apple Pencil, Magic Keyboard, Magic Mouse и трекеры AirTag',
    bannerImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c0/Apple_Magic_Keyboard_-_US_remix_transparent.png/960px-Apple_Magic_Keyboard_-_US_remix_transparent.png',
    sortOrder: 10,
  },
  {
    id: 11,
    slug: 'samsung-accessories',
    name: 'Аксессуары Samsung',
    shortName: 'Аксессуары Samsung',
    group: 'Аксессуары',
    icon: 'PenTool',
    tagline: 'Стилусы S Pen Pro, беспроводные модули и оригинальные аксессуары Galaxy',
    bannerImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/Samsung_Galaxy_Z_with_S_Pen.jpg/960px-Samsung_Galaxy_Z_with_S_Pen.jpg',
    sortOrder: 11,
  },
  {
    id: 12,
    slug: 'chargers',
    name: 'Зарядные устройства',
    shortName: 'Зарядки',
    group: 'Питание',
    icon: 'BatteryCharging',
    tagline: 'Быстрые GaN-адаптеры, беспроводные станции MagSafe и повербанки',
    bannerImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Silicon_vs_GaN_30W_USB-C_chargers.jpg/960px-Silicon_vs_GaN_30W_USB-C_chargers.jpg',
    sortOrder: 12,
  },
  {
    id: 13,
    slug: 'cables-adapters',
    name: 'Кабели и адаптеры',
    shortName: 'Кабели и хабы',
    group: 'Питание',
    icon: 'Cable',
    tagline: 'Кабели USB-C, док-станции Thunderbolt и мультипортовые адаптеры',
    bannerImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3a/Various_USB-C_hubs_and_adapters_with_MacBook_Pro_%2826550311179%29.jpg/960px-Various_USB-C_hubs_and_adapters_with_MacBook_Pro_%2826550311179%29.jpg',
    sortOrder: 13,
  },
  {
    id: 14,
    slug: 'speakers',
    name: 'Колонки',
    shortName: 'Колонки',
    group: 'Аудио',
    icon: 'Speaker',
    tagline: 'Умная акустика Apple HomePod, портативные JBL и легендарные Marshall',
    bannerImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7e/HomePod_2024.jpg/960px-HomePod_2024.jpg',
    sortOrder: 14,
  },
  {
    id: 15,
    slug: 'gaming-consoles',
    name: 'Игровые приставки',
    shortName: 'Приставки',
    group: 'Гейминг',
    icon: 'Gamepad2',
    tagline: 'Портативные и стационарные игровые системы: Nintendo Switch, Steam Deck, PS5 и Xbox',
    bannerImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/Nintendo_Switch_2_in_Docking_Console.jpg/960px-Nintendo_Switch_2_in_Docking_Console.jpg',
    sortOrder: 15,
  },
  {
    id: 16,
    slug: 'playstation',
    name: 'PlayStation',
    shortName: 'PlayStation',
    group: 'Гейминг',
    icon: 'Gamepad',
    tagline: 'Консоли Sony PlayStation 5, геймпады DualSense и PlayStation Portal',
    bannerImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1b/PlayStation_5_and_DualSense_with_transparent_background.png/960px-PlayStation_5_and_DualSense_with_transparent_background.png',
    sortOrder: 16,
  },
  {
    id: 17,
    slug: 'xbox',
    name: 'Xbox',
    shortName: 'Xbox',
    group: 'Гейминг',
    icon: 'Gamepad2',
    tagline: 'Консоли Xbox Series X, Series S и профессиональные контроллеры Xbox',
    bannerImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/12/Xbox_Series_X_2.jpg/960px-Xbox_Series_X_2.jpg',
    sortOrder: 17,
  },
  {
    id: 18,
    slug: 'monitors',
    name: 'Мониторы',
    shortName: 'Мониторы',
    group: 'Компьютеры',
    icon: 'Monitor',
    tagline: 'Профессиональные 5K и игровые дисплеи Apple, Samsung и LG UltraWide',
    bannerImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ec/Apple_Studio_Display_2024.jpg/960px-Apple_Studio_Display_2024.jpg',
    sortOrder: 18,
  },
  {
    id: 19,
    slug: 'computers-laptops',
    name: 'Компьютеры и ноутбуки',
    shortName: 'ПК и ноутбуки',
    group: 'Компьютеры',
    icon: 'Cpu',
    tagline: 'Рабочие станции Mac Studio, Mac mini M4, iMac, Dell XPS, ThinkPad и ASUS ROG',
    bannerImage:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/62/Mac_mini_2024_M4.jpg/960px-Mac_mini_2024_M4.jpg',
    sortOrder: 19,
  },
];

export function getCategoryBySlug(slug) {
  return categories.find((c) => c.slug === slug) || null;
}

export function getCategoryByName(name) {
  return categories.find((c) => c.name === name) || null;
}

export default categories;
