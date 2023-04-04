import {fs, path, MD, env, ejs, _alias, _fn, util} from '@flydiy/sandbox';
// import {queryProject} from "./db-query/query-project";
// import {queryModel} from "./db-query/query-model";
// import {querySql} from "./db-query/query-sql";
// import {queryLogic} from "./db-query/query-logic";
import {
    Project_7_0,
    Config_7_0,
    BasicConfig_7_0,
    Component_7_0,
    Dependency_7_0,
    Exclusion_7_0,
    ProjectInfo_6_0,
    ComponentType,
    BaseDependence_6_0,
    Component_6_0,
    ExclusionsDependencie_6_0,
    PermissionConfig_6_0,
    TemplateConfig_6_0,
    SecurityConfig_6_0
} from "./entity/7.0/project-7.0";
export async function preHandle(): Promise<void> {

    // await queryProject();
    // await queryModel();
    // await queryLogic();
    // await querySql();

    const project: Project_7_0 = MD.project[0];
    const component70s: Component_7_0[] = MD.components;
    const lowcodeConfigs: BasicConfig_7_0[] = MD.lowcodeConfigs;
    const properties: Map<string, string> = new Map();
    for (const lowcodeConfig of lowcodeConfigs) {
        properties.set(lowcodeConfig.k, lowcodeConfig.v);
    }

    const basicConfigs: BasicConfig_7_0[] = MD.basicConfigs;
    const basicConfigMap: Map<string, string> = new Map();
    for (const basicConfig of basicConfigs) {
        basicConfigMap.set(basicConfig.k, basicConfig.v);
    }

    const projectInfo = new ProjectInfo_6_0();
    projectInfo.creator = project.createdBy;
    projectInfo.projectType = project.type;
    projectInfo.javaVersion = basicConfigMap.get("javaVersion") ? basicConfigMap.get("javaVersion") : '8';
    projectInfo.basePackage = basicConfigMap.get("basePackage") ? basicConfigMap.get("basePackage") : 'com.flydiy.example';
    projectInfo.moduleName = project.code;
    projectInfo.projectType = basicConfigMap.get("projectType") ? basicConfigMap.get("projectType") : 'maven';
    projectInfo.appCode = '';
    projectInfo.packageType = basicConfigMap.get("packaging") ? basicConfigMap.get("packaging") : 'jar';
    projectInfo.databaseType = basicConfigMap.get("databaseType") ? basicConfigMap.get("databaseType").toUpperCase() : 'MYSQL';
    projectInfo.groupName = basicConfigMap.get("groupId") ? basicConfigMap.get("groupId").toLowerCase() : 'com.flydiy';
    projectInfo.dbAccount = project.code;
    projectInfo.workId = project.workId;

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
    console.info(components);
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

    const securityConfig = new SecurityConfig_6_0();
    securityConfig.securityApptoken = properties.get("securityApptoken");
    securityConfig.jwtPublickey = properties.get("jwtPublickey");
    securityConfig.securityInnerDefaultToken = properties.get("securityInnerDefaultToken");

    MD.setValue('projectInfo', projectInfo);
    MD.setValue('permissionConfig', permissionConfig);
    MD.setValue('depCiConfigUrl', 'https://gateway-standard-dev.flydiysz.cn/api/sso/nts-foundation-deployment/ext/api/v3/gitlab/getConfig');
    MD.setValue('projectProperties', {});
    if (!MD.ddl) {
        MD.setValue('ddl', {});
    }
    MD.setValue('templateConfig', templateConfig);
    MD.setValue('securityConfig', securityConfig);
}

export async function postHandle(): Promise<void> {
    // console.info('postHandle.metadata--->', alias);
}

// export class Project_7_0 {
//     id: string;
//     createdBy: string;
//     type: string;
//     code: string;
//     name: string;
//     templateId: string;
//     gitlabProjectId: string;
//     branch: string;
//     tag: string;
//     sha: string;
//     description: string;
//     templateName: string;
//     workId: string;
// }
//
// //平台配置
// export class Config_7_0 {
//     k: string;
//     v: string;
// }
//
// export class BasicConfig_7_0 {
//     k: string;
//     v: string;
//     name: string;
//     type: string;
// }
//
// export class Component_7_0 {
//     namespace: string;
//     type: string;
//     description: string;
//     helpUrl: string;
//     component: string;
//     groupName: string;
//     module: string;
//     dependency: Dependency_7_0;
// }
//
// export class Dependency_7_0 {
//     groupId: string;
//     artifactId: string;
//     version: string;
//     exclusions: Exclusion_7_0[];
// }
//
// export class Exclusion_7_0 {
//     exclusion: { groupId: string, artifactId: string };
// }
//
// export class ProjectInfo_6_0 {
//     workId: string; //应用id
//     creator: string; //创建者
//     moduleType: string; //前后端标识，front前端，server后端
//     javaVersion: string;// 工程依赖中的java版本
//     basePackage: string;//工程依赖中的基础包名
//     moduleName: string;//工程依赖中的模块名称
//     projectType: string;//工程依赖中的项目类型
//     appCode: string; //没用到
//     packageType: string;//工程依赖中的打包方式
//     databaseType: string;//工程依赖中的数据库类型
//     groupName: string;//工程依赖中的Group
//     dbAccount: string;//数据库账号
//     moduleDisplayName: string;//后端模块描述
//     baseDependence: BaseDependence_6_0;
//     components: { [key in ComponentType]?: Component_6_0[] };
// }
//
// export type ComponentType = 'auto' | 'ext' | 'auto-api' | 'ext-api';
//
// export class BaseDependence_6_0 {
//     shaId: string;//SHA值
//     tagId: string;//标签ID
//     displayName: string;//描述
//     ownedProject: string;//所属工程
//     name: string;//模块名
//     id: string;//模板ID
// }
//
// export class Component_6_0 {
//     groupId: string;
//     artifactId: string;
//     version?: string;
//     module: string;
//     exclusions: ExclusionsDependencie_6_0[];
// }
//
// export class ExclusionsDependencie_6_0 {
//     groupId: string;
//     artifactId: string;
// }
//
//
// export class PermissionConfig_6_0 {
//     upmsEnable: boolean;
//     upmsMenuEnable: boolean;
//     upmsMenuPermissionEnable: boolean;
//     menuGetapi: string;
//     menuPermissionGetapi: string;
//     upmsApiPermissionEnable: boolean;
// }
//
// export class TemplateConfig_6_0 {
//     localMysqlDbHost: string;
//     localMysqlDbPort: string;
//     localOracleDbHost: string;
//     localOracleDbPort: string;
//     localSqlserverDbHost: string;
//     localSqlserverDbPort: string;
//     localPostGreSqlDbHost: string;
//     localPostGreSqlDbPort: string;
//     mavenPubliclUrl: string;  //nexus私服公共仓库地址
//     localNacosHost: string;  //本地nacos配置文件外网地址
//     localDiscoveryEnabled: string;//本地nacos配置文件是否注册到注册中心
//     localDiscoveryNamespace: string;//本地nacos配置文件命名空间
//     gatewayHost: string;
//     registryHost: string;
//     localRedisHost: string;//本地redis服务器地址
//     localRedisPort: string;//本地redis服务器端口
//     redisPassword: string;//redis密码
//     redisDatabase: string;//redis数据库
// }
//
// export class SecurityConfig_6_0 {
//     securityApptoken: string;
//     jwtPublickey: string;
//     securityInnerDefaultToken: string;
// }
