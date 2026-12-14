export type MenuItem = {
  id: string
  name: string
  description: string
  price: number
  category: "alitas" | "extras"
}

export const MENU: MenuItem[] = [
  {
    id: "salsa-bbq",
    name: "SALSA BBQ",
    description: "El clásico ahumado, bañado en deliciosa salsa BBQ.",
    price: 20,
    category: "alitas",
  },
  {
    id: "salsa-bbq-hot",
    name: "SALSA BBQ HOT",
    description: "Todo el sabor de la BBQ con un toque picante.",
    price: 20,
    category: "alitas",
  },
  {
    id: "honey-mustard",
    name: "HONEY MUSTARD",
    description: "Mostaza dulce para un antojo diferente.",
    price: 20,
    category: "alitas",
  },
  {
    id: "acevichada",
    name: "ACEVICHADA",
    description: "Salsa acevichada con ese sabor cevichero en cada bocado.",
    price: 20,
    category: "alitas",
  },
  {
    id: "maracumango",
    name: "MARACUMANGO",
    description: "El encuentro agridulce de maracuyá y mango.",
    price: 20,
    category: "alitas",
  },
  {
    id: "limonkay",
    name: "LIMONKAY",
    description: "Nuestra salsa hecha a base de Inka Cola.",
    price: 20,
    category: "alitas",
  },
  {
    id: "alitas-ahumadas",
    name: "ALITAS AHUMADAS",
    description: "Alitas ahumadas bañadas en salsa anticuchera.",
    price: 20,
    category: "alitas",
  },
  {
    id: "alitas-broster",
    name: "ALITAS BRÓSTER",
    description: "Doraditas y crujientes, para los amantes del clásico.",
    price: 20,
    category: "alitas",
  },
  {
    id: "bbq-maracuya",
    name: "BBQ MARACUYÁ",
    description: "Salsa agridulce de maracuyá con carácter BBQ.",
    price: 20,
    category: "alitas",
  },
  {
    id: "mango-habanero",
    name: "MANGO HABANERO",
    description: "El dulzor del mango se encuentra con el picante.",
    price: 20,
    category: "alitas",
  },
  {
    id: "papas-fritas",
    name: "PAPAS FRITAS",
    description: "Porción de papas nativas fritas.",
    price: 8,
    category: "extras",
  },
  {
    id: "salchipapa",
    name: "SALCHIPAPA",
    description: "Papas nativas y salchicha Frankfurt.",
    price: 15,
    category: "extras",
  },
  {
    id: "nuggets",
    name: "NUGGETS",
    description: "6 piezas con papas nativas fritas.",
    price: 12,
    category: "extras",
  },
  {
    id: "salsa-extra",
    name: "SALSA EXTRA",
    description: "Una salsa de tu preferencia.",
    price: 3,
    category: "extras",
  },
  {
    id: "chaufa",
    name: "CHAUFA",
    description: "Guarnición de chaufa de la casa.",
    price: 8,
    category: "extras",
  },
]

export const WING_FLAVORS = MENU.filter((item) => item.category === "alitas")
export const EXTRAS = MENU.filter((item) => item.category === "extras")

export const HOME_ADDRESS = "Santo Toribio de Mogrovejo 178"

export const HOME_MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  "Santo Toribio de Mogrovejo 178",
)}`

export const YAPE_PHONE = "902 324 344"

export const YAPE_HOLDER = "ALA TAKE"

export const PHONE_PRIMARY = "51902324344"
export const PHONE_SECONDARY = "51923593100"

export const formatSoles = (value: number) => `S/ ${value.toFixed(2)}`

export const WHATSAPP_DEFAULT_URL = `https://wa.me/${PHONE_PRIMARY}?text=${encodeURIComponent(
  "¡Hola ALA TAKE! Quiero pedir alitas 🍗",
)}`
