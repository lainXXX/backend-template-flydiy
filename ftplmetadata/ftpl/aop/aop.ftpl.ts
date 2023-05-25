import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';

export async function main() {
    const projectInfo = MD.projectInfo;
    const baseDependence = MD.projectInfo.baseDependence;

    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;

    let basePackage = projectInfo.basePackage + ".auto.aop";

    let basePackageAutoApi = projectInfo.basePackage + ".auto.util.UserUtils";
    await fs.writeFile(`${autoSourceBasePath}/aop/AsyncManager.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/aop/AsyncManager.ftpl.ejs`),
        {
            fn: _fn,
            projectInfo: projectInfo,
            baseDependence: baseDependence,
            basePackage: basePackage,
            util: util
        }));

    let aspectImprots: string[] = [];
    aspectImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.AppOperateLogPO;`);
    aspectImprots.push(`import ${projectInfo.basePackage}.auto.aop.factory.AsyncFactory;`);

    await fs.writeFile(`${autoSourceBasePath}/aop/ApiLogAspect.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/aop/ApiLogAspect.ftpl.ejs`),
        {
            fn: _fn,
            projectInfo: projectInfo,
            baseDependence: baseDependence,
            basePackage: basePackage,
            aspectImprots: aspectImprots,
            util: util,
            basePackageAutoApi: basePackageAutoApi
        }));

    await fs.writeFile(`${autoSourceBasePath}/aop/AppOperateLogConfiguration.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/aop/AppOperateLogConfiguration.ftpl.ejs`),
        {
            fn: _fn,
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
            fn: _fn,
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
            fn: _fn,
            projectInfo: projectInfo,
            baseDependence: baseDependence,
            basePackage: basePackage,
            asyncImprots: asyncImports,
            util: util
        }));
}