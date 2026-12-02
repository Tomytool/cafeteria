export const menuCategories = [
  {
    id: "mocktails",
    code: "M01",
    label: "Mocktails",
    shortLabel: "Mocktails",
    subtitle: "Coctelería sin alcohol de especialidad con café, matcha y botánicos artesanales."
  },
  {
    id: "bebidas-calientes",
    code: "M02",
    label: "Bebidas Calientes",
    shortLabel: "Calientes",
    subtitle: "Extracciones de espresso, lattes de autor, té orgánico y cacao puro."
  },
  {
    id: "bebidas-frias",
    code: "M03",
    label: "Bebidas Frías",
    shortLabel: "Frías",
    subtitle: "Preparaciones de café de especialidad servidas sobre hielo."
  },
  {
    id: "comida",
    code: "M04",
    label: "Comida & Bollería",
    shortLabel: "Comida",
    subtitle: "Bollería hojaldrada, pastelería artesanal, galletas y opciones veganas."
  }
];

export const products = [
  // M01_MOCKTAILS
  {
    id: "m01-super-tonic",
    code: "01",
    name: "Súper Tonic",
    category: "mocktails",
    categoryLabel: "Mocktails",
    description: "Bebida concentrada de café, con zumo cítrico y tónica.",
    price: "$4.600",
    image: "./menu/mocktails/super-tonic.webp",
    tags: ["De Autor"],
    featured: true
  },
  {
    id: "m01-caperucita-en-el-bosque",
    code: "02",
    name: "Caperucita en el Bosque",
    category: "mocktails",
    categoryLabel: "Mocktails",
    description: "Mocktail de matcha, espuma cremosa de limón, amarena y ginger beer.",
    price: "$5.200",
    image: "./menu/mocktails/caperucita-en-el-bosque.webp",
    tags: ["De Autor"],
    featured: true
  },
  {
    id: "m01-cola-de-mono",
    code: "03",
    name: "Cola de Mono",
    category: "mocktails",
    categoryLabel: "Mocktails",
    description: "Mocktail de concentrado de café, especias y leche destilada por congelación.",
    price: "$4.600",
    image: "./menu/mocktails/cola-de-mono.webp",
    tags: ["De Autor"],
    featured: false
  },
  {
    id: "m01-super-ginger",
    code: "04",
    name: "Súper Ginger",
    category: "mocktails",
    categoryLabel: "Mocktails",
    description: "Ginger beer artesanal, café y especia picante.",
    price: "$4.600",
    image: "./menu/mocktails/super-ginger.webp",
    tags: ["Especiado"],
    featured: false
  },

  // M02_BEBIDAS CALIENTES
  {
    id: "m02-espresso",
    code: "01",
    name: "Espresso",
    category: "bebidas-calientes",
    categoryLabel: "Bebidas Calientes",
    description: "Extracción simple o doble de café.",
    price: "$2.300 / $2.800",
    variants: [
      { label: "Simple", price: "$2.300" },
      { label: "Doble", price: "$2.800" }
    ],
    image: "./menu/bebidas-calientes/espresso.webp",
    tags: [],
    featured: false
  },
  {
    id: "m02-americano",
    code: "02",
    name: "Americano",
    category: "bebidas-calientes",
    categoryLabel: "Bebidas Calientes",
    description: "Espresso y agua.",
    price: "$2.600 / $3.000",
    variants: [
      { label: "Simple", price: "$2.600" },
      { label: "Doble", price: "$3.000" }
    ],
    image: "./menu/bebidas-calientes/americano.webp",
    tags: [],
    featured: false
  },
  {
    id: "m02-cappuccino",
    code: "03",
    name: "Cappuccino",
    category: "bebidas-calientes",
    categoryLabel: "Bebidas Calientes",
    description: "Extracción simple o doble de café, leche y espuma de leche.",
    price: "$2.900 / $3.600",
    variants: [
      { label: "Simple", price: "$2.900" },
      { label: "Doble", price: "$3.600" }
    ],
    image: "./menu/bebidas-calientes/cappuccino.webp",
    tags: [],
    featured: false
  },
  {
    id: "m02-latte",
    code: "04",
    name: "Latte",
    category: "bebidas-calientes",
    categoryLabel: "Bebidas Calientes",
    description: "Espresso y doble carga de leche.",
    price: "$3.600 / $4.200",
    variants: [
      { label: "Simple", price: "$3.600" },
      { label: "Doble", price: "$4.200" }
    ],
    image: "./menu/bebidas-calientes/latte.webp",
    tags: [],
    featured: false
  },
  {
    id: "m02-latte-manzana",
    code: "05",
    name: "Latte Manzana",
    category: "bebidas-calientes",
    categoryLabel: "Bebidas Calientes",
    description: "Syrup de manzana, leche y espresso.",
    price: "$4.200",
    image: "./menu/bebidas-calientes/latte-manzana.webp",
    tags: ["De Temporada"],
    featured: false
  },
  {
    id: "m02-chai-latte",
    code: "06",
    name: "Chai Latte",
    category: "bebidas-calientes",
    categoryLabel: "Bebidas Calientes",
    description: "Té orgánico, syrup de té y leche.",
    price: "$3.900",
    image: "./menu/bebidas-calientes/chai-latte.webp",
    tags: ["Orgánico"],
    featured: false
  },
  {
    id: "m02-miso-latte",
    code: "07",
    name: "Miso Latte",
    category: "bebidas-calientes",
    categoryLabel: "Bebidas Calientes",
    description: "Latte con miso.",
    price: "$3.600",
    image: "./menu/bebidas-calientes/miso-latte.webp",
    tags: ["De Autor"],
    featured: false
  },
  {
    id: "m02-dirty-chai",
    code: "08",
    name: "Dirty Chai",
    category: "bebidas-calientes",
    categoryLabel: "Bebidas Calientes",
    description: "Concentrado tradicional de especias y té, con leche y café.",
    price: "$4.400",
    image: "./menu/bebidas-calientes/dirty-chai.webp",
    tags: [],
    featured: false
  },
  {
    id: "m02-matcha-latte",
    code: "09",
    name: "Matcha Latte",
    category: "bebidas-calientes",
    categoryLabel: "Bebidas Calientes",
    description: "Té Matcha japonés y leche.",
    price: "$4.200",
    image: "./menu/bebidas-calientes/matcha-latte.webp",
    tags: ["Japonés"],
    featured: false
  },
  {
    id: "m02-chocolate-caliente",
    code: "10",
    name: "Chocolate Caliente",
    category: "bebidas-calientes",
    categoryLabel: "Bebidas Calientes",
    description: "Mezcla de cacao magro, tableta pulverizada y leche.",
    price: "$4.000",
    image: "./menu/bebidas-calientes/chocolate-caliente.webp",
    tags: [],
    featured: false
  },
  {
    id: "m02-te-o-infusion",
    code: "11",
    name: "Té o Infusión",
    category: "bebidas-calientes",
    categoryLabel: "Bebidas Calientes",
    description: "Té o infusión a elección.",
    price: "$2.800",
    image: "./menu/bebidas-calientes/te-o-infusion.webp",
    tags: [],
    featured: false
  },
  {
    id: "m02-te-copihue",
    code: "12",
    name: "Té Copihue",
    category: "bebidas-calientes",
    categoryLabel: "Bebidas Calientes",
    description: "50 grs de té a elección de la marca Copihue.",
    price: "$7.900",
    image: "./menu/bebidas-calientes/te-copihue.webp",
    tags: ["50 grs"],
    featured: false
  },

  // M03_BEBIDAS FRÍAS
  {
    id: "m03-iced-latte",
    code: "01",
    name: "Iced Latte",
    category: "bebidas-frias",
    categoryLabel: "Bebidas Frías",
    description: "Hielo, leche y espresso.",
    price: "$4.000",
    image: "./menu/bebidas-frias/iced-latte.webp",
    tags: ["Frío"],
    featured: false
  },

  // M04_COMIDA
  {
    id: "m04-croissant-relleno",
    code: "02",
    name: "Croissant Relleno",
    category: "comida",
    categoryLabel: "Comida & Bollería",
    description: "Croissant relleno de crema pastelera, manjar y frutos secos.",
    price: "$4.690",
    image: "./menu/comida/croissant-relleno.webp",
    tags: [],
    featured: false
  },
  {
    id: "m04-pan-de-chocolate",
    code: "03",
    name: "Pan de Chocolate",
    category: "comida",
    categoryLabel: "Comida & Bollería",
    description: "Bollería bicolor rellena con pasta de chocolate a base de leche.",
    price: "$3.200",
    image: "./menu/comida/pan-de-chocolate.webp",
    tags: ["Favorito"],
    featured: true
  },
  {
    id: "m04-babka",
    code: "04",
    name: "Babka",
    category: "comida",
    categoryLabel: "Comida & Bollería",
    description: "Bollería hojaldrada rellena con confitura de naranja.",
    price: "$2.800",
    image: "./menu/comida/babka.webp",
    tags: ["Vegano"],
    featured: false
  },
  {
    id: "m04-rejilla-de-manzana",
    code: "05",
    name: "Rejilla de Manzana",
    category: "comida",
    categoryLabel: "Comida & Bollería",
    description: "Bollería hojaldrada rellena con manzana estofada y nueces partidas.",
    price: "$2.900",
    image: "./menu/comida/rejilla-de-manzana.webp",
    tags: ["Vegano"],
    featured: false
  },
  {
    id: "m04-brownie",
    code: "06",
    name: "Brownie",
    category: "comida",
    categoryLabel: "Comida & Bollería",
    description: "Brownie de chocolate con pepitas de chocolate.",
    price: "$2.000",
    image: "./menu/comida/brownie.webp",
    tags: [],
    featured: false
  },
  {
    id: "m04-brownie-con-helado",
    code: "07",
    name: "Brownie con Helado",
    category: "comida",
    categoryLabel: "Comida & Bollería",
    description: "Brownie con bola de helado de vainilla decorado.",
    price: "$3.890",
    image: "./menu/comida/brownie-con-helado.webp",
    tags: [],
    featured: false
  },
  {
    id: "m04-waffles-con-helado",
    code: "08",
    name: "Waffles con Helado",
    category: "comida",
    categoryLabel: "Comida & Bollería",
    description: "Waffles con helado de vainilla decorado.",
    price: "$6.490",
    image: "./menu/comida/waffles-con-helado.webp",
    tags: [],
    featured: false
  },
  {
    id: "m04-muffins",
    code: "09",
    name: "Muffins",
    category: "comida",
    categoryLabel: "Comida & Bollería",
    description: "Muffin a elección, consulte sabores en barra.",
    price: "$2.800",
    image: "./menu/comida/muffins.webp",
    tags: [],
    featured: false
  },
  {
    id: "m04-granola",
    code: "10",
    name: "Granola",
    category: "comida",
    categoryLabel: "Comida & Bollería",
    description: "Yogurt, granola y topping dulce.",
    price: "$3.600",
    image: "./menu/comida/granola.webp",
    tags: [],
    featured: false
  },
  {
    id: "m04-macarons",
    code: "11",
    name: "Macarons",
    category: "comida",
    categoryLabel: "Comida & Bollería",
    description: "Macarons belgas con base de almendra.",
    price: "$1.100",
    image: "./menu/comida/macarons.webp",
    tags: ["Favorito"],
    featured: true
  },
  {
    id: "m04-galletas-de-avena",
    code: "12",
    name: "Galletas de Avena",
    category: "comida",
    categoryLabel: "Comida & Bollería",
    description: "Galletas artesanales de avena horneadas en casa.",
    price: "Consultar en barra",
    image: "./menu/comida/galletas-de-avena.webp",
    tags: ["Artesanal"],
    featured: false
  },
  {
    id: "m04-galletas-de-semillas",
    code: "13",
    name: "Galletas de Semillas",
    category: "comida",
    categoryLabel: "Comida & Bollería",
    description: "Galletas artesanales crocantes con mezcla de semillas.",
    price: "Consultar en barra",
    image: "./menu/comida/galletas-de-semillas.webp",
    tags: ["Artesanal"],
    featured: false
  }
];
