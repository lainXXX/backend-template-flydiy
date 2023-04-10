import {LinkedNode, defaultEquals, IEqualsFunction} from './linked-node';

export class LinkedList<T> {
    protected count = 0;
    protected head?: LinkedNode<T>;

    constructor(protected equalsFn: IEqualsFunction<T> = defaultEquals) {
    }

    /**
     * @description: 向链表尾部添加一个元素
     * @param {T} element
     */
    public push(element: T): void {
        const node = new LinkedNode(element);
        let current: LinkedNode<T>;
        if (this.head == null) {
            this.head = node;
        } else {
            // 找到最后一个元素，在它之后添加
            current = this.getNodeAt(this.size() - 1) as LinkedNode<T>;
            current.next = node;
        }
        this.count++;
    }

    /**
     * @description: 获取指定索引处的节点
     * @param {number} index 索引
     * @return {Node<T>} 返回指定索引处的node
     */
    public getNodeAt(index: number): LinkedNode<T> | undefined {
        if (index >= 0 && index < this.count) {
            let node: LinkedNode<T> = this.head as LinkedNode<T>;

            for (let i = 0; i < index; i++) {
                node = node.next as LinkedNode<T>;
            }
            return node;
        }
        return undefined;
    }

    /**
     * @description: 获取指定索引处的元素
     * @param {number} index 索引
     * @return {T} 返回指定索引处的元素
     */
    public getElementAt(index: number): T | undefined {
        return this.getNodeAt(index)?.data;
    }

    /**
     * @description: 在指定索引位置处插入元素
     * @param {T} element 待插入的元素
     * @param {number} index 插入位置索引
     * @return {boolean} 返回是否插入成功
     */
    public insert(element: T, index: number): boolean {
        if (index >= 0 && index <= this.count) {
            const node = new LinkedNode<T>(element);
            if (index === 0) {
                const current = this.head as LinkedNode<T>;
                node.next = current;
                this.head = node;
            } else {
                const previous = this.getNodeAt(index - 1) as LinkedNode<T>;
                node.next = previous.next;
                previous.next = node;
            }
            this.count++;
            return true;
        }
        return false;
    }

    /**
     * @description: 移除指定索引位置处的元素
     * @param {number} index 索引
     * @return {T} 返回移除掉的元素
     */
    public removeAt(index: number): T | undefined {
        if (index >= 0 && index < this.count) {
            let current = this.head as LinkedNode<T>;
            if (index === 0) {
                this.head = current.next;
            } else {
                const previous = this.getNodeAt(index - 1) as LinkedNode<T>;
                current = previous.next as LinkedNode<T>;
                previous.next = previous.next?.next;
            }
            this.count--;
            return current.data;
        }
        return undefined;
    }

    /**
     * @description: 移除指定元素
     * @param {T} element 待移除的元素
     * @return {T} element 返回移除的元素
     */
    public remove(element: T): T | undefined {
        const index = this.indexOf(element);
        return this.removeAt(index);
    }

    /**
     * @description: 返回指定元素的索引（只返回从前面数第一个相等的）
     * @param {T} element 元素
     * @return {number} index 索引
     */
    public indexOf(element: T): number {
        let current = this.head as LinkedNode<T>;
        for (let i = 0; i < this.count; i++) {
            if (this.equalsFn(element, current.data)) {
                return i;
            }
            current = current.next as LinkedNode<T>;
        }
        return -1;
    }

    /**
     * @description: 返回链表是否为空
     * @return {boolean}
     */
    public isEmpty(): boolean {
        return this.size() === 0;
    }

    /**
     * @description: 返回链表的元素数目
     * @return {number}
     */
    public size(): number {
        return this.count;
    }

    /**
     * @description: 获取链表的第一个节点
     * @return {Node<T>}
     */
    public getHead(): LinkedNode<T> | undefined {
        return this.head;
    }

    /**
     * @description: 清空链表
     */
    public clear(): void {
        this.head = undefined;
        this.count = 0;
    }
}
