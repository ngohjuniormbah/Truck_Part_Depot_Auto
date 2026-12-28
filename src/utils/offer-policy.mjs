// Standard single-item shipping, as charged at checkout. Core deposits have
// their own refund terms on the linked policy page.
export function offerPolicy(price) {
  return {
    shippingDetails: {
      '@type': 'OfferShippingDetails',
      shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'US' },
      deliveryTime: {
        '@type': 'ShippingDeliveryTime',
        handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 1, unitCode: 'DAY' },
        transitTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 2, unitCode: 'DAY' },
      },
      shippingRate: { '@type': 'MonetaryAmount', currency: 'USD', value: price > 500 ? 0 : 35 },
    },
    hasMerchantReturnPolicy: {
      '@type': 'MerchantReturnPolicy',
      applicableCountry: 'US',
      returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
      merchantReturnDays: 30,
      returnMethod: 'https://schema.org/ReturnByMail',
      merchantReturnLink: 'https://www.truckpartdepotauto.com/refund-policy',
    },
  };
}
