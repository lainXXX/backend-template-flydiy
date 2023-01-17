import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';
import {ApiDefinition_6_0} from "../../hook/04-init-logic.ftpl";

export async function main() {
    const apis = MD.apis;
    const projectInfo = MD.projectInfo;
    const tables = MD.tables;
    const baseDependence = MD.projectInfo.baseDependence;
    const DATA_DOMAIN_OBJECT = 'Object';

    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
    // Ejs模版文件基础路径api包
    const autoEjsApiBasePath = '{projectCode}-auto-api/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;
    // 代码源文件的基础路径api包
    const autoSourceApiBasePath = `${fs.getAlias("projectCode")}-auto-api/src/main/java/${fs.getAlias("basePackage")}/auto`;

    if (apis === null || apis.length === 0) {
        return;
    }

    for (const api of apis) {
        const apiDefinitions: any[] = api.apiDefinitions;
        const entityName = util.capFirst(api.className);
        const moduleType = api.moduleType;

        for (let apiDefinition of apiDefinitions) {
            removePackaging(apiDefinition);
            const base = apiDefinition.base;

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
                                    moduleType: moduleType,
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
    }

    //api出入参元数据去除包装类
    function removePackaging(apiDefinition: ApiDefinition_6_0): void {
        if (apiDefinition.base.apiType == 'SEARCH'){
            //处理出参
            var children1 = apiDefinition.outParams[0].children;
            const inputParams = children1.filter(m => m.propertyName == 'rows' && m.propertyType == 'Object');
            const outputParamResults = inputParams[0].children;
            apiDefinition.outParams = outputParamResults;

            //处理入参
            var outParam60s = apiDefinition.inputParams.filter(m => m.propertyType == 'Object');
            apiDefinition.inputParams = outParam60s[0].children
        }else {
            //处理出参
            var outParam = apiDefinition.outParams[0];
            if (outParam.children.length>0 && outParam.propertyType == 'Object'){
                apiDefinition.outParams = outParam.children
            }
            //处理入参
            var children = apiDefinition.inputParams[0].children;
            apiDefinition.inputParams = children;
        }

    }
}

