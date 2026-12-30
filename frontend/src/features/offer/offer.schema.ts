import { z } from 'zod';

/** Kule isteğinin isteğe bağlı teknik alanları. Adlar öteki sitelerin formuyla aynıdır; yönetim sistemi bu adlarla okur. */
export const TOWER_FIELDS = ['tower_process', 'tower_city', 'water_flow', 'capacity', 'inlet_temp', 'outlet_temp', 'wet_bulb_temp'] as const;
export type TowerField = (typeof TOWER_FIELDS)[number];
const towerValue = z.string().trim().max(120).optional();

export const offerFormSchema = z.object({
  customer_name: z.string().min(2).max(255),
  company_name: z.string().max(255).optional(),
  email: z.string().email().max(255),
  phone: z.string().max(50).optional(),
  country_code: z.string().max(80).optional(),
  subject: z.string().max(255).optional(),
  message: z.string().min(10),
  tower_process: towerValue,
  tower_city: towerValue,
  water_flow: towerValue,
  capacity: towerValue,
  inlet_temp: towerValue,
  outlet_temp: towerValue,
  wet_bulb_temp: towerValue,
  consent_terms: z.boolean().refine((value) => value, 'required'),
  consent_marketing: z.boolean().optional(),
});

export type OfferFormValues = z.infer<typeof offerFormSchema>;
