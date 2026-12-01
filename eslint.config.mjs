// @ts-check
import eslint from "@eslint/js";
import stylistic from "@stylistic/eslint-plugin";
import { importX } from "eslint-plugin-import-x";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
    {
        ignores: ["dist/", "node_modules/", "ts-test/", ".local/"],
    },

    eslint.configs.recommended,
    tseslint.configs.recommended,

    {
        files: ["**/*.ts"],
        languageOptions: {
            parserOptions: {
                projectService: true,
                tsconfigRootDir: import.meta.dirname,
            },
            globals: globals.node,
        },
        plugins: {
            "@stylistic": stylistic,
            "import-x": importX,
        },
        linterOptions: {
            reportUnusedDisableDirectives: "error",
        },
        rules: {
            // ---- Carried over from the old .eslintrc --------------------
            "@typescript-eslint/explicit-member-accessibility": ["error", {
                overrides: {
                    constructors: "no-public",
                },
            }],
            "@typescript-eslint/no-explicit-any": "off",
            "@typescript-eslint/switch-exhaustiveness-check": ["warn", {
                considerDefaultExhaustiveForUnions: true,
            }],

            // ---- Formerly from airbnb-base / airbnb-typescript ----------
            // (that config doesn't support ESLint 9+; these are the parts
            // this codebase follows)
            "@stylistic/indent": ["error", 4],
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
            "dot-notation": "error",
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
            "@typescript-eslint/no-shadow": "error",
            "@typescript-eslint/no-use-before-define": ["error", {
                functions: false,
                classes: true,
                variables: true,
            }],
            "@typescript-eslint/no-useless-constructor": "error",

            "import-x/first": "error",
            "import-x/newline-after-import": "error",
            "import-x/no-duplicates": "error",
            "import-x/no-extraneous-dependencies": ["error", {
                devDependencies: ["test/**", "eslint.config.mjs"],
            }],
        },
    },

    {
        files: ["test/**/*.ts"],
        languageOptions: {
            globals: globals.mocha,
        },
        rules: {
            // chai's `foo.should.be.true` style assertions:
            "@typescript-eslint/no-unused-expressions": "off",
        },
    },

    {
        files: ["**/*.mjs"],
        extends: [tseslint.configs.disableTypeChecked],
    },
);
