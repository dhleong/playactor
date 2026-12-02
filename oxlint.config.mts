import { defineConfig } from "oxlint";

export default defineConfig({
    plugins: ["eslint", "typescript", "import"],
    jsPlugins: ["@stylistic/eslint-plugin"],
    categories: {
        correctness: "error",
    },
    options: {
        typeAware: true,
    },
    env: {
        builtin: true,
        node: true,
    },
    ignorePatterns: ["dist/", "node_modules/", "ts-test/", ".local/"],
    rules: {
        // ---- Carried over from the old .eslintrc ------------------------
        "typescript/explicit-member-accessibility": ["error", {
            overrides: {
                constructors: "no-public",
            },
        }],
        "typescript/no-explicit-any": "off",
        "typescript/switch-exhaustiveness-check": ["warn", {
            considerDefaultExhaustiveForUnions: true,
        }],
        "no-unused-vars": ["error", { caughtErrors: "none" }],

        // ---- Type-aware correctness rules the old setup didn't run -------
        // These currently flag existing code; worth enabling (and fixing)
        // separately.
        "typescript/await-thenable": "off",
        "typescript/no-base-to-string": "off",
        "typescript/no-floating-promises": "off",
        "typescript/no-redundant-type-constituents": "off",
        "typescript/no-useless-default-assignment": "off",
        "typescript/restrict-template-expressions": "off",
        "typescript/unbound-method": "off",

        // ---- Formerly from airbnb-base / airbnb-typescript --------------
        // (that config doesn't support current ESLint; these are the parts
        // this codebase follows)
        "@stylistic/indent": ["error", 4, {
            // multi-line default values on constructor parameter properties
            ignoredNodes: ["TSParameterProperty > AssignmentPattern > *"],
        }],
        "@stylistic/quotes": ["error", "double", { avoidEscape: true }],
        "@stylistic/semi": ["error", "always"],
        "@stylistic/comma-dangle": ["error", "always-multiline"],
        "@stylistic/arrow-parens": ["error", "as-needed"],
        "@stylistic/brace-style": ["error", "1tbs", { allowSingleLine: true }],
        "@stylistic/comma-spacing": "error",
        "@stylistic/key-spacing": "error",
        "@stylistic/keyword-spacing": "error",
        "@stylistic/space-before-blocks": "error",
        "@stylistic/space-before-function-paren": ["error", {
            anonymous: "always",
            named: "never",
            asyncArrow: "always",
        }],
        "@stylistic/space-infix-ops": "error",
        "@stylistic/eol-last": "error",
        "@stylistic/no-trailing-spaces": "error",
        "@stylistic/no-multiple-empty-lines": ["error", { max: 1, maxBOF: 0, maxEOF: 0 }],
        "@stylistic/max-len": ["error", 100, 2, {
            ignoreUrls: true,
            ignoreComments: false,
            ignoreRegExpLiterals: true,
            ignoreStrings: true,
            ignoreTemplateLiterals: true,
        }],
        "@stylistic/type-annotation-spacing": "error",

        "curly": ["error", "multi-line"],
        "eqeqeq": ["error", "always", { null: "ignore" }],
        "no-await-in-loop": "error",
        "no-bitwise": "error",
        "no-console": "warn",
        "no-else-return": ["error", { allowElseIf: false }],
        "no-nested-ternary": "error",
        "no-param-reassign": ["error", { props: true }],
        "no-var": "error",
        "object-shorthand": "error",
        "prefer-arrow-callback": "error",
        "prefer-const": ["error", { ignoreReadBeforeAssign: true }],
        "prefer-template": "error",
        "radix": "error",
        "no-shadow": "error",
        "no-use-before-define": ["error", {
            functions: false,
            classes: true,
            variables: true,
        }],
        "no-useless-constructor": "error",
        "typescript/dot-notation": "error",
        "typescript/no-require-imports": "error",

        "import/first": "error",
        "import/newline-after-import": "error",
        "import/no-duplicates": "error",
    },
    overrides: [
        {
            files: ["test/**/*.ts"],
            env: {
                mocha: true,
            },
            rules: {
                // chai's `foo.should.be.true` style assertions:
                "no-unused-expressions": "off",
            },
        },
    ],
});
