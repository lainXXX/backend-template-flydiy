import {ejs, fs, util} from '@flydiy/sandbox';
import {MainHandler} from "../../handler.interface";
import {ShardingProjectProperties} from "../../hook/entity/project";

export function register() {
    return new ConfigFtpl();
}

export class ConfigFtpl extends MainHandler {

    in: {
        projectInfo: any,
        baseDependence: any,
        projectCode: any,
        basePackage: any,
        shardingProjectProperties: any,
    }

    init(MD: any) {
        this.in = {
            projectInfo: MD.projectInfo,
            baseDependence: MD.projectInfo.baseDependence,
            projectCode: MD.projectCode,
            basePackage: MD.basePackage,
            shardingProjectProperties: MD.shardingProjectProperties as ShardingProjectProperties[],
        }
    }

    async action() {

        const projectInfo = this.in.projectInfo;

        const baseDependence = this.in.baseDependence;

        const shardingProjectProperties: ShardingProjectProperties[] = this.in.shardingProjectProperties;

        let basePackage = projectInfo.basePackage + ".auto.config";

        // Ejs模版文件基础路径
        const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';

        // 代码源文件的基础路径
        const autoSourceBasePath = `${this.in.projectCode}-auto/src/main/java/${this.in.basePackage}/auto`;

        // 生成maven配置，记录框架包版本
        let frameworkVersion = projectInfo.frameworkVersion;
        if (frameworkVersion == null || frameworkVersion == undefined || frameworkVersion == '') {
            frameworkVersion = projectInfo.parentFrameworkVersion;
        }
        await fs.writeFile(`/.mvn/maven.config`, await ejs.render(
            await fs.getFtplEjs(`/.mvn/maven.config.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                basePackage: basePackage,
                baseDependence: baseDependence,
                frameworkVersion: frameworkVersion
            }));


        // AOP配置类所需的导包
        let aopImports: string[] = [];
        aopImports.push(`import ${projectInfo.basePackage}.auto.aop.ApiLogAspect;`);
        aopImports.push(`import ${projectInfo.basePackage}.auto.aop.impl.ApiLogAspectImpl;`);
        aopImports.push(`import ${projectInfo.basePackage}.auto.aop.IdempotentAspect;`);
        aopImports.push(`import ${projectInfo.basePackage}.auto.aop.impl.IdempotentAspectImpl;`);
        aopImports.push(`import ${projectInfo.basePackage}.auto.aop.TranslateAspect;`);
        aopImports.push(`import ${projectInfo.basePackage}.auto.aop.impl.TranslateAspectImpl;`);
        // 生成AOP配置类
        await fs.writeFile(`${autoSourceBasePath}/config/AopConfig.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/config/AopConfig.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                basePackage: basePackage,
                aopImports: aopImports,
                util: util
            }));

        if (shardingProjectProperties.length > 0) {
            await fs.writeFile(`${autoSourceBasePath}/config/DataSourceConfig.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/config/DataSourceConfig.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    basePackage: basePackage
                }));
        }

        // 生成Feign配置类
        await fs.writeFile(`${autoSourceBasePath}/config/FeignConfig.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/config/FeignConfig.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                basePackage: basePackage
            }));

        // 生成读写分离配置类
        await fs.writeFile(`${autoSourceBasePath}/config/MasterSlaveConfig.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/config/MasterSlaveConfig.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                basePackage: basePackage,
                baseDependence: baseDependence
            }));

        // 生成RestTemplate配置类
        await fs.writeFile(`${autoSourceBasePath}/config/RestTemplateConfig.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/config/RestTemplateConfig.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                basePackage: basePackage,
                baseDependence: baseDependence
            }));
        // 生成RestTemplate配置类
        await fs.writeFile(`${autoSourceBasePath}/config/LoggingConfig.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/config/LoggingConfig.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                basePackage: basePackage,
                baseDependence: baseDependence
            }));

        if (projectInfo.templateCode === 'server-runtime' && projectInfo.isMonolithic) {
            await fs.writeFile(`${autoSourceBasePath}/config/SingleAuthenticationProvider.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/config/SingleAuthenticationProvider.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    basePackage: basePackage,
                    baseDependence: baseDependence
                }));
            await fs.writeFile(`${this.in.projectCode}-auto/src/main/java/cn/dev33/satoken/oauth2/logic/SaOAuth2Consts.java`, await ejs.render(
                await fs.getFtplEjs(`/{projectCode}-auto/src/main/java/cn/dev33/satoken/oauth2/logic/SaOAuth2Consts.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    basePackage: basePackage,
                    baseDependence: baseDependence
                }));
        }

        // 生成流程配置类
        if (projectInfo.templateCode === 'server-runtime' && !projectInfo.isMonolithic) {

            // 流程配置类所需的导包
            let processImports: string[] = [];
            processImports.push(`import ${projectInfo.basePackage}.auto.listener.ProcessEventListenerImpl;`);
            processImports.push(`import ${projectInfo.basePackage}.auto.listener.BusinessDataUpdateListenerImpl;`);

            await fs.writeFile(`${autoSourceBasePath}/config/ProcessConfig.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/config/ProcessConfig.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    basePackage: basePackage,
                    baseDependence: baseDependence,
                    processImports: processImports
                }));
        }

        // 运行态权限相关导包
        let runtimeProcessImports: string[] = [];
        runtimeProcessImports.push(`import ${projectInfo.basePackage}.auto.extend.datascope.RuntimeMultiDataPermissionHandlerImpl;`);
        runtimeProcessImports.push(`import ${projectInfo.basePackage}.auto.extend.datascope.RuntimeDataPermissionHandlerImpl;`);

        // 生成RestTemplate配置类
        await fs.writeFile(`${autoSourceBasePath}/config/DataPermissionConfig.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/config/DataPermissionConfig.ftpl.ejs`),
            {
                basePackage: basePackage,
                runtimeProcessImports: runtimeProcessImports
            }));
    }

}
