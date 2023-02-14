import{fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';

export async function main(){
    const apis = MD.apis;
    const projectInfo = MD.projectInfo;
    const tableRelations = MD.tableRelations;
    const tables = MD.tables;
    const baseDependence = MD.projectInfo.baseDependence;

    // 主键id数据类型
    let idType = null;
    // 类名
    let className = null;
    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;

    // operate log
    await fs.writeFile(`${autoSourceBasePath}/service/system/AppOperateLogService.java`,await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/service/system/AppOperateLogService.ftpl.ejs`),
        { tableRelations: tableRelations, projectInfo: projectInfo, className: className, idType: idType, baseDependence: baseDependence, util: util, fn: _fn}));

    await fs.writeFile(`${autoSourceBasePath}/service/impl/system/AppOperateLogServiceImpl.java`,await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/service/impl/system/AppOperateLogServiceImpl.ftpl.ejs`),
        { tableRelations: tableRelations, projectInfo: projectInfo, className: className, idType: idType, baseDependence: baseDependence, util: util, fn: _fn}));

    //7.0不用此代码逻辑（注释掉）
    // if(apis == null || apis.length == 0){
    //     return;
    // }
    //
    // for (const api of apis) {
    //     if (api.moduleType == 'ENTITY') {
    //
    //         // 获取主键类型
    //         let field = _fn.getPrimaryKey(api.className);
    //         idType = field.propertyType;
    //         className = api.className;
    //
    //         // service
    //         await fs.writeFile(`${autoSourceBasePath}/service/${className}Service.java`,await ejs.render(
    //             await fs.getFtplEjs(`/${autoEjsBasePath}/service/Mybatis_EntityService.ftpl.ejs`),
    //             { api: api, tableRelations: tableRelations, projectInfo: projectInfo, className: className, idType: idType, baseDependence: baseDependence, util: util }));
    //
    //         // serviceImpl
    //         await fs.writeFile(`${autoSourceBasePath}/service/impl/${className}ServiceImpl.java`,await ejs.render(
    //             await fs.getFtplEjs(`/${autoEjsBasePath}/service/impl/Mybatis_EntityServiceImpl.ftpl.ejs`),
    //             { api: api, tableRelations: tableRelations, projectInfo: projectInfo, className: className, idType: idType, baseDependence: baseDependence, util: util, fn: _fn}));
    //     }
    //
    //     if (api.moduleType == 'DTO') {
    //         // 根据DTO类名获取主从表信息
    //         let tableRelation = _fn.getTableRelation(api.className);
    //         // 获取主实体的主键信息
    //         let field = _fn.getPrimaryKey(tableRelation.base.masterClassName);
    //         idType = field.propertyType;
    //         className = api.className;
    //
    //          // service
    //          await fs.writeFile(`${autoSourceBasePath}/service/${className}Service.java`,await ejs.render(
    //             await fs.getFtplEjs(`/${autoEjsBasePath}/service/Mybatis_EntityService.ftpl.ejs`),
    //             { api: api, tableRelations: tableRelations, projectInfo: projectInfo, className: className, idType: idType, baseDependence: baseDependence, util: util }));
    //
    //         // serviceImpl
    //         await fs.writeFile(`${autoSourceBasePath}/service/impl/${className}ServiceImpl.java`,await ejs.render(
    //             await fs.getFtplEjs(`/${autoEjsBasePath}/service/impl/Mybatis_DtoServiceImpl.ftpl.ejs`),
    //             { api: api, tableRelation: tableRelation, projectInfo: projectInfo, className: className, idType: idType, baseDependence: baseDependence, util: util, fn: _fn}));
    //     }
    //
    //     if (api.moduleType == 'SQL') {
    //         className = api.className;
    //         // service
    //         await fs.writeFile(`${autoSourceBasePath}/service/${className}Service.java`,await ejs.render(
    //             await fs.getFtplEjs(`/${autoEjsBasePath}/service/Mybatis_EntityService.ftpl.ejs`),
    //             { api: api, tableRelations: tableRelations, projectInfo: projectInfo, className: className, baseDependence: baseDependence, util: util }));
    //     }
    // }
}
