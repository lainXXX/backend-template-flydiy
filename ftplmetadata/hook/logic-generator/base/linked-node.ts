// 规定了自定义相等比较函数的类型
export type IEqualsFunction<T> = (a: T, b: T) => boolean;

/**
 * @description: 默认的相等比较函数，三等比较
 * @param {T} a
 * @param {T} b
 * @return {boolean} 返回a、b是否相等
 */
export function defaultEquals<T>(a: T, b: T): boolean {
    return a === b;
}

export class LinkedNode<T> {
    constructor(public data: T, public next?: LinkedNode<T>) {
    }
}

export class DoublyLinkedNode<T> extends LinkedNode<T> {
    constructor(
        public data: T,
        public next?: DoublyLinkedNode<T>,
        public prev?: DoublyLinkedNode<T>,
    ) {
        super(data, next);
    }
}
