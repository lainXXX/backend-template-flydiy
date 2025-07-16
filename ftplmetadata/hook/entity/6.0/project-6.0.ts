export class ProjectInfo_6_0 {
    id: string; //模块id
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
    dbPassword: string;//数据库密码
    moduleDisplayName: string;//后端模块描述
    isSyncDict: boolean;//是否同步字典
    baseDependence: BaseDependence_6_0;
    components: { [key in ComponentType]?: Component_6_0[] };
    tableClassNamePrefix: string; // 数据表模型类名前缀
    tableRelationClassNamePrefix: string; // 主从表模型类名前缀
    logicClassNamePrefix: string; // 逻辑类名前缀
    templateCode: string; // 模板编码
    frameworkVersion: string;
    parentFrameworkVersion: string;
    modelVersionType: string;
    isMonolithic: boolean; // 是否是单体
    isThird: boolean; // 是否集成第三方
    isDubbo: boolean; // 是否是dubbo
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
    localDmDbHost: string;
    localDmDbPort: string;
    localTiDbHost: string;
    localTiDbPort: string;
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
    noneBasicController: boolean // 是否生成basic controller
    rabbitMqHost:string
    rabbitMqPort:string
    rabbitMqUsername:string
    rabbitMqPassword:string
    rabbitVirtualHost:string
    // oss 存储配置
    storageOssCode:string
    storageOssType:string
    storageOssAccessKeyId:string
    storageOssAccessKeySecret:string
    storageOssBucket:string
    storageOssEndPoint:string
    storageOssInternalEndPoint:string
    storageOssPrefix:string
    storageOssExpiryTime:string
    // 其他配置
    remoteStarterThirdArtifactId: string;//第三方artifactId
    // 密码显示控制配置
    isShowLocalSecrectPlaintext: boolean;//是否显示本地密码明文
}

export class SecurityConfig_6_0 {
    securityApptoken: string;
    jwtPublickey: string;
    securityInnerDefaultToken: string;
}
