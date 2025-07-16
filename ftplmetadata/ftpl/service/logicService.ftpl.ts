import {ejs, fs, util} from '@flydiy/sandbox';
import {SqlInfo_7_0} from "../../hook/entity/7.0/sql-7.0";
import {LogicActionNode_7_0, LogicFuncNode_7_0} from "../../hook/entity/7.0/logic-7.0";
import {MainHandler} from "../../handler.interface";
import {FN} from "../../function/util/fn.util";

export function register() {
    return new LogicServiceFtpl();
}

export class LogicServiceFtpl extends MainHandler {


    in: {
        projectInfo: any,
        apis: any,
        tableRelations: any,
        sqlInfos: any,
        baseDependence: any,
        projectCode: string,
        basePackage: string,
        tables: any[],
    }
    private fn: {
        isInputObjectForm: any,
        isHaveOutputParams: any,
        isHaveInputParams: any,
        getOutputObjectRealType: any,
        getInputObjectRealType: any,
        getFieldList: any,
        getTreeField: any,
    };

    init(MD: any) {
        this.in = {
            projectInfo: MD.projectInfo,
            apis: MD.apis,
            tableRelations: MD.tableRelations,
            sqlInfos: MD.sqlInfos,
            baseDependence: MD.projectInfo.baseDependence,
            projectCode: MD.projectCode,
            basePackage: MD.basePackage,
            tables: MD.tables as any[],

        }

        this.fn = {
            isHaveOutputParams: (logicId: string) => FN.isHaveOutputParams(this.in.apis, logicId),
            isHaveInputParams: (logicId: string) => FN.isHaveInputParams(this.in.apis, logicId),
            getFieldList: (className: string) => FN.getFieldList_V8(this.in.tables, className),
            isInputObjectForm: FN.isInputObjectForm,
            getInputObjectRealType: FN.getInputObjectRealType,
            getOutputObjectRealType: FN.getOutputObjectRealType,
            getTreeField: FN.getTreeField_V_8,
        }

    }

    async action() {

        const apis = this.in.apis;
        const projectInfo = this.in.projectInfo;
        const tableRelations = this.in.tableRelations;
        const sqlInfos: SqlInfo_7_0[] = this.in.sqlInfos;
        const baseDependence = this.in.baseDependence;
        // 数据表模型类名前缀
        const tableClassNamePrefix = projectInfo.tableClassNamePrefix;
        // 逻辑类名前缀
        const logicClassNamePrefix = projectInfo.logicClassNamePrefix;
        // 主从表模型类名前缀
        const tableRelationClassNamePrefix = projectInfo.tableRelationClassNamePrefix;
        const templateCode = projectInfo.templateCode;

        // 主键id数据类型
        let idType = null;
        // 类名
        let className = null;
        // 逻辑引用模型类型
        let moduleType = null;
        // Ejs模版文件基础路径
        const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
        // 代码源文件的基础路径
        const autoSourceBasePath = `${this.in.projectCode}-auto/src/main/java/${this.in.basePackage}/auto`;
        // Ejs模版文件基础路径api包
        const autoEjsApiBasePath = '{projectCode}-auto-api/src/main/java/{basePackage}/auto';
        // 代码源文件的基础路径api包
        const autoSourceApiBasePath = `${this.in.projectCode}-auto-api/src/main/java/${this.in.basePackage}/auto`;
        // 代码源文件的基础路径service包
        const autoSourceServiceBasePath = `${this.in.projectCode}-auto-service/src/main/java/${this.in.basePackage}/auto`;

        if (apis === null || apis.length === 0) {
            return;
        }

        const hasSqlModels = sqlInfos.length > 0;

        for (const api of apis) {

            // 获取主键类型
            idType = '';
            className = api.className;
            moduleType = api.moduleType;
            const logicServiceType = util.capFirst(logicClassNamePrefix) + api.className + 'LogicService';
            const logicRemoteServiceType = util.capFirst(logicClassNamePrefix) + api.className + 'LogicRemoteService';
            const logicPluginType = util.capFirst(logicClassNamePrefix) + api.className + 'LogicPlugin';
            const hasWorkflow = api.apiDefinitions.includes(m => m.apiType === 'START_WORK_FLOW');
            const funcNodes: LogicFuncNode_7_0[] = [];
            const actionNodes: LogicActionNode_7_0[] = [];

            for (const apiDefinition of api.apiDefinitions) {

                for (const funcNode of apiDefinition.funcNodes) {
                    funcNodes.push(funcNode);
                }

                for (const actionNode of apiDefinition.actionNodes) {
                    actionNodes.push(actionNode);
                }

            }
            let logicServiceImports: string[] = [];
            let logicServiceImplImports: string[] = [];
            let logicPluginImports: string[] = [];

            logicServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.*;`);

            if (templateCode === 'server-runtime') {
                logicServiceImplImports.push('import cn.flydiy.cloud.common.utils.TenantContext;');
                logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.api.system.RuntimeTenantApi;`);
            }

            logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.dao.*;`);
            logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.*;`);
            logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.service.logic.*;`);
            logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.system.*;`);
            logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.*;`);
            logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.*;`);
            logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.service.connector.ConnectorService;`);

            logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.plugin.logic.${logicPluginType};`);
            logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.service.system.RemoteUserApiService;`);

            logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.util.ExcelTranslateUtil;`);
            logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.util.HeaderUtil;`);
            logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.util.ExcelToPdfUtil;`);
            logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.util.JxlsUtil;`);
            logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.util.PoiUtil;`);

            if (!projectInfo.isMonolithic) {
                logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.service.ai.AiService;`);
                logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.service.system.AiGCService;`);
            }

            if (projectInfo.isDubbo) {
                logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.service.system.RemoteUserApiRemoteService;`);
                logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.service.ai.AiRemoteService;`);
                logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.service.system.AiGCRemoteService;`);
                logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.service.connector.ConnectorRemoteService;`);

            }

            const apiHasVo = api.apiDefinitions.filter(m => m.subType !== 'JOB').some(m => m.outParams.some(item => item.propertyType == "Object"));
            const logicApiHasVo = funcNodes.filter(m => m.apiType && FN.isOutputObject(m.apiType) && m.subType !== 'JOB').some(m => this.fn.isHaveOutputParams(m.modelId));
            const sysApiHasVo = actionNodes.filter(m => m.methodApiType && (this.fn.isInputObjectForm(m.methodApiType) === 'query' || this.fn.isInputObjectForm(m.methodApiType) === 'advance_query'));

            if (apiHasVo || logicApiHasVo) {
                logicServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.logic.*;`);

                logicPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.logic.*;`);

                logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.logic.*;`);
            }

            // 判断是否有模型
            if (api.apiDefinitions[0].base.isHaveModel) {
                logicServiceImplImports = logicServiceImplImports.filter(item => item !== `import ${projectInfo.basePackage}.auto.pojo.vo.basics.*;`)
                logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.*;`);
                logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.convert.basics.*;`);
                logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.service.basics.*;`);
                logicServiceImplImports = logicServiceImplImports.filter(item => item !== `import ${projectInfo.basePackage}.auto.pojo.form.basics.*;`)
                logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.*;`);
                logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.*;`);
                logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.*;`);
                logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.*;`);
                logicServiceImplImports = logicServiceImplImports.filter(item => item !== `import ${projectInfo.basePackage}.auto.pojo.query.basics.*;`)
                logicServiceImplImports = logicServiceImplImports.filter(item => item !== `import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.*;`)
                logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.*;`);
                logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.*;`);
                logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.*;`);
                logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.convert.master.*;`)
                logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.service.master.*;`)
                logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.*;`)
                logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.rule.*;`)
                logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.*;`)
                logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.*;`)
            }

            const apiHasForm = api.apiDefinitions.filter(m => this.fn.isInputObjectForm(m.base.apiType) === 'update' && m.base.subType !== 'JOB').some(m => m.inputParams.length);
            const logicApiHasForm = funcNodes.filter(m => m.apiType && this.fn.isInputObjectForm(m.apiType) === 'update' && m.subType !== 'JOB').some(m => this.fn.isHaveInputParams(m.modelId));
            const sysApiHasForm = actionNodes.filter(m => m.methodApiType && this.fn.isInputObjectForm(m.methodApiType) === 'update');

            if (apiHasForm || logicApiHasForm) {
                logicServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.logic.*;`);
                logicPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.logic.*;`);
                logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.logic.*;`);
            }

            const apiHasQuery = api.apiDefinitions.filter(m => this.fn.isInputObjectForm(m.base.apiType) === 'query' && m.base.subType !== 'JOB').some(m => m.inputParams.length);
            // 判断是否只有SQL逻辑
            const isOnlySql = api.apiDefinitions.filter(m => this.fn.isInputObjectForm(m.base.apiType) === 'query' && m.base.subType === 'SQL').length === api.apiDefinitions.length;
            const logicApiHasQuery = funcNodes.filter(m => m.apiType && this.fn.isInputObjectForm(m.apiType) === 'query' && m.subType !== 'JOB').some(m => this.fn.isHaveInputParams(m.modelId));
            const sysApiHasQuery = actionNodes.filter(m => m.methodApiType && this.fn.isInputObjectForm(m.methodApiType) === 'query');

            if (apiHasQuery || logicApiHasQuery) {
                logicServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.logic.*;`);
                logicPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.logic.*;`);
                logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.logic.*;`);
            }


            const apiHasAdvanceQuery = api.apiDefinitions.filter(m => this.fn.isInputObjectForm(m.base.apiType) === 'advance_query' && m.base.subType !== 'SWAGGER' && m.base.subType !== 'APPLICATION' && m.base.subType !== 'JOB').some(m => m.inputParams.length);
            const logicApiHasAdvanceQuery = funcNodes.filter(m => m.apiType && this.fn.isInputObjectForm(m.apiType) === 'advance_query' && m.subType !== 'SWAGGER' && m.subType !== 'APPLICATION' && m.subType !== 'JOB').some(m => this.fn.isHaveInputParams(m.modelId));

            if (apiHasAdvanceQuery || logicApiHasAdvanceQuery) {
                logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.*;`);
                logicPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.*;`);
            }

            if (hasSqlModels) {
                logicServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.domain.*;`);
                logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.service.sql.*;`)
                // logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.*;`)
                logicPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.domain.*;`);

            }
            const hasConnector = api.apiDefinitions.filter(m => m.connectorAINodes && m.connectorAINodes.length > 0).length > 0;
            if (hasSqlModels || hasConnector) {
                logicServiceImplImports.push(`import ${projectInfo.basePackage}.auto.pojo.domain.*;`);
            }

            if (hasWorkflow && !projectInfo.isMonolithic) {
                logicServiceImports.push('import cn.flydiy.cloud.plugin.flowcenter.constant.ProcessStatusEnum;');
                logicServiceImports.push('import cn.flydiy.cloud.plugin.flowcenter.feign.WorkflowFeignClient;');
                logicServiceImports.push('import cn.flydiy.cloud.plugin.flowcenter.pojo.vo.ProcessHandlerParamsVo;');
                logicServiceImports.push('import cn.flydiy.cloud.plugin.flowcenter.pojo.vo.ProcessOperationVO;');

                logicServiceImplImports.push('import cn.flydiy.cloud.plugin.flowcenter.constant.ProcessStatusEnum;');
                logicServiceImplImports.push('import cn.flydiy.cloud.plugin.flowcenter.feign.WorkflowFeignClient;');
                logicServiceImplImports.push('import cn.flydiy.cloud.plugin.flowcenter.pojo.vo.ProcessHandlerParamsVo;');
                logicServiceImplImports.push('import cn.flydiy.cloud.plugin.flowcenter.pojo.vo.ProcessOperationVO;');
            }

            let logicRemoteServiceImports: string[] = [...logicServiceImports];

            logicServiceImports.push(`import ${projectInfo.basePackage}.auto.dao.*;`);
            logicServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.*;`);

            let isGenerate = false;
            api.apiDefinitions.forEach(apiDefinition => {
                if (apiDefinition.base.subType !== "SWAGGER" && apiDefinition.base.subType !== "JOB" && apiDefinition.base.subType !== "APPLICATION") {
                    isGenerate = true;
                }
            })

            // service
            let basePackage = projectInfo.basePackage + ".auto.service.logic";

            if (isGenerate) {
                if (projectInfo.isDubbo) {
                    await fs.writeFile(`${autoSourceApiBasePath}/service/logic/${logicRemoteServiceType}.java`, await ejs.render(
                        await fs.getFtplEjs(`/${autoEjsApiBasePath}/service/logic/Logic_EntityRemoteService.ftpl.ejs`),
                        {
                            api: api,
                            projectInfo: projectInfo,
                            apiClassName: className,
                            idType: idType,
                            baseDependence: baseDependence,
                            util: util,
                            fn: this.fn,
                            basePackage: basePackage,
                            logicServiceImports: logicRemoteServiceImports,
                            logicClassNamePrefix: util.capFirst(logicClassNamePrefix)
                        }));

                    await fs.writeFile(`${autoSourceServiceBasePath}/service/logic/${logicServiceType}.java`, await ejs.render(
                        await fs.getFtplEjs(`/${autoEjsBasePath}/service/logic/Logic_EntityService.ftpl.ejs`),
                        {
                            api: api,
                            projectInfo: projectInfo,
                            apiClassName: className,
                            idType: idType,
                            baseDependence: baseDependence,
                            util: util,
                            fn: this.fn,
                            basePackage: basePackage,
                            logicServiceImports: logicServiceImports,
                            logicClassNamePrefix: util.capFirst(logicClassNamePrefix)
                        }));
                } else {
                    await fs.writeFile(`${autoSourceBasePath}/service/logic/${logicServiceType}.java`, await ejs.render(
                        await fs.getFtplEjs(`/${autoEjsBasePath}/service/logic/Logic_EntityService.ftpl.ejs`),
                        {
                            api: api,
                            projectInfo: projectInfo,
                            apiClassName: className,
                            idType: idType,
                            baseDependence: baseDependence,
                            util: util,
                            fn: this.fn,
                            basePackage: basePackage,
                            logicServiceImports: logicServiceImports,
                            logicClassNamePrefix: util.capFirst(logicClassNamePrefix)
                        }));
                }
            }

            // serviceImpl
            basePackage = projectInfo.basePackage + ".auto.service.logic.impl";

            if (isGenerate) {
                if (projectInfo.isDubbo) {
                    await fs.writeFile(`${autoSourceServiceBasePath}/service/logic/impl/${logicServiceType}Impl.java`, await ejs.render(
                        await fs.getFtplEjs(`/${autoEjsBasePath}/service/logic/impl/Logic_EntityServiceImpl.ftpl.ejs`),
                        {
                            api: api,
                            projectInfo: projectInfo,
                            apiClassName: className,
                            logicPluginType: logicPluginType,
                            idType: idType,
                            baseDependence: baseDependence,
                            basePackage: basePackage,
                            logicServiceImplImports: logicServiceImplImports,
                            util: util,
                            fn: this.fn,
                            logicClassNamePrefix: util.capFirst(logicClassNamePrefix),
                            tableClassNamePrefix: util.capFirst(tableClassNamePrefix),
                            tableRelationClassNamePrefix: util.capFirst(tableRelationClassNamePrefix)
                        }));
                } else {
                    await fs.writeFile(`${autoSourceBasePath}/service/logic/impl/${logicServiceType}Impl.java`, await ejs.render(
                        await fs.getFtplEjs(`/${autoEjsBasePath}/service/logic/impl/Logic_EntityServiceImpl.ftpl.ejs`),
                        {
                            api: api,
                            projectInfo: projectInfo,
                            apiClassName: className,
                            logicPluginType: logicPluginType,
                            idType: idType,
                            baseDependence: baseDependence,
                            basePackage: basePackage,
                            logicServiceImplImports: logicServiceImplImports,
                            util: util,
                            fn: this.fn,
                            logicClassNamePrefix: util.capFirst(logicClassNamePrefix),
                            tableClassNamePrefix: util.capFirst(tableClassNamePrefix),
                            tableRelationClassNamePrefix: util.capFirst(tableRelationClassNamePrefix)
                        }));
                }
            }

            // job
            for (const apiDefinition of api.apiDefinitions) {
                if (apiDefinition.base.subType === "JOB") {
                    let jobImports = logicServiceImplImports.filter(item => item !== `import ${projectInfo.basePackage}.auto.plugin.logic.${logicPluginType};`)
                    jobImports.push(`import ${projectInfo.basePackage}.auto.util.*;`)
                    basePackage = projectInfo.basePackage + ".auto.job";
                    await fs.writeFile(`${autoSourceBasePath}/job/${api.className + apiDefinition.base.methodName}JobHandler.java`, await ejs.render(
                        await fs.getFtplEjs(`/${autoEjsBasePath}/job/Job_Handler.ftpl.ejs`),
                        {
                            apiDefinition: apiDefinition,
                            api: api,
                            projectInfo: projectInfo,
                            apiClassName: className,
                            logicPluginType: logicPluginType,
                            idType: idType,
                            baseDependence: baseDependence,
                            basePackage: basePackage,
                            jobImports: jobImports,
                            util: util,
                            tableClassNamePrefix: util.capFirst(tableClassNamePrefix),
                            logicClassNamePrefix: util.capFirst(logicClassNamePrefix),
                            tableRelationClassNamePrefix: util.capFirst(tableRelationClassNamePrefix)
                        }));
                }
            }

            // plugin
            basePackage = projectInfo.basePackage + ".auto.plugin.logic";
            let criteriaClassNamePrefix = '';
            if (moduleType === 'ENTITY') {
                criteriaClassNamePrefix = util.capFirst(tableClassNamePrefix);
            } else if (moduleType === 'DTO') {
                criteriaClassNamePrefix = util.capFirst(tableRelationClassNamePrefix);
            }

            await fs.writeFile(`${autoSourceBasePath}/plugin/logic/${logicPluginType}.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/plugin/logic/Logic_Plugin.ftpl.ejs`),
                {
                    api: api,
                    projectInfo: projectInfo,
                    logicPluginType: logicPluginType,
                    logicServiceType: logicServiceType,
                    apiClassName: className,
                    idType: idType,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    logicPluginImports: logicPluginImports,
                    util: util,
                    fn: this.fn,
                    logicClassNamePrefix: util.capFirst(logicClassNamePrefix),
                    criteriaClassNamePrefix: criteriaClassNamePrefix
                }));

        }
        let basePackage = projectInfo.basePackage + ".auto.service.logic.impl";

        if (!projectInfo.isDubbo) {
            await fs.writeFile(`${autoSourceBasePath}/service/logic/impl/package-info.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/service/logic/impl/package-info.ftpl.ejs`),
                {
                    basePackage: basePackage
                }));
        }
    }
}
