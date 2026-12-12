/**
 * Native ESLint 9 flat-config React Native Section 508 / VoiceOver & TalkBack accessibility plugin.
 *
 * Enforces mobile accessibility pillars at lint time without relying on legacy ESLint <=8 AST APIs:
 * 1. Explicit `accessibilityRole` on interactive touch controls.
 * 2. Explicit `accessibilityLabel` on interactive controls and inputs.
 * 3. OS Dynamic Type font scaling never disabled (`allowFontScaling={false}` forbidden).
 * 4. Valid `accessibilityState` keys (`disabled`, `selected`, `checked`, `busy`, `expanded`).
 * 5. Minimum 44pt / 48dp touch target guard on explicit static dimensions when no `hitSlop` is provided.
 */

const INTERACTIVE_TOUCH_COMPONENTS = new Set([
  "Pressable",
  "TouchableOpacity",
  "TouchableHighlight",
  "TouchableWithoutFeedback",
]);

const LABEL_REQUIRED_COMPONENTS = new Set([
  ...INTERACTIVE_TOUCH_COMPONENTS,
  "Switch",
  "TextInput",
]);

const TEXT_SCALING_COMPONENTS = new Set(["Text", "TextInput"]);

const VALID_ACCESSIBILITY_STATE_KEYS = new Set([
  "disabled",
  "selected",
  "checked",
  "busy",
  "expanded",
]);

function getJsxElementName(openingElement) {
  if (openingElement.name.type === "JSXIdentifier") {
    return openingElement.name.name;
  }
  return null;
}

function findJsxAttribute(openingElement, names) {
  return openingElement.attributes.find(
    (attr) =>
      attr.type === "JSXAttribute" &&
      attr.name &&
      names.includes(attr.name.name),
  );
}

function isNonEmptyAttributeValue(attr) {
  if (!attr || !attr.value) {
    return false;
  }
  if (attr.value.type === "Literal") {
    return (
      typeof attr.value.value === "string" &&
      attr.value.value.trim().length > 0
    );
  }
  if (attr.value.type === "JSXExpressionContainer") {
    const expr = attr.value.expression;
    if (expr.type === "Literal") {
      return typeof expr.value === "string" && expr.value.trim().length > 0;
    }
    return expr.type !== "JSXEmptyExpression";
  }
  return true;
}

export const reactNativeA11yPlugin = {
  meta: {
    name: "@repo/eslint-plugin-rn-a11y",
    version: "0.1.0",
  },
  rules: {
    "has-accessibility-role": {
      meta: {
        type: "problem",
        docs: {
          description:
            "Require explicit accessibilityRole on interactive React Native touch components.",
        },
        schema: [],
      },
      create(context) {
        return {
          JSXOpeningElement(node) {
            const name = getJsxElementName(node);
            if (!name || !INTERACTIVE_TOUCH_COMPONENTS.has(name)) {
              return;
            }
            const roleAttr = findJsxAttribute(node, [
              "accessibilityRole",
              "role",
            ]);
            if (!isNonEmptyAttributeValue(roleAttr)) {
              context.report({
                node,
                message: `<${name}> must specify a non-empty accessibilityRole for VoiceOver and TalkBack (Section 508).`,
              });
            }
          },
        };
      },
    },
    "has-accessibility-label": {
      meta: {
        type: "problem",
        docs: {
          description:
            "Require explicit accessibilityLabel on interactive React Native controls.",
        },
        schema: [],
      },
      create(context) {
        return {
          JSXOpeningElement(node) {
            const name = getJsxElementName(node);
            if (!name || !LABEL_REQUIRED_COMPONENTS.has(name)) {
              return;
            }
            const labelAttr = findJsxAttribute(node, [
              "accessibilityLabel",
              "aria-label",
              "accessibilityLabelledBy",
              "aria-labelledby",
            ]);
            if (!isNonEmptyAttributeValue(labelAttr)) {
              context.report({
                node,
                message: `<${name}> must specify a non-empty accessibilityLabel for screen readers (Section 508).`,
              });
            }
          },
        };
      },
    },
    "no-disabled-font-scaling": {
      meta: {
        type: "problem",
        docs: {
          description:
            "Disallow disabling OS Dynamic Type font scaling via allowFontScaling={false}.",
        },
        schema: [],
      },
      create(context) {
        return {
          JSXOpeningElement(node) {
            const name = getJsxElementName(node);
            if (!name || !TEXT_SCALING_COMPONENTS.has(name)) {
              return;
            }
            const attr = findJsxAttribute(node, ["allowFontScaling"]);
            if (
              attr &&
              attr.value &&
              attr.value.type === "JSXExpressionContainer" &&
              attr.value.expression.type === "Literal" &&
              attr.value.expression.value === false
            ) {
              context.report({
                node: attr,
                message:
                  "Do not set allowFontScaling={false}; Section 508 requires full OS Dynamic Type scaling support.",
              });
            }
          },
        };
      },
    },
    "valid-accessibility-state": {
      meta: {
        type: "problem",
        docs: {
          description:
            "Ensure accessibilityState only uses supported React Native state keys.",
        },
        schema: [],
      },
      create(context) {
        return {
          JSXAttribute(node) {
            if (!node.name || node.name.name !== "accessibilityState") {
              return;
            }
            if (
              !node.value ||
              node.value.type !== "JSXExpressionContainer" ||
              node.value.expression.type !== "ObjectExpression"
            ) {
              return;
            }
            for (const prop of node.value.expression.properties) {
              if (prop.type === "Property" && prop.key.type === "Identifier") {
                if (!VALID_ACCESSIBILITY_STATE_KEYS.has(prop.key.name)) {
                  context.report({
                    node: prop,
                    message: `Invalid accessibilityState key "${prop.key.name}". Allowed keys: disabled, selected, checked, busy, expanded.`,
                  });
                }
              }
            }
          },
        };
      },
    },
    "touch-target-min-size": {
      meta: {
        type: "problem",
        docs: {
          description:
            "Disallow explicit static touch targets smaller than 44pt unless hitSlop is provided.",
        },
        schema: [],
      },
      create(context) {
        return {
          JSXOpeningElement(node) {
            const name = getJsxElementName(node);
            if (!name || !INTERACTIVE_TOUCH_COMPONENTS.has(name)) {
              return;
            }
            if (findJsxAttribute(node, ["hitSlop"])) {
              return;
            }
            const styleAttr = findJsxAttribute(node, ["style"]);
            if (
              !styleAttr ||
              !styleAttr.value ||
              styleAttr.value.type !== "JSXExpressionContainer" ||
              styleAttr.value.expression.type !== "ObjectExpression"
            ) {
              return;
            }
            for (const prop of styleAttr.value.expression.properties) {
              if (
                prop.type === "Property" &&
                prop.key.type === "Identifier" &&
                ["minHeight", "minWidth", "height", "width"].includes(
                  prop.key.name,
                ) &&
                prop.value.type === "Literal" &&
                typeof prop.value.value === "number" &&
                prop.value.value < 44
              ) {
                context.report({
                  node: prop,
                  message: `Interactive touch target ${prop.key.name} (${prop.value.value}) must be at least 44pt (48dp recommended for Android TalkBack).`,
                });
              }
            }
          },
        };
      },
    },
  },
};

export const reactNativeA11yConfig = {
  plugins: {
    "rn-a11y": reactNativeA11yPlugin,
  },
  rules: {
    "rn-a11y/has-accessibility-role": "error",
    "rn-a11y/has-accessibility-label": "error",
    "rn-a11y/no-disabled-font-scaling": "error",
    "rn-a11y/valid-accessibility-state": "error",
    "rn-a11y/touch-target-min-size": "error",
  },
};

export default reactNativeA11yConfig;
