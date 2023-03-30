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
    let hasVo: boolean = false;
    let hasForm: boolean = false;
    let hasQuery: boolean = false;
    let hasAdvanceQuery: boolean = false;
    for (const api of apis) {
        // 获取主键类型
        idType = '';
        className = api.className;
        const logicServiceType = api.className + 'LogicService';
        const hasTableRelation: boolean = tableRelations != null && tableRelations.length > 0;
        const apiHasVo = api.apiDefinitions.some(m => m.outParams);
        if (apiHasVo) {
            hasVo = true;
        }
        const apiHasForm = api.apiDefinitions.filter(m => _fn.isInputObjectForm(m.base.apiType) === 'update').some(m => m.inputParams);
        if (apiHasForm) {
            hasForm = true;
        }
        const apiHasQuery = api.apiDefinitions.filter(m => _fn.isInputObjectForm(m.base.apiType) === 'query').some(m => m.inputParams);
        if (apiHasQuery) {
            hasQuery = true;
        }
        const apiHasAdvanceQuery = api.apiDefinitions.filter(m => _fn.isInputObjectForm(m.base.apiType) === 'advance_query').some(m => m.inputParams);
        if (apiHasAdvanceQuery) {
            hasAdvanceQuery = true;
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
                hasAdvanceQuery: hasAdvanceQuery,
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
                hasAdvanceQuery: hasAdvanceQuery,
                hasVo: hasVo,
                hasTableRelation: hasTableRelation
            }));

    }
}
