import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';
import {SqlInfo_7_0} from "../../hook/04-init-logic.ftpl";

export async function main() {
    const apis = MD.apis;
    const projectInfo = MD.projectInfo;
    const tableRelations = MD.tableRelations;
    const sqlInfos: SqlInfo_7_0[] = MD.sqlInfos;
    const baseDependence = MD.projectInfo.baseDependence;

    // 主键id数据类型
    let idType = null;
    // 类名
    let className = null;
    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;

    if (apis === null || apis.length === 0) {
        return;
    }

    const hasSqlModels = sqlInfos.length > 0;
    for (const api of apis) {
        // 获取主键类型
        idType = '';
        className = api.className;
        const logicServiceType = api.className + 'LogicService';

        let hasForm: boolean = false;
        let hasQuery: boolean = false;
        let hasVo: boolean = false;
        let hasTableRelation: boolean = false;

        if (tableRelations != null && tableRelations.length > 0) {
            hasTableRelation = true;
        }
        for (const apiDefinition of api.apiDefinitions) {
            if (apiDefinition.outParams != null && apiDefinition.outParams.length > 0) {
                hasVo = true;
            }
            if (apiDefinition.inputParams!= null && apiDefinition.inputParams.length > 0) {

                if (apiDefinition.base.apiType == "CREATE" || apiDefinition.base.apiType == "UPDATE"
                    || apiDefinition.base.apiType == "SAVE_OR_UPDATE"
                || apiDefinition.base.apiType == "BATCH_CREATE" || apiDefinition.base.apiType == "BATCH_UPDATE"
                || apiDefinition.base.apiType == "UPDATE_OPTIMIZE" || apiDefinition.base.apiType == "BATCH_UPDATE_OPTIMIZE"
                || apiDefinition.base.apiType == "START_WORK_FLOW" || apiDefinition.base.apiType == "IMPORT") {
                    hasForm = true;
                }

                if (apiDefinition.base.apiType == "SEARCH" || apiDefinition.base.apiType == "COUNT_SEARCH"
                || apiDefinition.base.apiType == "FINDONE_BY_PARAM" || apiDefinition.base.apiType == "DELETE_BY_PARAM"
                || apiDefinition.base.apiType == "FINDALL" || apiDefinition.base.apiType == "EXPORT") {
                    hasQuery = true;
                }
            }
        }

        // service
        await fs.writeFile(`${autoSourceBasePath}/service/logic/${logicServiceType}.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/service/logic/Logic_EntityService.ftpl.ejs`),
            {
                api: api,
                tableRelations: tableRelations,
                projectInfo: projectInfo,
                apiClassName: className,
                idType: idType,
                baseDependence: baseDependence,
                hasSqlModel: hasSqlModels,
                util: util,
                fn: _fn,
                hasForm: hasForm,
                hasQuery: hasQuery,
                hasVo: hasVo
            }));

        // serviceImpl
        await fs.writeFile(`${autoSourceBasePath}/service/logic/impl/${logicServiceType}Impl.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/service/logic/impl/Logic_EntityServiceImpl.ftpl.ejs`),
            {
                api: api,
                tableRelations: tableRelations,
                projectInfo: projectInfo,
                apiClassName: className,
                idType: idType,
                baseDependence: baseDependence,
                hasSqlModel: hasSqlModels,
                util: util,
                fn: _fn,
                hasForm: hasForm,
                hasQuery: hasQuery,
                hasVo: hasVo,
                hasTableRelation : hasTableRelation
            }));

    }
}
