import {ejs, fs, util} from '@flydiy/sandbox';
import {TableInfo_6_0} from "../../hook/entity/6.0/model-6.0";
import {
    ApiDefinition_6_0,
    AttachmentField_6_0,
    OutParam_6_0,
    StaffDeptMulti_6_0
} from "../../hook/entity/6.0/logic-6.0";
import {MainIteratorItemHandler} from "../../handler.interface";
import {TableServiceExt, TableServiceOption} from "./tableService-iterator.ftpl";
import {FN} from "../../function/util/fn.util";
import {Model_8_0} from "../../hook/entity/8.0/model-8.0";

export function register() {
    return new TableServiceIteratorItemFtpl();
}

export class TableServiceIteratorItemFtpl extends MainIteratorItemHandler<Model_8_0, TableServiceExt, TableServiceOption> {

    async action(current: Model_8_0, ext: TableServiceExt, options: TableServiceOption) {
        debugger;
        await this.runEach(current, ext, options);
        return {};

    }

    private async runEach(table: Model_8_0, ext: TableServiceExt, options: TableServiceOption) {
        debugger;

        const tableClassNamePrefix = options.tableClassNamePrefix;
        const logicClassNamePrefix = options.logicClassNamePrefix;
        const projectInfo = options.projectInfo;
        const autoSourceBasePath = options.autoSourceBasePath;
        const autoEjsBasePath = options.autoEjsBasePath;
        const baseDependence = options.baseDependence;
        const autoXmlBasePath = options.autoXmlBasePath;
        const autoSourceApiBasePath = options.autoSourceApiBasePath;
        const autoEjsApiBasePath = options.autoEjsApiBasePath;
        const associationModels = ext.associationModels;

        // 函数声明
        // 根据类名和属性名获取字段信息
        const fn2 = {
            getCurrentTableField: (propertyName: any) => {
                for (const field of table.modelFields) {
                    if (field.fieldName === propertyName) {
                        return field;
                    }
                }
                return null;
            },
            getCurrentTable: () => {
                return table;
            },
            getCurrentTablePrimaryKey: () => {
                return ext.primaryKey;
            },
            // 根据类名和属性名获取字段信息
            getCurrentTableFieldById: (fieldId: any) => {
                for (const field of table.modelFields) {
                    if (field.id === fieldId) {
                        return field;
                    }
                }
                return null;
            },

            getTable: (className: any) => FN.getTable(associationModels, className),
            getTranslateFieldsVO: (outParams: OutParam_6_0[], className: String) => FN.getTranslateFieldsVO(associationModels, outParams, className),
            getTableById: (id: any) => FN.getTableById(associationModels, id),
            getFieldById: (tableId: any, fieldId: any) => FN.getFieldById(associationModels, tableId, fieldId),

        }

        debugger;
        // 获取主键类型
        let field = ext.primaryKey;
        let idType = field.codeFieldType;
        let className = util.capFirst(tableClassNamePrefix) + table.code;
        let poClassName = table.code;
        //是否有创建树形逻辑接口
        let hasTreeList = ext.hasTreeList;
        // for (const api of this.in.logicInfos...) {
        //     if(api.apiType === 'TREE_LIST' && table.table.id === api.referenceId){
        //         hasTreeList = true;
        //     }
        // }

        let treeClassName = null;
        // 是否有树形接口
        let enableTreeList = false;
        // table.fields.forEach(field => {
        //     if (field.enableTreeList === '1') {
        //         enableTreeList = true;
        //         treeClassName = util.capFirst(logicClassNamePrefix) + table.table.className;
        //     }
        // })

        // 是否生成basic的controller
        let skipControllers: string[] = [];
        if (table.extendJson && table.extendJson.skipControllers) {
            skipControllers = table.extendJson.skipControllers;
        }

        // 公共导包
        let commonImports: string[] = [];
        commonImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.AttachmentFieldInfo;`);
        // 枚举包
        if (ext.checkTableExistsEnum) {
            commonImports.push(`import ${projectInfo.basePackage}.auto.enums.*;`);
        }

        let basePackage = projectInfo.basePackage + ".auto.service.basics";
        let entityServiceImprots: string[] = [];
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.dao.${className}Mapper;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}ImportExcelForm;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.ImportResultVO;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${className}ExportQuery;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}ExportVO;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}AdvanceExportVO;`);
        entityServiceImprots.push(`import cn.flydiy.cloud.plugin.flowcenter.pojo.vo.ProcessHandlerParamsVo;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.ApprovalForm;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}ProcessStartForm;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}ProcessStartVO;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}ProcessTaskHandleForm;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}ProcessTasksVO;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}ProcessChartVO;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}ProcessStatusVO;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}ProcessPermsVO;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${className}ProcessPermsQuery;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}AdvancePageListCriteria;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}AdvanceListOneCriteria;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}AdvanceListCriteria;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}AdvanceListCountCriteria;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}AdvanceExportCriteria;`);
        // table.apiDefinitions.forEach(apiDefinition => {
        //     const base = apiDefinition.base
        //     if (base.status == 'UNFINISH') {
        //         return true
        //     }
        //     const pojoClassName = className + util.capFirst(base.methodName)
        //     const apiType = base.apiType
        //     if (apiType == 'IMPORT' || apiType == 'NEW_IMPORT') {
        //         entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${pojoClassName}Form;`);
        //     }
        //     if (apiType == 'NEW_IMPORT') {
        //         entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.ImportResultVO;`);
        //     }
        //     if (apiType == 'EXPORT' || apiType == 'NEW_EXPORT') {
        //         entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${pojoClassName}Query;`);
        //         entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${pojoClassName}VO;`);
        //     }
        //     if (apiType == 'ADVANCE_EXPORT') {
        //         entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${pojoClassName}VO;`);
        //     }
        //     if (apiType == 'WORK_FLOW_APPROVAL') {
        //         entityServiceImprots.push(`import cn.flydiy.cloud.plugin.flowcenter.pojo.vo.ProcessHandlerParamsVo;`);
        //         entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.ApprovalForm;`);
        //     }
        //     if (apiType == 'PROCESS_START') {
        //         entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${pojoClassName}Form;`);
        //         entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}ProcessStartVO;`);
        //     }
        //     if (apiType == 'PROCESS_TASK_HANDLE') {
        //         entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${pojoClassName}Form;`);
        //     }
        //     if (apiType == 'PROCESS_TASKS') {
        //         entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${pojoClassName}VO;`);
        //     }
        //     if (apiType == 'PROCESS_CHART') {
        //         entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${pojoClassName}VO;`);
        //     }
        //     if (apiType == 'PROCESS_STATUS') {
        //         entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${pojoClassName}VO;`);
        //     }
        //     if (apiType == 'PROCESS_PERMS') {
        //         entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${pojoClassName}VO;`);
        //         entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${pojoClassName}Query;`);
        //     }
        //     if (apiType == 'ADVANCE_SEARCH'
        //         || apiType == 'ADVANCE_FINDONE_BY_PARAM'
        //         || apiType == 'ADVANCE_FINDALL'
        //         || apiType == 'ADVANCE_COUNT_SEARCH'
        //         || apiType == 'ADVANCE_EXPORT') {
        //         entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${pojoClassName}Criteria;`);
        //     }
        // })
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.${poClassName}PO;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}Form;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${className}Query;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}DTO;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${className}FuzzyQuery;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}VO;`);

        // service
        await fs.writeFile(`${autoSourceBasePath}/service/basics/${className}Service.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/service/basics/Table_EntityService.ftpl.ejs`),
            {
                entityServiceImprots: entityServiceImprots,
                basePackage: basePackage,
                projectInfo: projectInfo,
                className: className,
                poClassName: poClassName,
                table: table,
                idType: idType,
                enableTreeList: enableTreeList,
                baseDependence: baseDependence,
                util: util,
                fn: fn2,
                skipControllers: skipControllers,
            }));

        let serviceRuleImprots: string[] = [];
        serviceRuleImprots.push(`import ${projectInfo.basePackage}.auto.dao.${className}Mapper;`);
        serviceRuleImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.${poClassName}PO;`);
        serviceRuleImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.${className}QueryRule;`);
        serviceRuleImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}VO;`);
        serviceRuleImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}ExportVO;`);
        serviceRuleImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}AdvanceExportVO;`);
        // table.apiDefinitions.forEach(apiDefinition => {
        //     const base = apiDefinition.base;
        //     if (base.status == 'UNFINISH') {
        //         return true
        //     }
        //     const pojoClassName = className + util.capFirst(base.methodName)
        //     const apiType = base.apiType
        //     if (apiType == 'EXPORT' || apiType == 'ADVANCE_EXPORT') {
        //         serviceRuleImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${pojoClassName}VO;`);
        //     }
        // })
        await fs.writeFile(`${autoSourceBasePath}/service/basics/${className}ServiceRule.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/service/basics/Table_ServiceRule.ftpl.ejs`),
            {
                basePackage: basePackage,
                serviceRuleImprots: serviceRuleImprots,
                projectInfo: projectInfo,
                className: className,
                poClassName: poClassName,
                table: table,
                idType: idType,
                baseDependence: baseDependence,
                util: util
            }));

        basePackage = projectInfo.basePackage + ".auto.service.basics.impl";

        let entityServiceImplImprots: string[] = [];
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.util.DataCheckUtil;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.util.DataCheckUtil.Pair;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.util.ObjectIsNotNullUtil;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.dao.${className}Mapper;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.${poClassName}PO;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.convert.basics.${className}Convert;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.plugin.basics.${className}Plugin;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}Form;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${className}Query;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}DTO;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${className}FuzzyQuery;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}VO;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.service.basics.${className}Service;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.util.${className}SearchUtil;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.util.ExcelTranslateUtil;`);

        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}ImportExcelForm;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.enums.ImportModeEnum;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.enums.ImportRuleEnum;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.ImportResultVO;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${className}ExportQuery;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}ExportVO;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}AdvanceExportVO;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}AdvancePageListCriteria;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}AdvanceListOneCriteria;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}AdvanceListCriteria;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}AdvanceListCountCriteria;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}AdvanceExportCriteria;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.util.${className}ProcessStructUtil;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}ProcessStartForm;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}ProcessStartVO;`);
        entityServiceImplImprots.push(`import cn.flydiy.cloud.common.io.PropertiesUtils;`);
        entityServiceImplImprots.push(`import com.baomidou.mybatisplus.core.metadata.TableInfoHelper;`);
        entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.process.engine.support.enums.BusinessRefTypeEnum;`);
        entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.query.ProcessStatusQuery;`);
        entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.dto.ProcessStartedResultDTO;`);
        entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.dto.ProcessStatusDTO;`);
        entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.form.ProcessStartForm;`);
        entityServiceImplImprots.push(`import cn.flydiy.cloud.base.enums.StatusCodeEnum;`);
        entityServiceImplImprots.push(`import cn.hutool.json.JSONUtil;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}ProcessTaskHandleForm;`);
        entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.form.TaskHandleForm;`);
        entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.process.engine.support.enums.TaskHandleActionEnum;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}ProcessTasksVO;`);
        entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.query.TaskListQuery;`);
        entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.dto.TaskListDTO;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}ProcessChartVO;`);
        entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.query.ProcessChartQuery;`);
        entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.dto.ProcessChartDTO;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}ProcessStatusVO;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}ProcessPermsVO;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${className}ProcessPermsQuery;`);
        entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.query.ProcessNodeModelActionQuery;`);
        entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.dto.ProcessNodeModelActionPermsDTO;`);
        entityServiceImplImprots.push(`import cn.flydiy.cloud.common.utils.TreeUtil;`);
        entityServiceImplImprots.push(`import com.fasterxml.jackson.databind.ObjectMapper;`);
        entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.flowcenter.constant.ProcessStatusEnum;`);
        entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.flowcenter.feign.FlowCenterFeignClient;`);
        entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.flowcenter.service.FlowCenterService;`);
        entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.flowcenter.pojo.vo.ProcessHandlerParamsVo;`);
        entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.flowcenter.pojo.vo.ProcessOperationVO;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.ApprovalForm;`);

        // let hasWorkFlow = false;
        //
        // table.apiDefinitions.forEach(apiDefinition => {
        //
        //     const base = apiDefinition.base;
        //
        //     if (base.status === 'UNFINISH') {
        //         return true
        //     }
        //
        //     const pojoClassName = className + util.capFirst(base.methodName);
        //     const apiType = base.apiType
        //
        //     if (apiType === 'IMPORT' || apiType == 'NEW_IMPORT') {
        //         entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${pojoClassName}Form;`);
        //         entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.enums.ImportModeEnum;`);
        //         entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.enums.ImportRuleEnum;`);
        //     }
        //     if (apiType == 'NEW_IMPORT') {
        //         entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.ImportResultVO;`);
        //     }
        //     if (apiType == 'EXPORT' || apiType == 'NEW_EXPORT') {
        //         entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${pojoClassName}Query;`);
        //         entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${pojoClassName}VO;`);
        //     }
        //
        //     if (apiType == 'ADVANCE_EXPORT') {
        //         entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${pojoClassName}VO;`);
        //     }
        //
        //     if (apiType === 'ADVANCE_SEARCH'
        //         || apiType === 'ADVANCE_FINDONE_BY_PARAM'
        //         || apiType === 'ADVANCE_FINDALL'
        //         || apiType === 'ADVANCE_COUNT_SEARCH'
        //         || apiType === 'ADVANCE_EXPORT'
        //     ) {
        //         entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${pojoClassName}Criteria;`);
        //     }
        //
        //     if (apiType === 'START_WORK_FLOW' || apiType === 'WORK_FLOW_APPROVAL') {
        //         hasWorkFlow = true;
        //     }
        //
        //     if (apiType == 'PROCESS_START') {
        //         entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.util.${className}ProcessStructUtil;`);
        //         entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${pojoClassName}Form;`);
        //         entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}ProcessStartVO;`);
        //         entityServiceImplImprots.push(`import cn.flydiy.cloud.common.io.PropertiesUtils;`);
        //         entityServiceImplImprots.push(`import com.baomidou.mybatisplus.core.metadata.TableInfoHelper;`);
        //         entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.process.engine.support.enums.BusinessRefTypeEnum;`);
        //         entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.query.ProcessStatusQuery;`);
        //         entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.dto.ProcessStartedResultDTO;`);
        //         entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.dto.ProcessStatusDTO;`);
        //         entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.form.ProcessStartForm;`);
        //         entityServiceImplImprots.push(`import cn.flydiy.cloud.base.enums.StatusCodeEnum;`);
        //         entityServiceImplImprots.push(`import cn.hutool.json.JSONUtil;`);
        //     }
        //     if (apiType == 'PROCESS_TASK_HANDLE') {
        //         entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${pojoClassName}Form;`);
        //         entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.form.TaskHandleForm;`);
        //         entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.process.engine.support.enums.TaskHandleActionEnum;`);
        //     }
        //     if (apiType == 'PROCESS_TASKS') {
        //         entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${pojoClassName}VO;`);
        //         entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.query.TaskListQuery;`);
        //         entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.dto.TaskListDTO;`);
        //     }
        //     if (apiType == 'PROCESS_CHART') {
        //         entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${pojoClassName}VO;`);
        //         entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.query.ProcessChartQuery;`);
        //         entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.dto.ProcessChartDTO;`);
        //     }
        //     if (apiType == 'PROCESS_STATUS') {
        //         entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${pojoClassName}VO;`);
        //     }
        //     if (apiType == 'PROCESS_PERMS') {
        //         entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}ProcessPermsVO;`);
        //         entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${className}ProcessPermsQuery;`);
        //         entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.query.ProcessNodeModelActionQuery;`);
        //         entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.dto.ProcessNodeModelActionPermsDTO;`);
        //     }
        //     if (enableTreeList && apiType == 'TREE_LIST') {
        //         entityServiceImplImprots.push(`import cn.flydiy.cloud.common.utils.TreeUtil;`);
        //     }
        //
        // });

        // if (hasWorkFlow) {
        //     entityServiceImplImprots.push(`import com.fasterxml.jackson.databind.ObjectMapper;`);
        //     entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.flowcenter.constant.ProcessStatusEnum;`);
        //     entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.flowcenter.feign.FlowCenterFeignClient;`);
        //     entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.flowcenter.service.FlowCenterService;`);
        //     entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.flowcenter.pojo.vo.ProcessHandlerParamsVo;`);
        //     entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.flowcenter.pojo.vo.ProcessOperationVO;`);
        //     entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.ApprovalForm;`);
        // }
        if (projectInfo.templateCode === 'server-runtime') {
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.extend.datascope.RuntimeDataSocpeFieldFilterUtil;`);
        }

        // serviceImpl
        let multiMeta: StaffDeptMulti_6_0[] = [];
        let attachMeta: AttachmentField_6_0[] = [];
        let enableStaffMulti = false;
        let enableDeptMulti = false;
        let hasAttachmentField = false;
        table.modelFields.forEach(field => {
            if (field.fieldType === 'USER_SINGLE_CHOICE' || field.fieldType === 'USER_MULTIPLE_CHOICE') {
                let staffMulti = new StaffDeptMulti_6_0();
                staffMulti.tableName = table.code + 'PO.TABLE_NAME';
                staffMulti.columnName = table.code + 'PO.' + util.toUpperCase(field.columnName) + '_NAME';
                staffMulti.propertyName = util.toCamelCase(field.fieldName, false);
                staffMulti.varName = util.toCamelCase(field.columnName, false) + 'Staff';
                staffMulti.type = 'STAFF_MULTIPLE';
                staffMulti.multiMapper = 'multiUserRefMapper';
                staffMulti.poName = 'MultiUserRefPO';
                staffMulti.multiField = "userId";
                multiMeta.push(staffMulti);
                enableStaffMulti = true;
            } else if (field.fieldType === 'DEPT_SINGLE_CHOICE' || field.fieldType === 'DEPT_MULTIPLE_CHOICE') {
                let deptMulti = new StaffDeptMulti_6_0();
                deptMulti.tableName = table.code + 'PO.TABLE_NAME';
                deptMulti.columnName = table.code + 'PO.' + util.toUpperCase(field.columnName) + '_NAME';
                deptMulti.propertyName = util.toCamelCase(field.fieldName, false);
                deptMulti.varName = util.toCamelCase(field.columnName, false) + 'Dept';
                deptMulti.type = 'DEPT_MULTIPLE';
                deptMulti.multiMapper = 'multiDeptRefMapper';
                deptMulti.poName = 'MultiDeptRefPO';
                deptMulti.multiField = "deptId";
                multiMeta.push(deptMulti);
                enableDeptMulti = true;
            } else if (field.fieldType === 'FILE_ATTACHMENT') {
                let attach = new AttachmentField_6_0();
                attach.tableName = table.code + 'PO.TABLE_NAME';
                attach.columnName = table.code + 'PO.' + util.toUpperCase(field.columnName) + '_NAME';
                attach.propertyName = util.toCamelCase(field.fieldName, false);
                attach.attachMapper = 'multiFileRefMapper';
                attach.poName = 'MultiFileRefPO';
                attach.attachField = "fileId";
                attachMeta.push(attach);
                hasAttachmentField = true;
            }
        })
        if (enableStaffMulti) {
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.dao.MultiUserRefMapper;`);
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.MultiUserRefPO;`);
        }
        if (enableDeptMulti) {
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.dao.MultiDeptRefMapper;`);
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.MultiDeptRefPO;`);
        }
        if (hasAttachmentField) {
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.dao.MultiFileRefMapper;`);
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.MultiFileRefPO;`);
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.common.AttachmentFieldInfo;`);
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.convert.system.AttachmentFieldInfoConvert;`);
        }

        await fs.writeFile(`${autoSourceBasePath}/service/basics/impl/${className}ServiceImpl.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/service/basics/impl/Table_EntityServiceImpl.ftpl.ejs`),
            {
                enableTreeList: enableTreeList,
                hasWorkFlow: true,
                basePackage: basePackage,
                entityServiceImplImprots: entityServiceImplImprots,
                projectInfo: projectInfo,
                className: className,
                poClassName: poClassName,
                multiMeta: multiMeta,
                enableStaffMulti: enableStaffMulti,
                enableDeptMulti: enableDeptMulti,
                attachMeta: attachMeta,
                hasAttachmentField: hasAttachmentField,
                table: table,
                idType: idType,
                baseDependence: baseDependence,
                util: util,
                fn: fn2
            }));

        let serviceRuleImplImprots: string[] = [];
        serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.dao.${className}Mapper;`);
        serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.${poClassName}PO;`);
        serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.convert.basics.${className}Convert;`);
        serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.plugin.basics.${className}Plugin;`);
        serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.${className}QueryRule;`);
        serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}VO;`);
        serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.service.basics.${className}ServiceRule;`);
        serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.util.${className}SearchUtil;`);
        serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.util.ObjectIsNotNullUtil;`);
        serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.util.ExcelTranslateUtil;`);

        if (enableStaffMulti) {
            serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.dao.MultiUserRefMapper;`);
            serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.MultiUserRefPO;`);
        }
        if (enableDeptMulti) {
            serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.dao.MultiDeptRefMapper;`);
            serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.MultiDeptRefPO;`);
        }
        if (hasAttachmentField) {
            serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.dao.MultiFileRefMapper;`);
            serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.MultiFileRefPO;`);
        }

        serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}ExportVO;`);

        // table.apiDefinitions.forEach(apiDefinition => {
        //
        //     const base = apiDefinition.base;
        //
        //     if (base.status === 'UNFINISH') {
        //         return true
        //     }
        //
        //     const pojoClassName = className + util.capFirst(base.methodName);
        //     const apiType = base.apiType;
        //
        //     if (apiType === 'EXPORT') {
        //         serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${pojoClassName}VO;`);
        //     }
        // })

        await fs.writeFile(`${autoSourceBasePath}/service/basics/impl/${className}ServiceRuleImpl.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/service/basics/impl/Table_ServiceRuleImpl.ftpl.ejs`),
            {
                basePackage: basePackage,
                serviceRuleImplImprots: serviceRuleImplImprots,
                projectInfo: projectInfo,
                className: className,
                poClassName: poClassName,
                multiMeta: multiMeta,
                enableStaffMulti: enableStaffMulti,
                enableDeptMulti: enableDeptMulti,
                hasAttachmentField: hasAttachmentField,
                attachMeta: attachMeta,
                table: table,
                idType: idType,
                baseDependence: baseDependence,
                util: util,
            }));

//         basePackage = projectInfo.basePackage + ".auto.plugin.basics";
//
//         let entityPluginImprots: string[] = [];
//         entityPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.${poClassName}PO;`);
//         entityPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}Form;`);
//         entityPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${className}Query;`);
//         entityPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${className}FuzzyQuery;`);
//         entityPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.${className}QueryRule;`);
//         entityPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}VO;`);
//
//         table.apiDefinitions.forEach(apiDefinition => {
//
//             if (apiDefinition.base.status == 'UNFINISH') {
//                 return true
//             }
//
//             const pojoClassName = className + util.capFirst(apiDefinition.base.methodName)
//             const apiType = apiDefinition.base.apiType
//
//             if (apiType == 'IMPORT' || apiType == 'NEW_IMPORT') {
//                 entityPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${pojoClassName}Form;`);
//             }
//
//             if (apiType == 'EXPORT' || apiType == 'NEW_EXPORT') {
//                 entityPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${pojoClassName}Query;`);
//             }
//
//             if (apiType == 'EXPORT' || apiType == 'NEW_EXPORT' || apiType == 'ADVANCE_EXPORT') {
//                 entityPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${pojoClassName}VO;`);
//             }
//
//             if (apiType == 'PROCESS_START') {
//                 entityPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${pojoClassName}Form;`);
//                 entityPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}ProcessStartVO;`);
//             }
//             if (apiType == 'PROCESS_TASK_HANDLE') {
//                 entityPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${pojoClassName}Form;`);
//             }
//             if (apiType == 'ADVANCE_SEARCH'
//                 || apiType == 'ADVANCE_FINDONE_BY_PARAM'
//                 || apiType == 'ADVANCE_FINDALL'
//                 || apiType == 'ADVANCE_COUNT_SEARCH'
//                 || apiType == 'ADVANCE_EXPORT'
//             ) {
//                 entityPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${pojoClassName}Criteria;`);
//             }
//         })
//
//         // Mybatis_EntityPlugin
//         await fs.writeFile(`${autoSourceBasePath}/plugin/basics/${className}Plugin.java`, await ejs.render(
//             await fs.getFtplEjs(`/${autoEjsBasePath}/plugin/basics/Table_EntityPlugin.ftpl.ejs`),
//             {
//                 enableTreeList: enableTreeList,
//                 basePackage: basePackage,
//                 entityPluginImprots: entityPluginImprots,
//                 metadata: table,
//                 projectInfo: projectInfo,
//                 className: className,
//                 poClassName: poClassName,
//                 idType: idType,
//                 baseDependence: baseDependence,
//                 util: util,
//             }));
//
//         basePackage = projectInfo.basePackage + ".auto.convert.basics";
//
//         let convertImprots: string[] = [];
//         convertImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.${poClassName}PO;`);
//         convertImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}Form;`);
//         convertImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}VO;`);
//         convertImprots.push(`import ${projectInfo.basePackage}.auto.util.SequenceRuleUtil;`);
//         convertImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.FindSequenceQueryRule;`);
//         convertImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.*;`);
//         convertImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.*;`);
//
//         table.apiDefinitions.forEach(element => {
//
//             if (element.base.status == 'UNFINISH') {
//                 return true
//             }
//
//             const methodNameUpper = util.capFirst(element.base.methodName)
//             const pojoClassName = className + methodNameUpper
//             const apiType = element.base.apiType
//
//             if (apiType == 'IMPORT' || apiType == 'NEW_IMPORT') {
//                 convertImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${pojoClassName}Form;`);
//             }
//
//             if (apiType == 'EXPORT' || apiType == 'ADVANCE_EXPORT') {
//                 convertImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${pojoClassName}VO;`);
//             }
//
//             if (enableTreeList && apiType == 'TREE_LIST' && hasTreeList) {
//                 treeClassName = treeClassName + methodNameUpper + 'LogicVO';
//                 convertImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.logic.${treeClassName};`);
//             }
//             if (apiType == 'PROCESS_START') {
//                 convertImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${pojoClassName}Form;`);
//             }
//             if (apiType == 'PROCESS_TASK_HANDLE') {
//                 convertImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${pojoClassName}Form;`);
//             }
//         })
//
//         // convert
//         await fs.writeFile(`${autoSourceBasePath}/convert/basics/${className}Convert.java`, await ejs.renderFtplEjs(
//             `/${autoEjsBasePath}/convert/basics/Table_EntityConvert.ftpl.ejs`,
//             {
//                 hasTreeList: hasTreeList,
//                 enableTreeList: enableTreeList,
//                 basePackage: basePackage,
//                 convertImprots: convertImprots,
//                 fn: fn2,
//                 apiDefinitions: table.apiDefinitions,
//                 projectInfo: projectInfo,
//                 idType: idType,
//                 table: table,
//                 className: className,
//                 poClassName: poClassName,
//                 baseDependence: baseDependence,
//                 util: util,
//                 treeClassName: treeClassName
//             }));
//
//         basePackage = projectInfo.basePackage + ".auto.util";
//
//         let searchUtilImprots: string[] = [];
//         searchUtilImprots.push(`import  ${projectInfo.basePackage}.auto.enums.SearchTypeEnum;`);
//         searchUtilImprots.push(`import  ${projectInfo.basePackage}.auto.pojo.po.${poClassName}PO;`);
//         searchUtilImprots.push(`import  ${projectInfo.basePackage}.auto.pojo.query.basics.rule.${className}QueryRule;`);
//         searchUtilImprots.push(`import  ${projectInfo.basePackage}.auto.pojo.query.basics.${className}Query;`);
//
//         // util
//         await fs.writeFile(`${autoSourceBasePath}/util/${className}SearchUtil.java`, await ejs.render(
//             await fs.getFtplEjs(`/${autoEjsBasePath}/util/Table_SearchUtil.ftpl.ejs`),
//             {
//                 basePackage: basePackage,
//                 searchUtilImprots: searchUtilImprots,
//                 projectInfo: projectInfo,
//                 className: className,
//                 poClassName: poClassName,
//                 table: table,
//                 baseDependence: baseDependence,
//                 util: util
//             }));
//
//         basePackage = projectInfo.basePackage + ".auto.pojo.query.basics.rule";
//
//         // QueryRule
//         await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/basics/rule/${className}QueryRule.java`, await ejs.render(
//             await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/basics/rule/Table_QueryRule.ftpl.ejs`),
//             {
//                 basePackage: basePackage,
//                 projectInfo: projectInfo,
//                 className: className,
//                 baseDependence: baseDependence,
//                 idType: idType,
//                 util: util
//             }));
//
//         basePackage = projectInfo.basePackage + ".auto.dao";
//
//         let mapperImprots: string[] = [];
//         mapperImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.${poClassName}PO;`);
//
//         // dao
//         await fs.writeFile(`${autoSourceBasePath}/dao/${className}Mapper.java`, await ejs.render(
//             await fs.getFtplEjs(`/${autoEjsBasePath}/dao/Table_Mapper.ftpl.ejs`),
//             {
//                 basePackage: basePackage,
//                 mapperImprots: mapperImprots,
//                 projectInfo: projectInfo,
//                 apiDefinitions: table.apiDefinitions,
//                 table: table,
//                 className: className,
//                 poClassName: poClassName,
//                 idType: idType,
//                 baseDependence: baseDependence,
//                 util: util,
//             }));
//
//         // xml
//         await fs.writeFile(`/${autoXmlBasePath}/${className}Mapper.xml`, await ejs.render(
//             await fs.getFtplEjs(`/${autoEjsBasePath}/mapper/Table_MapperXml.ftpl.ejs`),
//             {
//                 projectInfo: projectInfo,
//                 apiDefinitions: table.apiDefinitions,
//                 table: table,
//                 className: className,
//                 poClassName: poClassName,
//                 idType: idType,
//                 baseDependence: baseDependence,
//                 util: util,
//             }));
//
// //---------------------------------------------------------pojo-----------------------------------------------------------------------------
//
//         const apiDefinitions: ApiDefinition_6_0[] = table.apiDefinitions;
//         const entityName = util.capFirst(tableClassNamePrefix) + util.capFirst(table.table.className);
//         const moduleType = 'ENTITY';
//
//         let hasBasicsVo: boolean = false;
//         let basicVoApiDefinition: ApiDefinition_6_0;
//         let hasBasicsForm: boolean = false;
//         let basicFormApiDefinition: ApiDefinition_6_0;
//         let hasBasicsQuery: boolean = false;
//         let basicQueryApiDefinition: ApiDefinition_6_0;
//
//         for (let apiDefinition of apiDefinitions) {
//
//             const base = apiDefinition.base;
//             const outParams = apiDefinition.outParams;
//             const inputParams = apiDefinition.inputParams;
//
//             if (base.status != 'UNFINISH') {
//
//                 // 设置出参类型的命名
//                 let outParamType = '';
//                 //新版启动流程处理（vo生成）
//                 if (base.apiType == 'PROCESS_START') {
//
//                     outParamType = util.capFirst(entityName) + 'ProcessStartVO';
//                     basePackage = projectInfo.basePackage + ".auto.pojo.vo.basics";
//
//                     // 导包
//                     let tableVOImports: string[] = [];
//                     // 翻译包
//                     tableVOImports.push(`import ${projectInfo.basePackage}.auto.annotation.TranslateField;`);
//                     let voConcatImports = tableVOImports.concat(commonImports);
//
//                     await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/basics/${outParamType}.java`,
//                         await ejs.render(
//                             await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/basics/Start_Process_Table_VO.ftpl.ejs`),
//                             {
//                                 enableTreeList: enableTreeList,
//                                 basePackage: basePackage,
//                                 apiDefinition: apiDefinition,
//                                 entityName: entityName,
//                                 poClassName: poClassName,
//                                 table: table,
//                                 projectInfo: projectInfo,
//                                 baseDependence: baseDependence,
//                                 apiClassName: outParamType,
//                                 tableVOImports: voConcatImports,
//                                 util: util,
//                                 fn: fn2
//                             }));
//                 }
//                 //新版流程任务列表信息（vo生成）
//                 if (base.apiType == 'PROCESS_TASKS') {
//
//                     outParamType = util.capFirst(entityName) + 'ProcessTasksVO';
//                     basePackage = projectInfo.basePackage + ".auto.pojo.vo.basics";
//
//                     // 导包
//                     let tableVOImports: string[] = [];
//                     // 翻译包
//                     tableVOImports.push(`import ${projectInfo.basePackage}.auto.annotation.TranslateField;`);
//                     let voConcatImports = tableVOImports.concat(commonImports);
//
//                     await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/basics/${outParamType}.java`,
//                         await ejs.render(
//                             await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/basics/Process_Tasks_Table_VO.ftpl.ejs`),
//                             {
//                                 enableTreeList: enableTreeList,
//                                 basePackage: basePackage,
//                                 apiDefinition: apiDefinition,
//                                 entityName: entityName,
//                                 poClassName: poClassName,
//                                 table: table,
//                                 projectInfo: projectInfo,
//                                 baseDependence: baseDependence,
//                                 apiClassName: outParamType,
//                                 tableVOImports: voConcatImports,
//                                 util: util,
//                                 fn: fn2
//                             }));
//                 }
//                 //新版流程任务列表信息（vo生成）
//                 if (base.apiType == 'PROCESS_CHART') {
//
//                     outParamType = util.capFirst(entityName) + 'ProcessChartVO';
//                     basePackage = projectInfo.basePackage + ".auto.pojo.vo.basics";
//
//                     // 导包
//                     let tableVOImports: string[] = [];
//                     // 翻译包
//                     tableVOImports.push(`import ${projectInfo.basePackage}.auto.annotation.TranslateField;`);
//                     let voConcatImports = tableVOImports.concat(commonImports);
//
//                     await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/basics/${outParamType}.java`,
//                         await ejs.render(
//                             await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/basics/Process_Chart_Table_VO.ftpl.ejs`),
//                             {
//                                 enableTreeList: enableTreeList,
//                                 basePackage: basePackage,
//                                 apiDefinition: apiDefinition,
//                                 entityName: entityName,
//                                 poClassName: poClassName,
//                                 table: table,
//                                 projectInfo: projectInfo,
//                                 baseDependence: baseDependence,
//                                 apiClassName: outParamType,
//                                 tableVOImports: voConcatImports,
//                                 util: util,
//                                 fn: fn2
//                             }));
//                 }
//                 //新版查询流程状态（vo生成）
//                 if (base.apiType == 'PROCESS_STATUS') {
//
//                     outParamType = util.capFirst(entityName) + 'ProcessStatusVO';
//                     basePackage = projectInfo.basePackage + ".auto.pojo.vo.basics";
//
//                     // 导包
//                     let tableVOImports: string[] = [];
//                     // 翻译包
//                     tableVOImports.push(`import ${projectInfo.basePackage}.auto.annotation.TranslateField;`);
//                     let voConcatImports = tableVOImports.concat(commonImports);
//
//                     await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/basics/${outParamType}.java`,
//                         await ejs.render(
//                             await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/basics/Process_Status_VO.ftpl.ejs`),
//                             {
//                                 enableTreeList: enableTreeList,
//                                 basePackage: basePackage,
//                                 apiDefinition: apiDefinition,
//                                 entityName: entityName,
//                                 poClassName: poClassName,
//                                 table: table,
//                                 projectInfo: projectInfo,
//                                 baseDependence: baseDependence,
//                                 apiClassName: outParamType,
//                                 tableVOImports: voConcatImports,
//                                 util: util,
//                                 fn: fn2
//                             }));
//                 }
//                 //新版查询流程权限（vo生成）
//                 if (base.apiType == 'PROCESS_PERMS') {
//
//                     outParamType = util.capFirst(entityName) + 'ProcessPermsVO';
//                     basePackage = projectInfo.basePackage + ".auto.pojo.vo.basics";
//                     let processPermsImports: string[] = [];
//                     processPermsImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.TaskPerms;`);
//                     await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/basics/${outParamType}.java`,
//                         await ejs.render(
//                             await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/basics/Process_Perms_VO.ftpl.ejs`),
//                             {
//                                 enableTreeList: enableTreeList,
//                                 basePackage: basePackage,
//                                 apiDefinition: apiDefinition,
//                                 entityName: entityName,
//                                 poClassName: poClassName,
//                                 table: table,
//                                 projectInfo: projectInfo,
//                                 baseDependence: baseDependence,
//                                 processPermsImports: processPermsImports,
//                                 apiClassName: outParamType,
//                                 util: util,
//                                 fn: fn2
//                             }));
//                 }
//                 // 存在导出接口时，则更加导出接口生成下载模板相关内容
//                 if (outParams.length > 0 || base.apiType == 'IMPORT') {
//
//                     // 默认vo对象
//                     if (!hasBasicsVo
//                         || base.apiType == 'FINDONE'
//                         || base.apiType == 'BATCH_FINDONE'
//                         || base.apiType == 'SEARCH'
//                         || base.apiType == 'FINDONE_BY_PARAM'
//                         || base.apiType == 'FINDALL'
//                         || base.apiType == 'ADVANCE_SEARCH'
//                         || base.apiType == 'ADVANCE_FINDONE_BY_PARAM'
//                         || base.apiType == 'ADVANCE_FINDALL'
//                         || base.apiType == 'ADVANCE_COUNT_SEARCH') {
//
//                         hasBasicsVo = true;
//                         basicVoApiDefinition = apiDefinition;
//                     }
//
//                     // 导出接口vo对象
//                     if (base.apiType == 'EXPORT' || base.apiType == 'IMPORT' || base.apiType == 'NEW_IMPORT' || base.apiType == 'ADVANCE_EXPORT') {
//
//                         let apiType = base.apiType;
//
//                         let methodName = base.methodName;
//
//                         if (base.apiType == 'IMPORT' || base.apiType == 'NEW_IMPORT') {
//                             apiType = 'DOWNLOAD_TEMPLATE';
//                             methodName = 'downloadTemplate';
//                         }
//
//                         // 出参对象的命名
//                         outParamType = util.capFirst(tableClassNamePrefix) + FN.getModelOutputObjectRealType(apiType, base.className, methodName);
//                         basePackage = projectInfo.basePackage + ".auto.pojo.vo.basics";
//
//                         commonImports.push(`import ${projectInfo.basePackage}.auto.annotation.TranslateField;`);
//
//                         await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/basics/${outParamType}.java`,
//                             await ejs.render(
//                                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/basics/Table_Export_VO.ftpl.ejs`),
//                                 {
//                                     basePackage: basePackage,
//                                     apiDefinition: apiDefinition,
//                                     entityName: entityName,
//                                     poClassName: poClassName,
//                                     fn: fn2,
//                                     table: table,
//                                     projectInfo: projectInfo,
//                                     baseDependence: baseDependence,
//                                     apiClassName: outParamType,
//                                     exportImports: commonImports,
//                                     util: util,
//                                     apiType: apiType
//                                 }));
//                     }
//                 }
//
//                 // 设置入参类型的命名
//                 let inParamType = '';
//                 if (inputParams.length > 0) {
//
//                     // 默认form对象
//                     if (!hasBasicsForm
//                         || base.apiType == 'CREATE'
//                         || base.apiType == 'UPDATE'
//                         || base.apiType == 'UPDATE_OPTIMIZE'
//                         || base.apiType == 'BATCH_CREATE'
//                         || base.apiType == 'BATCH_UPDATE'
//                         || base.apiType == 'SAVE_OR_UPDATE'
//                         || base.apiType == 'START_WORK_FLOW') {
//
//                         hasBasicsForm = true;
//                         basicFormApiDefinition = apiDefinition;
//                     }
//
//                     //新版启动流程处理（form生成）
//                     if (base.apiType == 'PROCESS_START') {
//                         inParamType = util.capFirst(entityName) + 'ProcessStartForm';
//                         basePackage = projectInfo.basePackage + ".auto.pojo.form.basics";
//                         await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/basics/${inParamType}.java`,
//                             await ejs.render(
//                                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/basics/Start_Process_Table_Form.ftpl.ejs`),
//                                 {
//                                     basePackage: basePackage,
//                                     apiDefinition: apiDefinition,
//                                     projectInfo: projectInfo,
//                                     entityName: entityName,
//                                     poClassName: poClassName,
//                                     moduleType: moduleType,
//                                     table: table,
//                                     // tables: tables,
//                                     baseDependence: baseDependence,
//                                     apiClassName: inParamType,
//                                     tableFormImports: commonImports,
//                                     util: util,
//                                 }));
//
//                         //生成获取模型结构信息工具类(util获取结构生成)
//                         let inParamUtilType = util.capFirst(entityName) + 'ProcessStructUtil';
//                         await fs.writeFile(`${autoSourceBasePath}/util/${inParamUtilType}.java`,
//                             await ejs.render(
//                                 await fs.getFtplEjs(`/${autoEjsBasePath}/util/Table_ProcessStructUtil.ftpl.ejs`),
//                                 {
//                                     basePackage: projectInfo.basePackage + ".auto.util",
//                                     apiDefinition: apiDefinition,
//                                     projectInfo: projectInfo,
//                                     entityName: entityName,
//                                     poClassName: poClassName,
//                                     moduleType: moduleType,
//                                     table: table,
//                                     // tables: tables,
//                                     baseDependence: baseDependence,
//                                     className: inParamUtilType,
//                                     tableFormImports: commonImports,
//                                     util: util,
//                                 }));
//
//                     }
//                     //新版流程任务操作（form生成）
//                     if (base.apiType == 'PROCESS_TASK_HANDLE') {
//                         inParamType = util.capFirst(entityName) + 'ProcessTaskHandleForm';
//                         basePackage = projectInfo.basePackage + ".auto.pojo.form.basics";
//                         await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/basics/${inParamType}.java`,
//                             await ejs.render(
//                                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/basics/Process_Task_Handle_Table_Form.ftpl.ejs`),
//                                 {
//                                     basePackage: basePackage,
//                                     apiDefinition: apiDefinition,
//                                     projectInfo: projectInfo,
//                                     entityName: entityName,
//                                     poClassName: poClassName,
//                                     moduleType: moduleType,
//                                     table: table,
//                                     // tables: tables,
//                                     baseDependence: baseDependence,
//                                     apiClassName: inParamType,
//                                     tableFormImports: commonImports,
//                                     util: util,
//                                 }));
//                     }
//
//                     //新版流程权限操作（form生成）
//                     if (base.apiType == 'PROCESS_PERMS') {
//                         let processPermsImports: string[] = [];
//                         processPermsImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.ProcessPermsParameterCriteria;`);
//                         inParamType = util.capFirst(entityName) + 'ProcessPermsQuery';
//                         basePackage = projectInfo.basePackage + ".auto.pojo.query.basics";
//                         await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/basics/${inParamType}.java`,
//                             await ejs.render(
//                                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/basics/Process_Perms_Table_Query.ftpl.ejs`),
//                                 {
//                                     basePackage: basePackage,
//                                     apiDefinition: apiDefinition,
//                                     projectInfo: projectInfo,
//                                     entityName: entityName,
//                                     poClassName: poClassName,
//                                     moduleType: moduleType,
//                                     table: table,
//                                     // tables: tables,
//                                     baseDependence: baseDependence,
//                                     apiClassName: inParamType,
//                                     idType: idType,
//                                     processPermsImports: processPermsImports,
//                                     util: util,
//                                 }));
//                     }
//
//                     // 默认form对象
//                     if (base.apiType == 'WORK_FLOW_APPROVAL') {
//
//                         inParamType = 'ApprovalForm';
//                         basePackage = projectInfo.basePackage + ".auto.pojo.form.basics";
//
//                         await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/basics/${inParamType}.java`,
//                             await ejs.render(
//                                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/basics/Table_Approve_Form.ftpl.ejs`),
//                                 {
//                                     basePackage: basePackage,
//                                     apiDefinition: apiDefinition,
//                                     projectInfo: projectInfo,
//                                     entityName: entityName,
//                                     poClassName: poClassName,
//                                     moduleType: moduleType,
//                                     // tables: tables,
//                                     baseDependence: baseDependence,
//                                     apiClassName: inParamType,
//                                     util: util,
//                                 }));
//
//                     }
//
//                     // 默认query对象
//                     if (!hasBasicsQuery
//                         || base.apiType == 'SEARCH'
//                         || base.apiType == 'COUNT_SEARCH'
//                         || base.apiType == 'FINDONE_BY_PARAM'
//                         || base.apiType == 'DELETE_BY_PARAM'
//                         || base.apiType == 'FINDALL') {
//
//                         hasBasicsQuery = true;
//                         basicQueryApiDefinition = apiDefinition;
//
//                     }
//
//                     // 默认query对象
//                     if (base.apiType == 'FUZZY_SEARCH' || base.apiType == 'FUZZY_FINDALL') {
//
//                         inParamType = util.capFirst(entityName) + 'FuzzyQuery';
//                         basePackage = projectInfo.basePackage + ".auto.pojo.query.basics";
//
//                         await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/basics/${inParamType}.java`,
//                             await ejs.render(
//                                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/basics/Table_Query.ftpl.ejs`),
//                                 {
//                                     basePackage: basePackage,
//                                     // tables: tables,
//                                     apiDefinition: apiDefinition,
//                                     projectInfo: projectInfo,
//                                     entityName: entityName,
//                                     poClassName: poClassName,
//                                     baseDependence: baseDependence,
//                                     apiClassName: inParamType,
//                                     tableQueryImports: commonImports,
//                                     util: util,
//                                 }));
//
//                     }
//
//                     // 导入和工作流form对象
//                     if (base.apiType == 'IMPORT' || base.apiType == 'NEW_IMPORT') {
//
//                         // 入参对象的命名
//                         inParamType = util.capFirst(tableClassNamePrefix) + FN.getModelInputObjectRealType(base.apiType, base.className, base.methodName);
//                         basePackage = projectInfo.basePackage + ".auto.pojo.form.basics";
//
//                         await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/basics/${inParamType}.java`,
//                             await ejs.render(
//                                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/basics/Table_Import_Form.ftpl.ejs`),
//                                 {
//                                     basePackage: basePackage,
//                                     apiDefinition: apiDefinition,
//                                     projectInfo: projectInfo,
//                                     entityName: entityName,
//                                     poClassName: poClassName,
//                                     moduleType: moduleType,
//                                     // tables: tables,
//                                     table: table,
//                                     baseDependence: baseDependence,
//                                     apiClassName: inParamType,
//                                     importFormImports: commonImports,
//                                     util: util,
//                                     fn: fn2
//                                 }));
//                     }
//
//                     // 导出接口query对象
//                     if (base.apiType == 'EXPORT' || base.apiType == 'IMPORT') {
//
//                         let apiType = base.apiType;
//
//                         let methodName = base.methodName;
//
//                         if (base.apiType == 'IMPORT') {
//                             apiType = 'DOWNLOAD_TEMPLATE';
//                             methodName = 'downloadTemplate';
//                         }
//
//                         // 入参对象的命名
//                         inParamType = util.capFirst(tableClassNamePrefix) + FN.getModelInputObjectRealType(apiType, base.className, methodName);
//
//                         basePackage = projectInfo.basePackage + ".auto.pojo.query.basics";
//
//                         let exportQueryImprots: string[] = [];
//                         exportQueryImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${util.capFirst(entityName)}Query;`);
//                         exportQueryImprots.push(`import ${projectInfo.basePackage}.auto.enums.*;`);
//
//                         await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/basics/${inParamType}.java`,
//                             await ejs.render(
//                                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/basics/Table_Export_Query.ftpl.ejs`),
//                                 {
//                                     basePackage: basePackage,
//                                     exportQueryImprots: exportQueryImprots,
//                                     // tables: tables,
//                                     apiDefinition: apiDefinition,
//                                     projectInfo: projectInfo,
//                                     entityName: entityName,
//                                     poClassName: poClassName,
//                                     baseDependence: baseDependence,
//                                     apiClassName: inParamType,
//                                     idType: idType,
//                                     util: util,
//                                 }));
//
//                     }
//
//                     // criteria对象
//                     if (base.apiType == 'ADVANCE_FINDALL'
//                         || base.apiType == 'ADVANCE_COUNT_SEARCH'
//                         || base.apiType == 'ADVANCE_FINDONE_BY_PARAM'
//                         || base.apiType == 'ADVANCE_SEARCH'
//                         || base.apiType == 'ADVANCE_EXPORT') {
//
//                         // 导包
//                         let advanceQueryImports: string[] = [];
//                         advanceQueryImports.push(`import ${projectInfo.basePackage}.auto.enums.*;`);
//
//                         // 入参对象的命名
//                         inParamType = util.capFirst(tableClassNamePrefix) + FN.getModelInputObjectRealType(base.apiType, base.className, base.methodName);
//                         basePackage = projectInfo.basePackage + ".auto.pojo.criteria";
//
//                         await fs.writeFile(`${autoSourceApiBasePath}/pojo/criteria/${inParamType}.java`,
//                             await ejs.render(
//                                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/basics/Table_AdvanceQuery.ftpl.ejs`),
//                                 {
//                                     basePackage: basePackage,
//                                     // tables: tables,
//                                     apiDefinition: apiDefinition,
//                                     projectInfo: projectInfo,
//                                     poClassName: poClassName,
//                                     baseDependence: baseDependence,
//                                     advanceQueryImports: advanceQueryImports,
//                                     apiClassName: inParamType,
//                                     apiType: base.apiType,
//                                     idType: idType,
//                                     util: util,
//                                     fn: fn2
//                                 }));
//
//                     }
//                 }
//
//                 basePackage = projectInfo.basePackage + ".auto.pojo.form.basics";
//                 inParamType = util.capFirst(entityName) + 'DTO';
//                 className = util.capFirst(entityName);
//
//                 await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/basics/${inParamType}.java`,
//                     await ejs.render(
//                         await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/basics/Table_DTO.ftpl.ejs`),
//                         {
//                             basePackage: basePackage,
//                             apiClassName: className,
//                             poClassName: poClassName,
//                             util: util,
//                         }));
//             }
//         }
//
//         if (hasBasicsVo) {
//             let outParamType = util.capFirst(entityName) + 'VO';
//             basePackage = projectInfo.basePackage + ".auto.pojo.vo.basics";
//
//             // 导包
//             let tableVOImports: string[] = [];
//             // 翻译包
//             tableVOImports.push(`import ${projectInfo.basePackage}.auto.annotation.TranslateField;`);
//             tableVOImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.AttachmentFieldInfo;`);
//             let voConcatImports = tableVOImports.concat(commonImports);
//
//             await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/basics/${outParamType}.java`,
//                 await ejs.render(
//                     await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/basics/Table_VO.ftpl.ejs`),
//                     {
//                         enableTreeList: enableTreeList,
//                         basePackage: basePackage,
//                         apiDefinition: basicVoApiDefinition,
//                         entityName: entityName,
//                         poClassName: poClassName,
//                         table: table,
//                         projectInfo: projectInfo,
//                         baseDependence: baseDependence,
//                         apiClassName: outParamType,
//                         tableVOImports: voConcatImports,
//                         util: util,
//                         fn: fn2
//                     }));
//         }
//
//         if (hasBasicsForm) {
//             let inParamType = util.capFirst(entityName) + 'Form';
//             basePackage = projectInfo.basePackage + ".auto.pojo.form.basics";
//
//             await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/basics/${inParamType}.java`,
//                 await ejs.render(
//                     await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/basics/Table_Form.ftpl.ejs`),
//                     {
//                         basePackage: basePackage,
//                         apiDefinition: basicFormApiDefinition,
//                         projectInfo: projectInfo,
//                         entityName: entityName,
//                         poClassName: poClassName,
//                         moduleType: moduleType,
//                         table: table,
//                         // tables: tables,
//                         baseDependence: baseDependence,
//                         apiClassName: inParamType,
//                         tableFormImports: commonImports,
//                         hasAttachmentField: hasAttachmentField,
//                         util: util,
//                     }));
//
//         }
//
//         if (hasBasicsQuery) {
//             let inParamType = util.capFirst(entityName) + 'Query';
//             basePackage = projectInfo.basePackage + ".auto.pojo.query.basics";
//
//             await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/basics/${inParamType}.java`,
//                 await ejs.render(
//                     await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/basics/Table_Query.ftpl.ejs`),
//                     {
//                         basePackage: basePackage,
//                         // tables: tables,
//                         apiDefinition: basicQueryApiDefinition,
//                         projectInfo: projectInfo,
//                         entityName: entityName,
//                         poClassName: poClassName,
//                         baseDependence: baseDependence,
//                         apiClassName: inParamType,
//                         tableQueryImports: commonImports,
//                         util: util,
//                     }));
//
//             let inParamTypeUniversalSelection = util.capFirst(entityName) + 'UniversalSelectionQuery';
//             await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/basics/${inParamTypeUniversalSelection}.java`,
//                 await ejs.render(
//                     await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/basics/Table_UniversalSelectionQuery.ftpl.ejs`),
//                     {
//                         basePackage: basePackage,
//                         apiDefinition: basicQueryApiDefinition,
//                         projectInfo: projectInfo,
//                         entityName: entityName,
//                         poClassName: poClassName,
//                         baseDependence: baseDependence,
//                         apiClassName: inParamTypeUniversalSelection,
//                         baseQuery: inParamType,
//                         tableQueryImports: commonImports,
//                         util: util,
//                     }));
//         }
    }
}
