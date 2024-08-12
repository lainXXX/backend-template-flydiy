import {ejs, fs} from '@flydiy/sandbox';
import {MainHandler} from "../../handler.interface";
import {ShardingProjectProperties} from "../../hook/entity/7.0/project-7.0";

export function register() {
    return new ConfigFtpl();
}

export class ConfigFtpl extends MainHandler {


    in : {
        projectInfo : any,
        baseDependence : any,
        projectCode : any,
        basePackage : any,
        shardingProjectProperties : any,
    }

    init(MD: any){
        this.in = {
            projectInfo : MD.projectInfo,
            baseDependence : MD.projectInfo.baseDependence,
            projectCode : MD.projectCode,
            basePackage : MD.basePackage,
            shardingProjectProperties : MD.shardingProjectProperties as ShardingProjectProperties[],
        }
    }

    async  action(){

    const projectInfo = this.in.projectInfo;

    const baseDependence = this.in.baseDependence;

    const shardingProjectProperties: ShardingProjectProperties[] = this.in.shardingProjectProperties;

    let basePackage = projectInfo.basePackage + ".auto.config";

    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';

    // 代码源文件的基础路径
    const autoSourceBasePath = `${this.in.projectCode}-auto/src/main/java/${this.in.basePackage}/auto`;

    if (shardingProjectProperties.length > 0) {
        await fs.writeFile(`${autoSourceBasePath}/config/DataSourceConfiguration.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/config/DataSourceConfiguration.ftpl.ejs`),
            {projectInfo: projectInfo, basePackage: basePackage}));
    }

    await fs.writeFile(`${autoSourceBasePath}/config/FeignMultipartSupportConfig.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/config/FeignMultipartSupportConfig.ftpl.ejs`),
        {projectInfo: projectInfo, basePackage: basePackage}));

    await fs.writeFile(`${autoSourceBasePath}/config/MasterSlaveConfig.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/config/MasterSlaveConfig.ftpl.ejs`),
        {projectInfo: projectInfo, basePackage: basePackage, baseDependence: baseDependence}));

    let frameworkVersion = projectInfo.frameworkVersion;
    if (frameworkVersion == null || frameworkVersion == undefined || frameworkVersion == '') {
        frameworkVersion = projectInfo.parentFrameworkVersion;
    }
    await fs.writeFile(`/.mvn/maven.config`, await ejs.render(
        await fs.getFtplEjs(`/.mvn/maven.config.ftpl.ejs`),
        {projectInfo: projectInfo, basePackage: basePackage, baseDependence: baseDependence, frameworkVersion: frameworkVersion}));

    await fs.writeFile(`${autoSourceBasePath}/config/RestTemplateConfig.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/config/RestTemplateConfig.ftpl.ejs`),
        {projectInfo: projectInfo, basePackage: basePackage, baseDependence: baseDependence}));

        await fs.writeFile(`${autoSourceBasePath}/config/LoggingConfig.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/config/LoggingConfig.ftpl.ejs`),
            {projectInfo: projectInfo, basePackage: basePackage, baseDependence: baseDependence}));

}


}
