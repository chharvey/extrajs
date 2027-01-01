/**
 * # extrajs
 * Javascript helpers for lazy people.
 * @module
 */

export {xjs_Array   as Array}   from './class/Array.class.ts';
export {xjs_BigInt  as BigInt}  from './class/BigInt.class.ts';
export {xjs_Date    as Date}    from './class/Date.class.ts';
export {xjs_Function as Function} from './class/Function.class.ts';
export {xjs_Map     as Map}     from './class/Map.class.ts';
export {xjs_Math    as Math}    from './class/Math.class.ts';
export {xjs_Number  as Number}  from './class/Number.class.ts';
export {xjs_Object  as Object}  from './class/Object.class.ts';
export {xjs_Promise as Promise} from './class/Promise.class.ts';
export {xjs_Set     as Set}     from './class/Set.class.ts';
export {xjs_String  as String}  from './class/String.class.ts';

export {NumericType} from './class/Number.class.ts';
export type {TemplateTag} from './class/String.class.ts';

export {IndexOutOfBoundsError} from './class/IndexOutOfBoundsError.class.ts';
export {NaNError} from './class/NaNError.class.ts';

export {
	type ReadonlyLinkedList,
	LinkedList,
} from './LinkedList.ts';
export {Stack} from './Stack.ts';
export {
	Queue,
	ReadableQueue,
	EditableQueue,
} from './Queue.ts';
export {Heap} from './Heap.ts';

export {EmptyStructureError} from './EmptyStructureError.ts';
