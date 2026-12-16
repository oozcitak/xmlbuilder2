import { createCB } from '../../../lib/index.js';
import { invoice, INV, CAC, CBC } from './data.js';

function addParty(parent, role, party) {
  parent.ele(role).ele('cac:Party')
    .ele('cac:PartyName').ele('cbc:Name').txt(party.name).up().up()
    .ele('cac:PostalAddress')
      .ele('cbc:StreetName').txt(party.street).up()
      .ele('cbc:CityName').txt(party.city).up()
      .ele('cbc:PostalZone').txt(party.zip).up()
      .ele('cac:Country').ele('cbc:IdentificationCode').txt(party.country).up().up()
    .up()
    .ele('cac:PartyTaxScheme')
      .ele('cbc:CompanyID').txt(party.vat).up()
      .ele('cac:TaxScheme').ele('cbc:ID').txt('VAT').up().up()
    .up()
  .up().up();
}

export default function () {
  const currency = { currencyID: invoice.currency };
  const chunks = [];
  const xml = createCB({ data: (chunk) => chunks.push(chunk), prettyPrint: true })
    .dec({ encoding: 'UTF-8' }).ele('Invoice', { xmlns: INV, 'xmlns:cac': CAC, 'xmlns:cbc': CBC });
  xml.ele('cbc:ID').txt(invoice.id).up()
    .ele('cbc:IssueDate').txt(invoice.issueDate).up()
    .ele('cbc:DueDate').txt(invoice.dueDate).up()
    .ele('cbc:InvoiceTypeCode').txt('380').up()
    .ele('cbc:DocumentCurrencyCode').txt(invoice.currency).up();
  addParty(xml, 'cac:AccountingSupplierParty', invoice.supplier);
  addParty(xml, 'cac:AccountingCustomerParty', invoice.customer);
  xml.ele('cac:TaxTotal').ele('cbc:TaxAmount', currency).txt(invoice.tax).up().up()
    .ele('cac:LegalMonetaryTotal')
      .ele('cbc:LineExtensionAmount', currency).txt(invoice.net).up()
      .ele('cbc:TaxInclusiveAmount', currency).txt(invoice.gross).up()
      .ele('cbc:PayableAmount', currency).txt(invoice.gross).up()
    .up();
  for (const line of invoice.lines) {
    xml.ele('cac:InvoiceLine')
      .ele('cbc:ID').txt(line.id).up()
      .ele('cbc:InvoicedQuantity', { unitCode: 'C62' }).txt(line.quantity).up()
      .ele('cbc:LineExtensionAmount', currency).txt(line.amount).up()
      .ele('cac:Item').ele('cbc:Name').txt(line.name).up().up()
      .ele('cac:Price').ele('cbc:PriceAmount', currency).txt(line.price).up().up()
    .up();
  }
  xml.end();
  return chunks.join('');
}
