import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';
import {ApiDefinition_6_0, TableInfo_6_0} from "../../hook/02-init-model.ftpl";

export async function main() {
    const projectInfo = MD.projectInfo;
    const tables: TableInfo_6_0[] = MD.tables;
    const baseDependence = MD.projectInfo.baseDependence;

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

    if (tables == null || tables.length == 0) {
        return;
    }

    for (const table of tables) {
        // 获取主键类型
        let field = _fn.getPrimaryKey(table.table.className);
        idType = field.propertyType;
        className = table.table.className;

        // service
        await fs.writeFile(`${autoSourceBasePath}/service/basics/${className}Service.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/service/basics/Table_EntityService.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                className: className,
                table: table,
                idType: idType,
                baseDependence: baseDependence,
                util: util
            }));

        await fs.writeFile(`${autoSourceBasePath}/service/basics/${className}RuleService.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/service/basics/Table_RuleService.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                className: className,
                table: table,
                idType: idType,
                baseDependence: baseDependence,
                util: util
            }));

        // serviceImpl
        await fs.writeFile(`${autoSourceBasePath}/service/basics/impl/${className}ServiceImpl.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/service/basics/impl/Table_EntityServiceImpl.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                className: className,
                table: table,
                idType: idType,
                baseDependence: baseDependence,
                util: util,
                fn: _fn
            }));

        await fs.writeFile(`${autoSourceBasePath}/service/basics/impl/${className}RuleServiceImpl.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/service/basics/impl/Table_RuleServiceImpl.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                className: className,
                table: table,
                idType: idType,
                baseDependence: baseDependence,
                util: util,
                fn: _fn
            }));

        // Mybatis_EntityPlugin
        await fs.writeFile(`${autoSourceBasePath}/plugin/basics/${className}Plugin.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/plugin/basics/Table_EntityPlugin.ftpl.ejs`),
            {
                metadata: table,
                projectInfo: projectInfo,
                className: className,
                idType: idType,
                baseDependence: baseDependence,
                util: util,
                fn: _fn
            }));

        // convert
        await fs.writeFile(`${autoSourceBasePath}/convert/basics/${className}Convert.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/convert/basics/Table_EntityConvert.ftpl.ejs`),
            {
                fn: _fn,
                apiDefinitions: table.apiDefinitions,
                projectInfo: projectInfo,
                idType: idType,
                tables: tables,
                className: className,
                baseDependence: baseDependence,
                util: util
            }));

        // util
        await fs.writeFile(`${autoSourceBasePath}/util/${className}SearchUtil.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/util/Table_SearchUtil.ftpl.ejs`),
            {
                fn: _fn,
                projectInfo: projectInfo,
                className: className,
                table: table,
                baseDependence: baseDependence,
                util: util
            }));

        // RuleQuery
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/basics/${className}RuleQuery.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/basics/Table_RuleQuery.ftpl.ejs`),
            {
                fn: _fn,
                projectInfo: projectInfo,
                className: className,
                baseDependence: baseDependence,
                util: util
            }));

        //dao
        await fs.writeFile(`${autoSourceBasePath}/dao/${className}Mapper.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/dao/Table_Mapper.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                apiDefinitions: table.apiDefinitions,
                table: table,
                className: className,
                idType: idType,
                baseDependence: baseDependence,
                util: util,
                fn: _fn
            }));

        //xml
        await fs.writeFile(`/${autoXmlBasePath}/${className}Mapper.xml`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/mapper/Table_MapperXml.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                apiDefinitions: table.apiDefinitions,
                table: table,
                className: className,
                idType: idType,
                baseDependence: baseDependence,
                util: util,
                fn: _fn
            }));

        //---------------------------------------------------------pojo-----------------------------------------------------------------------------

        const apiDefinitions: ApiDefinition_6_0[] = table.apiDefinitions;
        const entityName = util.capFirst(table.table.className);
        const moduleType = 'ENTITY';

        for (let apiDefinition of apiDefinitions) {
            const base = apiDefinition.base;
            const outParams = apiDefinition.outParams;
            const inputParams = apiDefinition.inputParams;
            if (base.status != 'UNFINISH') {
                // 设置出参类型的命名
                let outParamType = '';
                // const outParam = apiDefinition.outParams.find(m => m.propertyType === DATA_DOMAIN_OBJECT);
                if (outParams.length > 0) {

                    // 默认vo对象
                    if (base.apiType == 'FINDONE'
                        || base.apiType == 'BATCH_FINDONE'
                        || base.apiType == 'SEARCH'
                        || base.apiType == 'FINDONE_BY_PARAM'
                        || base.apiType == 'FINDALL'
                        || base.apiType == 'ADVANCE_SEARCH'
                        || base.apiType == 'ADVANCE_FINDONE_BY_PARAM'
                        || base.apiType == 'ADVANCE_FINDALL'
                        || base.apiType == 'ADVANCE_COUNT_SEARCH') {
                        outParamType = util.capFirst(entityName) + 'VO';
                        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/basics/${outParamType}.java`,
                            await ejs.render(
                                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/basics/Table_VO.ftpl.ejs`),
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

                    // 导出接口vo对象
                    if (base.apiType == 'EXPORT') {
                        // 出参对象的命名
                        outParamType = _fn.getModelOutputObjectRealType(base.apiType, base.className, base.methodName);
                        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/basics/${outParamType}.java`,
                            await ejs.render(
                                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/basics/Table_Export_VO.ftpl.ejs`),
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
                if (inputParams.length > 0) {

                    // 默认form对象
                    if (base.apiType == 'CREATE'
                        || base.apiType == 'UPDATE'
                        || base.apiType == 'UPDATE_OPTIMIZE'
                        || base.apiType == 'BATCH_CREATE'
                        || base.apiType == 'BATCH_UPDATE'
                        || base.apiType == 'SAVE_OR_UPDATE'
                        || base.apiType == 'START_WORK_FLOW') {
                        inParamType = util.capFirst(entityName) + 'Form';
                        await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/basics/${inParamType}.java`,
                            await ejs.render(
                                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/basics/Table_Form.ftpl.ejs`),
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

                    // 默认form对象
                    if (base.apiType == 'WORK_FLOW_APPROVAL') {
                        inParamType = 'ApprovalForm';
                        await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/basics/${inParamType}.java`,
                            await ejs.render(
                                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/basics/Table_Approve_Form.ftpl.ejs`),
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

                    // 默认query对象
                    if (base.apiType == 'SEARCH'
                        || base.apiType == 'COUNT_SEARCH'
                        || base.apiType == 'FINDONE_BY_PARAM'
                        || base.apiType == 'DELETE_BY_PARAM'
                        || base.apiType == 'FINDALL') {
                        inParamType = util.capFirst(entityName) + 'Query';
                        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/basics/${inParamType}.java`,
                            await ejs.render(
                                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/basics/Table_Query.ftpl.ejs`),
                                {
                                    tables: tables,
                                    apiDefinition: apiDefinition,
                                    projectInfo: projectInfo,
                                    entityName: entityName,
                                    baseDependence: baseDependence,
                                    apiClassName: inParamType,
                                    util: util,
                                    fn: _fn
                                }));

                    }

                    // 导入和工作流form对象
                    if (base.apiType == 'IMPORT') {
                        // 入参对象的命名
                        inParamType = _fn.getModelInputObjectRealType(base.apiType, base.className, base.methodName);
                        await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/basics/${inParamType}.java`,
                            await ejs.render(
                                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/basics/Table_Import_Form.ftpl.ejs`),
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

                    // 导出接口query对象
                    if (base.apiType == 'EXPORT') {
                        // 入参对象的命名
                        inParamType = _fn.getModelInputObjectRealType(base.apiType, base.className, base.methodName);
                        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/basics/${inParamType}.java`,
                            await ejs.render(
                                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/basics/Table_Export_Query.ftpl.ejs`),
                                {
                                    tables: tables,
                                    apiDefinition: apiDefinition,
                                    projectInfo: projectInfo,
                                    entityName: entityName,
                                    baseDependence: baseDependence,
                                    apiClassName: inParamType,
                                    util: util,
                                    fn: _fn
                                }));

                    }

                    // criteria对象
                    if (base.apiType == 'ADVANCE_FINDALL'
                        || base.apiType == 'ADVANCE_COUNT_SEARCH'
                        || base.apiType == 'ADVANCE_FINDONE_BY_PARAM'
                        || base.apiType == 'ADVANCE_SEARCH') {
                        // 入参对象的命名
                        inParamType = _fn.getModelInputObjectRealType(base.apiType, base.className, base.methodName);
                        await fs.writeFile(`${autoSourceApiBasePath}/pojo/criteria/${inParamType}.java`,
                            await ejs.render(
                                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/basics/Table_AdvanceQuery.ftpl.ejs`),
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
    }
}
