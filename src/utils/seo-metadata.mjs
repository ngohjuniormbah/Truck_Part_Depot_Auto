export const PAGE_METADATA = {
  home: {
    title: 'Heavy-Duty Truck Parts & Diesel Components | Truck Parts Depot Auto',
    description: 'Shop heavy-duty truck parts for Cummins, Powerstroke and Duramax applications. Explore diesel components, drivetrain parts and truck parts support.',
  },
  products: {
    title: 'Heavy-Duty Truck Parts Catalog | Truck Parts Depot Auto',
    description: 'Browse heavy-duty truck parts by component, brand, engine and OEM number. Find diesel parts for Cummins, Powerstroke and Duramax applications.',
  },
  'place-order': {
    title: 'Order Now | Truck Parts Depot Auto',
    description: 'Tell Truck Parts Depot Auto which part you need and provide your truck details, then continue to checkout.',
  },
  services: {
    title: 'Truck Parts & Diesel Component Services | Truck Parts Depot Auto',
    description: 'Learn about truck parts sourcing and support for heavy-duty diesel applications from Truck Parts Depot Auto.',
  },
  about: {
    title: 'About Truck Parts Depot Auto | Heavy-Duty Parts',
    description: 'Learn about Truck Parts Depot Auto and its range of heavy-duty truck and diesel parts.',
  },
  contact: {
    title: 'Contact Truck Parts Depot Auto | Parts & Order Support',
    description: 'Contact Truck Parts Depot Auto for help identifying parts, checking availability or asking about an order.',
  },
  reviews: {
    title: 'Customer Reviews | Truck Parts Depot Auto',
    description: 'Read customer feedback about Truck Parts Depot Auto and its heavy-duty truck parts service.',
  },
  gallery: {
    title: 'Truck Builds & Parts Gallery | Truck Parts Depot Auto',
    description: 'Explore truck builds and installation photos featuring heavy-duty diesel components.',
  },
  'refund-policy': {
    title: 'Returns & Refund Policy | Truck Parts Depot Auto',
    description: 'Review the returns and refund information for Truck Parts Depot Auto.',
  },
  checkout: {
    title: 'Checkout | Truck Parts Depot Auto',
    description: 'Review your order with Truck Parts Depot Auto.',
  },
  admin: {
    title: 'Store Administration | Truck Parts Depot Auto',
    description: 'Store administration.',
  },
};

export function getProductTitle(product) {
  const name = String(product.name || 'Truck Part').trim();
  const brand = String(product.brand || 'Diesel').trim();
  const identifier = String(product.sku || product.id || '').trim();
  const sku = identifier ? ' | ' + (/^sku[\s#:-]/i.test(identifier) ? identifier : 'SKU ' + identifier) : '';
  return name + ' | ' + brand + ' Truck Parts' + sku + ' | Truck Parts Depot Auto';
}

export function getProductDescription(product) {
  const identifier = String(product.sku || product.id || '').trim();
  const oemNumber = product.oemNumber || product.oem_number;
  const yearRange = product.yearRange || product.year_range;
  const candidates = [
    product.name,
    identifier ? (/^sku[\s#:-]/i.test(identifier) ? identifier : 'SKU ' + identifier) : '',
    product.brand,
    product.model,
    yearRange,
    product.engine,
    oemNumber ? 'OEM ' + oemNumber : '',
    product.description,
  ];
  const seen = new Set();
  const parts = candidates
    .map((part) => String(part || '').replace(/\s+/g, ' ').trim())
    .filter((part) => {
      const key = part.toLowerCase();
      if (!part || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  const value = parts.join(' — ');
  return value.length > 160 ? value.slice(0, 157).trimEnd() + '...' : value;
}
