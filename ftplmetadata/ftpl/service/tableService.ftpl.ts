import{fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';
import {ApiDefinition_6_0, TableInfo_6_0} from "../../hook/02-init-model.ftpl";

export async function main(){
    const projectInfo = MD.projectInfo;
    const tables :TableInfo_6_0[] = MD.tables;
    const baseDependence = MD.projectInfo.baseDependence;

    const DATA_DOMAIN_OBJECT = 'Object';

    // 主键id数据类型
    let idType = null;
    // 类名
    let className = null;
    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;
    // XML模版文件基础路径
    const autoXmlBasePath = `${fs.getAlias("projectCode")}-auto/src/main/resources/mapper/auto`;
    // 代码源文件的基础路径api包
    const autoSourceApiBasePath = `${fs.getAlias("projectCode")}-auto-api/src/main/java/${fs.getAlias("basePackage")}/auto`
    // Ejs模版文件基础路径api包
    const autoEjsApiBasePath = '{projectCode}-auto-api/src/main/java/{basePackage}/auto';

    if(tables == null || tables.length == 0){
        return;
    }

    let allPlugins: any[] = [];

    for (const table of tables) {
        // 获取主键类型
        let field = _fn.getPrimaryKey(table.table.className);
        idType = field.propertyType;
        className = table.table.className;

        // service
        await fs.writeFile(`${autoSourceBasePath}/service/${className}Service.java`,await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/service/Mybatis_EntityServiceV7.ftpl.ejs`),
            { projectInfo: projectInfo, className: className,table: table, idType: idType, baseDependence: baseDependence, util: util }));

        // serviceImpl
        await fs.writeFile(`${autoSourceBasePath}/service/impl/${className}ServiceImpl.java`,await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/service/impl/Mybatis_EntityServiceImplV7.ftpl.ejs`),
            { projectInfo: projectInfo, className: className,table: table, idType: idType, baseDependence: baseDependence, util: util, fn: _fn}));


        // Mybatis_EntityPlugin
        await fs.writeFile(`${autoSourceBasePath}/plugin/${className}Plugin.java`,await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/plugin/Mybatis_EntityPluginV7.ftpl.ejs`),
            { metadata: table, projectInfo: projectInfo, className:className, idType: idType, baseDependence: baseDependence, util: util, fn: _fn}));

        // convert
        await fs.writeFile(`${autoSourceBasePath}/convert/${className}Convert.java`,await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/convert/Mybatis_EntityConvertV7.ftpl.ejs`),
            {fn: _fn, apiDefinitions: table.apiDefinitions, projectInfo: projectInfo, tables: tables, className:className, baseDependence: baseDependence, util: util }));

        //---------------------------------------------------------pojo-----------------------------------------------------------------------------

        const apiDefinitions: ApiDefinition_6_0[] = table.apiDefinitions;
        const entityName = util.capFirst(table.table.className);
        const moduleType = 'ENTITY';

        for (let apiDefinition of apiDefinitions) {
            const base = apiDefinition.base;
            debugger;
            if (base.status != 'UNFINISH') {
                // 设置出参类型的命名
                let outParamType = '';
                const outParam = apiDefinition.outParams.find(m => m.propertyType === DATA_DOMAIN_OBJECT);
                if (outParam) {
                    // 出参对象的命名
                    outParamType = _fn.getOutputObjectRealType(base.apiType, base.className, base.methodName);

                    // vo对象
                    if (base.apiType == 'FINDONE'
                        || base.apiType == 'BATCH_FINDONE'
                        || base.apiType == 'SEARCH'
                        || base.apiType == 'FINDONE_BY_PARAM'
                        || base.apiType == 'FINDALL'
                        || base.apiType == 'EXPORT'
                        || base.apiType == 'ADVANCE_SEARCH'
                        || base.apiType == 'ADVANCE_FINDONE_BY_PARAM'
                        || base.apiType == 'ADVANCE_FINDALL'
                        || base.apiType == 'ADVANCE_COUNT_SEARCH'
                        || base.apiType == 'DOWNLOAD_TEMPLATE') {
                        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/${outParamType}.java`,
                            await ejs.render(
                                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/Logic_EntityVO.ftpl.ejs`),
                                {
                                    apiDefinition: apiDefinition,
                                    entityName: entityName,
                                    tables: tables,
                                    projectInfo: projectInfo,
                                    baseDependence: baseDependence,
                                    apiClassName: outParamType,
                                    util: util,
                                    fn: _fn
                                }));
                    }
                }

                // 设置入参类型的命名
                let inParamType = '';
                const inParam = apiDefinition.inputParams.find(m => m.propertyType === DATA_DOMAIN_OBJECT);
                if (inParam) {
                    // 入参对象的命名
                    inParamType = _fn.getInputObjectRealType(base.apiType, base.className, base.methodName);

                    // form对象
                    if (base.apiType == 'CREATE'
                        || base.apiType == 'UPDATE'
                        || base.apiType == 'UPDATE_OPTIMIZE'
                        || base.apiType == 'BATCH_CREATE'
                        || base.apiType == 'BATCH_UPDATE'
                        || base.apiType == 'START_WORK_FLOW'
                        || base.apiType == 'IMPORT'
                        || base.apiType == 'SAVE_OR_UPDATE') {
                        await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/${inParamType}.java`,
                            await ejs.render(
                                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/Logic_EntityForm.ftpl.ejs`),
                                {
                                    apiDefinition: apiDefinition,
                                    projectInfo: projectInfo,
                                    entityName: entityName,
                                    moduleType: moduleType,
                                    tables: tables,
                                    baseDependence: baseDependence,
                                    apiClassName: inParamType,
                                    util: util,
                                    fn: _fn
                                }));

                    }

                    // query对象
                    if (base.apiType == 'EXPORT'
                        || base.apiType == 'SEARCH'
                        || base.apiType == 'COUNT_SEARCH'
                        || base.apiType == 'FINDONE_BY_PARAM'
                        || base.apiType == 'DELETE_BY_PARAM'
                        || base.apiType == 'FINDALL'
                        || base.apiType == 'DOWNLOAD_TEMPLATE') {
                        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/${inParamType}.java`,
                            await ejs.render(
                                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/Logic_EntityQuery.ftpl.ejs`),
                                {
                                    tables: tables,
                                    apiDefinition: apiDefinition,
                                    projectInfo: projectInfo,
                                    baseDependence: baseDependence,
                                    apiClassName: inParamType,
                                    util: util,
                                    fn: _fn
                                }));

                    }
                }
            }
        }

        // form
        // let saveClassName = className + 'Save';
        // await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/${saveClassName}Form.java`,
        //     await ejs.render(
        //         await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/Table_Form.ftpl.ejs`),
        //         {table: table,apiDefinition: table.apiDefinitions, projectInfo: projectInfo, className: saveClassName, idType: idType, baseDependence: baseDependence, util: util, fn: _fn}));

        // let udateClassName = className + 'Update';
        // await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/${udateClassName}Form.java`,
        //     await ejs.render(
        //         await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/Table_Form.ftpl.ejs`),
        //         {table: table, projectInfo: projectInfo, className: udateClassName, idType: idType, baseDependence: baseDependence, util: util, fn: _fn}));
        //
        // let saveBatchClassName = className + 'SaveBatch';
        // await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/${saveBatchClassName}Form.java`,
        //     await ejs.render(
        //         await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/Table_Form.ftpl.ejs`),
        //         {table: table, projectInfo: projectInfo, className: saveBatchClassName, idType: idType, baseDependence: baseDependence, util: util, fn: _fn}));

        // let updateBatchClassName = className + 'UpdateBatch';
        // await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/${updateBatchClassName}Form.java`,
        //     await ejs.render(
        //         await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/Table_RelationForm.ftpl.ejs`),
        //         {tableRelation: tableRelation, projectInfo: projectInfo, className: updateBatchClassName, idType: idType, baseDependence: baseDependence, util: util, fn: _fn}));

        // let saveOrUpdateClassName = className + 'SaveOrUpdate';
        // await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/${saveOrUpdateClassName}Form.java`,
        //     await ejs.render(
        //         await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/Table_Form.ftpl.ejs`),
        //         {table: table, projectInfo: projectInfo, className: saveOrUpdateClassName, idType: idType, baseDependence: baseDependence, util: util, fn: _fn}));

        // //query
        // let deleteByParamClassName = className + 'DeleteByParam';
        // await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/${deleteByParamClassName}Query.java`,
        //     await ejs.render(
        //         await  fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/Table_RelationQuery.ftpl.ejs`),
        //         {tableRelation: tableRelation, projectInfo: projectInfo, className: deleteByParamClassName, idType: idType, baseDependence: baseDependence, util: util, fn: _fn}));
        //
        // let pageListClassName = className + 'PageList';
        // await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/${pageListClassName}Query.java`,
        //     await ejs.render(
        //         await  fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/Table_RelationQuery.ftpl.ejs`),
        //         {tableRelation: tableRelation, projectInfo: projectInfo, className: pageListClassName, idType: idType, baseDependence: baseDependence, util: util, fn: _fn}));
        //
        // let listOneClassName = className + 'ListOne';
        // await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/${listOneClassName}Query.java`,
        //     await ejs.render(
        //         await  fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/Table_RelationQuery.ftpl.ejs`),
        //         {tableRelation: tableRelation, projectInfo: projectInfo, className: listOneClassName, idType: idType, baseDependence: baseDependence, util: util, fn: _fn}));

        // let listClassName = className + 'List';
        // await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/${listClassName}Query.java`,
        //     await ejs.render(
        //         await  fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/Table_Query.ftpl.ejs`),
        //         {table: table, projectInfo: projectInfo, className: listClassName, idType: idType, baseDependence: baseDependence, util: util, fn: _fn}));

        // let listCountClassName = className + 'ListCount';
        // await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/${listCountClassName}Query.java`,
        //     await ejs.render(
        //         await  fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/Table_RelationQuery.ftpl.ejs`),
        //         {tableRelation: tableRelation, projectInfo: projectInfo, className: listCountClassName, idType: idType, baseDependence: baseDependence, util: util, fn: _fn}));

        // vo
        // let findByIdsClassName = className + 'FindByIds';
        // await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/${findByIdsClassName}VO.java`,
        //     await ejs.render(
        //         await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/Table_RelationVO.ftpl.ejs`),
        //         {tableRelation: tableRelation, projectInfo: projectInfo, className: findByIdsClassName, idType: idType, baseDependence: baseDependence, util: util, fn: _fn}));
        //
        // let findByIdClassName = className + 'FindById';
        // await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/${findByIdClassName}VO.java`,
        //     await ejs.render(
        //         await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/Table_RelationVO.ftpl.ejs`),
        //         {tableRelation: tableRelation, projectInfo: projectInfo, className: findByIdClassName, idType: idType, baseDependence: baseDependence, util: util, fn: _fn}));
        //
        // let listClassNameVO = className + 'List';
        // await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/${listClassNameVO}VO.java`,
        //     await ejs.render(
        //         await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/Table_RelationVO.ftpl.ejs`),
        //         {tableRelation: tableRelation, projectInfo: projectInfo, className: listClassNameVO, idType: idType, baseDependence: baseDependence, util: util, fn: _fn}));
        //
        // let listOneClassNameVO = className + 'ListOne';
        // await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/${listOneClassNameVO}VO.java`,
        //     await ejs.render(
        //         await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/Table_RelationVO.ftpl.ejs`),
        //         {tableRelation: tableRelation, projectInfo: projectInfo, className: listOneClassNameVO, idType: idType, baseDependence: baseDependence, util: util, fn: _fn}));
        //
        // let pageListClassNameVO = className + 'PageList';
        // await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/${pageListClassNameVO}VO.java`,
        //     await ejs.render(
        //         await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/Table_RelationVO.ftpl.ejs`),
        //         {tableRelation: tableRelation, projectInfo: projectInfo, className: pageListClassNameVO, idType: idType, baseDependence: baseDependence, util: util, fn: _fn}));
    }
}
