---
title: "Custom Serializers"
keywords: custom serializer serializers
sidebar: api_sidebar
permalink: custom-serializers.html
toc: false
comments: false
---
`xmlbuilder2` has built-in serializers for different output formats. The output of these
serializers can be modified with custom serializer functions. Custom serializer functions
are passed to `xmlbuilder2` with the `serializer` option of [serialization settings]({{ site.baseurl }}{% link pages/serialization.md %}#serialization-settings) while serializing the document.

Here is a simple custom serializer function which skips comment nodes while serializing:

```js
const { create } = require('xmlbuilder2');

const xmlString = `
<?xml version="1.0"?>
<!-- 3 records read from database -->
<records>
  <!-- node 1 found -->
  <record id="1"/>
  <!-- node 2 found -->
  <record id="2"/>
  <!-- node 3 not found -->
  <!-- node 4 found -->
  <record id="4"/>
</records>`;

const doc = create(xmlString);
console.log(doc.end({ prettyPrint: true, serializer: { comment: () => undefined } }));
```
```xml
<?xml version="1.0"?>
<records>
  <record id="1"/>
  <record id="2"/>
  <record id="4"/>
</records>
```

Custom serializer functions work with all output formats:

```js
const { create } = require('xmlbuilder2');

const doc = create('<user name="John Doe" password="secret"><email>john.doe@example.com</email></user>');
const obj = doc.end({
  format: 'object',
  serializer: {
    attribute: (name, value) => name === 'password' ? '***' : value,
    text: (data) => data.toUpperCase()
  }
});
```
```js
{
  user: {
    '@name': 'John Doe',
    '@password': '***',
    email: 'JOHN.DOE@EXAMPLE.COM'
  }
}
```

{% capture escape_note %}
  Serializer functions receive and return raw node values. The serializer escapes
  the returned value, and checks it if the `wellFormed` option is set.
{% endcapture %}
{% include note.html content=escape_note %}

{% capture skip_note %}
  Skipped child nodes still count as children of their parent element. For example,
  `<root><!-- note --></root>` is serialized as `<root></root>` when comments are
  skipped, not as `<root/>`.
{% endcapture %}
{% include note.html content=skip_note %}

Following serializer functions can be provided:

### element

<details markdown="1">
<summary><code><strong>element</strong>(<code>name</code>: string)</code></summary>
<br/>

Serializes an element node. The function should return the element name to serialize. The node
along with its child nodes will be skipped if the function returns `undefined`.

* `name` - qualified element name (e.g. `item` or `ns1:item`)

```js
const { create } = require('xmlbuilder2');

const doc = create('<user><name>John Doe</name><password>secret</password></user>');

const elementSerializer = function (name) {
  return name === 'password' ? undefined : name.toUpperCase();
};

console.log(doc.end({
  headless: true,
  serializer: { element: elementSerializer }
}));
```
```xml
<USER><NAME>John Doe</NAME></USER>
```

{% capture element_note %}
  Renaming an element only changes the name written to the output. Namespace
  declarations are not added or removed, so a new prefix should already be declared.
{% endcapture %}
{% include note.html content=element_note %}

</details>

### attribute

<details markdown="1">
<summary><code><strong>attribute</strong>(<code>name</code>: string, <code>value</code>: string)</code></summary>
<br/>

Serializes an element attribute or namespace declaration. The function should return the attribute value to serialize. The attribute will be skipped if the function returns `undefined`.

* `name` - qualified attribute name (e.g. `id` or `xlink:href`)
* `value` - attribute value

```js
const { create } = require('xmlbuilder2');

const doc = create('<user name="John Doe" password="secret"><email>john.doe@example.com</email></user>');

const attributeSerializer = function (name, value) {
  return name === 'password' ? undefined : value;
};

console.log(doc.end({
  headless: true,
  serializer: { attribute: attributeSerializer }
}));
```
```xml
<user name="John Doe"><email>john.doe@example.com</email></user>
```

</details>

### text

<details markdown="1">
<summary><code><strong>text</strong>(<code>data</code>: string)</code></summary>
<br/>

Serializes a text node. The function should return the text to serialize. The node will be skipped if the function returns `undefined`.

* `data` - node data

</details>

### comment

<details markdown="1">
<summary><code><strong>comment</strong>(<code>data</code>: string)</code></summary>
<br/>

Serializes a comment node. The function should return the comment text to serialize. The node will be skipped if the function returns `undefined`.

* `data` - node data

</details>

### cdata

<details markdown="1">
<summary><code><strong>cdata</strong>(<code>data</code>: string)</code></summary>
<br/>

Serializes a CData node. The function should return the CData contents to serialize. The node will be skipped if the function returns `undefined`.

* `data` - node data

</details>

### instruction

<details markdown="1">
<summary><code><strong>instruction</strong>(<code>target</code>: string, <code>data</code>: string)</code></summary>
<br/>

Serializes a processing instruction node. The function should return the instruction data to serialize. The node will be skipped if the function returns `undefined`.

* `target` - instruction target
* `data` - node data

</details>
