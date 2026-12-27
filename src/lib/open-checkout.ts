import { Linking } from 'react-native';

/** Leaves for the payment page. In the store apps this becomes Stripe's own payment sheet. */
export const openCheckout = (url: string) => Linking.openURL(url);
