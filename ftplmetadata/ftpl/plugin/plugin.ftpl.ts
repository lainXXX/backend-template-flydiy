import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';
import {Table_6_0, TableInfo_6_0} from "../../hook/entity/6.0/model-6.0";

export async function main() {
    const projectInfo = MD.projectInfo;
    const tables: TableInfo_6_0[] = MD.tables;
    const baseDependence = MD.projectInfo.baseDependence;
    const tableRelations = MD.tableRelations;
    const apis = MD.apis;

    let basePackage = projectInfo.basePackage + ".auto.plugin";

    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;

    let allPlugins: any[] = [];

    let defaultPlugingImports: string[] = [];

    //用于生成sql的钩子调用信息
    let sqls: any[] = [];
    for (const apiData of MD.sqlInfos) {
        for (const result of apiData.details) {
            sqls.push(result);
            defaultPlugingImports.push(`import ${projectInfo.basePackage}.auto.plugin.master.${util.capFirst(result.sqlInfo.className) + util.capFirst(result.sqlInfo.name)}Plugin;`);
        }
    }

    for (const table of tables) {
        if (!allPlugins.includes(table.table.className)) {
            allPlugins.push(table.table.className);
            defaultPlugingImports.push(`import ${projectInfo.basePackage}.auto.plugin.basics.${table.table.className}Plugin;`);

        }
    }

    for (const tableRelation of tableRelations) {
        if (!allPlugins.includes(tableRelation.base.className)) {
            allPlugins.push(tableRelation.base.className);
            defaultPlugingImports.push(`import ${projectInfo.basePackage}.auto.plugin.master.${tableRelation.base.className}Plugin;`);
        }
    }

    if (apis != null && apis.length > 0) {
        for (const api of apis) {
            const logicPluginType = api.className + 'Logic';
           
            allPlugins.push(logicPluginType);
            defaultPlugingImports.push(`import ${projectInfo.basePackage}.auto.plugin.logic.${logicPluginType}Plugin;`);


        }
    }

    // DefaultAutoEntityPlugin
    await fs.writeFile(`${autoSourceBasePath}/plugin/DefaultAutoPlugin.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/plugin/DefaultAutoPlugin.ftpl.ejs`),
        {
            tableRelations: tableRelations,
            metadata: allPlugins,
            projectInfo: projectInfo,
            baseDependence: baseDependence,
            basePackage: basePackage,
            defaultPlugingImports: defaultPlugingImports,
            util: util,
            fn: _fn,
            sqls: sqls
        }));

    await fs.writeFile(`${autoSourceBasePath}/plugin/package-info.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/plugin/package-info.ftpl.ejs`),
        {basePackage: basePackage}));
}
