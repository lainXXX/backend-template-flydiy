import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';
import {ApiDefinition_6_0} from "../../hook/04-init-logic.ftpl";

export async function main() {
    const apis = MD.apis;
    const projectInfo = MD.projectInfo;
    const tables = MD.tables;
    const baseDependence = MD.projectInfo.baseDependence;
    const DATA_DOMAIN_OBJECT = 'Object';

    // Ejs模版文件基础路径api包
    const autoEjsApiBasePath = '{projectCode}-auto-api/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径api包
    const autoSourceApiBasePath = `${fs.getAlias("projectCode")}-auto-api/src/main/java/${fs.getAlias("basePackage")}/auto`;

    if (apis === null || apis.length === 0) {
        return;
    }
    //是否有树形接口
    let enableTreeList = false;
    for (const table of tables) {
        table.fields.forEach(field => {
            if (field.enableTreeList === '1') {
                enableTreeList = true;
            }
        })
    }

    for (const api of apis) {
        const apiDefinitions: any[] = api.apiDefinitions;
        const entityName = util.capFirst(api.className);
        const moduleType = api.moduleType;

        for (let apiDefinition of apiDefinitions) {
            const base = apiDefinition.base;

            if (base.status != 'UNFINISH') {
                // 设置出参类型的命名
                let outParamType = '';
                const outParam = apiDefinition.outParams.find(m => m.propertyType === DATA_DOMAIN_OBJECT);
                if (outParam) {
                    // 出参对象的命名
                    outParamType = _fn.getOutputObjectRealType(base.apiType, base.className, base.methodName);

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
                                enableTreeList: enableTreeList,
                                apiClassName: outParamType,
                                util: util,
                                fn: _fn
                            }));
                }

                // 设置入参类型的命名
                let inParamType = '';
                const inParam = apiDefinition.inputParams.find(m => m.propertyType === DATA_DOMAIN_OBJECT);
                if (inParam) {
                    // 入参对象的命名
                    inParamType = _fn.getInputObjectRealType(base.apiType, base.className, base.methodName);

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
                                    util: util,
                                    fn: _fn
                                }));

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
                                    util: util,
                                    fn: _fn
                                }));

                    }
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

    await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/query/package-info.java`,
        await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/logic/package-info.ftpl.ejs`),
            {basePackage: basePackage}));

}
