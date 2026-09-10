import type { QueryKey } from '@tanstack/react-query';

/**
 * Where the just-placed order is held after checkout succeeds.
 *
 * Not a real query -- nothing ever fetches this key from the network. It is
 * seeded once by the checkout mutation's response and read once by the
 * confirmation screen, because there is deliberately no endpoint to fetch an
 * order by reference afterwards.
 */
export const CONFIRMED_ORDER_QUERY_KEY: QueryKey = ['confirmed-order'];
