// A typical B2B e-invoice in UBL 2.1 (the format used by Peppol), shortened to the main parts
export const INV = 'urn:oasis:names:specification:ubl:schema:xsd:Invoice-2';
export const CAC = 'urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2';
export const CBC = 'urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2';

export const invoice = {
  id: 'INV-2025-00142',
  issueDate: '2025-03-14',
  dueDate: '2025-04-13',
  currency: 'EUR',
  supplier: { name: 'Smith & Sons Office Supplies Ltd', street: '12 Harbour Road', city: 'Dublin', zip: 'D02 X285', country: 'IE', vat: 'IE1234567T' },
  customer: { name: 'Müller Maschinenbau GmbH', street: 'Industriestraße 45', city: 'Stuttgart', zip: '70565', country: 'DE', vat: 'DE123456789' },
  net: '1411.40',
  tax: '324.62',
  gross: '1736.02',
  lines: [
    { id: '1', quantity: '10', amount: '249.90', name: 'Copy paper A4, 80 g/m²', price: '24.99' },
    { id: '2', quantity: '4', amount: '356.00', name: 'Toner cartridge "XL" black', price: '89.00' },
    { id: '3', quantity: '2', amount: '598.00', name: 'Ergonomic desk chair', price: '299.00' },
    { id: '4', quantity: '25', amount: '87.50', name: 'Ring binder, 2" spine', price: '3.50' },
    { id: '5', quantity: '1', amount: '120.00', name: 'Delivery & assembly', price: '120.00' },
  ],
};
