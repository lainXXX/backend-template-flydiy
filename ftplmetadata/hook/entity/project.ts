export class Project_7_0 {
    id: string;
    createdBy: string;
    type: string;
    code: string;
    name: string;
    templateId: string;
    gitlabProjectId: string;
    branch: string;
    tag: string;
    sha: string;
    description: string;
    templateName: string;
    workId: string;
}

//平台配置
export class Config_7_0 {
    k: string;
    v: string;
}

export class BasicConfig_7_0 {
    k: string;
    v: string;
    name: string;
    type: string;
}

export class Component_7_0 {
    namespace: string;
    type: string;
    description: string;
    helpUrl: string;
    component: string;
    groupName: string;
    module: string;
    dependency: Dependency_7_0;
}

export class Dependency_7_0 {
    groupId: string;
    artifactId: string;
    version: string;
    exclusions: Exclusion_7_0[];
}

export class Exclusion_7_0 {
    exclusion: { groupId: string, artifactId: string };
}

export class ProjectInfo_6_0 {
    workId: string; //应用id
    creator: string; //创建者
    moduleType: string; //前后端标识，front前端，server后端
    javaVersion: string;// 工程依赖中的java版本
    basePackage: string;//工程依赖中的基础包名
    moduleName: string;//工程依赖中的模块名称
    projectType: string;//工程依赖中的项目类型
    appCode: string; //没用到
    packageType: string;//工程依赖中的打包方式
    databaseType: string;//工程依赖中的数据库类型
    groupName: string;//工程依赖中的Group
    dbAccount: string;//数据库账号
    moduleDisplayName: string;//后端模块描述
    baseDependence: BaseDependence_6_0;
    components: { [key in ComponentType]?: Component_6_0[] };
}

export type ComponentType = 'auto' | 'ext' | 'auto-api' | 'ext-api';

export class BaseDependence_6_0 {
    shaId: string;//SHA值
    tagId: string;//标签ID
    displayName: string;//描述
    ownedProject: string;//所属工程
    name: string;//模块名
    id: string;//模板ID
}

export class Component_6_0 {
    groupId: string;
    artifactId: string;
    version?: string;
    module: string;
    exclusions: ExclusionsDependencie_6_0[];
}

export class ExclusionsDependencie_6_0 {
    groupId: string;
    artifactId: string;
}


export class PermissionConfig_6_0 {
    upmsEnable: boolean;
    upmsMenuEnable: boolean;
    upmsMenuPermissionEnable: boolean;
    menuGetapi: string;
    menuPermissionGetapi: string;
    upmsApiPermissionEnable: boolean;
}

export class TemplateConfig_6_0 {
    localMysqlDbHost: string;
    localMysqlDbPort: string;
    localOracleDbHost: string;
    localOracleDbPort: string;
    localSqlserverDbHost: string;
    localSqlserverDbPort: string;
    localPostGreSqlDbHost: string;
    localPostGreSqlDbPort: string;
    mavenPubliclUrl: string;  //nexus私服公共仓库地址
    localNacosHost: string;  //本地nacos配置文件外网地址
    localDiscoveryEnabled: string;//本地nacos配置文件是否注册到注册中心
    localDiscoveryNamespace: string;//本地nacos配置文件命名空间
    gatewayHost: string;
    registryHost: string;
    localRedisHost: string;//本地redis服务器地址
    localRedisPort: string;//本地redis服务器端口
    redisPassword: string;//redis密码
    redisDatabase: string;//redis数据库
}

export class SecurityConfig_6_0 {
    securityApptoken: string;
    jwtPublickey: string;
    securityInnerDefaultToken: string;
}