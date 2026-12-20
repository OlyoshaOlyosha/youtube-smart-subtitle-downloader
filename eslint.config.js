import js from "@eslint/js";
import globals from "globals";
import noUnsanitized from "eslint-plugin-no-unsanitized";

export default [
    {
        ignores: ["dist/", "node_modules/"],
    },
    {
        languageOptions: {
            ecmaVersion: 2024,
            sourceType: "module",
            globals: {
                ...globals.browser,
                ...globals.node,
                // Tampermonkey APIs granted in the userscript header
                GM_xmlhttpRequest: "readonly",
                GM_setValue: "readonly",
                GM_getValue: "readonly",
                GM_notification: "readonly",
                GM_registerMenuCommand: "readonly",
                GM_setClipboard: "readonly",
                GM_deleteValue: "readonly",
                GM_info: "readonly",
            },
        },
    },
    js.configs.recommended,
    {
        plugins: { "no-unsanitized": noUnsanitized },
        rules: {
            "no-unused-vars": "warn",
            "no-eval": "error",
            "no-implied-eval": "error",
            "no-new-func": "error",
            "no-script-url": "error",
            "no-unsanitized/property": "error",
            "no-unsanitized/method": "error",
        },
    },
];
