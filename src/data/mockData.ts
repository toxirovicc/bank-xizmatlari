import { Service } from '@/types/index';

export const SERVICES: Service[] = [
  {
    id: 'service-1',
    title: "Karta Rasmiylashtirish",
    description: "Yangi bank kartasini rasmiylashtirish",
    duration: 10,
    icon: 'card-outline',
  },
  {
    id: 'service-2',
    title: "Kredit Maslahati",
    description: "Kredit shartlari va imkoniyatlari haqida maslahat",
    duration: 30,
    icon: 'cash-outline',
  },
  {
    id: 'service-3',
    title: "Valyuta Almashtirish",
    description: "Chet el valyutasini almashtirish xizmati",
    duration: 15,
    icon: 'swap-horizontal-outline',
  },
  {
    id: 'service-4',
    title: "Xalqaro O'tkazmalar",
    description: "Xorijga pul o'tkazish va qabul qilish",
    duration: 20,
    icon: 'globe-outline',
  },
  {
    id: 'service-5',
    title: "Hisob Ochish",
    description: "Yangi bank hisobi ochish xizmati",
    duration: 25,
    icon: 'person-add-outline',
  },
];

export const BRANCHES: string[] = [
  "Yunusobod filiali — Amir Temur shoh ko'chasi 108",
  "Chilonzor filiali — Bunyodkor ko'chasi 54",
  "Mirzo Ulug'bek filiali — Mustaqqillik ko'chasi 32",
];

export const TIME_SLOTS: string[] = [
  "09:30", "10:20", "11:10", "12:00",
  "13:00", "13:50", "14:40", "15:30",
];
