import { fs, path, MD, env, ejs, _alias, _fn, util } from '@flydiy/sandbox';

export async function preHandle(): Promise<void> {

    const project: Project_7_0 = MD.project[0];

    const projectInfo = new ProjectInfo_6_0();
    projectInfo.creator = project.createdBy;
    projectInfo.projectType = project.type;
    projectInfo.javaVersion = '8';
    projectInfo.basePackage = 'com.flydiy.example';
    projectInfo.moduleName = project.code;
    projectInfo.projectType = 'maven';
    projectInfo.appCode = '';
    projectInfo.packageType = 'jar';
    projectInfo.databaseType = 'MYSQL';
    projectInfo.groupName = 'com.flydiy';
    projectInfo.dbAccount = project.code;

    const baseDependence = new BaseDependence_6_0();
    baseDependence.shaId = project.sha;
    baseDependence.tagId = project.tag;
    baseDependence.displayName = project.description;
    baseDependence.ownedProject = project.description;
    baseDependence.name = project.templateName;
    baseDependence.id = project.templateId;

    projectInfo.components = {'auto':[{
            'groupId': "org.springframework.boot",
            'module': "auto",
            'artifactId': "spring-boot-starter-web"
        }],'ext':[],'auto-api':[],'ext-api':[]}
    projectInfo.baseDependence = baseDependence;

    const permissionConfig = new PermissionConfig_6_0();
    permissionConfig.upmsEnable = true;
    permissionConfig.upmsMenuEnable = true;
    permissionConfig.upmsMenuPermissionEnable = true;
    permissionConfig.menuGetapi = 'https://gateway-standard-dev.flydiysz.cn/api/sso/nts-foundation-authcenter/api/v1/menu-tree-by-appcode';
    permissionConfig.menuPermissionGetapi = 'https://gateway-standard-dev.flydiysz.cn/api/sso/nts-foundation-authcenter/api/permission/getMyPermission';
    permissionConfig.upmsApiPermissionEnable = true;

    const templateConfig = new TemplateConfig_6_0();
    templateConfig.localMysqlDbHost = 'flydiysz.cn';
    templateConfig.localMysqlDbPort = '40332';
    templateConfig.localOracleDbHost = 'flydiysz.cn';
    templateConfig.localOracleDbPort = '40332';
    templateConfig.localSqlserverDbHost = 'flydiysz.cn';
    templateConfig.localSqlserverDbPort = '40332';
    templateConfig.localPostGreSqlDbHost = 'flydiysz.cn';
    templateConfig.localPostGreSqlDbPort = '55432';

    MD.setValue('projectInfo', projectInfo);
    MD.setValue('permissionConfig', permissionConfig);
    MD.setValue('depCiConfigUrl', 'https://gateway-standard-dev.flydiysz.cn/api/sso/nts-foundation-deployment/ext/api/v3/gitlab/getConfig');
    MD.setValue('projectProperties',{});
    MD.setValue('ddl',{});
    MD.setValue('apis',[]);
    MD.setValue('templateConfig',templateConfig);
}

export async function postHandle(): Promise<void> {
    // console.info('postHandle.metadata--->', alias);
}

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
}

export class ProjectInfo_6_0 {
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
    components: {[key in ComponentType]: Component_6_0[]};
}

export type ComponentType = 'auto'|'ext'|'auto-api'|'ext-api';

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
}
