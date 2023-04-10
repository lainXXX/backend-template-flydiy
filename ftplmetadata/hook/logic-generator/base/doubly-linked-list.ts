import {DoublyLinkedNode, defaultEquals, IEqualsFunction} from './linked-node';
import {LinkedList} from './linked-list';

export class DoublyLinkedList<T> extends LinkedList<T> {
    protected head?: DoublyLinkedNode<T> | undefined;
    protected tail?: DoublyLinkedNode<T> | undefined;

    constructor(protected equalsFn: IEqualsFunction<T> = defaultEquals) {
        super(equalsFn);
    }

    /**
     * @description: 向双向链表尾部添加一个元素
     * @param {T} element
     */
    public push(element: T): void {
        const node = new DoublyLinkedNode(element);

        if (this.head === undefined) {
            this.head = node;
            this.tail = node;
        } else {
            (this.tail as DoublyLinkedNode<T>).next = node;
            node.prev = this.tail;
            this.tail = node;
        }
        this.count++;
    }

    /**
     * @description: 在指定索引位置处插入元素
     * @param {T} element 待插入的元素
     * @param {number} index 插入位置索引
     * @return {boolean} 返回是否插入成功
     */
    public insert(element: T, index: number): boolean {
        if (index >= 0 && index <= this.count) {
            const node = new DoublyLinkedNode(element);

            if (index === 0) {
                if (this.head === undefined) {
                    this.head = node;
                    this.tail = node;
                } else {
                    (this.head as DoublyLinkedNode<T>).prev = node;
                    node.next = this.head;
                    this.head = node;
                }
            } else if (index === this.count) {
                node.prev = this.tail;
                (this.tail as DoublyLinkedNode<T>).next = node;
                this.tail = node;
            } else {
                const previous = this.getNodeAt(index - 1) as DoublyLinkedNode<T>;
                node.prev = previous;
                node.next = previous?.next;
                (previous.next as DoublyLinkedNode<T>).prev = node;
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
            let current = this.head;
            if (index === 0) {
                this.head = this.head?.next;
                if (this.count === 1) {
                    this.tail = undefined;
                } else {
                    (this.head as DoublyLinkedNode<T>).prev = undefined;
                }
            } else if (index === this.count - 1) {
                current = this.tail;
                this.tail = current?.prev;
                (this.tail as DoublyLinkedNode<T>).next = undefined;
            } else {
                current = this.getNodeAt(index);
                const previous = current?.prev as DoublyLinkedNode<T>;
                const next = current?.next as DoublyLinkedNode<T>;
                previous.next = next;
                next.prev = previous;
            }
            this.count--;
            return current?.data;
        }
        return undefined;
    }

    /**
     * @description: 获取链表的最后一个节点
     * @return {Node<T>}
     */
    public getTail(): DoublyLinkedNode<T> | undefined {
        return this.tail;
    }

    /**
     * @description: 清空链表
     */
    public clear(): void {
        super.clear();
        this.tail = undefined;
    }

    /**
     * @description: 从尾向头输出string
     * @return {string}
     */
    public inverseToString(): string {
        if (this.tail === undefined) {
            return '';
        }
        let res = `{this.tail.data}`;
        let previous = this.tail.prev;
        while (previous != null) {
            res = `{res}.${previous.data}`;
            previous = previous.prev;
        }
        return res;
    }
}
