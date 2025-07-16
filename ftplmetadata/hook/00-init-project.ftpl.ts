import {
    BaseDependence_6_0,
    Component_6_0,
    ComponentType,
    ExclusionsDependencie_6_0,
    PermissionConfig_6_0,
    ProjectInfo_6_0,
    SecurityConfig_6_0,
    TemplateConfig_6_0
} from "./entity/6.0/project-6.0";
import {BasicConfig, Component, LowCodeConfig, Project} from "./entity/project";
import {MainHandler} from "../handler.interface";
import * as crypto from 'crypto';


export function register() {
    return new InitProject();
}

// 固定盐值，必须与 Java 代码一致
const salt = "skdSfuew#sdfj@sqwasd*o2131";

// 字符集常量（与 Java 一致）
const UPPER_CASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER_CASE = "abcdefghijklmnopqrstuvwxyz";
const DIGITS = "0123456789";
const SPECIALS = "@<!";

/**
 * 实现 Java 的 String.hashCode() 方法
 * @param str 输入字符串
 * @returns 与 Java String.hashCode() 一致的 hash 值（可能为负）
 */
function hashCode(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = (31 * hash + str.charCodeAt(i)) | 0; // 保持与 Java int 一致（32位有符号整数）
    }
    return hash;
}

/**
 * 模拟 Java 的 dbPasswordConvert(String str) 方法
 * 生成一个基于 hash 的复杂密码，截取前16位
 * @param str 原始用户名（或其他标识）
 * @returns 加密后的密码字符串（16位，非字母数字将替换为 `#`）
 */
function dbPasswordConvert(str: string): string {
    const hashInput = salt + hashCode(str);
    const hash = crypto.createHash('sha256').update(hashInput, 'utf8').digest();
    const base64 = hash.toString('base64');
    const basePwd = base64.replace(/[^a-zA-Z0-9]/g, '#').substring(0, 16);

    // 构造前缀：大写 + 小写 + 数字 + 特殊字符
    const upper = UPPER_CASE.charAt(hash[0] % UPPER_CASE.length);
    const lower = LOWER_CASE.charAt(hash[1] % LOWER_CASE.length);
    const digit = DIGITS.charAt(hash[2] % DIGITS.length);
    const special = SPECIALS.charAt(hash[3] % SPECIALS.length);

    const prefix = `${upper}${lower}${digit}${special}`;

    return prefix + basePwd;
}

export class InitProject extends MainHandler {


    in: {
        projectId: string,
        workId: string,
        basicConfigs: BasicConfig[],
        work: any,
        project: Project,
        component70s: Component[],
        lowcodeConfigs: LowCodeConfig[],
    }

    out = {
        projectInfo: undefined,
        permissionConfig: undefined,
        depCiConfigUrl: undefined,
        projectProperties: undefined,
        templateConfig: undefined,
        securityConfig: undefined

    };

    init(MD: any) {
        this.in = {
            projectId: MD.projectId as string,
            workId: MD.project[0].workId as string,
            basicConfigs: MD.basicConfigs as BasicConfig[],
            work: MD.work[0],
            project: MD.project[0] as Project,
            component70s: MD.components as Component[],
            lowcodeConfigs: MD.lowcodeConfigs as LowCodeConfig[],
        }
    }


    async action() {

        // await queryProject();
        // await queryModel();
        // await queryLogic();
        // await querySql();

        const work: any = this.in.work;
        const project: Project = this.in.project;
        const component70s: Component[] = this.in.component70s;
        const lowcodeConfigs: LowCodeConfig[] = this.in.lowcodeConfigs;

        // if (project.templateCode === 'server-runtime') {
        //     await queryRunner();
        // }

        const properties: Map<string, string> = new Map();
        for (const lowcodeConfig of lowcodeConfigs) {
            properties.set(lowcodeConfig.k, lowcodeConfig.v);
        }

        const basicConfigs: BasicConfig[] = this.in.basicConfigs;
        const basicConfigMap: Map<string, string> = new Map();
        for (const basicConfig of basicConfigs) {
            basicConfigMap.set(basicConfig.k, basicConfig.v);
        }

        const projectInfo = new ProjectInfo_6_0();
        projectInfo.id = project.id;
        projectInfo.creator = project.createdBy;
        projectInfo.projectType = project.type;
        projectInfo.javaVersion = basicConfigMap.get("javaVersion") ? basicConfigMap.get("javaVersion") : '8';
        projectInfo.basePackage = basicConfigMap.get("basePackage") ? basicConfigMap.get("basePackage") : 'com.flydiy.example';
        projectInfo.moduleName = project.code;
        projectInfo.projectType = basicConfigMap.get("projectType") ? basicConfigMap.get("projectType") : 'maven';
        projectInfo.appCode = work.code;
        projectInfo.packageType = basicConfigMap.get("packaging") ? basicConfigMap.get("packaging") : 'jar';
        projectInfo.databaseType = basicConfigMap.get("databaseType") ? basicConfigMap.get("databaseType").toUpperCase() : 'MYSQL';
        projectInfo.groupName = basicConfigMap.get("groupId") ? basicConfigMap.get("groupId").toLowerCase() : 'com.flydiy';
        projectInfo.tableClassNamePrefix = basicConfigMap.get("tableClassNamePrefix") ? basicConfigMap.get("tableClassNamePrefix") : '';
        projectInfo.tableRelationClassNamePrefix = basicConfigMap.get("tableRelationClassNamePrefix") ? basicConfigMap.get("tableRelationClassNamePrefix") : '';
        projectInfo.logicClassNamePrefix = basicConfigMap.get("logicClassNamePrefix") ? basicConfigMap.get("logicClassNamePrefix") : '';

        projectInfo.dbAccount = project.code;
        projectInfo.workId = project.workId;
        projectInfo.isSyncDict = true;
        const reg = new RegExp('-', 'g');
        projectInfo.dbPassword = dbPasswordConvert(projectInfo.dbAccount.replace(reg, '_') + 'dev');
        if (project.templateCode === 'server-runtime' || project.templateCode === 'server-runtime-mda'
            || project.templateCode === 'server-monolithic-mda' || project.templateCode === 'server-dubbo-mda') {
            if (project.templateCode === 'server-monolithic-mda' || project.isMonolithic) {
                projectInfo.isMonolithic = true;
            }
            if (project.templateCode === 'server-dubbo-mda' || project.isDubbo) {
                projectInfo.isDubbo = true;
            }
            projectInfo.templateCode = 'server-runtime';
        } else {
            projectInfo.templateCode = project.templateCode;
        }
        projectInfo.frameworkVersion = project.frameworkVersion;
        projectInfo.parentFrameworkVersion = project.parentFrameworkVersion;
        projectInfo.modelVersionType = project.modelVersionType;
        projectInfo.isThird = project.isThird

        const baseDependence = new BaseDependence_6_0();
        baseDependence.shaId = project.sha;
        baseDependence.tagId = project.tag;
        baseDependence.displayName = project.description;
        baseDependence.ownedProject = project.description;
        baseDependence.name = project.templateName;
        baseDependence.id = project.templateId;

        const components: { [key in ComponentType]?: Component_6_0[] } = {};
        const components60: Component_6_0[] = [];
        for (const component70 of component70s) {
            if (component70 != undefined && component70 != null) {
                const component60 = new Component_6_0();
                if (!components[component70.module]) {
                    components[component70.module] = [];
                }
                component60.groupId = component70.dependency.groupId;
                component60.artifactId = component70.dependency.artifactId;
                component60.module = component70.module;
                component60.version = component70.dependency.version;
                const exclusion70s = component70.dependency.exclusions;
                if (exclusion70s) {
                    const exclusions: ExclusionsDependencie_6_0[] = [];
                    for (const exclusion of exclusion70s) {
                        const exclusionsDependencie60 = new ExclusionsDependencie_6_0();
                        exclusionsDependencie60.artifactId = exclusion.exclusion.artifactId;
                        exclusionsDependencie60.groupId = exclusion.exclusion.groupId;
                        exclusions.push(exclusionsDependencie60);
                    }
                    component60.exclusions = exclusions;
                }
                components[component70.module].push(component60);
                components60.push(component60);
            }
        }
        // console.info(components);
        projectInfo.components = components;
        projectInfo.baseDependence = baseDependence;

        const permissionConfig = new PermissionConfig_6_0();
        permissionConfig.upmsEnable = properties.get("upmsEnable") === 'true';
        permissionConfig.upmsMenuEnable = properties.get("upmsMenuEnable") === 'true';
        permissionConfig.upmsMenuPermissionEnable = properties.get("upmsMenuPermissionEnable") === 'true';
        permissionConfig.menuGetapi = properties.get("menuGetapi");
        permissionConfig.menuPermissionGetapi = properties.get("menuPermissionGetapi");
        permissionConfig.upmsApiPermissionEnable = properties.get("UPMS_API_PERMISSION_ENABLE") === 'true';//这个值

        const templateConfig = new TemplateConfig_6_0();
        templateConfig.localMysqlDbHost = properties.get("localMysqlDbHost");
        templateConfig.localMysqlDbPort = properties.get("localMysqlDbPort");
        templateConfig.localOracleDbHost = properties.get("localOracleDbHost");
        templateConfig.localOracleDbPort = properties.get("localOracleDbPort");
        templateConfig.localSqlserverDbHost = properties.get("localSqlserverDbHost");
        templateConfig.localSqlserverDbPort = properties.get("localSqlserverDbPort");
        templateConfig.localPostGreSqlDbHost = properties.get("localPostGreSqlDbHost");
        templateConfig.localPostGreSqlDbPort = properties.get("localPostGreSqlDbPort");
        templateConfig.localDmDbHost = properties.get("localDmDbHost");
        templateConfig.localDmDbPort = properties.get("localDmDbPort");
        templateConfig.localTiDbHost = properties.get("localTiDbHost");
        templateConfig.localTiDbPort = properties.get("localTiDbPort");
        templateConfig.mavenPubliclUrl = properties.get("mavenPubliclUrl");
        templateConfig.localNacosHost = properties.get("localNacosHost");
        templateConfig.localDiscoveryEnabled = properties.get("localDiscoveryEnabled");
        templateConfig.localDiscoveryNamespace = properties.get("localDiscoveryNamespace");
        templateConfig.gatewayHost = properties.get("gatewayHost");
        templateConfig.registryHost = properties.get("registryHost");
        templateConfig.localRedisHost = properties.get("localRedisHost");
        templateConfig.localRedisPort = properties.get("localRedisPort");
        templateConfig.redisPassword = properties.get("redisPassword");
        templateConfig.redisDatabase = properties.get("redisDatabase");
        templateConfig.remoteStarterThirdArtifactId = properties.get("remoteStarterThirdArtifactId");
        templateConfig.noneBasicController = properties.get("noneBasicController") === 'true';
        
        // 设置密码显示控制配置
        templateConfig.isShowLocalSecrectPlaintext = properties.get("isShowLocalSecrectPlaintext") === 'true';

        if (project.isMonolithic) {
            templateConfig.rabbitMqHost = properties.get("rabbitMqHost");
            templateConfig.rabbitMqPort = properties.get("rabbitMqPort");
            templateConfig.rabbitMqUsername = properties.get("rabbitMqUsername");
            templateConfig.rabbitMqPassword = properties.get("rabbitMqPassword");
            templateConfig.rabbitVirtualHost = properties.get("rabbitVirtualHost");

            // oss 存储配置
            templateConfig.storageOssCode = properties.get("storageOssCode");
            templateConfig.storageOssType = properties.get("storageOssType");
            templateConfig.storageOssAccessKeyId = properties.get("storageOssAccessKeyId");
            templateConfig.storageOssAccessKeySecret = properties.get("storageOssAccessKeySecret");
            templateConfig.storageOssBucket = properties.get("storageOssBucket");
            templateConfig.storageOssEndPoint = properties.get("storageOssEndPoint");
            templateConfig.storageOssInternalEndPoint = properties.get("storageOssInternalEndPoint");
            templateConfig.storageOssPrefix = properties.get("storageOssPrefix");
            templateConfig.storageOssExpiryTime = properties.get("storageOssExpiryTime");
        }

        const securityConfig = new SecurityConfig_6_0();
        securityConfig.securityApptoken = properties.get("securityApptoken");
        securityConfig.jwtPublickey = properties.get("jwtPublickey");
        securityConfig.securityInnerDefaultToken = properties.get("securityInnerDefaultToken");

        this.out.projectInfo = projectInfo;
        this.out.permissionConfig = permissionConfig;
        this.out.depCiConfigUrl = 'https://gateway-standard-dev.flydiysz.cn/api/sso/nts-foundation-deployment/ext/api/v3/gitlab/getConfig';
        this.out.projectProperties = {};
        this.out.templateConfig = templateConfig;
        this.out.securityConfig = securityConfig;


    }

}

