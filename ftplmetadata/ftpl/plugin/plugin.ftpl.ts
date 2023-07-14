import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';

export async function main() {
    const projectInfo = MD.projectInfo;
    const baseDependence = MD.projectInfo.baseDependence;
    const tableRelations = MD.tableRelations;
    const apis = MD.apis;
    // 主从表模型类名前缀
    const tableRelationClassNamePrefix = projectInfo.tableRelationClassNamePrefix;
    // 逻辑类名前缀
    const logicClassNamePrefix = projectInfo.logicClassNamePrefix;

    let basePackage = projectInfo.basePackage + ".auto.plugin";

    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;

    let allPlugins: any[] = [];

    let defaultPlugingImports: string[] = [];

    // 将SQL逻辑的钩子函数添加到默认钩子函数中
    for (const apiData of MD.sqlInfos) {
        for (const result of apiData.details) {
            allPlugins.push(util.capFirst(logicClassNamePrefix) + util.capFirst(result.sqlInfo.className) + util.capFirst(result.sqlInfo.name))
            defaultPlugingImports.push(`import ${projectInfo.basePackage}.auto.plugin.master.${util.capFirst(logicClassNamePrefix) + util.capFirst(result.sqlInfo.className) + util.capFirst(result.sqlInfo.name)}Plugin;`);
        }
    }

    // 将主从表模型的钩子函数添加到默认钩子函数中
    for (const tableRelation of tableRelations) {
        if (!allPlugins.includes(tableRelation.base.className)) {
            allPlugins.push(util.capFirst(tableRelationClassNamePrefix) + tableRelation.base.className);
            defaultPlugingImports.push(`import ${projectInfo.basePackage}.auto.plugin.master.${util.capFirst(tableRelationClassNamePrefix) + tableRelation.base.className}Plugin;`);
        }
    }

    // 将逻辑的钩子函数添加到默认钩子函数中
    if (apis != null && apis.length > 0) {
        for (const api of apis) {
            const logicPluginType = api.className + 'Logic';
            allPlugins.push(util.capFirst(logicClassNamePrefix) + logicPluginType);
            defaultPlugingImports.push(`import ${projectInfo.basePackage}.auto.plugin.logic.${util.capFirst(logicClassNamePrefix) + logicPluginType}Plugin;`);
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
            fn: _fn
        }));

    await fs.writeFile(`${autoSourceBasePath}/plugin/package-info.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/plugin/package-info.ftpl.ejs`),
        {basePackage: basePackage}));
}
