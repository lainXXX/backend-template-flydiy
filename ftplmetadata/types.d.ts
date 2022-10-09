// @ts-ignore
/// <reference types="node" />

declare module "entities/page.entity" {
	export enum PAGE_TYPE {
		dir = "dir",
		page = "page",
		routeDir = "routeDir",
		route = "route",
		componentDir = "componentDir",
		component = "component",
		guardDir = "guardDir",
		guard = "guard",
		interceptorDir = "interceptorDir",
		interceptor = "interceptor"
	}
	/**
	 * @table 页面
	 * @author rabbit
	 */
	export class PageEntity<T> {
		pageID: string;
		projectID: string;
		pageName: string;
		pageDesc: string;
		pageType: PAGE_TYPE;
		parentPageID: string;
		pagePath: string;
		fullPath: string;
		author: string;
		enable: boolean;
		_content: string;
		get content(): T;
		set content(data: T);
	}
	export interface CustomEventInterface {
		name: string;
		parameters: Array<{
			hasQuestionToken: false;
			isReadonly: false;
			isRestParameter: false;
			name: string;
			type: string;
		}>;
	}
}
declare module "entities/base" {
	/**
	 * @table 基础
	 * @author rabbit
	 */
	export abstract class Base {
		author: string;
		createdDate: Date;
		lastModifiedBy: string;
		lastModifiedDate: Date;
	}
}
declare module "entities/project.entity" {
	import { Base } from "entities/base";
	/**
	 * @table 项目
	 * @author rabbit
	 */
	export class ProjectEntity extends Base {
		projectID: string;
		workspaceID: string;
		projectName: string;
		projectDesc: string;
		projectType: 0 | 1;
		projectSetting: {};
	}
}
declare module "entities/transformer/bool-bit-transformer" {
	// @ts-ignore
	import { ValueTransformer } from 'typeorm';
	export class BoolBitTransformer implements ValueTransformer {
		isTinyint: boolean;
		// @ts-ignore
		to(value: boolean | null): Buffer | number | null;
		// @ts-ignore
		from(value: Buffer | number): boolean | null;
	}
}
declare module "entities/resource.entity" {
	import { Base } from "entities/base";
	export const ASSET_PREFIX: string;
	export class ResourceEntity extends Base {
		resourceID: string;
		projectID: string;
		resourceName: string;
		path: string;
		content: string;
		isDirectory: boolean;
		isMedia: boolean;
		get isAsset(): boolean;
	}
}
declare module "entities/style.entity" {
	export class StyleEntity {
		styleID: string;
		projectID: string;
		styleName: string;
		styleDesc: string;
		stylePath: string;
		styleType: 'less' | 'lessVar';
		content: string;
		isDirectory: boolean;
	}
}
declare module "entities/workspace.entity" {
	/**
	 * @table 工作空间
	 * @author rabbit
	 */
	export class WorkspaceEntity {
		workspaceID: string;
		workspaceName: string;
		workspaceDesc: string;
	}
}
declare module "lib/web/error.service" {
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
declare module "lib/utils/string-utils" {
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
declare module "@flydiy/sandbox" {
	import 'reflect-metadata';
	import { PAGE_TYPE, PageEntity } from "entities/page.entity";
	import { ProjectEntity } from "entities/project.entity";
	import { ResourceEntity } from "entities/resource.entity";
	import { StyleEntity } from "entities/style.entity";
	import { WorkspaceEntity } from "entities/workspace.entity";
	import { StringUtils } from "lib/utils/string-utils";
	export class StorageSandbox {
		outputFile: Map<string, ResourceEntity>;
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
		addOutFile(path: string, resourceEntity: ResourceEntity): void;
	}
	export class FSSandbox {
		private _storage;
		constructor(_storage: StorageSandbox);
		addFn(name: string, fn: any): void;
		addAlias(path: string, data: any): void;
		getAlias(path: string): any;
		existsFtplEjs(path: string): boolean;
		getFtplEjs(path: string): string;
		writeFile(path: string, data: string | ResourceEntity): Promise<void>;
		writeFileSync(path: string, data: string): void;
		asset(resourceID: string): Promise<ResourceEntity>;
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
		render(content: string, data: any, option?: any): Promise<string>;
	}
	export interface IMetadata<PageContent> {
		workspace: WorkspaceEntity;
		project: ProjectEntity;
		pageList: Array<PageEntity<PageContent>>;
		styleList: StyleEntity[];
		appRouters: IAppRouters<PageContent>;
		_v2?: any;
	}
	export interface IAppRouters<PageContent> {
		components: Array<PageEntity<PageContent>>;
		routers: Array<IRouters<PageContent>>;
		pages: Array<PageEntity<PageContent>>;
		guard: Array<PageEntity<PageContent>>;
	}
	export interface IRouters<PageContent> {
		routePage: PageEntity<PageContent>;
		routers: Array<IRouters<PageContent>>;
		pages: Array<PageEntity<PageContent>>;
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
	export let MD: any;
	export let _alias: StorageSandbox['alias'];
	export let _fn: StorageSandbox['functions'];
	export { PageEntity, PAGE_TYPE, StyleEntity, ResourceEntity, WorkspaceEntity, ProjectEntity, };
}

// @ts-ignore
declare global {

	import { FSSandbox, PATHSandbox, EJSSandbox, StorageSandbox } from "@flydiy/sandbox";
	import { StringUtils } from "lib/utils/string-utils";

	// interface Window{
	// 	fs: FSSandbox;
	// 	util: StringUtils;
	// }

	const fs: FSSandbox;
	const util: StringUtils;
	const path: PATHSandbox;
	const ejs: EJSSandbox;
	const MD: any;
	const _alias: StorageSandbox['alias'];
	const _fn: StorageSandbox['functions'];

}
