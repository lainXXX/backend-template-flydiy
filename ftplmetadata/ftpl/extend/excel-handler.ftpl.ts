import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';

export async function main() {
    const projectInfo = MD.projectInfo;
    const baseDependence = MD.projectInfo.baseDependence;
    const templateCode = projectInfo.templateCode;
    const fieldSysList = MD.fieldSysList;
    let auditFields: string[] = [];
    let auditFieldList = ''

    if (fieldSysList != null && fieldSysList.length > 0) {
        for (const item of fieldSysList) {
            if (item.dataDomainId === 'USER_ID') {
                auditFields.push('"' + item.columnDisplayName + '"')
            }
        }
    }

    if (auditFields != null && auditFields.length > 0) {
        auditFieldList = auditFields.join(', ');
    }

    let basePackage = projectInfo.basePackage + ".auto.extend.poi";
    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;

    await fs.writeFile(`${autoSourceBasePath}/extend/poi/package-info.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/extend/poi/package-info.ftpl.ejs`),
        {
            basePackage: basePackage
        }));


    basePackage = projectInfo.basePackage + ".auto.extend.poi.excel";

    if (projectInfo.isSyncDict) {
        let excelHandlerImports: string[] = [];

        excelHandlerImports.push(`import ${projectInfo.basePackage}.auto.dao.DictDataMapper;`);
        excelHandlerImports.push(`import ${projectInfo.basePackage}.auto.dao.DictTypeMapper;`);
        excelHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.DictDataPO;`);
        excelHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.DictTypePO;`);

        await fs.writeFile(`${autoSourceBasePath}/extend/poi/excel/ExcelDictHandlerImpl.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/extend/poi/excel/ExcelDictHandlerImpl.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                basePackage: basePackage,
                excelHandlerImports: excelHandlerImports,
                util: util,
                fn: _fn
            }));
    }

    let excelDataHandlerImports: string[] = [];

    excelDataHandlerImports.push(`import ${projectInfo.basePackage}.auto.service.system.KernelUserApiService;`);

    if (templateCode === 'server-runtime') {

        excelDataHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.EmpUserListQuery;`);
        excelDataHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.EmpUserListVO;`);

    } else {

        excelDataHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.KernelUserListQuery;`);
        excelDataHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.KernelUserVO;`);

    }

    await fs.writeFile(`${autoSourceBasePath}/extend/poi/excel/ExcelAuditFieldsHandlerImpl.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/extend/poi/excel/ExcelAuditFieldsHandlerImpl.ftpl.ejs`),
        {
            templateCode: templateCode,
            baseDependence: baseDependence,
            basePackage: basePackage,
            excelDataHandlerImports: excelDataHandlerImports,
            util: util,
            fn: _fn,
            auditFieldList: auditFieldList
        }));

    if (projectInfo.templateCode === 'server-runtime') {
        basePackage = projectInfo.basePackage + ".auto.extend.tenant";
        await fs.writeFile(`${autoSourceBasePath}/extend/tenant/TenantLineHandlerImpl.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/extend/tenant/TenantLineHandlerImpl.ftpl.ejs`),
            {basePackage: basePackage}));
    }
}