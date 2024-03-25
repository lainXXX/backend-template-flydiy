import {ejs, fs, util} from '@flydiy/sandbox';
import {FieldSys_6_0, TableInfo_6_0} from "../../hook/entity/6.0/model-6.0";
import {MainHandler} from "../../handler.interface";
import {FN} from "../../function/util/fn.util";

export function register() {
    return new WebFtpl();
}

export class WebFtpl extends MainHandler {


    in : {
        projectInfo : any,
        baseDependence : any,
        apis : any,
        tables : any,
        templateConfig : any,
        projectCode : string,
        basePackage : string,
        fieldSysList : FieldSys_6_0[],
    }

    fn:{
        getPrimaryKey:any,
        isInputObjectForm:any,
        getOutputObjectRealType:any,
        getInputObjectRealType:any,
        getUnPackageInputParams:any
    }

    init(MD: any) {
        this.in = {
            projectInfo : MD.projectInfo,
            baseDependence : MD.projectInfo.baseDependence,
            apis : MD.apis,
            tables : MD.tables,
            templateConfig : MD.templateConfig,
            projectCode : MD.projectCode,
            basePackage : MD.basePackage,
            fieldSysList : MD.fieldSysList,
        }
        this.fn = {
            getPrimaryKey:(className: any) => FN.getPrimaryKey(this.in.tables,className),
            isInputObjectForm:FN.isInputObjectForm,
            getInputObjectRealType:FN.getInputObjectRealType,
            getOutputObjectRealType:FN.getOutputObjectRealType,
            getUnPackageInputParams : FN.getUnPackageInputParams
        }
    }

    async  action(){

    const apis: any[] = this.in.apis;
    const projectInfo = this.in.projectInfo;
    const baseDependence = this.in.baseDependence;
    const tables: TableInfo_6_0[] = this.in.tables;
    const fieldSysList: FieldSys_6_0[] = this.in.fieldSysList;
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

    //生成默认的feign接口
    let basePackage = projectInfo.basePackage + ".auto.api";

    let sequenceRuleImports: string[] = [];
    sequenceRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.FindSequenceQueryRule;`);

    await fs.writeFile(`${autoSourceApiBasePath}/api/SequenceRuleApi.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsApiBasePath}/api/SequenceRuleApi.ftpl.ejs`),
        {
            projectInfo: projectInfo,
            baseDependence: baseDependence,
            basePackage: basePackage,
            sequenceRuleImports: sequenceRuleImports,
            util: util,
        }));


    if (fieldSysList != null && fieldSysList.length > 0) {
        for (const item of fieldSysList) {
            if (item.dataDomainId === 'USER_ID') {
                auditorFields.push(item.propertyName)
            }
        }
    }

    if (tables != null && tables.length != 0 && this.in.templateConfig.noneBasicController != true) {
        for (const tableInfo of tables) {

            // 如果controller下没有API需要生成，则不生成controller
            if (tableInfo.table.extendJson.omitBasicController == true) {
                continue;
            }

            // 主键id数据类型
            const originalClassName = tableInfo.table.className;
            const className = util.capFirst(tableClassNamePrefix) + tableInfo.table.className;
            let field = this.fn.getPrimaryKey(originalClassName);
            let idType = field.propertyType;

            // 默认controller
            let basePackage = '';
            let basicControllerImports: string[] = [];

            basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}Form;`);
            if (tableInfo.table.enableWorkflow === '1') {
                basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}DTO;`);
            }
            basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${className}Query;`);
            basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${className}FuzzyQuery;`);
            basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}VO;`);
            basicControllerImports.push(`import ${projectInfo.basePackage}.auto.service.basics.${className}Service;`);
            basicControllerImports.push(`import ${projectInfo.basePackage}.auto.util.ExcelTranslateUtil;`);
            basicControllerImports.push(`import ${projectInfo.basePackage}.auto.util.ObjectIsNotNullUtil;`);
            basicControllerImports.push(`import ${projectInfo.basePackage}.auto.extend.poi.excel.*;`);
            basicControllerImports.push(`import ${projectInfo.basePackage}.auto.enums.ImportModeEnum;`);

            // 是否有树形接口
            let enableTreeList = false;
            tableInfo.fields.forEach(field => {
                if (field.enableTreeList === '1') {
                    enableTreeList = true;
                }
            });

            let f = false
            let hasImportCriteria = false;
            tableInfo.apiDefinitions.forEach(apiDefinition => {

                const base = apiDefinition.base

                if (base.status == 'UNFINISH') {
                    return true
                }

                const pojoClassName = className + util.capFirst(base.methodName)
                const apiType = base.apiType

                if (!hasImportCriteria && (apiType == 'ADVANCE_SEARCH'
                    || apiType == 'ADVANCE_FINDONE_BY_PARAM'
                    || apiType == 'ADVANCE_FINDALL'
                    || apiType == 'ADVANCE_COUNT_SEARCH'
                    || apiType == 'ADVANCE_EXPORT')) {

                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}Criteria;`);

                }

                if (apiType == 'WORK_FLOW_APPROVAL') {
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.ApprovalForm;`);
                }
                if (apiType == 'PROCESS_START') {
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${pojoClassName}Form;`);
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${pojoClassName}VO;`);
                }
                if (apiType == 'PROCESS_TASK_HANDLE') {
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${pojoClassName}Form;`);
                }
                if (apiType == 'PROCESS_TASKS') {
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${pojoClassName}VO;`);
                }
                if (apiType == 'PROCESS_CHART') {
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${pojoClassName}VO;`);
                }
                if (apiType == 'PROCESS_STATUS') {
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${pojoClassName}VO;`);
                }
                if (apiType == 'UNIVERSAL_SELECTION') {
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${pojoClassName}Query;`);
                }
                if (apiType == 'EXPORT') {
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${pojoClassName}Query;`);

                    if (f == false) {
                        basicControllerImports.push('import javax.servlet.http.HttpServletRequest;');
                        basicControllerImports.push('import javax.servlet.http.HttpServletResponse;');
                    }
                    f = true
                }

                if (apiType == 'EXPORT'|| apiType == 'ADVANCE_EXPORT') {
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${pojoClassName}VO;`);
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.ExportResultVO;`);
                }

                if (apiType == 'IMPORT') {
                    basicControllerImports.push('import org.springframework.web.multipart.MultipartFile;');
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${pojoClassName}Form;`);
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.ImportResultVO;`);
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${className}DownloadTemplateQuery;`);
                    basicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}DownloadTemplateVO;`);
                }
            });

            // 是否生成basic的controller
            let skipControllers: string[] = [];
            if (tableInfo.table.extendJson && tableInfo.table.extendJson.skipControllers) {
                skipControllers = tableInfo.table.extendJson.skipControllers;
            }

            basePackage = projectInfo.basePackage + ".auto.web.model";

            // master controller
            let classNameMaster = util.capFirst(tableRelationClassNamePrefix) + tableInfo.table.className + 'Master';
            let tableRelationControllerImports: string[] = [];
            tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.service.master.${classNameMaster}Service;`);
            tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${classNameMaster}SaveForm;`);
            tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${classNameMaster}UpdateForm;`);
            tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${classNameMaster}SaveBatchForm;`);
            tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${classNameMaster}UpdateBatchForm;`);
            tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${classNameMaster}SaveOrUpdateForm;`);
            tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${classNameMaster}DeleteByParamQuery;`);
            tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${classNameMaster}PageListQuery;`);
            tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${classNameMaster}ListOneQuery;`);
            tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${classNameMaster}ListQuery;`);
            tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${classNameMaster}ListCountQuery;`);
            tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${classNameMaster}FindByIdsVO;`);
            tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${classNameMaster}FindByIdVO;`);
            tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${classNameMaster}ListVO;`);
            tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${classNameMaster}ListOneVO;`);
            tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${classNameMaster}PageListVO;`);

            await fs.writeFile(`${autoSourceBasePath}/web/model/${className}Controller.java`, await ejs.renderFtplEjs(
                `/${autoEjsBasePath}/web/model/Table_EntityController.ftpl.ejs`,
                {
                    enableTreeList: enableTreeList,
                    projectInfo: projectInfo,
                    className: className,
                    classNameMaster: classNameMaster,
                    originalClassName: originalClassName,
                    table: tableInfo,
                    idType: idType,
                    baseDependence: baseDependence,
                    basicControllerImports: basicControllerImports,
                    tableRelationControllerImports: tableRelationControllerImports,
                    basePackage: basePackage,
                    skipControllers: skipControllers,
                    util: util,
                    tableClassNamePrefix: util.capFirst(tableClassNamePrefix),
                    auditorFields: auditorFields
                }));
        }
    }

    basePackage = projectInfo.basePackage + ".auto.web.system";
    if (projectInfo.isSyncDict) {
        await fs.writeFile(`${autoSourceBasePath}/web/system/DictDataController.java`, await ejs.renderFtplEjs(
            `/${autoEjsBasePath}/web/system/DictDataController.ftpl.ejs`,
            {
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                basePackage: basePackage,
                util: util,
            }));
    }

    if (apis !== null && apis.length !== 0) {
        // entityController
        for (const api of apis) {
            // 主键id数据类型
            const className = api.className;
            const apiHasVo = api.apiDefinitions.some(m => m.outParams.some(item => item.propertyType == "Object"));
            const logicServiceType = util.capFirst(logicClassNamePrefix) + className + 'LogicService';
            let logicControllerImports: string[] = [];
            let clientImports: string[] = [];
            logicControllerImports.push(`import ${projectInfo.basePackage}.auto.service.logic.${logicServiceType};`);
            logicControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.*;`);
            logicControllerImports.push(`import ${projectInfo.basePackage}.auto.util.ExcelTranslateUtil;`);
            logicControllerImports.push(`import ${projectInfo.basePackage}.auto.util.ObjectIsNotNullUtil;`);
            logicControllerImports.push(`import ${projectInfo.basePackage}.auto.enums.ImportModeEnum;`);
            logicControllerImports.push(`import ${projectInfo.basePackage}.auto.extend.poi.excel.*;`);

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
                        auditorFields: auditorFields
                    }));
            }

            basePackage = projectInfo.basePackage + ".auto.web.logic.inner";
            if (isGenerateApi && isInner) {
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
            }

            basePackage = projectInfo.basePackage + ".auto.web.logic.open";
            if (isGenerateApi && isOpen) {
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

    await fs.writeFile(`${autoSourceBasePath}/web/system/AppOperateLogController.java`, await ejs.renderFtplEjs(
        `/${autoEjsBasePath}/web/system/AppOperateLogController.ftpl.ejs`,
        {
            projectInfo: projectInfo,
            baseDependence: baseDependence,
            basePackage: basePackage,
            appControllerImports: appControllerImports,
            util: util,
        }));

    basePackage = projectInfo.basePackage + ".auto.web";

    await fs.writeFile(`${autoSourceBasePath}/web/package-info.java`, await ejs.renderFtplEjs(
        `/${autoEjsBasePath}/web/package-info.ftpl.ejs`,
        {basePackage: basePackage}));

    basePackage = projectInfo.basePackage + ".auto.web.common";
    let enumImports: string[] = [];
    enumImports.push(`import ${projectInfo.basePackage}.auto.enums.EnumMeta;`);
    await fs.writeFile(`${autoSourceBasePath}/web/common/EnumController.java`, await ejs.renderFtplEjs(
        `/${autoEjsBasePath}/web/common/EnumController.ftpl.ejs`,
        {
            projectInfo: projectInfo,
            baseDependence: baseDependence,
            basePackage: basePackage,
            enumImports: enumImports,
            util: util,
        }));

    if (projectInfo.templateCode=== 'server-runtime') {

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
                basePackage: basePackage
            }));

    }

    basePackage = projectInfo.basePackage + ".auto.extend";

    await fs.writeFile(`${autoSourceBasePath}/extend/package-info.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/extend/package-info.ftpl.ejs`),
        {basePackage: basePackage}));

    basePackage = projectInfo.basePackage + ".auto.web.system";
    await fs.writeFile(`${autoSourceBasePath}/web/system/AdvancedSearchController.java`, await ejs.renderFtplEjs(
        `/${autoEjsBasePath}/web/system/AdvancedSearchController.ftpl.ejs`,
        {
            projectInfo: projectInfo,
            baseDependence: baseDependence,
            basePackage: basePackage,
            util: util,
        }));

}
}
