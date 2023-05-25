import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';

export async function main() {

    const projectInfo = MD.projectInfo;
    const baseDependence = MD.projectInfo.baseDependence;

    let basePackage = projectInfo.basePackage + ".auto.convert.system";

    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;

    let appImports: string[] = [];
    appImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.AppOperateLogPageListQuery;`);
    appImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.AppOperateLogPageListVO;`);
    appImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.AppOperateLogPO;`);

    await fs.writeFile(`${autoSourceBasePath}/convert/system/AppOperateLogConvert.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/convert/system/AppOperateLogConvert.ftpl.ejs`),
        {
            fn: _fn,
            projectInfo: projectInfo,
            baseDependence: baseDependence,
            basePackage: basePackage,
            appImports: appImports,
            util: util
        }));

    if (projectInfo.isSyncDict) {
        await fs.writeFile(`${autoSourceBasePath}/convert/system/DictDataConvert.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/convert/system/DictDataConvert.ftpl.ejs`),
            {
                fn: _fn,
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                basePackage: basePackage,
                util: util
            }));
    }

    await fs.writeFile(`${autoSourceBasePath}/convert/system/package-info.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/convert/system/package-info.ftpl.ejs`),
        {basePackage: basePackage}));

}