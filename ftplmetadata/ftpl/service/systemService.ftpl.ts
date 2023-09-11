import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';

export async function main() {
    const projectInfo = MD.projectInfo;
    const tableRelations = MD.tableRelations;
    const baseDependence = MD.projectInfo.baseDependence;

    // 主键id数据类型
    let idType = null;
    // 类名
    let className = null;

    let basePackage = projectInfo.basePackage + ".auto.service.system";
    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;

    let appOperateLogServiceImports: string[] = [];
    appOperateLogServiceImports.push(`import ${projectInfo.basePackage}.auto.dao.AppOperateLogMapper;`);
    appOperateLogServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.AppOperateLogPageListQuery;`);
    appOperateLogServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.AppOperateLogPageListVO;`);
    appOperateLogServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.AppOperateLogPO;`);

    // operate log
    await fs.writeFile(`${autoSourceBasePath}/service/system/AppOperateLogService.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/service/system/AppOperateLogService.ftpl.ejs`),
        {
            tableRelations: tableRelations,
            projectInfo: projectInfo,
            className: className,
            idType: idType,
            baseDependence: baseDependence,
            basePackage: basePackage,
            appOperateLogServiceImports: appOperateLogServiceImports,
            util: util,
            fn: _fn
        }));

    if (projectInfo.isSyncDict) {
        await fs.writeFile(`${autoSourceBasePath}/service/system/DictDataService.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/service/system/DictDataService.ftpl.ejs`),
            {
                tableRelations: tableRelations,
                projectInfo: projectInfo,
                className: className,
                idType: idType,
                baseDependence: baseDependence,
                basePackage: basePackage,
                util: util,
                fn: _fn
            }));
    }

    basePackage = projectInfo.basePackage + ".auto.service.system.impl";

    let appOperateLogServiceImplImports: string[] = [];

    appOperateLogServiceImplImports.push(`import ${projectInfo.basePackage}.auto.convert.system.AppOperateLogConvert;`);
    appOperateLogServiceImplImports.push(`import ${projectInfo.basePackage}.auto.dao.AppOperateLogMapper;`);
    appOperateLogServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.AppOperateLogPO;`);
    appOperateLogServiceImplImports.push(`import ${projectInfo.basePackage}.auto.service.system.AppOperateLogService;`);
    appOperateLogServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.AppOperateLogPageListQuery;`);
    appOperateLogServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.AppOperateLogPageListVO;`);

    await fs.writeFile(`${autoSourceBasePath}/service/system/impl/AppOperateLogServiceImpl.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/service/system/impl/AppOperateLogServiceImpl.ftpl.ejs`),
        {
            tableRelations: tableRelations,
            projectInfo: projectInfo,
            className: className,
            idType: idType,
            baseDependence: baseDependence,
            basePackage: basePackage,
            appOperateLogServiceImplImports: appOperateLogServiceImplImports,
            util: util,
            fn: _fn
        }));

    await fs.writeFile(`${autoSourceBasePath}/service/system/impl/package-info.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/service/system/impl/package-info.ftpl.ejs`),
        {
            basePackage: basePackage
        }));

    if (projectInfo.isSyncDict) {
        await fs.writeFile(`${autoSourceBasePath}/service/system/impl/DictDataServiceImpl.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/service/system/impl/DictDataServiceImpl.ftpl.ejs`),
            {
                tableRelations: tableRelations,
                projectInfo: projectInfo,
                className: className,
                idType: idType,
                baseDependence: baseDependence,
                basePackage: basePackage,
                util: util,
                fn: _fn
            }));

        basePackage = projectInfo.basePackage + ".auto.handler";

        let excelHandlerImports: string[] = [];

        excelHandlerImports.push(`import ${projectInfo.basePackage}.auto.dao.DictDataMapper;`);
        excelHandlerImports.push(`import ${projectInfo.basePackage}.auto.dao.DictTypeMapper;`);
        excelHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.DictDataPO;`);
        excelHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.DictTypePO;`);

        await fs.writeFile(`${autoSourceBasePath}/handler/ExcelDictHandlerImpl.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/handler/ExcelDictHandlerImpl.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                basePackage: basePackage,
                excelHandlerImports: excelHandlerImports,
                util: util,
                fn: _fn
            }));
    }
}