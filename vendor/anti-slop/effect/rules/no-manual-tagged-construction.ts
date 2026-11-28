import { defineRule } from "@oxlint/plugins";
import type { ESTree } from "@oxlint/plugins";

import {
	isMatchPatternObject,
	isStringLiteral,
	propertyName,
} from "../shared/tagged-values.ts";

const isPlatformSystemErrorArgument = (node: ESTree.ObjectExpression): boolean => {
	const call = node.parent;
	return (
		call?.type === "CallExpression" &&
		call.arguments[0] === node &&
		call.callee.type === "MemberExpression" &&
		!call.callee.computed &&
		call.callee.object.type === "Identifier" &&
		call.callee.object.name === "PlatformError" &&
		call.callee.property.type === "Identifier" &&
		call.callee.property.name === "systemError"
	);
};

export const noManualTaggedConstructionRule = defineRule({
	meta: {
		type: "problem",
		docs: {
			description:
				"Construct tagged values with their existing Effect constructor instead of writing `_tag` manually.",
		},
		messages: {
			manualConstruction:
				"Use the existing Schema tagged `.make`, tagged class/error constructor, or Data.taggedEnum variant constructor instead of writing a literal `_tag` object.",
		},
	},
	createOnce(context) {
		return {
			ObjectExpression(node) {
				if (isMatchPatternObject(node) || isPlatformSystemErrorArgument(node)) return;
				const tag = node.properties.find(
					(property) =>
						property.type === "Property" &&
						propertyName(property) === "_tag" &&
						isStringLiteral(property.value),
				);
				if (tag !== undefined) {
					context.report({ node: tag, messageId: "manualConstruction" });
				}
			},
		};
	},
});
