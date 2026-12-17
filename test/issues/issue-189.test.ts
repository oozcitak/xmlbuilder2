import $$ from '../TestHelpers';

$$.suite('Replicate issue', () => {
  // https://github.com/oozcitak/xmlbuilder2/issues/189
  $$.test(`#189 - Line Feed hex character entity in attributes is missing`, () => {
    const expectedOutput = {
      content: {
        Label: {
          '@text': 'SUPPLY\nAIR'
        }
      }
    }
    const xml = `
<content>
  <Label text="SUPPLY&#xa;AIR"/>
</content>
    `;
    const doc = $$.create(xml)
    $$.deepEqual(doc.end({ format: 'object' }), expectedOutput)
    $$.deepEqual(doc.end({ headless: true }), '<content><Label text="SUPPLY&#10;AIR"/></content>')
  });
});
