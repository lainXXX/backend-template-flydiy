import {ejs, fs, util} from '@flydiy/sandbox';
import {MainHandler} from "../../handler.interface";

export function register() {
    return new PluginFtpl();
}

export class PluginFtpl extends MainHandler {


    in: {
        projectInfo: any,
        baseDependence: any,
        tables: any,
        apis: any,
        tableRelations: any,
        sqlInfos: any,
        projectCode: string,
        basePackage: string,
    }

    init(MD: any) {
        this.in = {
            projectInfo: MD.projectInfo,
            baseDependence: MD.projectInfo.baseDependence,
            tables: MD.tables,
            apis: MD.apis,
            tableRelations: MD.tableRelations,
            sqlInfos: MD.sqlInfos,
            projectCode: MD.projectCode,
            basePackage: MD.basePackage,
        }

    }

    async action() {
        const projectInfo = this.in.projectInfo;
        const baseDependence = this.in.baseDependence;
        const tables = this.in.tables;
        const tableRelations = this.in.tableRelations;
        const apis = this.in.apis;
        // 主从表模型类名前缀
        const tableRelationClassNamePrefix = projectInfo.tableRelationClassNamePrefix;
        // 逻辑类名前缀
        const logicClassNamePrefix = projectInfo.logicClassNamePrefix;

        let basePackage = projectInfo.basePackage + ".auto.plugin";

        // Ejs模版文件基础路径
        const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
        // 代码源文件的基础路径
        const autoSourceBasePath = `${this.in.projectCode}-auto/src/main/java/${this.in.basePackage}/auto`;

        let allPlugins: any[] = [];

        let defaultPlugingImports: string[] = [];

        // 只有新版的需要在DefaultPlugin中生成单表的钩子
        if (projectInfo.modelVersionType == "NEW") {
            if (tables != null && tables.length > 0) {
                for (const table of tables) {
                    allPlugins.push(util.capFirst(table.code));
                    defaultPlugingImports.push(`import ${projectInfo.basePackage}.auto.plugin.basics.${util.capFirst(table.code)}Plugin;`);
                }
            }
        }

        // 旧版的主从Plugin继承了单表的Plugin
        if (projectInfo.modelVersionType != "NEW") {
            // 将主从表模型的钩子函数添加到默认钩子函数中
            for (const tableRelation of tableRelations) {
                if (!allPlugins.includes(tableRelation.base.className)) {
                    allPlugins.push(util.capFirst(tableRelationClassNamePrefix) + tableRelation.base.className);
                    defaultPlugingImports.push(`import ${projectInfo.basePackage}.auto.plugin.master.${util.capFirst(tableRelationClassNamePrefix) + tableRelation.base.className}Plugin;`);
                }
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

        // 将SQL逻辑的钩子函数添加到默认钩子函数中
        for (const apiData of this.in.sqlInfos) {
            if (!allPlugins.includes(util.capFirst(logicClassNamePrefix) + util.capFirst(apiData.className)) + 'Sql') {
                allPlugins.push(util.capFirst(logicClassNamePrefix) + util.capFirst(apiData.className) + 'Sql')
                defaultPlugingImports.push(`import ${projectInfo.basePackage}.auto.plugin.master.${util.capFirst(logicClassNamePrefix) + util.capFirst(apiData.className)}SqlPlugin;`);
            }
        }

        // 默认实体钩子函数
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
            }));


        // 日志切面钩子函数
        await fs.writeFile(`${autoSourceBasePath}/plugin/aop/ApiLogAspectPlugin.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/plugin/aop/ApiLogAspect_Plugin.ftpl.ejs`),
            {
                projectInfo: projectInfo
            }));

        // 生成包信息
        await fs.writeFile(`${autoSourceBasePath}/plugin/package-info.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/plugin/package-info.ftpl.ejs`),
            {
                basePackage: basePackage
            }));
    }
}
