import{fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';

export async function main(){
    const apis = MD.apis;
    const projectInfo = MD.projectInfo;
    const tables = MD.tables;
    const baseDependence = MD.projectInfo.baseDependence;

    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
    // Ejs模版文件基础路径api包
    const autoEjsApiBasePath = '{projectCode}-auto-api/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;
    // 代码源文件的基础路径api包
    const autoSourceApiBasePath = `${fs.getAlias("projectCode")}-auto-api/src/main/java/${fs.getAlias("basePackage")}/auto`;

    if(apis != null && apis.length > 0){
        for (const api of apis) {
            const apiDefinitions: any[] = api.apiDefinitions;
            const entityName = util.capFirst(api.className);
            const moduleType = api.moduleType

            for (let apiDefinition of apiDefinitions){
                const base = apiDefinition.base;

                if (base.status != 'UNFINISH') {
                    let className = util.capFirst(base.className) + util.capFirst(base.methodName);

                    // if (moduleType == 'SQL'){
                    //     className = util.capFirst(base.className) + util.capFirst(base.methodName) + 'Sql';
                    // }

                    if(base.apiType == 'CREATE' 
                    || base.apiType == 'UPDATE'
                    || base.apiType == 'UPDATE_OPTIMIZE'
                    || base.apiType == 'BATCH_CREATE' 
                    || base.apiType == 'BATCH_UPDATE'
                    || base.apiType == 'START_WORK_FLOW'
                    || base.apiType == 'IMPORT'
                    || base.apiType == 'SAVE_OR_UPDATE'){
                    // form
                    await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/${className}Form.java`,
                        await ejs.render(
                            await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/Mybatis_EntityForm.ftpl.ejs`),
                            {apiDefinition: apiDefinition, projectInfo: projectInfo,entityName: entityName,moduleType: moduleType, tables: tables, baseDependence: baseDependence, className: className, util: util}));
    
                    }
    
                    if(base.apiType == 'EXPORT' 
                    || base.apiType == 'SEARCH' 
                    || base.apiType == 'COUNT_SEARCH'
                    || base.apiType == 'FINDONE_BY_PARAM' 
                    || base.apiType == 'DELETE_BY_PARAM' 
                    || base.apiType == 'FINDALL'
                    || base.apiType == 'DOWNLOAD_TEMPLATE'){
                    // query
                    await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/${className}Query.java`,
                        await ejs.render(
                            await  fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/Mybatis_EntityQuery.ftpl.ejs`),
                            {tables: tables,apiDefinition: apiDefinition, projectInfo: projectInfo, baseDependence: baseDependence, className: className, util: util}));
    
                    }
    
                    if(base.apiType == 'FINDONE'
                    || base.apiType == 'BATCH_FINDONE'
                    || base.apiType == 'SEARCH' 
                    || base.apiType == 'FINDONE_BY_PARAM' 
                    || base.apiType == 'FINDALL' 
                    || base.apiType == 'EXPORT'
                    || base.apiType == 'ADVANCE_SEARCH'
                    || base.apiType == 'ADVANCE_FINDONE_BY_PARAM'
                    || base.apiType == 'ADVANCE_FINDALL'
                    || base.apiType == 'ADVANCE_COUNT_SEARCH'
                    || base.apiType == 'DOWNLOAD_TEMPLATE'){
                    // vo
                    await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/${className}VO.java`,
                        await ejs.render(
                            await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/Mybatis_EntityVO.ftpl.ejs`),
                            {apiDefinition: apiDefinition, entityName: entityName,moduleType: moduleType, tables: tables, projectInfo: projectInfo, baseDependence: baseDependence, className: className, util: util}));
    
                    }

                    if(base.apiType == 'ADVANCE_SEARCH'
                    || base.apiType == 'ADVANCE_FINDONE_BY_PARAM'
                    || base.apiType == 'ADVANCE_FINDALL'
                    || base.apiType == 'ADVANCE_COUNT_SEARCH'){
                    await fs.writeFile(`${autoSourceApiBasePath}/pojo/criteria/${className}Criteria.java`,
                        await ejs.render(
                            await  fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/Mybatis_AdvanceQuery.ftpl.ejs`),
                            {apiDefinition: apiDefinition,moduleType: moduleType, projectInfo: projectInfo, baseDependence: baseDependence, className: className, util: util, fn: _fn}));

                    }
                }
            }
        }   
    }
    for (let entityMetadata of tables) {
        let className = entityMetadata.table.className;
        // 获取主键类型
        let field = _fn.getPrimaryKey(className);
        let idType = field.propertyType;
        // po
        await fs.writeFile(`${autoSourceBasePath}/pojo/po/${className}PO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/pojo/po/Mybatis_EntityPO.ftpl.ejs`),
                {entityMetadata: entityMetadata, projectInfo: projectInfo, baseDependence: baseDependence, className: className,idType: idType, util: util, fn: _fn}));

    }

    // operate log po
    await fs.writeFile(`${autoSourceBasePath}/pojo/po/AppOperateLogPO.java`,
        await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/pojo/po/AppOperateLogPO.ftpl.ejs`),
            {projectInfo: projectInfo, baseDependence: baseDependence, util: util, fn: _fn}));


    await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/AppOperateLogPageListQuery.java`,
        await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/AppOperateLogPageListQuery.ftpl.ejs`),
            {projectInfo: projectInfo, tables: tables, baseDependence: baseDependence, util: util}));

    await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/AppOperateLogPageListVO.java`,
        await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/AppOperateLogPageListVO.ftpl.ejs`),
            {projectInfo: projectInfo,tables: tables, baseDependence: baseDependence, util: util}));

}

