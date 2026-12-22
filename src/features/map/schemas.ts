import { z } from "zod";

const COORD_MESSAGE = "Invalid geographic coordinates provided.";

/**
 * Shared validation for all map proximity queries (resources, reports,
 * street lighting, public transport). Mirrors the bounds applied in the
 * server actions: latitude [-90, 90], longitude [-180, 180], radius > 0.
 */
export const nearbyMapQuerySchema = z.object({
  latitude: z
    .number()
    .finite()
    .min(-90, COORD_MESSAGE)
    .max(90, COORD_MESSAGE),
  longitude: z
    .number()
    .finite()
    .min(-180, COORD_MESSAGE)
    .max(180, COORD_MESSAGE),
  radiusMeters: z.number().finite().positive(),
});

export type NearbyMapQueryInput = z.input<typeof nearbyMapQuerySchema>;
