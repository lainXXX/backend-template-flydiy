import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';

export async function main() {
    const apis = MD.apis;
    const projectInfo = MD.projectInfo;
    const tables = MD.tables;
    const baseDependence = MD.projectInfo.baseDependence;
    const DATA_DOMAIN_OBJECT = 'Object';
    // 逻辑类名前缀
    const logicClassNamePrefix = projectInfo.logicClassNamePrefix;

    // Ejs模版文件基础路径api包
    const autoEjsApiBasePath = '{projectCode}-auto-api/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径api包
    const autoSourceApiBasePath = `${fs.getAlias("projectCode")}-auto-api/src/main/java/${fs.getAlias("basePackage")}/auto`;

    if (apis === null || apis.length === 0) {
        return;
    }

    // 导包
    let commonImports: string[] = [];
    commonImports.push(`import ${projectInfo.basePackage}.auto.enums.*;`);

    for (const api of apis) {
        const apiDefinitions: any[] = api.apiDefinitions;
        const entityName = util.capFirst(api.className);
        const moduleType = api.moduleType;
        for (let apiDefinition of apiDefinitions) {
            const base = apiDefinition.base;

            if (base.status != 'UNFINISH' && base.subType !== "SWAGGER") {
                // 设置出参类型的命名
                let outParamType = '';
                const outParam = apiDefinition.outParams.find(m => m.propertyType === DATA_DOMAIN_OBJECT);
                if (outParam) {
                    // 出参对象的命名
                    outParamType = util.capFirst(logicClassNamePrefix) + _fn.getOutputObjectRealType(base.apiType, base.className, base.methodName);

                    let basePackage = projectInfo.basePackage + ".auto.pojo.vo.logic";
                    // vo对象
                    await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/logic/${outParamType}.java`,
                        await ejs.render(
                            await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/logic/Logic_EntityVO.ftpl.ejs`),
                            {
                                apiDefinition: apiDefinition,
                                entityName: entityName,
                                moduleType: moduleType,
                                tables: tables,
                                projectInfo: projectInfo,
                                baseDependence: baseDependence,
                                basePackage: basePackage,
                                apiClassName: outParamType,
                                logicImports: commonImports,
                                logicClassNamePrefix: logicClassNamePrefix,
                                util: util,
                                fn: _fn
                            }));
                }

                // 设置入参类型的命名
                let inParamType = '';
                const inParam = apiDefinition.inputParams.find(m => m.propertyType === DATA_DOMAIN_OBJECT);
                if (inParam) {
                    // 入参对象的命名
                    inParamType = util.capFirst(logicClassNamePrefix) + _fn.getInputObjectRealType(base.apiType, base.className, base.methodName);

                    // form对象
                    if (_fn.isInputObjectForm(base.apiType) === 'update') {

                        let basePackage = projectInfo.basePackage + ".auto.pojo.form.logic";

                        await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/logic/${inParamType}.java`,
                            await ejs.render(
                                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/logic/Logic_EntityForm.ftpl.ejs`),
                                {
                                    apiDefinition: apiDefinition,
                                    projectInfo: projectInfo,
                                    entityName: entityName,
                                    moduleType: moduleType,
                                    tables: tables,
                                    baseDependence: baseDependence,
                                    basePackage: basePackage,
                                    apiClassName: inParamType,
                                    logicImports: commonImports,
                                    logicClassNamePrefix: logicClassNamePrefix,
                                    util: util,
                                    fn: _fn
                                }));

                        if (base.apiType === 'START_WORK_FLOW') {
                            let apiClassName = util.capFirst(logicClassNamePrefix) + util.capFirst(base.className)  + util.capFirst(base.methodName);
                            await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/logic/${apiClassName}DTO.java`,
                                await ejs.render(
                                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/logic/Logic_EntityDTO.ftpl.ejs`),
                                    {
                                        apiDefinition: apiDefinition,
                                        projectInfo: projectInfo,
                                        entityName: entityName,
                                        moduleType: moduleType,
                                        tables: tables,
                                        baseDependence: baseDependence,
                                        basePackage: basePackage,
                                        apiClassName: apiClassName,
                                        logicImports: commonImports,
                                        logicClassNamePrefix: logicClassNamePrefix,
                                        util: util,
                                        fn: _fn
                                    }));
                        }

                    } else {

                        let basePackage = projectInfo.basePackage + ".auto.pojo.query.logic";

                        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/logic/${inParamType}.java`,
                            await ejs.render(
                                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/logic/Logic_EntityQuery.ftpl.ejs`),
                                {
                                    tables: tables,
                                    apiDefinition: apiDefinition,
                                    projectInfo: projectInfo,
                                    baseDependence: baseDependence,
                                    basePackage: basePackage,
                                    apiClassName: inParamType,
                                    logicImports: commonImports,
                                    logicClassNamePrefix: logicClassNamePrefix,
                                    util: util,
                                    fn: _fn
                                }));

                    }
                }
            }
            if (apiDefinition.connectorAINodes) {
                for (let connectorAINode of apiDefinition.connectorAINodes) {
                    let basePackage = projectInfo.basePackage + ".auto.pojo.domain";
                    let ParamType = "Connector" + util.capFirst(connectorAINode.name) + "Query";
                    await fs.writeFile(`${autoSourceApiBasePath}/pojo/domain/${ParamType}.java`,
                        await ejs.render(
                            await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/domain/ConnectorQuery.ftpl.ejs`),
                            {
                                connectorMethodName: connectorAINode.name,
                                tables: tables,
                                apiDefinition: apiDefinition,
                                projectInfo: projectInfo,
                                baseDependence: baseDependence,
                                basePackage: basePackage,
                                apiClassName: ParamType,
                                logicImports: commonImports,
                                logicClassNamePrefix: logicClassNamePrefix,
                                inputParamList: connectorAINode.nodeInputParams,
                                util: util,
                                fn: _fn
                            }));

                    basePackage = projectInfo.basePackage + ".auto.pojo.domain";
                    ParamType = "Connector" + util.capFirst(connectorAINode.name) + "VO";
                    await fs.writeFile(`${autoSourceApiBasePath}/pojo/domain/${ParamType}.java`,
                        await ejs.render(
                            await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/domain/ConnectorVO.ftpl.ejs`),
                            {
                                connectorMethodName: connectorAINode.name,
                                tables: tables,
                                apiDefinition: apiDefinition,
                                projectInfo: projectInfo,
                                baseDependence: baseDependence,
                                basePackage: basePackage,
                                apiClassName: ParamType,
                                logicImports: commonImports,
                                logicClassNamePrefix: logicClassNamePrefix,
                                outParamList: connectorAINode.nodeOutputParams,
                                util: util,
                                fn: _fn
                            }));

                }
            }
        }
    }

    let basePackage = projectInfo.basePackage + ".auto.pojo.vo.logic";

    await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/logic/package-info.java`,
        await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/logic/package-info.ftpl.ejs`),
            {basePackage: basePackage}));

    basePackage = projectInfo.basePackage + ".auto.pojo.form.logic";

    await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/logic/package-info.java`,
        await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/logic/package-info.ftpl.ejs`),
            {basePackage: basePackage}));

    basePackage = projectInfo.basePackage + ".auto.pojo.query.logic";

    await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/logic/package-info.java`,
        await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/logic/package-info.ftpl.ejs`),
            {basePackage: basePackage}));

}
