import {DataSourceSandbox} from "@flydiy/sandbox";


export type HandlerType = "DatabaseMetadataHandler" | "MainHandler" | "MainIteratorHandler" | "MainIteratorItemHandler";
export type OutType = {[key:string]:any};

export interface IHandler{
    type: HandlerType;
    out:OutType;
    init(MD:any):void;
    action():Promise<void>;
}

export abstract class DatabaseMetadataHandler implements IHandler {

    ds: DataSourceSandbox = undefined;
    readonly type:HandlerType = "DatabaseMetadataHandler"
    abstract out: OutType;
    abstract init(MD: any): void;
    abstract action(): Promise<void>;

}

export abstract class MainHandler implements IHandler {

    readonly type:HandlerType = "MainHandler";
    out: OutType = {};
    abstract init(MD: any): void;
    abstract action(): Promise<void>;
}


export abstract class MainIteratorHandler<T, E, O> implements  IHandler {

    readonly type:HandlerType = "MainIteratorHandler";
    abstract prepare(): Iterator<T, E, O>;
    out: OutType = {};
    abstract init(MD: any): void;
    action(): Promise<void>{
        return Promise.resolve();
    }

}

export abstract class MainIteratorItemHandler<T, E, O>  {

    readonly type:HandlerType = "MainIteratorItemHandler";
    abstract action(current: T, ext: E, options: O):Promise<OutType>;
}


export class IteratorItem<T, E> {
    constructor(public iterator: T, public ext: E = {} as E) {
    }
}

export class Iterator<T, E, O> {
    constructor(public iteratorItem: IteratorItem<T, E>[], public options: O) {
    }
}



// class Property {
//
//     private constructor(private action: () => any) {
//     }
//
//     public static set(action: () => any) {
//         return new Property(action)
//     }
//
//     public static setObject(outputObj): { [key: string]: Property } {
//         let obj = {}
//         for (let key in outputObj) {
//             obj[key] = Property.set(() => outputObj[key])
//         }
//         return obj;
//     }
// }



