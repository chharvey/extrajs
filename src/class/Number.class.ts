import * as assert from 'node:assert';

import {NaNError} from './NaNError.class.ts';
import {xjs_Object} from './Object.class.ts';


export enum NumericType {
	/** The number is divisible by 1 (`num % 1 === 0`). */
	INTEGER,
	/** The number is a non-negative integer (either positive or 0). */
	NATURAL,
	/** The number is a positive integer. */
	WHOLE,
	/** The number is not an integer. */
	FLOAT,
	/** The number is strictly greater than 0. */
	POSITIVE,
	/** The number is strictly less than 0. */
	NEGATIVE,
	/** The number is less than or equal to 0. */
	NONPOSITIVE,
	/** The number is greater than or equal to 0. */
	NONNEGATIVE,
	/** The number is not equal to 0. */
	NONZERO,
	/** The number is not equal to `Infinity` or `-Infinity`. */
	FINITE,
	/** The number is equal to `Infinity` or `-Infinity`. */
	INFINITE,
}

/**
 * Additional static members for the native Number class.
 *
 * Does not extend the native Number class.
 */
export class xjs_Number {
	/**
	 * An immutable RegExp instance, representing a string in Number format.
	 */
	public static readonly REGEXP: Readonly<RegExp> = /^-?(?:\d+(?:\.\d+)?|\.\d+)$/;

	/**
	 * Verify the type of number given, throwing if it does not match.
	 *
	 * Given a number and a “type”, test to see if the argument is of that type.
	 * Mainly used for parameter validation, when the type `number` is not specific enough.
	 * The acceptable “types”, which are not mutually exclusive, are members of {@link NumericType}.
	 * If no type is given, this method just asserts the number is not `NaN`.
	 *
	 * If the argument matches the described type, this method returns `void` instead of `true`.
	 * If the argument does not match, this method throws an error instead of returning `false`.
	 * This pattern is helpful where an error message is more descriptive than a boolean.
	 *
	 * @param   num the argument to test
	 * @param   type one of the enum members listed above
	 * @throws  {AssertionError} if the argument does not match the described type
	 * @throws  {NaNError} if the argument is `NaN`
	 */
	public static assertType(num: number, type?: NumericType): void {
		if (Number.isNaN(num)) {
			throw new NaNError();
		}
		if (type === void 0) {
			return;
		}
		return new Map<NumericType, (n: number) => void>([
			[NumericType.INTEGER,     (n) => assert.ok(Number.isInteger(n),           `${ n } must be an integer.`)],
			[NumericType.NATURAL,     (n) => assert.ok(Number.isInteger(n) && 0 <= n, `${ n } must be a non-negative integer.`)],
			[NumericType.WHOLE,       (n) => assert.ok(Number.isInteger(n) && 0 <  n, `${ n } must be a positive integer.`)],
			[NumericType.FLOAT,       (n) => assert.ok(!Number.isInteger(n),          `${ n } must not be an integer.`)],
			[NumericType.POSITIVE,    (n) => assert.ok(0 < n,                         `${ n } must be a positive number.`)],
			[NumericType.NEGATIVE,    (n) => assert.ok(n < 0,                         `${ n } must be a negative number.`)],
			[NumericType.NONPOSITIVE, (n) => assert.ok(n <= 0,                        `${ n } must not be a positive number.`)],
			[NumericType.NONNEGATIVE, (n) => assert.ok(0 <= n,                        `${ n } must not be a negative number.`)],
			[NumericType.NONZERO,     (n) => assert.ok(n !== 0,                       `${ n } must not be zero.`)],
			[NumericType.FINITE,      (n) => assert.ok(Number.isFinite(n),            `${ n } must be a finite number.`)],
			[NumericType.INFINITE,    (n) => assert.ok(!Number.isFinite(n),           `${ n } must be an infinite number.`)],
		]).get(type) !(num);
	}

	/**
	 * @deprecated use {@link xjs_Number.assertType}
	 * Specify the type of number given.
	 *
	 * If the number is finite, return one of the following strings:
	 *
	 * - `'integer'` : the number is an integer, that is, `num % 1 === 0`
	 * - `'float'`   : the number is not an integer
	 *
	 * Else, throw a `RangeError` (the argument is of the correct type but does not qualify).
	 * @param   num the given number
	 * @returns one of the strings described above
	 * @throws  {RangeError} if the given arguemnt was not a finite number
	 */
	public static typeOf(num: number): 'integer' | 'float' {
		console.warn('`xjs.Number.typeOf` is DEPRECATED: use `xjs.Number.assertType` instead.');
		if (['NaN', 'infinite'].includes(xjs_Object.typeOf(num))) {
			throw new RangeError('Argument must be a finite number.');
		}
		return (Number.isInteger(num)) ? 'integer' : 'float';
	}


	private constructor() {}
}
