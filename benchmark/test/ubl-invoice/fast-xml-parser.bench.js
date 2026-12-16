import { XMLBuilder } from 'fast-xml-parser';
import { invoice, INV, CAC, CBC } from './data.js';

const builder = new XMLBuilder({ ignoreAttributes: false, attributeNamePrefix: '@', format: true, indentBy: '  ' });

const amount = (value) => ({ '@currencyID': invoice.currency, '#text': value });

const toParty = (party) => ({
  'cac:Party': {
    'cac:PartyName': { 'cbc:Name': party.name },
    'cac:PostalAddress': {
      'cbc:StreetName': party.street,
      'cbc:CityName': party.city,
      'cbc:PostalZone': party.zip,
      'cac:Country': { 'cbc:IdentificationCode': party.country },
    },
    'cac:PartyTaxScheme': {
      'cbc:CompanyID': party.vat,
      'cac:TaxScheme': { 'cbc:ID': 'VAT' },
    },
  },
});

export default function () {
  return builder.build({
    '?xml': { '@version': '1.0', '@encoding': 'UTF-8' },
    Invoice: {
      '@xmlns': INV,
      '@xmlns:cac': CAC,
      '@xmlns:cbc': CBC,
      'cbc:ID': invoice.id,
      'cbc:IssueDate': invoice.issueDate,
      'cbc:DueDate': invoice.dueDate,
      'cbc:InvoiceTypeCode': '380',
      'cbc:DocumentCurrencyCode': invoice.currency,
      'cac:AccountingSupplierParty': toParty(invoice.supplier),
      'cac:AccountingCustomerParty': toParty(invoice.customer),
      'cac:TaxTotal': { 'cbc:TaxAmount': amount(invoice.tax) },
      'cac:LegalMonetaryTotal': {
        'cbc:LineExtensionAmount': amount(invoice.net),
        'cbc:TaxInclusiveAmount': amount(invoice.gross),
        'cbc:PayableAmount': amount(invoice.gross),
      },
      'cac:InvoiceLine': invoice.lines.map((line) => ({
        'cbc:ID': line.id,
        'cbc:InvoicedQuantity': { '@unitCode': 'C62', '#text': line.quantity },
        'cbc:LineExtensionAmount': amount(line.amount),
        'cac:Item': { 'cbc:Name': line.name },
        'cac:Price': { 'cbc:PriceAmount': amount(line.price) },
      })),
    },
  });
}
