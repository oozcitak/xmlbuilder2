import { DOMImplementation, XMLSerializer } from '@xmldom/xmldom';
import { invoice, INV, CAC, CBC } from './data.js';

const XMLNS = 'http://www.w3.org/2000/xmlns/';

function ele(parent, name, text, attributes) {
  const doc = parent.ownerDocument;
  const node = parent.appendChild(doc.createElementNS(name.startsWith('cac:') ? CAC : CBC, name));
  for (const key in attributes) node.setAttribute(key, attributes[key]);
  if (text !== undefined) node.appendChild(doc.createTextNode(text));
  return node;
}

function addParty(parent, role, party) {
  const node = ele(ele(parent, role), 'cac:Party');
  ele(ele(node, 'cac:PartyName'), 'cbc:Name', party.name);
  const address = ele(node, 'cac:PostalAddress');
  ele(address, 'cbc:StreetName', party.street);
  ele(address, 'cbc:CityName', party.city);
  ele(address, 'cbc:PostalZone', party.zip);
  ele(ele(address, 'cac:Country'), 'cbc:IdentificationCode', party.country);
  const taxScheme = ele(node, 'cac:PartyTaxScheme');
  ele(taxScheme, 'cbc:CompanyID', party.vat);
  ele(ele(taxScheme, 'cac:TaxScheme'), 'cbc:ID', 'VAT');
}

// xmldom has no pretty printing, so its output is not indented
export default function () {
  const currency = { currencyID: invoice.currency };
  const doc = new DOMImplementation().createDocument(INV, 'Invoice');
  const root = doc.documentElement;
  root.setAttributeNS(XMLNS, 'xmlns', INV);
  root.setAttributeNS(XMLNS, 'xmlns:cac', CAC);
  root.setAttributeNS(XMLNS, 'xmlns:cbc', CBC);
  ele(root, 'cbc:ID', invoice.id);
  ele(root, 'cbc:IssueDate', invoice.issueDate);
  ele(root, 'cbc:DueDate', invoice.dueDate);
  ele(root, 'cbc:InvoiceTypeCode', '380');
  ele(root, 'cbc:DocumentCurrencyCode', invoice.currency);
  addParty(root, 'cac:AccountingSupplierParty', invoice.supplier);
  addParty(root, 'cac:AccountingCustomerParty', invoice.customer);
  ele(ele(root, 'cac:TaxTotal'), 'cbc:TaxAmount', invoice.tax, currency);
  const total = ele(root, 'cac:LegalMonetaryTotal');
  ele(total, 'cbc:LineExtensionAmount', invoice.net, currency);
  ele(total, 'cbc:TaxInclusiveAmount', invoice.gross, currency);
  ele(total, 'cbc:PayableAmount', invoice.gross, currency);
  for (const line of invoice.lines) {
    const node = ele(root, 'cac:InvoiceLine');
    ele(node, 'cbc:ID', line.id);
    ele(node, 'cbc:InvoicedQuantity', line.quantity, { unitCode: 'C62' });
    ele(node, 'cbc:LineExtensionAmount', line.amount, currency);
    ele(ele(node, 'cac:Item'), 'cbc:Name', line.name);
    ele(ele(node, 'cac:Price'), 'cbc:PriceAmount', line.price, currency);
  }
  return '<?xml version="1.0" encoding="UTF-8"?>' + new XMLSerializer().serializeToString(doc);
}
