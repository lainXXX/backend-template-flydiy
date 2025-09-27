import {dataSource, ejs, fs, util} from '@flydiy/sandbox';
import {MainHandler} from "../../handler.interface";
import {FN} from "../../function/util/fn.util";
import {Model_8_0, Model_Field_8_0, Model_Field_V2} from "../../hook/entity/8.0/model-8.0";

export function register() {
    return new WebFtpl();
}

export class WebFtpl extends MainHandler {


    in: {
        projectInfo: any,
        baseDependence: any,
        apis: any,
        tables: any,
        templateConfig: any,
        projectCode: string,
        basePackage: string,
        modelRules: any,
    }

    fn: {
        getPrimaryKey_V8: any,
        isInputObjectForm: any,
        getOutputObjectRealType: any,
        getInputObjectRealType: any,
        getUnPackageInputParams: any,
        getUnPackageOutputParams: any,
        getFieldByModelCodeAndId: any
    }

    init(MD: any) {
        this.in = {
            projectInfo: MD.projectInfo,
            baseDependence: MD.projectInfo.baseDependence,
            apis: MD.apis,
            tables: MD.tables,
            templateConfig: MD.templateConfig,
            projectCode: MD.projectCode,
            basePackage: MD.basePackage,
            modelRules: MD.submitRuleList,
        }
        this.fn = {
            getPrimaryKey_V8: (className: any) => FN.getPrimaryKey_V8(this.in.tables, className),
            isInputObjectForm: FN.isInputObjectForm,
            getInputObjectRealType: FN.getInputObjectRealType,
            getOutputObjectRealType: FN.getOutputObjectRealType,
            getUnPackageInputParams: FN.getUnPackageInputParams,
            getUnPackageOutputParams: FN.getUnPackageOutputParams,
            getFieldByModelCodeAndId: FN.getFieldByModelCodeAndId_V8
        }
    }

    async action() {

        const apis: any[] = this.in.apis;
        const projectInfo = this.in.projectInfo;
        const baseDependence = this.in.baseDependence;
        const tables: Model_8_0[] = this.in.tables;

        // 下段模型的校验代码只定义了未作用于模板中
        const modelRules = this.in.modelRules;
        // 根据refModelCode对modelRules进行分组
        const modelRulesByModelCode = new Map<string, any[]>();
        if (modelRules != null && modelRules.length > 0) {
            modelRules.forEach((rule: any) => {
                if (rule.refModelCode && rule.refModelCode.trim() !== "") {
                    const modelCode = rule.refModelCode.trim();
                    if (!modelRulesByModelCode.has(modelCode)) {
                        modelRulesByModelCode.set(modelCode, []);
                    }
                    modelRulesByModelCode.get(modelCode)!.push(rule);
                }
            });
        }
        
        let auditorFields: string[] = [];


        // 数据表模型类名前缀
        const tableClassNamePrefix = projectInfo.tableClassNamePrefix;
        // 逻辑类名前缀
        const logicClassNamePrefix = projectInfo.logicClassNamePrefix;
        // 主从表模型类名前缀
        const tableRelationClassNamePrefix = projectInfo.tableRelationClassNamePrefix;

        // Ejs模版文件基础路径
        const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
        // Ejs模版文件基础路径api包
        const autoEjsApiBasePath = '{projectCode}-auto-api/src/main/java/{basePackage}/auto';
        // 代码源文件的基础路径
        const autoSourceBasePath = `${this.in.projectCode}-auto/src/main/java/${this.in.basePackage}/auto`;
        // 代码源文件的基础路径api包
        const autoSourceApiBasePath = `${this.in.projectCode}-auto-api/src/main/java/${this.in.basePackage}/auto`;
        // 代码源文件的基础路径controller包
        const autoSourceControllerBasePath = `${this.in.projectCode}-auto-controller/src/main/java/${this.in.basePackage}/auto`;
        // 代码源文件的基础路径service包
        const autoSourceServiceBasePath = `${this.in.projectCode}-auto-service/src/main/java/${this.in.basePackage}/auto`;

        //生成默认的feign接口
        let basePackage = projectInfo.basePackage + ".auto.api";

        let sequenceRuleImports: string[] = [];
        sequenceRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.FindSequenceQueryRule;`);

        await fs.writeFile(`${autoSourceApiBasePath}/api/system/SequenceRuleApi.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/api/system/SequenceRuleApi.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                basePackage: basePackage + ".system",
                sequenceRuleImports: sequenceRuleImports,
                util: util,
            }));

        if (tables != null && tables.length != 0 && this.in.templateConfig.noneBasicController != true) {

            for (const tableInfo of tables) {

                // 如果controller下没有API需要生成，则不生成controller
                if (tableInfo.extendJson.omitBasicController == true) {
                    continue;
                }

                const modelFields = tableInfo.modelFields;

                if (modelFields != null && modelFields.length > 0) {
                    const fieldSysList = modelFields.filter(m => m.fieldType === 'USER_SINGLE_CHOICE' && m.isSys && m.bizType !== "COMMON");
                    if (fieldSysList != null && fieldSysList.length > 0) {
                        for (const item of fieldSysList) {
                            if (item.fieldType === 'USER_SINGLE_CHOICE' && !auditorFields.includes(item.fieldName)) {
                                auditorFields.push(item.fieldName)
                            }
                        }
                    }
                }

                // 主键id数据类型
                const originalClassName = tableInfo.code;
                const className = util.capFirst(tableClassNamePrefix + tableInfo.code);
                let field = this.fn.getPrimaryKey_V8(originalClassName);
                let idType = field.codeFieldType;
                // 默认controller
                let basePackage = '';
                let basicControllerImports: string[] = [];

                basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}Form;`);
                basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${className}Query;`);
                basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}VO;`);
                if (projectInfo.isDubbo) {
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.service.basics.${className}RemoteService;`);
                } else {
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.service.basics.${className}Service;`);
                }
                basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}DTO;`);
                basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${className}FuzzyQuery;`);
                basicControllerImports.push(`import ${projectInfo.basePackage}.auto.util.ExcelTranslateUtil;`);
                basicControllerImports.push(`import ${projectInfo.basePackage}.auto.util.ObjectIsNotNullUtil;`);
                basicControllerImports.push(`import ${projectInfo.basePackage}.auto.extend.poi.excel.*;`);
                basicControllerImports.push(`import ${projectInfo.basePackage}.auto.enums.ImportModeEnum;`);
                basicControllerImports.push(`import ${projectInfo.basePackage}.auto.enums.ImportRuleEnum;`);
                basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.ExportResultVO;`);


                // 是否有树形接口
                let enableTreeList = false;
                const modelConfig = tableInfo.modelConfig;
                if (modelConfig != null && modelConfig.enableTreeStructure) {
                    enableTreeList = true;
                }

                let f = false

                // 是否生成basic的controller
                let skipControllers: string[] = [];
                if (tableInfo.extendJson && tableInfo.extendJson.skipControllers) {
                    skipControllers = tableInfo.extendJson.skipControllers;
                }

                if (skipControllers.indexOf("ADVANCE_SEARCH") == -1) {
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className + "AdvancePageList"}Criteria;`);
                }

                if (skipControllers.indexOf("ADVANCE_FINDONE_BY_PARAM") == -1) {
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className + "AdvanceListOne"}Criteria;`);
                }

                if (skipControllers.indexOf("ADVANCE_FINDALL") == -1) {
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className + "AdvanceList"}Criteria;`);
                }

                if (skipControllers.indexOf("ADVANCE_COUNT_SEARCH") == -1) {
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className + "AdvanceListCount"}Criteria;`);
                }

                if (skipControllers.indexOf("ADVANCE_EXPORT") == -1) {
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className + "AdvanceExport"}Criteria;`);
                }

                if (skipControllers.indexOf('WORK_FLOW_APPROVAL') == -1 && !projectInfo.isMonolithic) {
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.ApprovalForm;`);
                }
                if (skipControllers.indexOf('PROCESS_START') == -1 && !projectInfo.isMonolithic) {
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}ProcessStartForm;`);
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}ProcessStartVO;`);
                }
                if (skipControllers.indexOf('PROCESS_TASK_HANDLE') == -1 && !projectInfo.isMonolithic) {
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}ProcessTaskHandleForm;`);
                }
                if (skipControllers.indexOf('PROCESS_TASKS') == -1 && !projectInfo.isMonolithic) {
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}ProcessTasksVO;`);
                }
                if (skipControllers.indexOf('PROCESS_CHART') == -1 && !projectInfo.isMonolithic) {
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}ProcessChartVO;`);
                }
                if (skipControllers.indexOf('PROCESS_STATUS') == -1 && !projectInfo.isMonolithic) {
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}ProcessStatusVO;`);
                }
                if (skipControllers.indexOf('UNIVERSAL_SELECTION') == -1) {
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${className}UniversalSelectionQuery;`);
                }
                if (skipControllers.indexOf('PROCESS_PERMS') == -1 && !projectInfo.isMonolithic) {
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}ProcessPermsVO;`);
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${className}ProcessPermsQuery;`);
                }
                if (skipControllers.indexOf('EXPORT') == -1) {
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${className}ExportQuery;`);

                    if (f == false) {
                        basicControllerImports.push('import javax.servlet.http.HttpServletRequest;');
                        basicControllerImports.push('import javax.servlet.http.HttpServletResponse;');
                    }
                    f = true
                }

                if (skipControllers.indexOf('EXPORT') == -1) {
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}ExportVO;`);
                }

                if (skipControllers.indexOf('ADVANCE_EXPORT') == -1) {
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}AdvanceExportVO;`);
                }
                if (skipControllers.indexOf('EXPORT') == -1 || skipControllers.indexOf('ADVANCE_EXPORT') == -1) {
                    if (projectInfo.modelVersionType != 'NEW') {
                        basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.ExportResultVO;`);
                    }
                }

                if (skipControllers.indexOf('IMPORT') == -1) {
                    basicControllerImports.push('import org.springframework.web.multipart.MultipartFile;');
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}ImportExcelForm;`);
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.ImportResultVO;`);
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${className}DownloadTemplateQuery;`);
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}DownloadTemplateVO;`);
                }

                if (projectInfo.modelVersionType == "1") {
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}SaveByModeForm;`);
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}UpdateByModeForm;`);
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}FlowForm;`);
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}SaveByModeResultVO;`);
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}UpdateByModeResultVO;`);
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}FlowVO;`);
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}DeleteByModeCriteria;`);
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}PageListByModeCriteria;`);
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}ListByModeCriteria;`);
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}PageListByModeVO;`);
                }

                const rule = modelRulesByModelCode.get(className);

                basePackage = projectInfo.basePackage + ".auto.web.basics.normal";
                let dictFields: string[] = tableInfo.modelFields.filter(t => "OPTIONS_SINGLE_CHOICE" == t.fieldType || "OPTIONS_MULTIPLE_CHOICE" == t.fieldType).map(k => k.fieldName);
                let enumFields: string[] = tableInfo.modelFields.filter(t => "OPTIONS_SINGLE_CHOICE" == t.fieldType || "OPTIONS_MULTIPLE_CHOICE" == t.fieldType).map(k => k.fieldName);
                let staffFields: Model_Field_8_0[] = tableInfo.modelFields.filter(t =>("USER_MULTIPLE_CHOICE" == t.fieldType || "USER_SINGLE_CHOICE" == t.fieldType) && !t.isSys);
                let deptFields: Model_Field_8_0[] = tableInfo.modelFields.filter(t => "DEPT_MULTIPLE_CHOICE" == t.fieldType || "DEPT_SINGLE_CHOICE" == t.fieldType || "orgBy" == t.fieldName);

                let dataScopes: string = null;
                let userArray: string[] = [];
                let orgArray: string[] = [];
                let auditorArray: string[] = [];
                if (projectInfo.modelVersionType == "1") {
                    let dataScopeArray: string[] = [];
                    this.buildDataScope(dataScopeArray, tableInfo)
                    if (dataScopeArray != null && dataScopeArray.length > 0) {
                        dataScopes = dataScopeArray.join(", ");
                    }
                    this.buildUserArray(userArray, tableInfo);
                    this.buildOrgArray(orgArray, tableInfo);
                    this.buildAuditorArray(auditorArray, tableInfo)
                }
                if (!projectInfo.isDubbo) {
                    await fs.writeFile(`${autoSourceBasePath}/web/basics/normal/${className}Controller.java`, await ejs.renderFtplEjs(
                        `/${autoEjsBasePath}/web/basics/normal/Table_EntityController.ftpl.ejs`,
                        {
                            enableTreeList: enableTreeList,
                            projectInfo: projectInfo,
                            className: className,
                            originalClassName: originalClassName,
                            table: tableInfo,
                            idType: idType,
                            baseDependence: baseDependence,
                            basicControllerImports: basicControllerImports,
                            basePackage: basePackage,
                            skipControllers: skipControllers,
                            util: util,
                            tableClassNamePrefix: util.capFirst(tableClassNamePrefix),
                            enumFields: enumFields,
                            auditorFields: auditorFields,
                            dictFields: dictFields,
                            staffFields: staffFields,
                            deptFields: deptFields,
                            dataScopes: dataScopes,
                            userArray: userArray,
                            orgArray: orgArray,
                            auditorArray: auditorArray,
                            modelRules: rule,
                        }));
                } else {
                    await fs.writeFile(`${autoSourceControllerBasePath}/web/basics/normal/${className}Controller.java`, await ejs.renderFtplEjs(
                        `/${autoEjsBasePath}/web/basics/normal/Table_EntityController.ftpl.ejs`,
                        {
                            enableTreeList: enableTreeList,
                            projectInfo: projectInfo,
                            className: className,
                            originalClassName: originalClassName,
                            table: tableInfo,
                            idType: idType,
                            baseDependence: baseDependence,
                            basicControllerImports: basicControllerImports,
                            basePackage: basePackage,
                            skipControllers: skipControllers,
                            util: util,
                            tableClassNamePrefix: util.capFirst(tableClassNamePrefix),
                            enumFields: enumFields,
                            auditorFields: auditorFields,
                            dictFields: dictFields,
                            staffFields: staffFields,
                            deptFields: deptFields,
                            dataScopes: dataScopes,
                            userArray: userArray,
                            orgArray: orgArray,
                            auditorArray: auditorArray,
                            modelRules: rule,
                        }));
                }
                basePackage = projectInfo.basePackage + ".auto.web.basics.inner";
                if (!projectInfo.isDubbo) {
                    await fs.writeFile(`${autoSourceBasePath}/web/basics/inner/${className}InnerController.java`, await ejs.renderFtplEjs(
                        `/${autoEjsBasePath}/web/basics/inner/Table_EntityInnerController.ftpl.ejs`,
                        {
                            enableTreeList: enableTreeList,
                            projectInfo: projectInfo,
                            className: className,
                            originalClassName: originalClassName,
                            table: tableInfo,
                            idType: idType,
                            baseDependence: baseDependence,
                            basicControllerImports: basicControllerImports,
                            basePackage: basePackage,
                            skipControllers: skipControllers,
                            util: util,
                            tableClassNamePrefix: util.capFirst(tableClassNamePrefix),
                            enumFields: enumFields,
                            auditorFields: auditorFields,
                            dictFields: dictFields,
                            staffFields: staffFields,
                            deptFields: deptFields,
                            dataScopes: dataScopes,
                            userArray: userArray,
                            orgArray: orgArray,
                            auditorArray: auditorArray
                        }));
                } else {
                    await fs.writeFile(`${autoSourceControllerBasePath}/web/basics/inner/${className}InnerController.java`, await ejs.renderFtplEjs(
                        `/${autoEjsBasePath}/web/basics/inner/Table_EntityInnerController.ftpl.ejs`,
                        {
                            enableTreeList: enableTreeList,
                            projectInfo: projectInfo,
                            className: className,
                            originalClassName: originalClassName,
                            table: tableInfo,
                            idType: idType,
                            baseDependence: baseDependence,
                            basicControllerImports: basicControllerImports,
                            basePackage: basePackage,
                            skipControllers: skipControllers,
                            util: util,
                            tableClassNamePrefix: util.capFirst(tableClassNamePrefix),
                            enumFields: enumFields,
                            auditorFields: auditorFields,
                            dictFields: dictFields,
                            staffFields: staffFields,
                            deptFields: deptFields,
                            dataScopes: dataScopes,
                            userArray: userArray,
                            orgArray: orgArray,
                            auditorArray: auditorArray
                        }));
                }
            }

        }

        // basePackage = projectInfo.basePackage + ".auto.web";
        // if (modelRules && modelRules.length > 0) {
        //     if (!projectInfo.isDubbo) {
        //         await fs.writeFile(`${autoSourceBasePath}/web/ValidationInput.java`, await ejs.renderFtplEjs(
        //             `/${autoEjsBasePath}/web/ValidationInput.ftpl.ejs`,
        //             {
        //                 projectInfo: projectInfo,
        //                 baseDependence: baseDependence,
        //                 basePackage: basePackage,
        //                 modelRules: modelRulesByModelCode,
        //                 util: util,
        //             }));
        //     } else {
        //         await fs.writeFile(`${autoSourceControllerBasePath}/web/ValidationInput.java`, await ejs.renderFtplEjs(
        //             `/${autoEjsBasePath}/web/ValidationInput.ftpl.ejs`,
        //             {
        //                 projectInfo: projectInfo,
        //                 baseDependence: baseDependence,
        //                 basePackage: basePackage,
        //                 modelRules: modelRulesByModelCode,
        //                 util: util,
        //             }));
        //     }
        // }

        basePackage = projectInfo.basePackage + ".auto.web";
        if (projectInfo.isDubbo && projectInfo.isThird) {
            await fs.writeFile(`${autoSourceControllerBasePath}/web/ConsumerDubboFilter.java`, await ejs.renderFtplEjs(
                `/${autoEjsBasePath}/web/ConsumerDubboFilter.ftpl.ejs`,
                {
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    util: util,
                }));
        }

        basePackage = projectInfo.basePackage + ".auto.web.system";
        if (projectInfo.isSyncDict) {
            if (projectInfo.templateCode !== 'server-runtime') {
                await fs.writeFile(`${autoSourceBasePath}/web/system/DictDataController.java`, await ejs.renderFtplEjs(
                    `/${autoEjsBasePath}/web/system/DictDataController.ftpl.ejs`,
                    {
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util,
                    }));
            }
        }
        if (!projectInfo.isMonolithic) {
            if (!projectInfo.isDubbo) {
                await fs.writeFile(`${autoSourceBasePath}/web/system/AiGCController.java`, await ejs.renderFtplEjs(
                    `/${autoEjsBasePath}/web/system/AiGCController.ftpl.ejs`,
                    {
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util,
                    }));
            } else {
                await fs.writeFile(`${autoSourceControllerBasePath}/web/system/AiGCController.java`, await ejs.renderFtplEjs(
                    `/${autoEjsBasePath}/web/system/AiGCController.ftpl.ejs`,
                    {
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util,
                    }));
            }
        }

        if (apis !== null && apis.length !== 0) {
            // logicController
            for (const api of apis) {
                // 主键id数据类型
                const className = api.className;
                const apiHasVo = api.apiDefinitions.some(m => m.outParams.some(item => item.propertyType == "Object"));
                const logicServiceType = util.capFirst(logicClassNamePrefix) + className + 'LogicService';
                const logicRemoteServiceType = util.capFirst(logicClassNamePrefix) + className + 'LogicRemoteService';
                let logicControllerImports: string[] = [];
                let clientImports: string[] = [];
                if (projectInfo.isDubbo) {
                    logicControllerImports.push(`import ${projectInfo.basePackage}.auto.service.logic.${logicRemoteServiceType};`);
                } else {
                    logicControllerImports.push(`import ${projectInfo.basePackage}.auto.service.logic.${logicServiceType};`);
                }
                logicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.*;`);
                logicControllerImports.push(`import ${projectInfo.basePackage}.auto.util.ExcelTranslateUtil;`);
                logicControllerImports.push(`import ${projectInfo.basePackage}.auto.util.ObjectIsNotNullUtil;`);
                logicControllerImports.push(`import ${projectInfo.basePackage}.auto.enums.ImportModeEnum;`);
                logicControllerImports.push(`import ${projectInfo.basePackage}.auto.enums.ImportRuleEnum;`);
                logicControllerImports.push(`import ${projectInfo.basePackage}.auto.extend.poi.excel.*;`);
                logicControllerImports.push(`import ${projectInfo.basePackage}.auto.annotation.Idempotent;`);

                if (apiHasVo) {
                    logicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.logic.*;`);
                    clientImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.logic.*;`);
                }

                const apiHasForm = api.apiDefinitions.filter(m => this.fn.isInputObjectForm(m.base.apiType) === 'update').some(m => m.inputParams.length);
                if (apiHasForm) {
                    logicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.logic.*;`);
                    clientImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.logic.*;`);
                }

                const apiHasQuery = api.apiDefinitions.filter(m => this.fn.isInputObjectForm(m.base.apiType) === 'query').some(m => m.inputParams.length);
                if (apiHasQuery) {
                    logicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.logic.*;`);
                    clientImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.logic.*;`);
                }

                const apiHasAdvanceQuery = api.apiDefinitions.filter(m => this.fn.isInputObjectForm(m.base.apiType) === 'advance_query').some(m => m.inputParams.length);
                if (apiHasAdvanceQuery) {
                }

                let isGenerate = false;
                let isGenerateApi = false;
                let isInner = false;
                let isOpen = false;
                api.apiDefinitions.forEach(apiDefinition => {
                    if (apiDefinition.base.subType !== "SWAGGER" && apiDefinition.base.subType !== "JOB" && apiDefinition.base.subType !== "APPLICATION") {
                        isGenerate = true;
                    }
                    if (apiDefinition.base.subType !== "SWAGGER" && apiDefinition.base.subType !== "JOB" && apiDefinition.base.subType !== "APPLICATION" && apiDefinition.base.subType !== "CONNECTOR") {
                        isGenerateApi = true;
                    }
                    if (apiDefinition.exposeApi === '1' || apiDefinition.exposeApi === '3') {
                        isInner = true;
                    }
                    if (apiDefinition.exposeApi === '2' || apiDefinition.exposeApi === '3') {
                        isOpen = true
                    }
                })

                basePackage = projectInfo.basePackage + ".auto.web.logic.normal";
                if (isGenerate) {
                    if (!projectInfo.isDubbo) {
                        await fs.writeFile(`${autoSourceBasePath}/web/logic/normal/${util.capFirst(logicClassNamePrefix) + className}LogicController.java`, await ejs.renderFtplEjs(
                            `/${autoEjsBasePath}/web/logic/normal/Logic_EntityController.ftpl.ejs`,
                            {
                                api: api,
                                projectInfo: projectInfo,
                                baseDependence: baseDependence,
                                basePackage: basePackage,
                                apiClassName: className,
                                logicControllerImports: logicControllerImports,
                                logicClassNamePrefix: util.capFirst(logicClassNamePrefix),
                                util: util,
                                fn: this.fn,
                                auditorFields: auditorFields,
                                tables: tables
                            }));
                    } else {
                        await fs.writeFile(`${autoSourceControllerBasePath}/web/logic/normal/${util.capFirst(logicClassNamePrefix) + className}LogicController.java`, await ejs.renderFtplEjs(
                            `/${autoEjsBasePath}/web/logic/normal/Logic_EntityController.ftpl.ejs`,
                            {
                                api: api,
                                projectInfo: projectInfo,
                                baseDependence: baseDependence,
                                basePackage: basePackage,
                                apiClassName: className,
                                logicControllerImports: logicControllerImports,
                                logicClassNamePrefix: util.capFirst(logicClassNamePrefix),
                                util: util,
                                fn: this.fn,
                                auditorFields: auditorFields,
                                tables: tables
                            }));
                    }
                }

                basePackage = projectInfo.basePackage + ".auto.web.logic.inner";
                if (isGenerateApi && isInner) {
                    if (!projectInfo.isDubbo) {
                        await fs.writeFile(`${autoSourceBasePath}/web/logic/inner/${util.capFirst(logicClassNamePrefix) + className}LogicInnerController.java`, await ejs.renderFtplEjs(
                            `/${autoEjsBasePath}/web/logic/inner/Logic_EntityInnerController.ftpl.ejs`,
                            {
                                api: api,
                                projectInfo: projectInfo,
                                baseDependence: baseDependence,
                                basePackage: basePackage,
                                apiClassName: className,
                                logicControllerImports: logicControllerImports,
                                logicClassNamePrefix: util.capFirst(logicClassNamePrefix),
                                util: util,
                                fn: this.fn,
                                auditorFields: auditorFields
                            }));
                    } else {
                        await fs.writeFile(`${autoSourceControllerBasePath}/web/logic/inner/${util.capFirst(logicClassNamePrefix) + className}LogicInnerController.java`, await ejs.renderFtplEjs(
                            `/${autoEjsBasePath}/web/logic/inner/Logic_EntityInnerController.ftpl.ejs`,
                            {
                                api: api,
                                projectInfo: projectInfo,
                                baseDependence: baseDependence,
                                basePackage: basePackage,
                                apiClassName: className,
                                logicControllerImports: logicControllerImports,
                                logicClassNamePrefix: util.capFirst(logicClassNamePrefix),
                                util: util,
                                fn: this.fn,
                                auditorFields: auditorFields
                            }));
                    }
                }

                basePackage = projectInfo.basePackage + ".auto.web.logic.open";
                if (isGenerateApi && isOpen) {
                    if (!projectInfo.isDubbo) {
                        await fs.writeFile(`${autoSourceBasePath}/web/logic/open/${util.capFirst(logicClassNamePrefix) + className}LogicOpenController.java`, await ejs.renderFtplEjs(
                            `/${autoEjsBasePath}/web/logic/open/Logic_EntityOpenController.ftpl.ejs`,
                            {
                                api: api,
                                projectInfo: projectInfo,
                                baseDependence: baseDependence,
                                basePackage: basePackage,
                                apiClassName: className,
                                logicControllerImports: logicControllerImports,
                                logicClassNamePrefix: util.capFirst(logicClassNamePrefix),
                                util: util,
                                fn: this.fn,
                                auditorFields: auditorFields
                            }));
                    } else {
                        await fs.writeFile(`${autoSourceControllerBasePath}/web/logic/open/${util.capFirst(logicClassNamePrefix) + className}LogicOpenController.java`, await ejs.renderFtplEjs(
                            `/${autoEjsBasePath}/web/logic/open/Logic_EntityOpenController.ftpl.ejs`,
                            {
                                api: api,
                                projectInfo: projectInfo,
                                baseDependence: baseDependence,
                                basePackage: basePackage,
                                apiClassName: className,
                                logicControllerImports: logicControllerImports,
                                logicClassNamePrefix: util.capFirst(logicClassNamePrefix),
                                util: util,
                                fn: this.fn,
                                auditorFields: auditorFields
                            }));
                    }
                }

                basePackage = projectInfo.basePackage + ".auto.api.inner";


                if (isGenerateApi && isInner) {
                    await fs.writeFile(`${autoSourceApiBasePath}/api/inner/${util.capFirst(logicClassNamePrefix) + className}InnerApi.java`, await ejs.renderFtplEjs(
                        `/${autoEjsApiBasePath}/api/inner/Logic_FeignInnerClient.ftpl.ejs`,
                        {
                            api: api,
                            projectInfo: projectInfo,
                            baseDependence: baseDependence,
                            basePackage: basePackage,
                            clientImports: clientImports,
                            apiClassName: className,
                            util: util,
                            fn: this.fn
                        }));
                }

                basePackage = projectInfo.basePackage + ".auto.api.open";
                if (isGenerateApi && isOpen) {
                    await fs.writeFile(`${autoSourceApiBasePath}/api/open/${util.capFirst(logicClassNamePrefix) + className}OpenApi.java`, await ejs.renderFtplEjs(
                        `/${autoEjsApiBasePath}/api/open/Logic_FeignOpenClient.ftpl.ejs`,
                        {
                            api: api,
                            projectInfo: projectInfo,
                            baseDependence: baseDependence,
                            basePackage: basePackage,
                            clientImports: clientImports,
                            apiClassName: className,
                            util: util,
                            fn: this.fn
                        }));
                }
            }
        }

        basePackage = projectInfo.basePackage + ".auto.web.system";
        let appControllerImports: string[] = [];
        appControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.AppOperateLogPageListQuery;`);
        appControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.AppOperateLogPageListVO;`)
        appControllerImports.push(`import ${projectInfo.basePackage}.auto.service.system.AppOperateLogService;`)

        if (!projectInfo.isDubbo) {
            await fs.writeFile(`${autoSourceBasePath}/web/system/AppOperateLogController.java`, await ejs.renderFtplEjs(
                `/${autoEjsBasePath}/web/system/AppOperateLogController.ftpl.ejs`,
                {
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    appControllerImports: appControllerImports,
                    util: util,
                }));
        } else {
            appControllerImports.push(`import ${projectInfo.basePackage}.auto.service.system.AppOperateLogRemoteService;`)
            await fs.writeFile(`${autoSourceControllerBasePath}/web/system/AppOperateLogController.java`, await ejs.renderFtplEjs(
                `/${autoEjsBasePath}/web/system/AppOperateLogController.ftpl.ejs`,
                {
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    appControllerImports: appControllerImports,
                    util: util,
                }));
        }

        basePackage = projectInfo.basePackage + ".auto.web";

        if (!projectInfo.isDubbo) {
            await fs.writeFile(`${autoSourceBasePath}/web/package-info.java`, await ejs.renderFtplEjs(
                `/${autoEjsBasePath}/web/package-info.ftpl.ejs`,
                {basePackage: basePackage}));
        }

        basePackage = projectInfo.basePackage + ".auto.web.common";
        let enumImports: string[] = [];
        enumImports.push(`import ${projectInfo.basePackage}.auto.enums.EnumMeta;`);
        enumImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.system.EnumMetaForm;`);
        if (!projectInfo.isDubbo) {
            await fs.writeFile(`${autoSourceBasePath}/web/common/EnumController.java`, await ejs.renderFtplEjs(
                `/${autoEjsBasePath}/web/common/EnumController.ftpl.ejs`,
                {
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    enumImports: enumImports,
                    util: util,
                }));
        } else {
            basePackage = projectInfo.basePackage + ".auto.service";
            await fs.writeFile(`${autoSourceBasePath}/service/EnumController.java`, await ejs.renderFtplEjs(
                `/${autoEjsBasePath}/web/common/EnumController.ftpl.ejs`,
                {
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    enumImports: enumImports,
                    util: util,
                }));
        }

        if (projectInfo.templateCode === 'server-runtime') {

            basePackage = projectInfo.basePackage + ".auto.extend.datascope";

            await fs.writeFile(`${autoSourceBasePath}/extend/datascope/RuntimeDataPermissionHandlerImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/extend/datascope/RuntimeDataPermissionHandlerImpl.ftpl.ejs`),
                {
                    basePackage: basePackage
                }));

            await fs.writeFile(`${autoSourceBasePath}/extend/datascope/RuntimeDataPermissionCustomProvider.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/extend/datascope/RuntimeDataPermissionCustomProvider.ftpl.ejs`),
                {
                    basePackage: basePackage
                }));

            await fs.writeFile(`${autoSourceBasePath}/extend/datascope/RuntimeDataSocpeFieldFilterUtil.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/extend/datascope/RuntimeDataSocpeFieldFilterUtil.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    projectInfo: projectInfo
                }));

            await fs.writeFile(`${autoSourceBasePath}/extend/datascope/RuntimeMultiDataPermissionHandlerImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/extend/datascope/RuntimeMultiDataPermissionHandlerImpl.ftpl.ejs`),
                {
                    basePackage: basePackage
                }));

        }

        basePackage = projectInfo.basePackage + ".auto.extend";

        await fs.writeFile(`${autoSourceBasePath}/extend/package-info.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/extend/package-info.ftpl.ejs`),
            {basePackage: basePackage}));

        basePackage = projectInfo.basePackage + ".auto.web.system";
        if (!projectInfo.isDubbo) {
            await fs.writeFile(`${autoSourceBasePath}/web/system/AdvancedSearchController.java`, await ejs.renderFtplEjs(
                `/${autoEjsBasePath}/web/system/AdvancedSearchController.ftpl.ejs`,
                {
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    util: util,
                }));
        } else {
            await fs.writeFile(`${autoSourceControllerBasePath}/web/system/AdvancedSearchController.java`, await ejs.renderFtplEjs(
                `/${autoEjsBasePath}/web/system/AdvancedSearchController.ftpl.ejs`,
                {
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    util: util,
                }));
        }
        basePackage = projectInfo.basePackage + ".auto.extend.mybatis";

        await fs.writeFile(`${autoSourceBasePath}/extend/mybatis/package-info.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/extend/mybatis/package-info.ftpl.ejs`),
            {basePackage: basePackage}));

        basePackage = projectInfo.basePackage + ".auto.extend.mybatis.typehandler";

        await fs.writeFile(`${autoSourceBasePath}/extend/mybatis/typehandler/JacksonTypeHandler.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/extend/mybatis/typehandler/JacksonTypeHandler.ftpl.ejs`),
            {
                basePackage: basePackage
            }));
    }

    /**
     * 构建数据范围数组
     * 该方法用于递归地构建一个包含所有子表代码的数据范围数组
     * 它首先将当前表的编码（首字母大写）添加到数组中，然后对当前表的所有子表递归执行相同的操作
     *
     * @param dataScopeArray 数据范围数组，用于存储所有子表的代码
     * @param tableInfo 当前表的信息，包括表代码和子表信息
     */
    private buildDataScope(dataScopeArray: string[], tableInfo: Model_8_0) {
        // 将当前表的编码（首字母大写）添加到数据范围数组中
        dataScopeArray.push('"' + util.capFirst(tableInfo.code) + '"');
        // 检查当前表是否有子表，如果有，则遍历所有子表
        if (tableInfo.children != null && tableInfo.children.length > 0) {
            for (let child of tableInfo.children) {
                // 将子表的代码（首字母大写）添加到数据范围数组中
                dataScopeArray.push('"' + util.capFirst(child.code) + '"');
                // 检查子表是否有自己的子表，如果有，则递归调用buildDataScope方法
                if (child.children != null && child.children.length > 0) {
                    this.buildDataScope(dataScopeArray, child);
                }
            }
        }
    }

    /**
     * 构建用户数组
     * 该函数用于遍历表格信息，将涉及到用户的字段添加到用户数组中
     * 根据表格信息、模型字段、关系类型等，决定如何构建用户数组
     *
     * @param userArray 用户数组，用于存储找到的用户相关字段
     * @param tableInfo 表格信息对象，包含模型字段、关系类型等信息
     * @param prefix 字段前缀，用于处理关系字段的前缀，默认为空
     */
    private buildUserArray(userArray: string[], tableInfo: Model_8_0, prefix: string = "") {
        // 检查是否有模型字段，如果没有则直接返回
        if (tableInfo.modelFields != null && tableInfo.modelFields.length > 0) {
            // 遍历每个模型字段
            for (let modelField of tableInfo.modelFields) {
                // 检查关系类型，并根据关系类型设置字段前缀
                if (modelField.fieldType != undefined && modelField.fieldType != null) {
                    // 主关系或单引用关系，在字段前缀后添加"*."
                    if (modelField.fieldType == "RELATION_MS_MASTER" || modelField.fieldType == "RELATION_SINGLE_REF") {
                        prefix = prefix + "*."
                    } else if (modelField.fieldType == "RELATION_MS_SLAVE") {
                        // 从关系，根据引用数量设置字段前缀
                        if (modelField.refCount != undefined && modelField.refCount != null) {
                            // 单一引用，在字段前缀后添加"*."
                            if (modelField.refCount == "REF_ONE") {
                                prefix = prefix + "*."
                            } else if (modelField.refCount == "REF_MANY") {
                                // 多引用，在字段前缀后添加"*[*]."
                                prefix = prefix + "*[*]."
                            }
                        }
                    }
                }
                // 自定义业务类型字段处理
                if (modelField.bizType == "CUSTOM") {
                    // 单选用户字段，直接添加到用户数组
                    if (modelField.fieldType == "USER_SINGLE_CHOICE") {
                        userArray.push(prefix + modelField.fieldName);
                    } else if (modelField.fieldType == "USER_MULTIPLE_CHOICE") {
                        // 多选用户字段，添加时带上数组标记
                        userArray.push(prefix + modelField.fieldName + "[*]")
                    }
                }
            }
        }

        // 递归处理子表格信息
        if (tableInfo.children != null && tableInfo.children.length > 0) {
            for (let child of tableInfo.children) {
                this.buildUserArray(userArray, child, prefix)
            }
        }
    }

    private buildOrgArray(orgArray: string[], tableInfo: Model_8_0, prefix: string = "") {
        // 检查是否有模型字段，如果没有则直接返回
        if (tableInfo.modelFields != null && tableInfo.modelFields.length > 0) {
            // 遍历每个模型字段
            for (let modelField of tableInfo.modelFields) {
                // 检查关系类型，并根据关系类型设置字段前缀
                if (modelField.fieldType != undefined && modelField.fieldType != null) {
                    // 主关系或单引用关系，在字段前缀后添加"*."
                    if (modelField.fieldType == "RELATION_MS_MASTER" || modelField.fieldType == "RELATION_SINGLE_REF") {
                        prefix = prefix + "*."
                    } else if (modelField.fieldType == "RELATION_MS_SLAVE") {
                        // 从关系，根据引用数量设置字段前缀
                        if (modelField.refCount != undefined && modelField.refCount != null) {
                            // 单一引用，在字段前缀后添加"*."
                            if (modelField.refCount == "REF_ONE") {
                                prefix = prefix + "*."
                            } else if (modelField.refCount == "REF_MANY") {
                                // 多引用，在字段前缀后添加"*[*]."
                                prefix = prefix + "*[*]."
                            }
                        }
                    }
                }
                // 自定义业务类型字段处理
                if (modelField.bizType == "AUDIT_ORG_BY") {
                    // 单选用户字段，直接添加到用户数组
                    if (modelField.fieldType == "DEPT_SINGLE_CHOICE") {
                        orgArray.push(prefix + modelField.fieldName);
                    } else if (modelField.fieldType == "DEPT_MULTIPLE_CHOICE") {
                        // 多选用户字段，添加时带上数组标记
                        orgArray.push(prefix + modelField.fieldName + "[*]")
                    }
                }
            }
        }

        // 递归处理子表格信息
        if (tableInfo.children != null && tableInfo.children.length > 0) {
            for (let child of tableInfo.children) {
                this.buildOrgArray(orgArray, child, prefix)
            }
        }
    }

    private buildAuditorArray(auditorArray: string[], tableInfo: Model_8_0, prefix: string = "") {
        // 检查是否有模型字段，如果没有则直接返回
        if (tableInfo.modelFields != null && tableInfo.modelFields.length > 0) {
            // 遍历每个模型字段
            for (let modelField of tableInfo.modelFields) {
                // 检查关系类型，并根据关系类型设置字段前缀
                if (modelField.fieldType != undefined && modelField.fieldType != null) {
                    // 主关系或单引用关系，在字段前缀后添加"*."
                    if (modelField.fieldType == "RELATION_MS_MASTER" || modelField.fieldType == "RELATION_SINGLE_REF") {
                        prefix = prefix + "*."
                    } else if (modelField.fieldType == "RELATION_MS_SLAVE") {
                        // 从关系，根据引用数量设置字段前缀
                        if (modelField.refCount != undefined && modelField.refCount != null) {
                            // 单一引用，在字段前缀后添加"*."
                            if (modelField.refCount == "REF_ONE") {
                                prefix = prefix + "*."
                            } else if (modelField.refCount == "REF_MANY") {
                                // 多引用，在字段前缀后添加"*[*]."
                                prefix = prefix + "*[*]."
                            }
                        }
                    }
                }
                // 自定义业务类型字段处理
                if (modelField.bizType != "CUSTOM") {
                    // 单选用户字段，直接添加到用户数组
                    if (modelField.fieldType == "USER_SINGLE_CHOICE") {
                        auditorArray.push(prefix + modelField.fieldName);
                    } else if (modelField.fieldType == "USER_MULTIPLE_CHOICE") {
                        // 多选用户字段，添加时带上数组标记
                        auditorArray.push(prefix + modelField.fieldName + "[*]")
                    }
                }
            }
        }

        // 递归处理子表格信息
        if (tableInfo.children != null && tableInfo.children.length > 0) {
            for (let child of tableInfo.children) {
                this.buildAuditorArray(auditorArray, child, prefix)
            }
        }
    }
}
