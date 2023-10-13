import {DataSourceSandbox} from "@flydiy/sandbox";


/**
 * 处理器类型
 * DatabaseMetadataHandler：数据库元数据处理器
 * MainHandler：主处理器
 * MainIteratorHandler：主迭代处理器
 * MainIteratorItemHandler：主迭代项处理器
 *
 */
export type HandlerType = "DatabaseMetadataHandler" | "MainHandler" | "MainIteratorHandler" | "MainIteratorItemHandler";
/**
 * 处理器输出
 */
export type OutType = { [key: string]: any };

/**
 * 处理器接口
 */
export interface IHandler {
    /**
     * 处理器类型
     */
    type: HandlerType;
    /**
     * 处理器输出
     */
    out: OutType;

    /**
     * 初始化，此处可使用MD用来获取元数据
     * @param MD
     */
    init(MD: any): void;

    /**
     * 执行处理器
     */
    action(): Promise<void>;

}

/**
 * 数据库元数据处理器
 */
export abstract class DatabaseMetadataHandler implements IHandler {

    /**
     * 数据源，用于获取数据库元数据
     */
    ds: DataSourceSandbox = undefined;
    /**
     * 处理器类型，数据库元数据处理器
     */
    readonly type: HandlerType = "DatabaseMetadataHandler"

    /**
     * 处理器输出
     */
    abstract out: OutType;

    /**
     * 初始化，此处可使用MD用来获取元数据
     * @param MD
     */
    abstract init(MD: any): void;

    /**
     * 执行处理器
     */
    abstract action(): Promise<void>;

}

/**
 * 主处理器
 */
export abstract class MainHandler implements IHandler {

    /**
     * 处理器类型，主处理器
     */
    readonly type: HandlerType = "MainHandler";
    /**
     * 处理器输出
     */
    out: OutType = {};

    /**
     * 初始化，此处可使用MD用来获取元数据
     * @param MD
     */
    abstract init(MD: any): void;

    /**
     * 执行处理器
     */
    abstract action(): Promise<void>;

    /**
     * 是否可缓存，默认为true
     */
    cacheable: boolean = true;
}

/**
 * 主迭代处理器
 */
export abstract class MainIteratorHandler<T, E, O> implements IHandler {

    /**
     * 处理器类型，主迭代处理器
     */
    readonly type: HandlerType = "MainIteratorHandler";

    /**
     * 为子任务准备数据
     */
    abstract prepare(): Iterator<T, E, O>;

    /**
     * 处理器输出
     */
    out: OutType = {};

    /**
     * 初始化，此处可使用MD用来获取元数据
     * @param MD
     */
    abstract init(MD: any): void;

    /**
     * 执行处理器
     */
    action(): Promise<void> {
        return Promise.resolve();
    }

    /**
     * 是否可缓存，默认为true
     */
    cacheable: boolean = true;

}

/**
 * 主迭代项处理器
 */
export abstract class MainIteratorItemHandler<T, E, O> {

    /**
     * 处理器类型，主迭代项处理器
     */
    readonly type: HandlerType = "MainIteratorItemHandler";

    /**
     * 执行任务
     * @param current 当前迭代项
     * @param ext 当前迭代项的扩展数据
     * @param options 为子任务准备的options数据
     */
    abstract action(current: T, ext: E, options: O): Promise<OutType>;

    /**
     * 是否可缓存，默认为true
     */
    cacheable: boolean = true;
}

/**
 * 迭代器项
 */
export class IteratorItem<T, E> {
    /**
     * 迭代器项
     * @param iterator 迭代器项
     * @param ext 迭代器项的扩展数据
     */
    constructor(public iterator: T, public ext: E = {} as E) {
    }
}

/**
 * 迭代器
 */
export class Iterator<T, E, O> {
    /**
     * 迭代器
     * @param iteratorItem 迭代器项
     * @param options 为子任务准备的options数据
     */
    constructor(public iteratorItem: IteratorItem<T, E>[], public options: O) {
    }
}
