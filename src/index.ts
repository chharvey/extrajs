/**
 * # extrajs
 * Javascript helpers for lazy people.
 * @module
 */

export {xjs_Array   as Array}   from './class/Array.class.js';
export {xjs_BigInt  as BigInt}  from './class/BigInt.class.js';
export {xjs_Date    as Date}    from './class/Date.class.js';
export {xjs_Map     as Map}     from './class/Map.class.js';
export {xjs_Math    as Math}    from './class/Math.class.js';
export {xjs_Number  as Number}  from './class/Number.class.js';
export {xjs_Object  as Object}  from './class/Object.class.js';
export {xjs_Promise as Promise} from './class/Promise.class.js';
export {xjs_Set     as Set}     from './class/Set.class.js';
export {xjs_String  as String}  from './class/String.class.js';

export {NumericType} from './class/Number.class.js';
export type {TemplateTag} from './class/String.class.js';

export {IndexOutOfBoundsError} from './class/IndexOutOfBoundsError.class.js';
export {NaNError} from './class/NaNError.class.js';

export {
	type ReadonlyLinkedList,
	LinkedList,
} from './LinkedList.js';
export {Stack} from './Stack.js';
export {
	Queue,
	ReadableQueue,
	EditableQueue,
} from './Queue.js';
export {Heap} from './Heap.js';

export {EmptyStructureError} from './EmptyStructureError.js';
