import tseslint from "typescript-eslint"

// An empty `{}` used as a string-keyed map inherits Object.prototype, so keys like
// "constructor" or "__proto__" read inherited values. Use Object.create(null) instead.
const dictSelector = (type) =>
  `VariableDeclarator[id.typeAnnotation.typeAnnotation.${type}] ObjectExpression[properties.length=0]`

export default tseslint.config(
  { ignores: ["lib/**", "coverage/**", "docs/**", "benchmark/**", "test/**"] },
  {
    files: ["src/**/*.ts"],
    extends: [tseslint.configs.recommended],
    rules: {
      // the library accepts arbitrary user objects, so `any` is intentional
      "@typescript-eslint/no-explicit-any": "off",
      // writer hook methods keep their full signatures for subclasses to override
      "@typescript-eslint/no-unused-vars": ["error", { args: "none" }],
      "@typescript-eslint/no-empty-object-type": ["error", { allowInterfaces: "with-single-extends" }],
      "no-prototype-builtins": "error",
      "no-restricted-syntax": ["error",
        {
          selector: dictSelector("members.0.type='TSIndexSignature'"),
          message: "Use Object.create(null) for a string-keyed map.",
        },
        {
          selector: dictSelector("typeName.name='Record'"),
          message: "Use Object.create(null) for a string-keyed map.",
        },
      ],
    },
  },
)
