import * as assert from 'node:assert';
import {describe, it} from 'node:test';
import {xjs_Function} from '../src/class/Function.class.ts';

describe('xjs.Function', () => {
	describe('.parameters(fn)', () => {
		it('returns an empty array for zero-parameter functions', () => {
			assert.deepStrictEqual(xjs_Function.parameters(function () {}), []);
			assert.deepStrictEqual(xjs_Function.parameters(() => 1), []);
			assert.deepStrictEqual(xjs_Function.parameters(async () => 1), []);
		});

		it('parses regular parameters and defaults matching the documented example', () => {
			const tul = 'val';
			function fn(foo: unknown, bar = 'qux', sim = tul) {
				return `${foo} and ${bar} and ${sim} were passed`;
			}
			const result = xjs_Function.parameters(fn);
			assert.deepStrictEqual(result, [
				{name: 'foo', default: 'undefined'},
				{name: 'bar', default: '\'qux\''},
				{name: 'sim', default: 'tul'},
			]);
		});

		it('keeps empty string and null defaults as non-empty strings', () => {
			const fn = (a = '', b = null, c = undefined) => [a, b, c];
			const result = xjs_Function.parameters(fn);
			assert.strictEqual(result[0].name, 'a');
			assert.ok(result[0].default === '\'\'' || result[0].default === '""');
			assert.deepStrictEqual(result.slice(1), [
				{name: 'b', default: 'null'},
				{name: 'c', default: 'undefined'},
			]);
		});

		it('handles single-parameter arrow functions without parentheses', () => {
			// Construct via Function so TS/Node transforms do not add parens.
			const syncArrow = new Function('return x => x + 1')();
			const asyncArrow = new Function('return async item => item')();
			assert.deepStrictEqual(xjs_Function.parameters(syncArrow), [
				{name: 'x', default: 'undefined'},
			]);
			assert.deepStrictEqual(xjs_Function.parameters(asyncArrow), [
				{name: 'item', default: 'undefined'},
			]);
		});

		it('handles defaults with commas, parens, braces, quotes, and equals signs', () => {
			const fn = new Function(
				'return function (a, b = \'x,y=z\', c = Math.max(1, 2), d = {k: 1, m: 2}, e = (x = 1) => x) {}',
			)();
			assert.deepStrictEqual(xjs_Function.parameters(fn), [
				{name: 'a', default: 'undefined'},
				{name: 'b', default: '\'x,y=z\''},
				{name: 'c', default: 'Math.max(1, 2)'},
				{name: 'd', default: '{k: 1, m: 2}'},
				{name: 'e', default: '(x = 1) => x'},
			]);
		});

		it('handles destructured params, rest params, comments, and trailing commas', () => {
			const withRest = new Function(
				'return function ({a, b = 1} = {}, [c, d] = [1, 2], /* ignored */ ...rest) {}',
			)();
			assert.deepStrictEqual(xjs_Function.parameters(withRest), [
				{name: '{a, b = 1}', default: '{}'},
				{name: '[c, d]', default: '[1, 2]'},
				{name: '...rest', default: 'undefined'},
			]);

			const withTrailingComma = new Function(
				'return function (first, second = 2,) {}',
			)();
			assert.deepStrictEqual(xjs_Function.parameters(withTrailingComma), [
				{name: 'first', default: 'undefined'},
				{name: 'second', default: '2'},
			]);
		});

		it('handles inline comments inside parameter lists', () => {
			const fn = new Function(
				'return function (a /* , fake */, b = 10 // trailing\n) {}',
			)();
			assert.deepStrictEqual(xjs_Function.parameters(fn), [
				{name: 'a', default: 'undefined'},
				{name: 'b', default: '10'},
			]);
		});

		it('handles generator functions and class methods', () => {
			function* gen(start = 0, step = 1) {
				yield start + step;
			}
			class Demo {
				method(x: number, y = 2) {
					return x + y;
				}
			}
			assert.deepStrictEqual(xjs_Function.parameters(gen), [
				{name: 'start', default: '0'},
				{name: 'step', default: '1'},
			]);
			assert.deepStrictEqual(xjs_Function.parameters(Demo.prototype.method), [
				{name: 'x', default: 'undefined'},
				{name: 'y', default: '2'},
			]);
		});
	});
});
