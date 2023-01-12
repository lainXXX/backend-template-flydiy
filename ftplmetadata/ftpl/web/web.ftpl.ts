import{fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';

export async function main(){
    const apis: any[] = MD.apis;
    const tables = MD.tables;
    const tableRelations = MD.tableRelations;
    const projectInfo = MD.projectInfo;
    const baseDependence = MD.projectInfo.baseDependence;

    // 主键id数据类型
    let idType = null;
    // 类名
    let className = null;
    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
    // Ejs模版文件基础路径api包
    const autoEjsApiBasePath = '{projectCode}-auto-api/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;
    // 代码源文件的基础路径api包
    const autoSourceApiBasePath = `${fs.getAlias("projectCode")}-auto-api/src/main/java/${fs.getAlias("basePackage")}/auto`;

    // entityController
    if(apis != null && apis.length > 0){
        for (const api of apis) {
            // 获取实体的主键id数据类型
            if (api.moduleType == 'ENTITY') {
                // 获取主键类型
                let field = _fn.getPrimaryKey(api.className);
                idType = field.propertyType;
            }
            // 获取DTO对应主实体的主键id数据类型
            if (api.moduleType == 'DTO') {
                // 根据DTO类名获取主从表信息
                let tableRelation = _fn.getTableRelation(api.className);
                // 获取主实体的主键信息
                let field = _fn.getPrimaryKey(tableRelation.base.masterClassName);
                idType = field.propertyType;
            }
            className = api.className;
            // if (api.moduleType == 'SQL'){
            //     className = api.className + 'Sql';
            // }
            await fs.writeFile(`${autoSourceBasePath}/web/${className}Controller.java`,await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/web/Mybatis_EntityController.ftpl.ejs`),
                { api: api, projectInfo: projectInfo, baseDependence: baseDependence, apiClassName: className, apiIdType: idType, util: util, fn: _fn}));

            await fs.writeFile(`${autoSourceApiBasePath}/api/${className}Api.java`,await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/api/Mybatis_FeignClient.ftpl.ejs`),
                { api: api, projectInfo: projectInfo, baseDependence: baseDependence, apiClassName: className, apiIdType: idType, util: util, fn: _fn}));
        }
    }
    await fs.writeFile(`${autoSourceBasePath}/web/AppOperateLogController.java`,await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/web/AppOperateLogController.ftpl.ejs`),
        { projectInfo: projectInfo, baseDependence: baseDependence, apiClassName: className, apiIdType: idType, util: util, fn: _fn}));

}
