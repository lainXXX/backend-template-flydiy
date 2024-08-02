declare module "util/string-util" {
    export class StringUtil {
        trim(input: string): string;

        trimEnd(input: string): string;

        trimStart(input: string): string;

        trimOrEmpty(input: string): string;

        substring(input: string, start: number, end?: number): string;

        slice(input: string, start?: number, end?: number): string;

        concat(input: string, ...strings: string[]): string;

        padStart(input: string, maxLength: number, fillString?: string): string;

        padEnd(input: string, maxLength: number, fillString?: string): string;

        repeat(input: string, count: number): string;

        toLowerCase(input: string): string;

        toUpperCase(input: string): string;

        capFirst(input: string): string;

        uncapFirst(input: string): string;

        swapCase(input: string): string;

        replace(input: string, searchValue: string | RegExp, replaceValue: string): string;

        toCamelCase(src: string, upperCaseFirstWord?: boolean, separator?: string): string;

        defaultIfNull(input: string, defaultStr: string): string;

        defaultIfBlank(input: string, defaultStr: string): string;

        defaultIfEmpty(input: string, defaultStr: string): string;

        reverse(input: string): string;

        removeWhitespace(input: string): string;

        removeSpecialCharacter(input: string): string;

        removeChinese(input: string): string;

        split(input: string, separator: string | RegExp, limit?: number): string[];

        isNull(input: string): boolean;

        isNotNull(input: string): boolean;

        isEmpty(input: string): boolean;

        isNotEmpty(input: string): boolean;

        isBlank(input: string): boolean;

        isNotBlank(input: string): boolean;

        startsWith(input: string, prefix: string): boolean;

        endsWith(input: string, suffix: string): boolean;

        contains(input: string, searchSeq: string): boolean;

        includes(input: string, searchString: string, position?: number): boolean;

        indexOf(input: string, searchString: string, position?: number): number;

        lastIndexOf(input: string, searchString: string, position?: number): number;

        equals(input1: string, input2: string): boolean;

        equalsIgnoreCase(input1: string, input2: string): boolean;

        isAlpha(input: string): boolean;

        isAlphaSpace(input: string): boolean;

        isAlphanumeric(input: string): boolean;

        isAlphanumericSpace(input: string): boolean;

        isNumeric(input: string): boolean;

        isDecimal(input: string): boolean;

        isNegativeDecimal(input: string): boolean;

        isPositiveDecimal(input: string): boolean;

        isInteger(input: string): boolean;

        isPositiveInteger(input: string): boolean;

        isNegativeInteger(input: string): boolean;

        isNumericSpace(input: string): boolean;

        isWhitespace(input: string): boolean;

        isAllLowerCase(input: string): boolean;

        isAllUpperCase(input: string): boolean;

        isSpecialCharacterAlphanumeric(input: string): boolean;

        isChinese(input: string): boolean;
    }
}
declare module "engine/bean/project.bean" {
    export class ProjectBean {
        /**
         * 项目ID（code）
         */
        projectID: string;
    }
}
declare module "engine/bean/ext-metadata.bean" {
    /**
     * 扩展的元数据
     */
    export class ExtMetadataBean {
        /**
         * 目前只有ddl是通过kernel传递过来的
         */
        ddl: string;
    }
}
declare module "engine/bean/i-metadata.interface" {
    import {ProjectBean} from "engine/bean/project.bean";
    import {ExtMetadataBean} from "engine/bean/ext-metadata.bean";

    export interface IMetadata {
        project: ProjectBean;
        ext: ExtMetadataBean;
    }
}
declare module "template-share/sandbox/datasource-sandbox" {
    /**
     * 数据源操作沙箱
     */
    export class DataSourceSandbox {
        query(query: string, parameters?: any[]): Promise<any>;
    }
}
declare module "engine/bean/resource.bean" {
    export const ASSET_PREFIX = "asset://";

    export class ResourceBean {
        /**
         * 资源ID
         */
        resourceID: string;
        /**
         * 项目ID
         */
        projectID: string;
        /**
         * 资源名称
         */
        resourceName: string;
        /**
         * 资源路径
         */
        path: string;
        /**
         * 内容
         */
        content: string;
        /**
         * 是否是目录
         */
        isDirectory: boolean;
        /**
         * 是否是媒体文件
         */
        isMedia: boolean;

        get isAsset(): boolean;
    }
}
declare module "template-share/sandbox/storage-sandbox" {
    import {ResourceBean} from "engine/bean/resource.bean";
    /**
     * .ftpl.ejs模版内容
     */
    export type FtplEjsMap = {
        [ejsFilename: string]: string;
    };

    /**
     * 存储沙箱
     */
    export class StorageSandbox {
        /**
         * 输出文件
         */
        outputFile: {
            [key: string]: ResourceBean;
        };
        /**
         * alias文件
         */
        alias: {
            [index: string]: string;
        };
        /**
         * 自定义函数
         */
        functions: {
            [index: string]: any;
        };
        /**
         * .ftpl.ejs模版内容
         */
        ftplEjs: FtplEjsMap;

        /**
         * 添加alias文件
         * @param path
         * @param data
         */
        addAlias(path: string, data: string): void;

        /**
         * 获取alias文件
         * @param path
         */
        getAlias(path: string): any;

        /**
         * 添加自定义函数
         * @param name
         * @param fn
         */
        addFn(name: string, fn: any): void;

        /**
         * 添加.ftpl.ejs模版内容
         * @param path
         * @param data
         */
        addFtplEjs(path: string, data: string): void;

        /**
         * 获取.ftpl.ejs模版内容
         * @param path
         */
        getFtplEjs(path: string): string;

        /**
         * 添加输出文件
         * @param path
         * @param resourceEntity
         */
        addOutFile(path: string, resourceEntity: ResourceBean): void;

        /**
         * 判断输出文件是否已经存在
         * @param templatePath
         */
        containsFile(templatePath: string): boolean;
    }
}
declare module "util/engine-logger" {
    export class EngineLogger {
        static debug(message: string, ...optionalParams: any[]): void;

        static info(message: string, ...optionalParams: any[]): void;

        static warn(message: string, ...optionalParams: any[]): void;

        static error(message: string, ...optionalParams: any[]): void;
    }
}
declare module "template-share/sandbox/ejs-sandbox" {
    import {StorageSandbox} from "template-share/sandbox/storage-sandbox";

    /**
     * ejs操作沙箱
     */
    export class EJSSandbox {
        private _storage;

        constructor(_storage: StorageSandbox);

        /**
         * 自定义渲染.ftpl.ejs文件，path为.ftpl.ejs文件路径，以/开头的绝对路径，data为模版中用到的变量
         * @param ejsPath
         * @param data
         * @param option
         */
        renderFtplEjs(ejsPath: string, data: any, option?: any): Promise<string>;

        /**
         * 自定义渲染，content为模版内容，data为模版中用到的变量
         * @param content
         * @param data
         * @param option
         * @param errorMsg
         */
        render(content: string, data: any, option?: any, errorMsg?: any): Promise<string>;
    }
}
declare module "template-share/sandbox/fs-sandbox" {
    import {StorageSandbox} from "template-share/sandbox/storage-sandbox";
    import {ResourceBean} from "engine/bean/resource.bean";

    /**
     * 文件操作沙箱
     */
    export class FSSandbox {
        private _storage;

        constructor(_storage: StorageSandbox);

        /**
         * 添加自定义函数，一般在hook钩子pre函数使用，可以在其他的模版处理器和ejs模版中通过 _fn.xxx() 进行方法调用
         * @deprecated 已经过期，新的模板不再使用，但是为了兼容老的模板，暂时保留
         * @param name
         * @param fn
         * @deprecated
         */
        addFn(name: string, fn: any): void;

        /**
         * 添加自定义变量，一般在hook钩子pre函数使用，可以在其他的模版处理器和ejs模版中通过 _alias.xxx 获取该变量
         * @param path
         * @param data
         */
        addAlias(path: string, data: any): void;

        /**
         * @deprecated 已经过期，新的模板不再使用，但是为了兼容老的模板，暂时保留
         * @param path
         * @deprecated
         */
        getAlias(path: string): any;

        /**
         * 判断是否存在 .ftpl.ejs模版，以/开头的绝对路径
         * @param path
         */
        existsFtplEjs(path: string): boolean;

        /**
         * 获取 .ftpl.ejs模版，以/开头的绝对路径
         * @param path
         */
        getFtplEjs(path: string): string;

        /**
         * 写入文件
         * @param path
         * @param data
         */
        writeFile(path: string, data: string | ResourceBean): Promise<void>;

        /**
         * 设置要写入的文件内容为附件，会直接从附件中心下载附件
         * @param resourceID
         */
        asset(resourceID: string): Promise<ResourceBean>;

        /**
         * 判断文件是否已经存在
         * @param templatePath
         */
        containsFile(templatePath: string): boolean;
    }
}
declare module "template-share/sandbox/path-sandbox" {
    /**
     * 路径操作沙箱
     */
    export class PATHSandbox {
        dirname(p: string): string;

        basename(p: string): string;

        extname(p: string): string;

        join(...paths: string[]): string;

        relative(from: string, to: string): string;
    }
}
declare module "template-share/sandbox/index" {
    export * from "template-share/sandbox/datasource-sandbox";
    export * from "template-share/sandbox/ejs-sandbox";
    export * from "template-share/sandbox/fs-sandbox";
    export * from "template-share/sandbox/path-sandbox";
    export * from "template-share/sandbox/storage-sandbox";
}
declare module "@flydiy/sandbox" {
    /**
     * 主要用于生成types.d.ts给模板用于代码提示，详细查看
     *
     * <pre>
     * 1、生成.d.ts文件
     *      tsc -d src/template-share/sandbox/flydiy-sandbox.ts -emitDeclarationOnly --out src/template-share/sandbox/flydiy-sandbox.js
     * 2、生成 flydiy-sandbox.d.ts文件后（上面命令报错一般也会生成）， 修改 declare module "template-share/sandbox/flydiy-sandbox" -》declare module "@flydiy/sandbox"
     * 3、将上面内容拷贝到模版中的types.d.ts即可
     *
     *
     * #### .ejs代码提示，在上面的types.d.ts文件末尾增加如下内容
     *
     * // @ts-ignore
     * declare global {
     *
     * import {FSSandbox, PATHSandbox, EJSSandbox} from "@flydiy/sandbox";
     * import {StringUtil} from "util/string-util";
     *
     *   const fs: FSSandbox;
     *   const util: StringUtil;
     *   const path: PATHSandbox;
     *   const ejs: EJSSandbox;
     *   const MD: any;
     * }
     * </pre>
     */
    import {StringUtil} from "util/string-util";
    import {IMetadata} from "engine/bean/i-metadata.interface";
    import {DataSourceSandbox, EJSSandbox, FSSandbox, PATHSandbox, StorageSandbox} from "template-share/sandbox/index";
    import {ProjectBean} from "engine/bean/project.bean";
    import {ResourceBean} from "engine/bean/resource.bean";
    export const metadata: IMetadata;
    export let fs: FSSandbox;
    export let path: PATHSandbox;
    export let ejs: EJSSandbox;
    export let util: StringUtil;
    export let dataSource: DataSourceSandbox;
    export let MD: any;
    export let _alias: StorageSandbox['alias'];
    export let _fn: StorageSandbox['functions'];
    export {ResourceBean, ProjectBean};
    export * from "template-share/sandbox/index";
}

// @ts-ignore
declare global {

    import {FSSandbox, PATHSandbox, EJSSandbox} from "@flydiy/sandbox";
    import {StringUtil} from "util/string-util";

    // interface Window{
    // 	fs: FSSandbox;
    // 	util: StringUtils;
    // }

    const fs: FSSandbox;
    const util: StringUtil;
    const path: PATHSandbox;
    const ejs: EJSSandbox;
    const MD: any;
}
