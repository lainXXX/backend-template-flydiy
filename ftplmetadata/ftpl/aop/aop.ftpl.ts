import {ejs, fs, util} from '@flydiy/sandbox';
import {MainHandler} from "../../handler.interface";
import {LogicExcelNode_7_0} from "../../hook/entity/7.0/logic-7.0";

export function register() {
    return new AopFtpl();
}

export class AopFtpl extends MainHandler {

    in : {
        projectInfo : any,
        baseDependence : any,
        projectCode : string,
        basePackage : string,
        projectId: string,
        excelFile: []
    }

    init(MD: any) {
        this.in = {
            projectInfo : MD.projectInfo,
            baseDependence : MD.projectInfo.baseDependence,
            projectCode : MD.projectCode,
            basePackage : MD.basePackage,
            projectId: MD.projectId,
            excelFile: MD.excelFile
        }
    }

    async  action(){
    const projectInfo = this.in.projectInfo;
    const baseDependence = this.in.baseDependence;
    const projectId = this.in.projectId;
    const excelFile: LogicExcelNode_7_0[] = this.in.excelFile;

    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoSourceBasePath = `${this.in.projectCode}-auto/src/main/java/${this.in.basePackage}/auto`;
    const resourcesSourceBasePath = `${this.in.projectCode}-auto/src/main/resources`;

    let basePackage = projectInfo.basePackage + ".auto.aop";
    await fs.writeFile(`${autoSourceBasePath}/aop/AsyncManager.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/aop/AsyncManager.ftpl.ejs`),
        {
            projectInfo: projectInfo,
            baseDependence: baseDependence,
            basePackage: basePackage,
            util: util
        }));

    let aspectImprots: string[] = [];
    aspectImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.AppOperateLogPO;`);
    aspectImprots.push(`import ${projectInfo.basePackage}.auto.aop.factory.AsyncFactory;`);
    aspectImprots.push(`import ${projectInfo.basePackage}.auto.aop.annotation.RepeatCheckHttp;`);

    await fs.writeFile(`${autoSourceBasePath}/aop/ApiLogAspect.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/aop/ApiLogAspect.ftpl.ejs`),
        {
            projectInfo: projectInfo,
            baseDependence: baseDependence,
            basePackage: basePackage,
            aspectImprots: aspectImprots,
            util: util
        }));

    let repeatCheckHttpAspectImprots: string[] = [];
        repeatCheckHttpAspectImprots.push(`import ${projectInfo.basePackage}.auto.aop.annotation.RepeatCheckHttp;`);

    await fs.writeFile(`${autoSourceBasePath}/aop/RepeatCheckHttpAspect.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/aop/RepeatCheckHttpAspect.ftpl.ejs`),
        {
            projectInfo: projectInfo,
            baseDependence: baseDependence,
            basePackage: basePackage,
            repeatCheckHttpAspectImprots: repeatCheckHttpAspectImprots,
            projectId: projectId,
            util: util
        }));


        await fs.writeFile(`${autoSourceBasePath}/aop/AppOperateLogConfiguration.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/aop/AppOperateLogConfiguration.ftpl.ejs`),
        {
            projectInfo: projectInfo,
            baseDependence: baseDependence,
            basePackage: basePackage,
            util: util
        }));

    let translateImports: string[] = [];
    translateImports.push(`import ${projectInfo.basePackage}.auto.util.TranslateUtil;`);
    await fs.writeFile(`${autoSourceBasePath}/aop/TranslateAspect.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/aop/TranslateAspect.ftpl.ejs`),
        {
            projectInfo: projectInfo,
            baseDependence: baseDependence,
            basePackage: basePackage,
            translateImports: translateImports,
            util: util
        }));

    let asyncImports: string[] = [];
    asyncImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.AppOperateLogPO;`);
    asyncImports.push(`import ${projectInfo.basePackage}.auto.dao.AppOperateLogMapper;`);

    basePackage = projectInfo.basePackage + ".auto.aop.factory";

    await fs.writeFile(`${autoSourceBasePath}/aop/factory/AsyncFactory.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/aop/factory/AsyncFactory.ftpl.ejs`),
        {
            projectInfo: projectInfo,
            baseDependence: baseDependence,
            basePackage: basePackage,
            asyncImprots: asyncImports,
            util: util
        }));

    let RepeatCheckHttpImports: string[] = [];
    // RepeatCheckHttpImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.AppOperateLogPO;`);
    // RepeatCheckHttpImports.push(`import ${projectInfo.basePackage}.auto.dao.AppOperateLogMapper;`);
    basePackage = projectInfo.basePackage + ".auto.aop.annotation";
    await fs.writeFile(`${autoSourceBasePath}/aop/annotation/RepeatCheckHttp.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/aop/annotation/RepeatCheckHttp.ftpl.ejs`),
        {
            projectInfo: projectInfo,
            baseDependence: baseDependence,
            basePackage: basePackage,
            RepeatCheckHttpImports: RepeatCheckHttpImports,
            util: util
        }));

    for (const excel of excelFile) {
        await fs.writeFile(`${resourcesSourceBasePath}/static/customExport/${excel.exportTemplateName}`, await fs.asset(excel.exportTemplateId))
    }

    basePackage = projectInfo.basePackage + ".auto.log";
    await fs.writeFile(`${autoSourceBasePath}/log/FlyDataAuditLoggingStorer.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/log/FlyDataAuditLoggingStorer.ftpl.ejs`),
        {
            projectInfo: projectInfo,
            baseDependence: baseDependence,
            basePackage: basePackage,
            util: util
        }));

}
}
