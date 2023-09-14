import {fs, path, MD, env, ejs, _alias, _fn, util} from '@flydiy/sandbox';
import {queryModel} from "./db-query/query-model";
import {querySql} from "./db-query/query-sql";
import {queryLogic} from "./db-query/query-logic";
import {
    ProjectInfo_6_0,
    ComponentType,
    BaseDependence_6_0,
    Component_6_0,
    ExclusionsDependencie_6_0,
    PermissionConfig_6_0,
    TemplateConfig_6_0,
    SecurityConfig_6_0
} from "./entity/6.0/project-6.0";
import {BasicConfig_7_0, Component_7_0, LowCodeConfig_7_0, Project_7_0} from "./entity/7.0/project-7.0";
import {queryProject} from "./db-query/query-project";
import {queryRunner} from "./db-query/query-runner";
export async function preHandle(): Promise<void> {

    await queryProject();
    await queryModel();
    await queryLogic();
    await querySql();

    const work: any = MD.work[0];
    const project: Project_7_0 = MD.project[0];
    const component70s: Component_7_0[] = MD.components;
    const lowcodeConfigs: LowCodeConfig_7_0[] = MD.lowcodeConfigs;

    if (project.templateCode === 'server-runtime') {
        await queryRunner();
    }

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
    projectInfo.templateCode = project.templateCode;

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
    templateConfig.noneBasicController = properties.get("noneBasicController") === 'true';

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
