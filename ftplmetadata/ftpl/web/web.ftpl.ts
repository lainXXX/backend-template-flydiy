import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';
import {ApiDefinition_6_0, TableInfo_6_0} from "../../hook/02-init-model.ftpl";

export async function main() {
    const apis: any[] = MD.apis;
    const projectInfo = MD.projectInfo;
    const baseDependence = MD.projectInfo.baseDependence;
    const tables :TableInfo_6_0[] = MD.tables;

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

    // entityController
    for (const api of apis) {
        // 主键id数据类型
        const className = api.className;
        let hasForm: boolean = false;
        let hasQuery: boolean = false;
        let hasVo: boolean = false;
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
        {projectInfo: projectInfo, baseDependence: baseDependence, util: util, fn: _fn}));

    if (tables == null || tables.length == 0) {
        return;
    }

    for (const tableInfo of tables) {

        // 主键id数据类型
        const className = tableInfo.table.className;
        let field = _fn.getPrimaryKey(className);
        let idType = field.propertyType;
        // 默认controller
        await fs.writeFile(`${autoSourceBasePath}/web/basics/${className}Controller.java`,await ejs.render(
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


}
