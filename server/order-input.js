import edits from '../src/data/catalogEdits.json' with { type: 'json' };
import { applyCatalogEdits, productForBuild } from '../src/utils/catalog-edits.mjs';
import products from '../src/data/publishedCatalog.json' with { type: 'json' };

const catalog = new Map(applyCatalogEdits(products, edits.products).map(productForBuild).map(product => [product.id, product]));
export const validId = id => /^ORD-[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id);
const money = number => Math.round(number * 100) / 100;
function text(value, limit = 300) {
  if (value == null) return '';
  if (typeof value !== 'string' || value.length > limit) throw new Error('Invalid field');
  return value.trim();
}

export function parseOrder(body) {
  if (!validId(body.id) || !Array.isArray(body.items) || !body.items.length || body.items.length > 100) throw new Error('Invalid order');
  const customerName = text(body.customerName);
  const customerEmail = text(body.customerEmail);
  const address = body.shippingAddress || {};
  const shippingAddress = { street: text(address.street), city: text(address.city), state: text(address.state),
    zip: text(address.zip, 25), deliveryType: address.deliveryType === 'residential' ? 'residential' : 'commercial' };
  if (!customerName || !/^\S+@\S+\.\S+$/.test(customerEmail) || !shippingAddress.street || !shippingAddress.city || !shippingAddress.zip) throw new Error('Missing contact details');
  const items = body.items.map(item => {
    const productId = text(item.productId);
    if (edits.products[productId]?.record === null) throw new Error('Product removed');
    const product = catalog.get(productId);
    if (product?.in_stock === false) throw new Error('Out of stock');
    if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 10000) throw new Error('Invalid quantity');
    const productName = product?.name || text(item.productName);
    if (!productName) throw new Error('Missing part');
    const result = { productId, productName, name: productName, quantity: item.quantity, price: product?.price || 0,
      brand: product?.brand || text(item.brand), oemNumber: product?.oem_number || text(item.oemNumber), coreDeposit: product?.core_deposit || 0 };
    if (!product || item.price !== product.price || (item.coreDeposit || 0) !== result.coreDeposit) result.pricePending = true;
    if (item.partRequest) {
      result.partRequest = Object.fromEntries(['partName','oemNumber','truckYear','truckMake','truckModel','engine','details']
        .map(key => [key, text(item.partRequest[key], 2500)]));
      result.partRequest.quantity = item.quantity;
    }
    return result;
  });
  const shippingMethod = body.shippingMethod;
  const paymentMethod = body.paymentMethod;
  if (!['standard','express'].includes(shippingMethod) || !['zelle','cashapp','chime','apple_pay'].includes(paymentMethod)) throw new Error('Invalid checkout method');
  const pending = items.some(item => item.pricePending);
  const subtotal = money(items.reduce((sum, item) => sum + item.quantity * item.price, 0));
  const coreDepositTotal = money(items.reduce((sum, item) => sum + item.quantity * item.coreDeposit, 0));
  const shippingFee = !pending && shippingMethod === 'standard' && subtotal <= 500 ? 35 : 0;
  const tax = pending ? 0 : money(subtotal * 0.0725);
  return { id: body.id, customerName, customerEmail, customerPhone: text(body.customerPhone),
    companyName: text(body.companyName), shippingAddress, shippingMethod, items, subtotal, tax,
    coreDepositTotal, shippingFee, total: pending ? 0 : money(subtotal + coreDepositTotal + tax + shippingFee), paymentMethod,
    paymentAccountInfo: text(body.paymentAccountInfo), paymentStatus: 'Pending Verification', orderStatus: 'Pending', notes: text(body.notes, 6000) };
}
