import z from "zod";

export const createFlatSchema = z.object({
  title: z.string().min(5),
  description: z.string().min(10),
  city: z.string().min(2),
  streetName: z.string(),
  streetNumber: z.string(),
  rentPrice: z.number().positive(),
  areaSize: z.number().positive(),
  yearBuilt: z.number().int().min(1900),
  hasAC: z.boolean().default(false),
  dateAvailable: z.coerce.date().default(() => new Date()),
});

export const flatSchema = createFlatSchema.extend({
  page: z.number().positive().optional(),
  limit: z.number().positive().optional(),
});

export const flatQueryFilterSchema = z.object({
  city: z.string().optional(),
  streetName: z.string().optional(),
  
  minPrice: z.coerce.number().positive().optional(),
  maxPrice: z.coerce.number().positive().optional(),
  minArea: z.coerce.number().positive().optional(),
  maxArea: z.coerce.number().positive().optional(),
  
  hasAC: z.enum(['true', 'false']).transform((val) => val === 'true').optional(),
  
  dateStart: z.coerce.date().optional(),
  dateEnd: z.coerce.date().optional(),
  
  page: z.coerce.number().positive().default(1),
  limit: z.coerce.number().positive().default(20),

  sort: z.enum(['price_asc', 'price_desc', 'area_asc', 'area_desc', 'city_asc', 'city_desc']).optional(),
});