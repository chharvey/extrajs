/**
 * Represents a single parameter parsed from a function signature.
 */
export interface FunctionParameter {
	/** The parameter identifier or binding pattern. */
	name: string;
	/** The source text of the parameter’s default value, or `'undefined'` if none. */
	default: string;
}

/**
 * Additional static members for the native Function class.
 *
 * Does not extend the native Function class.
 */
export class xjs_Function {
	/**
	 * Return the identifiers of a function’s parameters.
	 *
	 * This method returns an object for each parameter, with the following properties:
	 * - `name`: a string representing the parameter identifier
	 * - `default`: a string representing the default value
	 *
	 * Although `default` has a string value, the actual default value of the parameter
	 * might not be a string. Some example values of the `default` property are
	 * listed for clarification:
	 * - `'null'`     : the parameter’s default value is `null`
	 * - `'\'qux\''`  : the parameter’s default value is the string `'qux'`
	 * - `'\'\''`     : the parameter’s default value is the empty string
	 * - `'undefined'`: the parameter’s default value is `undefined`, or it has no default value
	 * - `'some_var'` : the parameter’s default value is whatever `some_var` evaluates to
	 *
	 * **NOTE: `default` will *never* be an empty string!**
	 *
	 * @example
	 * function fn(foo, bar = 'qux', sim = tul) {
	 * 	return `${foo} and ${bar} and ${sim} were passed`;
	 * }
	 * xjs.Function.parameters(fn); // returns [
	 * // 	{ name: 'foo', default: 'undefined' },
	 * // 	{ name: 'bar', default: '\'qux\'' },
	 * // 	{ name: 'sim', default: 'tul' },
	 * // ]
	 *
	 * @param   fn the function whose parameters to get
	 * @returns objects representing the parameters of `fn`
	 */
	public static parameters(fn: Function): FunctionParameter[] {
		const raw = extractParameterList(fn.toString());
		if (!raw.trim()) {
			return [];
		}

		const params = splitTopLevel(raw, ',');
		const result: FunctionParameter[] = [];

		for (const param of params) {
			const cleaned = stripComments(param).trim();
			if (!cleaned) {
				continue;
			}
			const eqIndex = findTopLevelEquals(cleaned);
			if (eqIndex === -1) {
				result.push({name: cleaned, default: 'undefined'});
			} else {
				const name = cleaned.slice(0, eqIndex).trim();
				const def  = cleaned.slice(eqIndex + 1).trim();
				result.push({name, default: def || 'undefined'});
			}
		}

		return result;
	}

	private constructor() {}
}

/**
 * Extract the raw parameter list text from a stringified function.
 */
function extractParameterList(source: string): string {
	const cleaned = stripLeadingComments(source.trim());

	// Handle single-parameter arrow functions without parentheses (e.g., `x => x`, `async x => x`)
	const arrowMatch = /^(?:async\s+)?([A-Za-z_$][A-Za-z0-9_$]*)\s*=>/.exec(cleaned);
	if (arrowMatch) {
		return arrowMatch[1];
	}

	const openIndex = cleaned.indexOf('(');
	if (openIndex === -1) {
		return '';
	}

	const closeIndex = findMatchingCloseParen(cleaned, openIndex);
	if (closeIndex === -1) {
		return '';
	}

	return cleaned.slice(openIndex + 1, closeIndex);
}

/**
 * Remove leading JS comments and whitespace from a source string.
 */
function stripLeadingComments(source: string): string {
	let i = 0;
	while (i < source.length) {
		const ch = source[i];
		const next = source[i + 1];
		if (/\s/.test(ch)) {
			i++;
		} else if (ch === '/' && next === '/') {
			const nl = source.indexOf('\n', i + 2);
			i = nl === -1 ? source.length : nl + 1;
		} else if (ch === '/' && next === '*') {
			const end = source.indexOf('*/', i + 2);
			i = end === -1 ? source.length : end + 2;
		} else {
			break;
		}
	}
	return source.slice(i);
}

/**
 * Strip line and block comments outside string/template literals.
 */
function stripComments(source: string): string {
	let out = '';
	let i = 0;
	let quote: string | null = null;

	while (i < source.length) {
		const ch = source[i];
		const next = source[i + 1];

		if (quote) {
			out += ch;
			if (ch === '\\' && i + 1 < source.length) {
				out += source[i + 1];
				i += 2;
				continue;
			}
			if (ch === quote) {
				quote = null;
			}
			i++;
			continue;
		}

		if (ch === '\'' || ch === '"' || ch === '`') {
			quote = ch;
			out += ch;
			i++;
			continue;
		}

		if (ch === '/' && next === '/') {
			const nl = source.indexOf('\n', i + 2);
			i = nl === -1 ? source.length : nl;
			continue;
		}

		if (ch === '/' && next === '*') {
			const end = source.indexOf('*/', i + 2);
			i = end === -1 ? source.length : end + 2;
			continue;
		}

		out += ch;
		i++;
	}

	return out;
}

/**
 * Find the index of the closing `)` matching the `(` at `openIndex`.
 */
function findMatchingCloseParen(source: string, openIndex: number): number {
	let depth = 0;
	let i = openIndex;
	let quote: string | null = null;

	while (i < source.length) {
		const ch = source[i];
		const next = source[i + 1];

		if (quote) {
			if (ch === '\\') {
				i += 2;
				continue;
			}
			if (ch === quote) {
				quote = null;
			}
			i++;
			continue;
		}

		if (ch === '\'' || ch === '"' || ch === '`') {
			quote = ch;
			i++;
			continue;
		}

		if (ch === '/' && next === '/') {
			const nl = source.indexOf('\n', i + 2);
			i = nl === -1 ? source.length : nl + 1;
			continue;
		}

		if (ch === '/' && next === '*') {
			const end = source.indexOf('*/', i + 2);
			i = end === -1 ? source.length : end + 2;
			continue;
		}

		if (ch === '(') {
			depth++;
		} else if (ch === ')') {
			depth--;
			if (depth === 0) {
				return i;
			}
		}
		i++;
	}

	return -1;
}

/**
 * Split `source` on `delimiter` only at top-level nesting depth (outside strings, comments, parens, brackets, braces).
 */
function splitTopLevel(source: string, delimiter: string): string[] {
	const parts: string[] = [];
	let start = 0;
	let paren = 0;
	let bracket = 0;
	let brace = 0;
	let quote: string | null = null;
	let i = 0;

	while (i < source.length) {
		const ch = source[i];
		const next = source[i + 1];

		if (quote) {
			if (ch === '\\') {
				i += 2;
				continue;
			}
			if (ch === quote) {
				quote = null;
			}
			i++;
			continue;
		}

		if (ch === '\'' || ch === '"' || ch === '`') {
			quote = ch;
			i++;
			continue;
		}

		if (ch === '/' && next === '/') {
			const nl = source.indexOf('\n', i + 2);
			i = nl === -1 ? source.length : nl + 1;
			continue;
		}

		if (ch === '/' && next === '*') {
			const end = source.indexOf('*/', i + 2);
			i = end === -1 ? source.length : end + 2;
			continue;
		}

		if (ch === '(') {
			paren++;
		} else if (ch === ')') {
			paren--;
		} else if (ch === '[') {
			bracket++;
		} else if (ch === ']') {
			bracket--;
		} else if (ch === '{') {
			brace++;
		} else if (ch === '}') {
			brace--;
		} else if (ch === delimiter && paren === 0 && bracket === 0 && brace === 0) {
			parts.push(source.slice(start, i));
			start = i + 1;
		}
		i++;
	}

	parts.push(source.slice(start));
	return parts;
}

/**
 * Find the first top-level `=` (excluding `=>`, `==`, `===`, `!=`, `<=`, `>=`) in a single parameter string.
 */
function findTopLevelEquals(source: string): number {
	let paren = 0;
	let bracket = 0;
	let brace = 0;
	let quote: string | null = null;
	let i = 0;

	while (i < source.length) {
		const ch = source[i];
		const next = source[i + 1];

		if (quote) {
			if (ch === '\\') {
				i += 2;
				continue;
			}
			if (ch === quote) {
				quote = null;
			}
			i++;
			continue;
		}

		if (ch === '\'' || ch === '"' || ch === '`') {
			quote = ch;
			i++;
			continue;
		}

		if (ch === '(') {
			paren++;
		} else if (ch === ')') {
			paren--;
		} else if (ch === '[') {
			bracket++;
		} else if (ch === ']') {
			bracket--;
		} else if (ch === '{') {
			brace++;
		} else if (ch === '}') {
			brace--;
		} else if (ch === '=' && paren === 0 && bracket === 0 && brace === 0 && next !== '>' && next !== '=') {
			return i;
		}
		i++;
	}

	return -1;
}
