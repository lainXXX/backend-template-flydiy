declare module "render/bean/project.bean" {
    export class ProjectBean {
        /**
         * 应用ID（code）
         */
        workID: string;
        /**
         * 项目ID（code）
         */
        projectID: string;
        /**
         * 项目名称
         */
        projectName: string;
        /**
         * 项目设置
         */
        projectSetting: any;
    }
}
declare module "render/bean/resource.bean" {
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
declare module "render/lib/web/error.service" {
    export class ErrorService extends Error {
        status: number;
        code: string;

        constructor(message: any);

        static RuntimeError(code: any): ErrorService;

        static RuntimeErrorIdIsNull(): ErrorService;

        static RuntimeErrorNotFind(): ErrorService;

        setContext(ctx: any): any;

        setMessage(message: any): this;

        setStatus(status: any): this;
    }
}
declare module "render/lib/utils/string-utils" {
    export class StringUtils {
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
declare module "util/engine-logger" {
    export class EngineLogger {
        static debug(message: string, ...optionalParams: any[]): void;

        static info(message: string, ...optionalParams: any[]): void;

        static warn(message: string, ...optionalParams: any[]): void;

        static error(message: string, ...optionalParams: any[]): void;
    }
}
declare module "@flydiy/sandbox" {
    import 'reflect-metadata';
    import {ProjectBean} from "render/bean/project.bean";
    import {ResourceBean} from "render/bean/resource.bean";
    import {StringUtils} from "render/lib/utils/string-utils";

    export class DataSourceSandbox {
        query<T = any>(query: string, parameters?: any[]): Promise<T>;
    }

    export class StorageSandbox {
        outputFile: Map<string, ResourceBean>;
        alias: {
            [index: string]: string;
        };
        functions: {
            [index: string]: any;
        };
        ftplEjs: Map<string, string>;

        addAlias(path: string, data: string): void;

        getAlias(path: string): any;

        addFn(name: string, fn: any): void;

        addFtplEjs(path: string, data: string): void;

        getFtplEjs(path: string): string;

        addOutFile(path: string, resourceEntity: ResourceBean): void;
    }

    export class FSSandbox {
        private _storage;

        constructor(_storage: StorageSandbox);

        addFn(name: string, fn: any): void;

        addAlias(path: string, data: any): void;

        getAlias(path: string): any;

        existsFtplEjs(path: string): boolean;

        getFtplEjs(path: string): string;

        writeFile(path: string, data: string | ResourceBean): Promise<void>;

        writeFileSync(path: string, data: string): void;

        asset(resourceID: string): Promise<ResourceBean>;
    }

    export class PATHSandbox {
        dirname(p: string): string;

        basename(p: string): string;

        extname(p: string): string;

        join(...paths: string[]): string;

        relative(from: string, to: string): string;
    }

    export class EJSSandbox {
        private _storage;

        constructor(_storage: StorageSandbox);

        renderFtplEjs(ejsPath: string, data: any, option?: any): Promise<string>;

        render(content: string, data: any, option?: any, errorMsg?: any): Promise<string>;
    }

    export interface IMetadata<PageContent> {
        project: ProjectBean;
        _v2?: any;
    }

    export interface IEnv {
        sysConfig: {
            idmRealm: string;
            flowHost: string;
            webideHost: string;
            npm_registry_url: string;
            oauth_url: string;
            ingressHost: string;
            setHostConfigs: string;
            client_id: string;
            idmHost: string;
            attachmentPrefix: string;
            offlineStr: string;
            appname: string;
            dockerNamespace: string;
            ingressProtocol: string;
            permissionHost: string;
            client_secret: string;
            gitBranch: string;
            attachmentPrefixServiceID: string;
            frontInstallOffline: boolean;
            ingressPort: string;
            registry_url: string;
            gateway_url: string;
            nfsNamespace: string;
            serverInstallOffline: boolean;
            npm_sass_binary_site_url: string;
            dockerUrl: string;
            registry_url1: string;
            dockerDevNamespace: string;
            namespace: string;
            apptoken: string;
            projectName: string;
        };
        configMap: {
            [index: string]: string;
        };
    }

    export const env: IEnv;
    export const metadata: IMetadata<any>;
    export let fs: FSSandbox;
    export let path: PATHSandbox;
    export let ejs: EJSSandbox;
    export let util: StringUtils;
    export let dataSource: DataSourceSandbox;
    export let MD: any;
    export let _alias: StorageSandbox['alias'];
    export let _fn: StorageSandbox['functions'];
    export {ResourceBean, ProjectBean};
}
