import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';

export async function main() {
    const projectInfo = MD.projectInfo;
    const baseDependence = MD.projectInfo.baseDependence;
    const templateCode = projectInfo.templateCode;

    let basePackage = projectInfo.basePackage + ".auto.handler";
    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;

    await fs.writeFile(`${autoSourceBasePath}/handler/package-info.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/handler/package-info.ftpl.ejs`),
        {
            basePackage: basePackage
        }));

    if (projectInfo.isSyncDict) {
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

    let excelDataHandlerImports: string[] = [];

    excelDataHandlerImports.push(`import ${projectInfo.basePackage}.auto.service.system.KernelUserApiService;`);

    if (templateCode === 'server-runtime') {

        excelDataHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.EmpUserListQuery;`);
        excelDataHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.EmpUserListVO;`);

    } else {

        excelDataHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.KernelUserListQuery;`);
        excelDataHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.KernelUserVO;`);

    }

    await fs.writeFile(`${autoSourceBasePath}/handler/ExcelDataHandlerImpl.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/handler/ExcelDataHandlerImpl.ftpl.ejs`),
        {
            templateCode: templateCode,
            baseDependence: baseDependence,
            basePackage: basePackage,
            excelDataHandlerImports: excelDataHandlerImports,
            util: util,
            fn: _fn
        }));
}