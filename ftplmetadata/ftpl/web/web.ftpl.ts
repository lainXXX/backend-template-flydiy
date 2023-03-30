import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';
import {ApiDefinition_6_0, TableInfo_6_0} from "../../hook/02-init-model.ftpl";

export async function main() {
    const apis: any[] = MD.apis;
    const projectInfo = MD.projectInfo;
    const baseDependence = MD.projectInfo.baseDependence;
    const tables: TableInfo_6_0[] = MD.tables;

    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
    // Ejs模版文件基础路径api包
    const autoEjsApiBasePath = '{projectCode}-auto-api/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;
    // 代码源文件的基础路径api包
    const autoSourceApiBasePath = `${fs.getAlias("projectCode")}-auto-api/src/main/java/${fs.getAlias("basePackage")}/auto`;

    if (tables == null || tables.length == 0) {
        return;
    }

    for (const tableInfo of tables) {

        // 主键id数据类型
        const className = tableInfo.table.className;
        let field = _fn.getPrimaryKey(className);
        let idType = field.propertyType;
        // 默认controller
        await fs.writeFile(`${autoSourceBasePath}/web/basics/${className}Controller.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/web/basics/Table_EntityController.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                className: className,
                table: tableInfo,
                idType: idType,
                baseDependence: baseDependence,
                util: util
            }));

    }

    if (apis === null || apis.length === 0) {
        return;
    }

    // entityController
    let hasVo: boolean = false;
    let hasForm: boolean = false;
    let hasQuery: boolean = false;
    let hasAdvanceQuery: boolean = false;
    for (const api of apis) {
        // 主键id数据类型
        const className = api.className;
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

        await fs.writeFile(`${autoSourceBasePath}/web/logic/${className}LogicController.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/web/logic/Logic_EntityController.ftpl.ejs`),
            {
                api: api,
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                apiClassName: className,
                util: util,
                fn: _fn,
                hasForm: hasForm,
                hasQuery: hasQuery,
                hasAdvanceQuery: hasAdvanceQuery,
                hasVo: hasVo
            }));

        await fs.writeFile(`${autoSourceApiBasePath}/api/${className}Api.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/api/Logic_FeignClient.ftpl.ejs`),
            {
                api: api,
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                apiClassName: className,
                util: util,
                fn: _fn
            }));
    }

    await fs.writeFile(`${autoSourceBasePath}/web/system/AppOperateLogController.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/web/system/AppOperateLogController.ftpl.ejs`),
        {
            projectInfo: projectInfo,
            baseDependence: baseDependence,
            util: util,
            fn: _fn
        }));
}
