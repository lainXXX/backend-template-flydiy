import {ejs, fs, util} from '@flydiy/sandbox';
import {
    AttachmentField_6_0, AutoAddressField_6_0,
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
        await this.runEach(current, ext, options);
        return {};

    }

    private async runEach(table: Model_8_0, ext: TableServiceExt, options: TableServiceOption) {

        const tableClassNamePrefix = options.tableClassNamePrefix;
        const projectInfo = options.projectInfo;
        const autoSourceBasePath = options.autoSourceBasePath;
        const autoEjsBasePath = options.autoEjsBasePath;
        const baseDependence = options.baseDependence;
        const autoXmlBasePath = options.autoXmlBasePath;
        const autoSourceApiBasePath = options.autoSourceApiBasePath;
        const autoEjsApiBasePath = options.autoEjsApiBasePath;
        const autoSourceServiceBasePath = options.autoSourceServiceBasePath;
        const autoSourceControllerBasePath = options.autoSourceControllerBasePath;
        const autoEjsControllerBasePath = options.autoEjsControllerBasePath;
        const associationModels = ext.associationModels;
        const optionList = options.optionList;
        const modelRules = options.modelRules;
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

            getPrimaryKey: (table: Model_8_0) => {
                if (table.modelFields == null || table.modelFields.length == 0) {
                    return null;
                }
                for (const field of table.modelFields) {
                    if (field.isPrimaryKey) {
                        return field;
                    }
                }
                return null;
            },

            getTable: (className: any) => FN.getTable(associationModels, className),
            getTranslateFieldsVO: (outParams: OutParam_6_0[], className: String) => FN.getTranslateFieldsVO(associationModels, outParams, className),
            getTableById: (id: any) => FN.getTableById(associationModels, id),
            getTableByCode: (code: any) => FN.getTableByCode(associationModels, code),
            getFieldById: (tableId: any, fieldId: any) => FN.getFieldById(associationModels, tableId, fieldId),
            getFieldByTableCodeFieldName: (tableCode: any, fieldName: any) => FN.getFieldByTableCodeFieldName(associationModels, tableCode, fieldName),
            getField: (className: any, propertyName: any) => FN.getField_V8(associationModels, className, propertyName),
        }

        // 获取主键类型
        let field = ext.primaryKey;
        let idType = field.codeFieldType;
        let className = util.capFirst(tableClassNamePrefix) + table.code;
        let poClassName = table.code;
        //是否有创建树形逻辑接口
        let hasTreeList = ext.hasTreeList;


        let treeClassName = null;
        // 是否有树形接口
        let enableTreeList = false;
        table.modelFields.forEach(field => {
            if (field.fieldType === 'TREE') {
                enableTreeList = true;
                if (hasTreeList) {
                    treeClassName = table.code + 'TreeListLogicVO';
                }
            }
        })

        // 公共导包
        let commonImports: string[] = [];
        commonImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.AttachmentFieldInfo;`);
        commonImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.AddressFieldInfo;`);
        // 枚举包
        if (ext.checkTableExistsEnum) {
            commonImports.push(`import ${projectInfo.basePackage}.auto.enums.*;`);
        }

        let basePackage = projectInfo.basePackage + ".auto.service.basics";
        let entityServiceImprots: string[] = [];
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}ImportExcelForm;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.ImportResultVO;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${className}ExportQuery;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}ExportVO;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}AdvanceExportVO;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}AdvancePageListCriteria;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}AdvanceListOneCriteria;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}AdvanceListCriteria;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}AdvanceListCountCriteria;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}AdvanceExportCriteria;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${className}FuzzyQuery;`);

        if (!projectInfo.isMonolithic) {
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
            entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}DTO;`);
        }

        if (projectInfo.modelVersionType == "1") {
            entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}SaveByModeForm;`);
            entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}UpdateByModeForm;`);
            entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}FlowForm;`);
            entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}SaveByModeResultVO;`);
            entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}UpdateByModeResultVO;`);
            entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}DeleteByModeCriteria;`);
            entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}PageListByModeCriteria;`);
            entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}ListByModeCriteria;`);
            entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}PageListByModeVO;`);
            entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}FlowVO;`);
        }

        let entityRemoteServiceImprots: string[] = [...entityServiceImprots];

        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.dao.${className}Mapper;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.${poClassName}PO;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}Form;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${className}Query;`);
        entityServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}VO;`);

        entityRemoteServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}Form;`);
        entityRemoteServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${className}Query;`);
        entityRemoteServiceImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}VO;`);

        // service
        if (projectInfo.isDubbo) {
            // remoteService
            await fs.writeFile(`${autoSourceApiBasePath}/service/basics/${className}RemoteService.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/service/basics/Table_EntityRemoteService.ftpl.ejs`),
                {
                    entityServiceImprots: entityRemoteServiceImprots,
                    basePackage: basePackage,
                    projectInfo: projectInfo,
                    className: className,
                    poClassName: poClassName,
                    table: table,
                    idType: idType,
                    enableTreeList: enableTreeList,
                    baseDependence: baseDependence,
                    util: util,
                    fn: fn2
                }));

            await fs.writeFile(`${autoSourceServiceBasePath}/service/basics/${className}Service.java`, await ejs.render(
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
                    fn: fn2
                }));
        } else {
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
                    fn: fn2
                }));
        }

        let serviceRuleImprots: string[] = [];
        serviceRuleImprots.push(`import ${projectInfo.basePackage}.auto.dao.${className}Mapper;`);
        serviceRuleImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.${poClassName}PO;`);
        serviceRuleImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.${className}QueryRule;`);
        serviceRuleImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}VO;`);
        serviceRuleImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}ExportVO;`);
        serviceRuleImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}AdvanceExportVO;`);

        let remoteServiceRuleImprots: string[] = [];
        remoteServiceRuleImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.${className}QueryRule;`);
        remoteServiceRuleImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}VO;`);
        remoteServiceRuleImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}ExportVO;`);
        remoteServiceRuleImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}AdvanceExportVO;`);

        if (projectInfo.isDubbo) {
            await fs.writeFile(`${autoSourceApiBasePath}/service/basics/${className}RemoteServiceRule.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/service/basics/Table_RemoteServiceRule.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    serviceRuleImprots: remoteServiceRuleImprots,
                    projectInfo: projectInfo,
                    className: className,
                    poClassName: poClassName,
                    table: table,
                    idType: idType,
                    baseDependence: baseDependence,
                    util: util
                }));

            await fs.writeFile(`${autoSourceServiceBasePath}/service/basics/${className}ServiceRule.java`, await ejs.render(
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
        } else {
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
        }

        basePackage = projectInfo.basePackage + ".auto.service.basics.impl";
        let entityServiceImplImprots: string[] = [];

        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.dao.${className}Mapper;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.${poClassName}PO;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.convert.basics.${className}Convert;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.plugin.basics.${className}Plugin;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}Form;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${className}Query;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}VO;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.util.${className}SearchUtil;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.util.MasterRefUtil;`);

        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.util.DataCheckUtil;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.util.DataCheckUtil.Pair;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.util.ObjectIsNotNullUtil;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}DTO;`);
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${className}FuzzyQuery;`);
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
        entityServiceImplImprots.push(`import cn.flydiy.cloud.common.io.PropertiesUtils;`);
        entityServiceImplImprots.push(`import com.baomidou.mybatisplus.core.metadata.TableInfoHelper;`);
        entityServiceImplImprots.push(`import cn.hutool.json.JSONUtil;`);
        entityServiceImplImprots.push(`import cn.flydiy.cloud.common.utils.TreeUtil;`);
        entityServiceImplImprots.push(`import com.fasterxml.jackson.databind.ObjectMapper;`);

        if (!projectInfo.isMonolithic) {
            entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.flowcenter.constant.ProcessStatusEnum;`);
            entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.flowcenter.feign.FlowCenterFeignClient;`);
            entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.flowcenter.service.FlowCenterService;`);
            entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.flowcenter.pojo.vo.ProcessHandlerParamsVo;`);
            entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.flowcenter.pojo.vo.ProcessOperationVO;`);
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.ApprovalForm;`);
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
            entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.process.engine.support.enums.BusinessRefTypeEnum;`);
            entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.query.ProcessStatusQuery;`);
            entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.dto.ProcessStartedResultDTO;`);
            entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.dto.ProcessStatusDTO;`);
            entityServiceImplImprots.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.form.ProcessStartForm;`);
            entityServiceImplImprots.push(`import cn.flydiy.cloud.base.enums.StatusCodeEnum;`);
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.util.${className}ProcessStructUtil;`);
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}ProcessStartForm;`);
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}ProcessStartVO;`);
        }

        if (projectInfo.templateCode === 'server-runtime') {
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.extend.datascope.RuntimeDataSocpeFieldFilterUtil;`);
        }

        let pluginImports: string[] = [];
        let serviceImports: string[] = [];
        let enableStaffMulti = false;
        let enableDeptMulti = false;
        let hasAttachmentField = false;
        let hasOptionsMulti = false;
        let hasAddressField = false;
        if (projectInfo.modelVersionType == "1") {
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}SaveByModeForm;`);
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}UpdateByModeForm;`);
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}FlowForm;`);
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}SaveByModeResultVO;`);
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}UpdateByModeResultVO;`);
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}DeleteByModeCriteria;`);
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}PageListByModeCriteria;`);
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}ListByModeCriteria;`);
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}PageListByModeVO;`);
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}ListByModeVO;`);
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}FlowVO;`);
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.util.RollHandleUtil;`);

            const modelFields = table.modelFields;

            if (modelFields != null && modelFields.length > 0) {
                const userList = modelFields.filter(modelField => "USER_MULTIPLE_CHOICE" === modelField.fieldType);
                if (userList != null && userList.length > 0) {
                    enableStaffMulti = true;
                }
                const deptList = modelFields.filter(modelField => "DEPT_MULTIPLE_CHOICE" === modelField.fieldType);
                if (deptList != null && deptList.length > 0) {
                    enableDeptMulti = true;
                }
                const attachmentList = modelFields.filter(modelField => "FILE_IMAGE" === modelField.fieldType || "FILE_ATTACHMENT" === modelField.fieldType);
                if (attachmentList != null && attachmentList.length > 0) {
                    hasAttachmentField = true;
                }

                const addressList = modelFields.filter(modelField => "LOCATION_ADDRESS" === modelField.fieldType);
                if (attachmentList != null && attachmentList.length > 0) {
                    hasAddressField = true;
                }

                const optionsMultiList = modelFields.filter(modelField => "OPTIONS_MULTIPLE_CHOICE" === modelField.fieldType);
                if (optionsMultiList != null && optionsMultiList.length > 0) {
                    hasOptionsMulti = true;
                }
            }

            const children = table.children;
            if (children != null && children.length > 0) {
                children.forEach(child => {

                    const childModelFields = child.modelFields;

                    if (childModelFields != null && childModelFields.length > 0) {
                        const userList = childModelFields.filter(modelField => "USER_MULTIPLE_CHOICE" === modelField.fieldType);
                        if (userList != null && userList.length > 0) {
                            enableStaffMulti = true;
                        }
                        const deptList = childModelFields.filter(modelField => "DEPT_MULTIPLE_CHOICE" === modelField.fieldType);
                        if (deptList != null && deptList.length > 0) {
                            enableDeptMulti = true;
                        }
                        const attachmentList = childModelFields.filter(modelField => "FILE_IMAGE" === modelField.fieldType || "FILE_ATTACHMENT" === modelField.fieldType);
                        if (attachmentList != null && attachmentList.length > 0) {
                            hasAttachmentField = true;
                        }
                        const addressList = childModelFields.filter(modelField => "LOCATION_ADDRESS" === modelField.fieldType);
                        if (addressList != null && addressList.length > 0) {
                            hasAddressField = true;
                        }
                    }

                    if (child.code != undefined && child.code != null) {
                        serviceImports.push(util.capFirst(child.code) + 'Service');
                    }
                    entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.${util.capFirst(child.code)}PO;`);
                    entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.service.basics.${util.capFirst(child.code)}Service;`);
                    if (child.relationType == "RELATION_MS_SLAVE") {
                        pluginImports.push(util.capFirst(child.code) + 'Plugin');
                        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.plugin.basics.${util.capFirst(child.code)}Plugin;`);
                    }
                    if (child.children != null && child.children.length > 0) {
                        child.children.forEach(tertiary => {

                            const tertiaryModelFields = tertiary.modelFields;

                            if (tertiaryModelFields != null && tertiaryModelFields.length > 0) {
                                const userList = tertiaryModelFields.filter(modelField => "USER_MULTIPLE_CHOICE" === modelField.fieldType);
                                if (userList != null && userList.length > 0) {
                                    enableStaffMulti = true;
                                }
                                const deptList = tertiaryModelFields.filter(modelField => "DEPT_MULTIPLE_CHOICE" === modelField.fieldType);
                                if (deptList != null && deptList.length > 0) {
                                    enableDeptMulti = true;
                                }
                                const attachmentList = tertiaryModelFields.filter(modelField => "FILE_IMAGE" === modelField.fieldType || "FILE_ATTACHMENT" === modelField.fieldType);
                                if (attachmentList != null && attachmentList.length > 0) {
                                    hasAttachmentField = true;
                                }
                                const addressList = tertiaryModelFields.filter(modelField => "LOCATION_ADDRESS" === modelField.fieldType);
                                if (addressList != null && addressList.length > 0) {
                                    hasAddressField = true;
                                }
                            }

                            serviceImports.push(util.capFirst(tertiary.code) + 'Service');
                            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.${util.capFirst(tertiary.code)}PO;`);
                            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.service.basics.${util.capFirst(tertiary.code)}Service;`);
                            if (tertiary.relationType == "RELATION_MS_SLAVE") {
                                pluginImports.push(util.capFirst(tertiary.code) + 'Plugin');
                                entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.plugin.basics.${util.capFirst(tertiary.code)}Plugin;`);
                            }
                        })
                    }
                })
            }
        }

        // serviceImpl
        let multiMeta: StaffDeptMulti_6_0[] = [];
        let attachMeta: AttachmentField_6_0[] = [];
        let addressMeta: AutoAddressField_6_0[] = [];
        table.modelFields.forEach(field => {
            if (field.fieldType === 'USER_MULTIPLE_CHOICE') {
                let staffMulti = new StaffDeptMulti_6_0();
                staffMulti.tableName = table.code + 'PO.TABLE_NAME';
                staffMulti.columnName = table.code + 'PO.' + util.toUpperCase(field.columnName) + '_NAME';
                staffMulti.propertyName = util.toCamelCase(field.fieldName, false);
                staffMulti.varName = util.toCamelCase(field.columnName, false) + 'Staff';
                staffMulti.type = 'USER_MULTIPLE_CHOICE';
                staffMulti.multiMapper = 'multiUserRefMapper';
                staffMulti.poName = 'MultiUserRefPO';
                staffMulti.multiField = "userId";
                multiMeta.push(staffMulti);
                enableStaffMulti = true;
            } else if (field.fieldType === 'DEPT_MULTIPLE_CHOICE') {
                let deptMulti = new StaffDeptMulti_6_0();
                deptMulti.tableName = table.code + 'PO.TABLE_NAME';
                deptMulti.columnName = table.code + 'PO.' + util.toUpperCase(field.columnName) + '_NAME';
                deptMulti.propertyName = util.toCamelCase(field.fieldName, false);
                deptMulti.varName = util.toCamelCase(field.columnName, false) + 'Dept';
                deptMulti.type = 'DEPT_MULTIPLE_CHOICE';
                deptMulti.multiMapper = 'multiDeptRefMapper';
                deptMulti.poName = 'MultiDeptRefPO';
                deptMulti.multiField = "deptId";
                multiMeta.push(deptMulti);
                enableDeptMulti = true;
            } else if (field.fieldType === 'FILE_ATTACHMENT' || field.fieldType === 'FILE_IMAGE') {
                let attach = new AttachmentField_6_0();
                attach.tableName = table.code + 'PO.TABLE_NAME';
                attach.columnName = table.code + 'PO.' + util.toUpperCase(field.columnName) + '_NAME';
                attach.propertyName = util.toCamelCase(field.fieldName, false);
                attach.attachMapper = 'multiFileRefMapper';
                attach.poName = 'MultiFileRefPO';
                attach.attachField = "fileId";
                attachMeta.push(attach);
                hasAttachmentField = true;
            } else if (field.fieldType === 'OPTIONS_MULTIPLE_CHOICE') {
                let optionMulti = new StaffDeptMulti_6_0();
                optionMulti.tableName = table.code + 'PO.TABLE_NAME';
                optionMulti.columnName = table.code + 'PO.' + util.toUpperCase(field.columnName) + '_NAME';
                optionMulti.propertyName = util.toCamelCase(field.fieldName, false);
                optionMulti.varName = util.toCamelCase(field.columnName, false) + 'Dept';
                optionMulti.type = 'OPTIONS_MULTIPLE_CHOICE';
                optionMulti.multiMapper = 'multiOptionRefMapper';
                optionMulti.poName = 'MultiOptionRefPO';
                optionMulti.multiField = "stringValue";
                multiMeta.push(optionMulti);
                hasOptionsMulti = true;
            } else if (field.fieldType === 'LOCATION_ADDRESS') {
                let address = new AutoAddressField_6_0();
                address.tableName = table.code + 'PO.TABLE_NAME';
                address.columnName = table.code + 'PO.' + util.toUpperCase(field.columnName) + '_NAME';
                address.propertyName = util.toCamelCase(field.fieldName, false);
                address.varName = util.toCamelCase(field.columnName, false) + 'Address';
                address.addressMapper = 'autoAddressRefMapper';
                address.poName = 'AutoAddressRefPO';
                addressMeta.push(address);
                hasAddressField = true;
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
        if (hasOptionsMulti) {
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.dao.MultiOptionRefMapper;`);
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.MultiOptionRefPO;`);
        }

        if (hasAttachmentField) {
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.dao.MultiFileRefMapper;`);
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.MultiFileRefPO;`);
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.common.AttachmentFieldInfo;`);
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.convert.system.AttachmentFieldInfoConvert;`);
        }

        if (hasAddressField) {
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.dao.AutoAddressRefMapper;`);
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.AutoAddressRefPO;`);
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.common.AddressFieldInfo;`);
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.convert.system.AddressFieldInfoConvert;`);
        }

        // 收集验证规则信息
        const validationRules: any[] = [];
        if (modelRules) {
            modelRules.forEach(rule => {
                if (rule.refModelCode === util.capFirst(className)) {
                    var ruleJson = rule.ruleJson;
                    if (ruleJson && ruleJson.validators && ruleJson.validators.length > 0) {
                        const index = ruleJson.validators[0];
                        const errorTip = index.errorTip;
                        const validatorRule = index.validatorRule;
                        let methodName = '';

                        if (validatorRule === 'MOBILE_PHONE') {
                            methodName = 'isValidPhone';
                        } else if (validatorRule === 'ID_CARD') {
                            methodName = 'isValidIdCard';
                        } else if (validatorRule === 'EMAIL') {
                            methodName = 'isValidEmail';
                        } else {
                            // 其他校验待补充
                            return;
                        }

                        // 组装验证规则对象
                        const validationRule = {
                            errorTip: errorTip,
                            validatorRule: validatorRule,
                            refModelCode: rule.refModelCode,
                            refModelFieldName: rule.refModelFieldName,
                            methodName: methodName,
                        };

                        validationRules.push(validationRule);
                    }
                }
            });
        }
        entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.util.ValidationUtil;`);
        if (projectInfo.isDubbo) {
            basePackage = projectInfo.basePackage + ".auto.web.basics.impl";
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.service.basics.${className}RemoteService;`);
            await fs.writeFile(`${autoSourceControllerBasePath}/web/basics/impl/${className}ServiceImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsControllerBasePath}/web/basics/impl/Table_EntityServiceImpl.ftpl.ejs`),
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
                    hasOptionsMulti: hasOptionsMulti,
                    attachMeta: attachMeta,
                    addressMeta: addressMeta,
                    hasAttachmentField: hasAttachmentField,
                    hasAddressField: hasAddressField,
                    table: table,
                    idType: idType,
                    baseDependence: baseDependence,
                    pluginImports: pluginImports,
                    serviceImports: serviceImports,
                    validationRules: validationRules,
                    util: util,
                    fn: fn2
                }));

            basePackage = projectInfo.basePackage + ".auto.service.basics.impl";
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.service.basics.${className}Service;`);
            await fs.writeFile(`${autoSourceServiceBasePath}/service/basics/impl/${className}ServiceImpl.java`, await ejs.render(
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
                    hasOptionsMulti: hasOptionsMulti,
                    attachMeta: attachMeta,
                    addressMeta: addressMeta,
                    hasAttachmentField: hasAttachmentField,
                    hasAddressField: hasAddressField,
                    table: table,
                    idType: idType,
                    baseDependence: baseDependence,
                    pluginImports: pluginImports,
                    serviceImports: serviceImports,
                    validationRules: validationRules,
                    util: util,
                    fn: fn2
                }));

        } else {
            entityServiceImplImprots.push(`import ${projectInfo.basePackage}.auto.service.basics.${className}Service;`);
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
                    hasOptionsMulti: hasOptionsMulti,
                    attachMeta: attachMeta,
                    addressMeta: addressMeta,
                    hasAttachmentField: hasAttachmentField,
                    hasAddressField: hasAddressField,
                    table: table,
                    idType: idType,
                    baseDependence: baseDependence,
                    pluginImports: pluginImports,
                    serviceImports: serviceImports,
                    validationRules: validationRules,
                    util: util,
                    fn: fn2
                }));
        }

        basePackage = projectInfo.basePackage + ".auto.service.basics.impl";
        let serviceRuleImplImprots: string[] = [];
        serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.dao.${className}Mapper;`);
        serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.${poClassName}PO;`);
        serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.convert.basics.${className}Convert;`);
        serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.plugin.basics.${className}Plugin;`);
        serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.${className}QueryRule;`);
        serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}VO;`);
        serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.service.basics.${className}ServiceRule;`);
        if (projectInfo.isDubbo) {
            serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.service.basics.${className}RemoteServiceRule;`)
        }
        serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.util.${className}SearchUtil;`);
        serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.util.ObjectIsNotNullUtil;`);
        serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.util.ExcelTranslateUtil;`);
        serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}ExportVO;`);

        if (enableStaffMulti) {
            serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.dao.MultiUserRefMapper;`);
            serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.MultiUserRefPO;`);
        }
        if (enableDeptMulti) {
            serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.dao.MultiDeptRefMapper;`);
            serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.MultiDeptRefPO;`);
        }
        if (hasOptionsMulti) {
            serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.dao.MultiOptionRefMapper;`);
            serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.MultiOptionRefPO;`);
        }
        if (hasAttachmentField) {
            serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.dao.MultiFileRefMapper;`);
            serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.MultiFileRefPO;`);
            serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.common.AttachmentFieldInfo;`);
            serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.convert.system.AttachmentFieldInfoConvert;`);
        }
        if (hasAddressField) {
            serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.dao.AutoAddressRefMapper;`);
            serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.AutoAddressRefPO;`);
            serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.pojo.common.AddressFieldInfo;`);
            serviceRuleImplImprots.push(`import ${projectInfo.basePackage}.auto.convert.system.AddressFieldInfoConvert;`);
        }

        if (projectInfo.isDubbo) {
            await fs.writeFile(`${autoSourceServiceBasePath}/service/basics/impl/${className}ServiceRuleImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/service/basics/impl/Table_ServiceRuleImpl.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    serviceRuleImplImprots: serviceRuleImplImprots,
                    projectInfo: projectInfo,
                    className: className,
                    poClassName: poClassName,
                    multiMeta: multiMeta,
                    addressMeta: addressMeta,
                    enableStaffMulti: enableStaffMulti,
                    enableDeptMulti: enableDeptMulti,
                    hasAttachmentField: hasAttachmentField,
                    hasOptionsMulti: hasOptionsMulti,
                    hasAddressField: hasAddressField,
                    attachMeta: attachMeta,
                    table: table,
                    idType: idType,
                    baseDependence: baseDependence,
                    util: util,
                }));
        } else {
            await fs.writeFile(`${autoSourceBasePath}/service/basics/impl/${className}ServiceRuleImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/service/basics/impl/Table_ServiceRuleImpl.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    serviceRuleImplImprots: serviceRuleImplImprots,
                    projectInfo: projectInfo,
                    className: className,
                    poClassName: poClassName,
                    multiMeta: multiMeta,
                    addressMeta: addressMeta,
                    enableStaffMulti: enableStaffMulti,
                    enableDeptMulti: enableDeptMulti,
                    hasAttachmentField: hasAttachmentField,
                    hasOptionsMulti: hasOptionsMulti,
                    hasAddressField: hasAddressField,
                    attachMeta: attachMeta,
                    table: table,
                    idType: idType,
                    baseDependence: baseDependence,
                    util: util,
                }));
        }

        basePackage = projectInfo.basePackage + ".auto.plugin.basics";

        let entityPluginImprots: string[] = [];
        entityPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.${poClassName}PO;`);
        entityPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className}Form;`);
        entityPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${className}Query;`);
        entityPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${className}FuzzyQuery;`);
        entityPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.${className}QueryRule;`);
        entityPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className}VO;`);
        entityPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className + "ImportExcel"}Form;`);
        entityPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${className + "Export"}Query;`);
        entityPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className + "Export"}VO;`);
        entityPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className + "AdvanceExport"}VO;`);
        entityPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className + "AdvancePageList"}Criteria;`);
        entityPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className + "AdvanceListOne"}Criteria;`);
        entityPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className + "AdvanceList"}Criteria;`);
        entityPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className + "AdvanceListCount"}Criteria;`);
        entityPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className + "AdvanceExport"}Criteria;`);

        if (!projectInfo.isMonolithic) {
            entityPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className + "ProcessStart"}Form;`);
            entityPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className + "ProcessStart"}VO;`);
            entityPluginImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className + "ProcessTaskHandle"}Form;`);
        }

        // Mybatis_EntityPlugin
        await fs.writeFile(`${autoSourceBasePath}/plugin/basics/${className}Plugin.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/plugin/basics/Table_EntityPlugin.ftpl.ejs`),
            {
                enableTreeList: enableTreeList,
                basePackage: basePackage,
                entityPluginImprots: entityPluginImprots,
                table: table,
                projectInfo: projectInfo,
                className: className,
                poClassName: poClassName,
                idType: idType,
                baseDependence: baseDependence,
                util: util,
            }));

        basePackage = projectInfo.basePackage + ".auto.convert.basics";

        let convertImprots: string[] = [];
        convertImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.*;`);
        convertImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.*;`);
        convertImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.*;`);
        convertImprots.push(`import ${projectInfo.basePackage}.auto.util.SequenceRuleUtil;`);
        convertImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.FindSequenceQueryRule;`);
        convertImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.*;`);
        convertImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.*;`);
        convertImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className + "ImportExcel"}Form;`);
        convertImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className + "AdvanceExport"}VO;`);
        convertImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${className + "Export"}VO;`);

        if (enableTreeList && hasTreeList) {
            convertImprots.push(`import ${projectInfo.basePackage}.auto.pojo.vo.logic.${treeClassName};`);
        }

        if (!projectInfo.isMonolithic) {
            convertImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className + "ProcessStart"}Form;`);
            convertImprots.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${className + "ProcessTaskHandle"}Form;`);
        }
        // convert
        await fs.writeFile(`${autoSourceBasePath}/convert/basics/${className}Convert.java`, await ejs.renderFtplEjs(
            `/${autoEjsBasePath}/convert/basics/Table_EntityConvert.ftpl.ejs`,
            {
                hasTreeList: hasTreeList,
                enableTreeList: enableTreeList,
                basePackage: basePackage,
                convertImprots: convertImprots,
                fn: fn2,
                projectInfo: projectInfo,
                idType: idType,
                table: table,
                className: className,
                poClassName: poClassName,
                baseDependence: baseDependence,
                util: util,
                treeClassName: treeClassName
            }));

        basePackage = projectInfo.basePackage + ".auto.util";

        let searchUtilImprots: string[] = [];
        searchUtilImprots.push(`import ${projectInfo.basePackage}.auto.enums.SearchTypeEnum;`);
        searchUtilImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.${poClassName}PO;`);
        searchUtilImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.${className}QueryRule;`);
        searchUtilImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${className}Query;`);

        if (projectInfo.modelVersionType == "1") {
            searchUtilImprots.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}QueryByModeCriteria;`);
            searchUtilImprots.push(`import java.util.Map;`);
            searchUtilImprots.push(`import cn.hutool.core.map.MapUtil;`);
            searchUtilImprots.push(`import cn.hutool.core.util.StrUtil;`);
            searchUtilImprots.push(`import cn.flydiy.cloud.base.data.pojo.criteria.BaseCriteria;`);
            searchUtilImprots.push(`import cn.flydiy.cloud.base.utils.GenericClassUtil;`);
            searchUtilImprots.push(`import java.lang.reflect.Field;`);
            searchUtilImprots.push(`import cn.flydiy.cloud.base.data.pojo.criteria.filter.Filter;`);
            searchUtilImprots.push(`import java.lang.reflect.Method;`);
            if (enableStaffMulti) {
                searchUtilImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.MultiUserRefPO;`);
            }
            if (enableDeptMulti) {
                searchUtilImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.MultiDeptRefPO;`);
            }
            if (hasAttachmentField) {
                searchUtilImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.MultiFileRefPO;`);
            }
        }
        if (hasAddressField) {
            searchUtilImprots.push(`import ${projectInfo.basePackage}.auto.pojo.common.AddressFieldInfo;`);
        }
        // util
        await fs.writeFile(`${autoSourceBasePath}/util/${className}SearchUtil.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/util/Table_SearchUtil.ftpl.ejs`),
            {
                basePackage: basePackage,
                searchUtilImprots: searchUtilImprots,
                projectInfo: projectInfo,
                className: className,
                poClassName: poClassName,
                table: table,
                baseDependence: baseDependence,
                util: util
            }));

        basePackage = projectInfo.basePackage + ".auto.pojo.query.basics.rule";

        // QueryRule
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/basics/rule/${className}QueryRule.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/basics/rule/Table_QueryRule.ftpl.ejs`),
            {
                basePackage: basePackage,
                projectInfo: projectInfo,
                className: className,
                baseDependence: baseDependence,
                idType: idType,
                util: util
            }));

        basePackage = projectInfo.basePackage + ".auto.dao";

        let mapperImprots: string[] = [];
        mapperImprots.push(`import ${projectInfo.basePackage}.auto.pojo.po.${poClassName}PO;`);

        // dao
        await fs.writeFile(`${autoSourceBasePath}/dao/${className}Mapper.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/dao/Table_Mapper.ftpl.ejs`),
            {
                basePackage: basePackage,
                mapperImprots: mapperImprots,
                projectInfo: projectInfo,
                table: table,
                className: className,
                poClassName: poClassName,
                idType: idType,
                baseDependence: baseDependence,
                util: util,
            }));

        // xml
        await fs.writeFile(`/${autoXmlBasePath}/${className}Mapper.xml`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/mapper/Table_MapperXml.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                table: table,
                className: className,
                poClassName: poClassName,
                idType: idType,
                baseDependence: baseDependence,
                util: util,
            }));

//---------------------------------------------------------pojo-----------------------------------------------------------------------------

        const entityName = util.capFirst(tableClassNamePrefix) + util.capFirst(table.code);
        const moduleType = 'ENTITY';

        basePackage = projectInfo.basePackage + ".auto.pojo.form.basics";
        // 默认FORM对象
        let inParamType = util.capFirst(entityName) + 'Form';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/basics/${inParamType}.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/basics/Table_Form.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    projectInfo: projectInfo,
                    entityName: entityName,
                    poClassName: poClassName,
                    moduleType: moduleType,
                    table: table,
                    baseDependence: baseDependence,
                    inParamType: inParamType,
                    tableFormImports: commonImports,
                    util: util,
                    optionList: optionList
                }));

        // ImportFORM对象
        inParamType = util.capFirst(entityName) + 'ImportExcelForm';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/basics/${inParamType}.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/basics/Table_Import_Form.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    projectInfo: projectInfo,
                    entityName: entityName,
                    poClassName: poClassName,
                    moduleType: moduleType,
                    table: table,
                    baseDependence: baseDependence,
                    inParamType: inParamType,
                    tableFormImports: commonImports,
                    util: util,
                    optionList: optionList
                }));

        inParamType = 'ApprovalForm';
        basePackage = projectInfo.basePackage + ".auto.pojo.form.basics";

        // ApprovalForm对象
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/basics/${inParamType}.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/basics/Table_Approve_Form.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    projectInfo: projectInfo,
                    entityName: entityName,
                    poClassName: poClassName,
                    moduleType: moduleType,
                    tables: table,
                    baseDependence: baseDependence,
                    inParamType: inParamType,
                    util: util,
                }));

        if (!projectInfo.isMonolithic) {
            // 新版流程任务操作（form生成）
            inParamType = util.capFirst(entityName) + 'ProcessTaskHandleForm';
            basePackage = projectInfo.basePackage + ".auto.pojo.form.basics";
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/basics/${inParamType}.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/basics/Process_Task_Handle_Table_Form.ftpl.ejs`),
                    {
                        basePackage: basePackage,
                        projectInfo: projectInfo,
                        entityName: entityName,
                        poClassName: poClassName,
                        moduleType: moduleType,
                        table: table,
                        baseDependence: baseDependence,
                        inParamType: inParamType,
                        tableFormImports: commonImports,
                        util: util,
                        optionList: optionList
                    }));

            // 新版启动流程处理（form生成）
            inParamType = util.capFirst(entityName) + 'ProcessStartForm';
            basePackage = projectInfo.basePackage + ".auto.pojo.form.basics";
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/basics/${inParamType}.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/basics/Start_Process_Table_Form.ftpl.ejs`),
                    {
                        basePackage: basePackage,
                        projectInfo: projectInfo,
                        entityName: entityName,
                        poClassName: poClassName,
                        moduleType: moduleType,
                        table: table,
                        baseDependence: baseDependence,
                        inParamType: inParamType,
                        tableFormImports: commonImports,
                        util: util,
                        optionList: optionList
                    }));

            // 生成获取模型结构信息工具类(util获取结构生成)
            let inParamUtilType = util.capFirst(entityName) + 'ProcessStructUtil';
            await fs.writeFile(`${autoSourceBasePath}/util/${inParamUtilType}.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsBasePath}/util/Table_ProcessStructUtil.ftpl.ejs`),
                    {
                        basePackage: projectInfo.basePackage + ".auto.util",
                        projectInfo: projectInfo,
                        entityName: entityName,
                        poClassName: poClassName,
                        moduleType: moduleType,
                        table: table,
                        baseDependence: baseDependence,
                        className: inParamUtilType,
                        tableFormImports: commonImports,
                        util: util,
                    }));

        }

        // 默认Query对象
        inParamType = util.capFirst(entityName) + 'Query';
        basePackage = projectInfo.basePackage + ".auto.pojo.query.basics";

        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/basics/${inParamType}.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/basics/Table_Query.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    projectInfo: projectInfo,
                    entityName: entityName,
                    poClassName: poClassName,
                    baseDependence: baseDependence,
                    inParamType: inParamType,
                    tableQueryImports: commonImports,
                    util: util,
                    table: table,
                    type: "default",
                    optionList: optionList
                }));

        let inParamTypeUniversalSelection = util.capFirst(entityName) + 'UniversalSelectionQuery';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/basics/${inParamTypeUniversalSelection}.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/basics/Table_UniversalSelectionQuery.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    projectInfo: projectInfo,
                    entityName: entityName,
                    poClassName: poClassName,
                    baseDependence: baseDependence,
                    inParamType: inParamTypeUniversalSelection,
                    baseQuery: inParamType,
                    tableQueryImports: commonImports,
                    util: util,
                }));

        // FuzzyQuery对象
        inParamType = util.capFirst(entityName) + 'FuzzyQuery';

        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/basics/${inParamType}.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/basics/Table_Query.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    table: table,
                    projectInfo: projectInfo,
                    entityName: entityName,
                    poClassName: poClassName,
                    baseDependence: baseDependence,
                    inParamType: inParamType,
                    tableQueryImports: commonImports,
                    util: util,
                    type: "fuzzy",
                    optionList: optionList
                }));

        // ExportQuery对象
        let exportQueryImprots: string[] = [];
        exportQueryImprots.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.${util.capFirst(entityName)}Query;`);
        exportQueryImprots.push(`import ${projectInfo.basePackage}.auto.enums.*;`);
        inParamType = util.capFirst(entityName) + 'ExportQuery';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/basics/${inParamType}.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/basics/Table_Export_Query.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    exportQueryImprots: exportQueryImprots,
                    projectInfo: projectInfo,
                    entityName: entityName,
                    poClassName: poClassName,
                    baseDependence: baseDependence,
                    inParamType: inParamType,
                    idType: idType,
                    util: util,
                    isDownloadTemplate: false,
                }));

        inParamType = util.capFirst(entityName) + 'DownloadTemplateQuery';

        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/basics/${inParamType}.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/basics/Table_Export_Query.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    exportQueryImprots: exportQueryImprots,
                    projectInfo: projectInfo,
                    entityName: entityName,
                    poClassName: poClassName,
                    baseDependence: baseDependence,
                    inParamType: inParamType,
                    idType: idType,
                    util: util,
                    isDownloadTemplate: true,
                }));

        let processPermsImports: string[] = [];
        if (!projectInfo.isMonolithic) {
            // 新版流程权限操作Query对象
            processPermsImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.ProcessPermsParameterCriteria;`);
            inParamType = util.capFirst(entityName) + 'ProcessPermsQuery';
            basePackage = projectInfo.basePackage + ".auto.pojo.query.basics";
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/basics/${inParamType}.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/basics/Process_Perms_Table_Query.ftpl.ejs`),
                    {
                        basePackage: basePackage,
                        projectInfo: projectInfo,
                        entityName: entityName,
                        poClassName: poClassName,
                        moduleType: moduleType,
                        table: table,
                        baseDependence: baseDependence,
                        inParamType: inParamType,
                        idType: idType,
                        processPermsImports: processPermsImports,
                        util: util,
                    }));
        }

        // 高级查询Query
        let advanceQueryImports: string[] = [];
        advanceQueryImports.push(`import ${projectInfo.basePackage}.auto.enums.*;`);

        // 入参对象的命名
        basePackage = projectInfo.basePackage + ".auto.pojo.criteria";
        inParamType = util.capFirst(entityName) + 'AdvanceListCountCriteria';

        await fs.writeFile(`${autoSourceApiBasePath}/pojo/criteria/${inParamType}.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/basics/Table_AdvanceQuery.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    projectInfo: projectInfo,
                    poClassName: poClassName,
                    baseDependence: baseDependence,
                    advanceQueryImports: advanceQueryImports,
                    table: table,
                    inParamType: inParamType,
                    idType: idType,
                    util: util,
                    fn: fn2
                }));

        inParamType = util.capFirst(entityName) + 'AdvanceListOneCriteria';

        await fs.writeFile(`${autoSourceApiBasePath}/pojo/criteria/${inParamType}.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/basics/Table_AdvanceQuery.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    projectInfo: projectInfo,
                    poClassName: poClassName,
                    baseDependence: baseDependence,
                    advanceQueryImports: advanceQueryImports,
                    table: table,
                    inParamType: inParamType,
                    idType: idType,
                    util: util,
                    fn: fn2
                }));

        inParamType = util.capFirst(entityName) + 'AdvanceListCriteria';

        await fs.writeFile(`${autoSourceApiBasePath}/pojo/criteria/${inParamType}.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/basics/Table_AdvanceQuery.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    projectInfo: projectInfo,
                    poClassName: poClassName,
                    baseDependence: baseDependence,
                    advanceQueryImports: advanceQueryImports,
                    table: table,
                    inParamType: inParamType,
                    idType: idType,
                    util: util,
                    fn: fn2
                }));

        inParamType = util.capFirst(entityName) + 'AdvancePageListCriteria';

        await fs.writeFile(`${autoSourceApiBasePath}/pojo/criteria/${inParamType}.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/basics/Table_AdvanceQuery.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    projectInfo: projectInfo,
                    poClassName: poClassName,
                    baseDependence: baseDependence,
                    advanceQueryImports: advanceQueryImports,
                    table: table,
                    inParamType: inParamType,
                    idType: idType,
                    util: util,
                    fn: fn2
                }));

        inParamType = util.capFirst(entityName) + 'AdvanceListCountCriteria';

        await fs.writeFile(`${autoSourceApiBasePath}/pojo/criteria/${inParamType}.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/basics/Table_AdvanceQuery.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    projectInfo: projectInfo,
                    poClassName: poClassName,
                    baseDependence: baseDependence,
                    advanceQueryImports: advanceQueryImports,
                    table: table,
                    inParamType: inParamType,
                    idType: idType,
                    util: util,
                    fn: fn2
                }));

        inParamType = util.capFirst(entityName) + 'AdvanceExportCriteria';

        await fs.writeFile(`${autoSourceApiBasePath}/pojo/criteria/${inParamType}.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/basics/Table_AdvanceQuery.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    projectInfo: projectInfo,
                    poClassName: poClassName,
                    baseDependence: baseDependence,
                    advanceQueryImports: advanceQueryImports,
                    table: table,
                    inParamType: inParamType,
                    idType: idType,
                    util: util,
                    fn: fn2
                }));

        // VO
        let outParamType = util.capFirst(entityName) + 'VO';
        basePackage = projectInfo.basePackage + ".auto.pojo.vo.basics";

        // 导包
        let tableVOImports: string[] = [];
        // 翻译包
        tableVOImports.push(`import ${projectInfo.basePackage}.auto.annotation.TranslateField;`);
        tableVOImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.AttachmentFieldInfo;`);
        tableVOImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.AddressFieldInfo;`);
        tableVOImports.push(`import ${projectInfo.basePackage}.auto.extend.web.jackson.serializer.AuditorByUsernameSerializer;`);
        tableVOImports.push(`import ${projectInfo.basePackage}.auto.extend.web.jackson.serializer.EmpUserByUserIdSerializer;`);
        tableVOImports.push(`import ${projectInfo.basePackage}.auto.extend.web.jackson.serializer.EmpUsersByUserIdsSerializer;`);
        tableVOImports.push(`import ${projectInfo.basePackage}.auto.extend.web.jackson.serializer.OrgByOrgIdSerializer;`);
        tableVOImports.push(`import ${projectInfo.basePackage}.auto.extend.web.jackson.serializer.OrgByOrgIdsSerializer;`);
        let voConcatImports = tableVOImports.concat(commonImports);

        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/basics/${outParamType}.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/basics/Table_VO.ftpl.ejs`),
                {
                    enableTreeList: enableTreeList,
                    basePackage: basePackage,
                    entityName: entityName,
                    poClassName: poClassName,
                    table: table,
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    outParamType: outParamType,
                    tableVOImports: voConcatImports,
                    util: util,
                    fn: fn2
                }));

        outParamType = util.capFirst(entityName) + 'AdvanceExportVO';

        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/basics/${outParamType}.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/basics/Table_Export_VO.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    entityName: entityName,
                    poClassName: poClassName,
                    fn: fn2,
                    table: table,
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    outParamType: outParamType,
                    exportImports: commonImports,
                    util: util,
                }));

        outParamType = util.capFirst(entityName) + 'DownloadTemplateVO';

        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/basics/${outParamType}.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/basics/Table_Export_VO.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    entityName: entityName,
                    poClassName: poClassName,
                    fn: fn2,
                    table: table,
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    outParamType: outParamType,
                    exportImports: commonImports,
                    util: util,
                }));

        outParamType = util.capFirst(entityName) + 'ExportVO';

        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/basics/${outParamType}.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/basics/Table_Export_VO.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    entityName: entityName,
                    poClassName: poClassName,
                    fn: fn2,
                    table: table,
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    outParamType: outParamType,
                    exportImports: commonImports,
                    util: util,
                }));

        if (!projectInfo.isMonolithic) {
            outParamType = util.capFirst(entityName) + 'ProcessPermsVO';
            processPermsImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.TaskPerms;`);
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/basics/${outParamType}.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/basics/Process_Perms_VO.ftpl.ejs`),
                    {
                        enableTreeList: enableTreeList,
                        basePackage: basePackage,
                        entityName: entityName,
                        poClassName: poClassName,
                        table: table,
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        processPermsImports: processPermsImports,
                        outParamType: outParamType,
                        util: util,
                        fn: fn2
                    }));

            outParamType = util.capFirst(entityName) + 'ProcessStatusVO';

            await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/basics/${outParamType}.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/basics/Process_Status_VO.ftpl.ejs`),
                    {
                        enableTreeList: enableTreeList,
                        basePackage: basePackage,
                        entityName: entityName,
                        poClassName: poClassName,
                        table: table,
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        outParamType: outParamType,
                        tableVOImports: voConcatImports,
                        util: util,
                        fn: fn2
                    }));

            outParamType = util.capFirst(entityName) + 'ProcessChartVO';

            await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/basics/${outParamType}.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/basics/Process_Chart_Table_VO.ftpl.ejs`),
                    {
                        enableTreeList: enableTreeList,
                        basePackage: basePackage,
                        entityName: entityName,
                        poClassName: poClassName,
                        table: table,
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        outParamType: outParamType,
                        tableVOImports: voConcatImports,
                        util: util,
                        fn: fn2
                    }));

            outParamType = util.capFirst(entityName) + 'ProcessTasksVO';

            await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/basics/${outParamType}.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/basics/Process_Tasks_Table_VO.ftpl.ejs`),
                    {
                        enableTreeList: enableTreeList,
                        basePackage: basePackage,
                        entityName: entityName,
                        poClassName: poClassName,
                        table: table,
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        outParamType: outParamType,
                        tableVOImports: voConcatImports,
                        util: util,
                        fn: fn2
                    }));

            outParamType = util.capFirst(entityName) + 'ProcessStartVO';

            await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/basics/${outParamType}.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/basics/Start_Process_Table_VO.ftpl.ejs`),
                    {
                        enableTreeList: enableTreeList,
                        basePackage: basePackage,
                        entityName: entityName,
                        poClassName: poClassName,
                        table: table,
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        outParamType: outParamType,
                        tableVOImports: voConcatImports,
                        util: util,
                        fn: fn2
                    }));
        }

        // DTO对象
        basePackage = projectInfo.basePackage + ".auto.pojo.form.basics";
        inParamType = util.capFirst(entityName) + 'DTO';
        className = util.capFirst(entityName);

        await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/basics/${inParamType}.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/basics/Table_DTO.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    apiClassName: className,
                    poClassName: poClassName,
                    util: util,
                }));

        // V8版本相关POJO类
        if (projectInfo.modelVersionType == "NEW") {

            let optionArray = [];
            if (table.children && table.children.length > 0) {
                table.children.forEach(child => {
                    optionArray.push(util.capFirst(table.code) + '_' + util.capFirst(child.code));
                    if (child.relationType === 'RELATION_SINGLE_REF' || child.relationType === 'RELATION_MS_MASTER') {
                        return
                    }
                    if (child.children && child.children.length > 0) {
                        child.children.forEach(grandson => {
                            optionArray.push(util.capFirst(table.code) + '_' + util.capFirst(child.code) + '_' + util.capFirst(grandson.code));
                            if (grandson.relationType === 'RELATION_SINGLE_REF' || grandson.relationType === 'RELATION_MS_MASTER') {
                                return
                            }
                            if (grandson.children && grandson.children.length > 0) {
                                grandson.children.forEach(greatGrandson => {
                                    optionArray.push(util.capFirst(table.code) + '_' + util.capFirst(child.code) + '_' + util.capFirst(grandson.code) + '_' + util.capFirst(greatGrandson.code));
                                    if (greatGrandson.relationType === 'RELATION_SINGLE_REF' || greatGrandson.relationType === 'RELATION_MS_MASTER') {
                                        return
                                    }
                                    if (greatGrandson.children && greatGrandson.children.length > 0) {
                                        greatGrandson.children.forEach(greatGreatGrandson => {
                                            optionArray.push(util.capFirst(table.code) + '_' + util.capFirst(child.code) + '_' + util.capFirst(grandson.code) + '_' + util.capFirst(greatGrandson.code) + '_' + util.capFirst(greatGreatGrandson.code));
                                        })
                                    }
                                })
                            }
                        })
                    }
                })
            }

            let apiType = "";
            let apiClassName = "";

            // Criteria
            basePackage = projectInfo.basePackage + ".auto.pojo.criteria.mda";
            className = util.capFirst(entityName) + "ModelCriteria";
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/criteria/mda/${className}.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/criteria/mda/Table_AdvanceByMode_Query.ftpl.ejs`),
                    {
                        basePackage: basePackage,
                        className: className,
                        util: util,
                        table: table
                    }
                )
            )

            // apiType = "PageList";
            // apiClassName = util.capFirst(entityName) + "PageListModelCriteria";
            // await fs.writeFile(`${autoSourceApiBasePath}/pojo/criteria/mda/${apiClassName}.java`,
            //     await ejs.render(
            //         await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/criteria/mda/Table_AdvanceByMode_ApiQuery.ftpl.ejs`),
            //         {
            //             basePackage: basePackage,
            //             extendClassName: className,
            //             apiClassName: apiClassName,
            //             util: util,
            //             apiType: apiType,
            //             table: table
            //         }
            //     )
            // )

            // apiType = "List";
            // apiClassName = util.capFirst(entityName) + "ListByModeCriteria";
            // await fs.writeFile(`${autoSourceApiBasePath}/pojo/criteria/mda/${apiClassName}.java`,
            //     await ejs.render(
            //         await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/criteria/mda/Table_AdvanceByMode_ApiQuery.ftpl.ejs`),
            //         {
            //             basePackage: basePackage,
            //             extendClassName: className,
            //             apiClassName: apiClassName,
            //             util: util,
            //             apiType: apiType,
            //             table: table
            //         }
            //     )
            // )

            // VO对象
            let tableByModeVOImports: string[] = [];
            basePackage = projectInfo.basePackage + ".auto.pojo.vo.mda";
            tableByModeVOImports.push(`import ${projectInfo.basePackage}.auto.annotation.TranslateField;`);
            tableByModeVOImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.AttachmentFieldInfo;`);
            tableByModeVOImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.AddressFieldInfo;`);
            // tableByModeVOImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.UserFieldInfo;`);
            // tableByModeVOImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.DeptFieldInfo;`);
            tableByModeVOImports.push(`import ${projectInfo.basePackage}.auto.extend.web.jackson.serializer.AuditorByUsernameSerializer;`);
            tableByModeVOImports.push(`import ${projectInfo.basePackage}.auto.extend.web.jackson.serializer.EmpUserByUserIdSerializer;`);
            tableByModeVOImports.push(`import ${projectInfo.basePackage}.auto.extend.web.jackson.serializer.EmpUsersByUserIdsSerializer;`);
            tableByModeVOImports.push(`import ${projectInfo.basePackage}.auto.extend.web.jackson.serializer.OrgByOrgIdSerializer;`);
            tableByModeVOImports.push(`import ${projectInfo.basePackage}.auto.extend.web.jackson.serializer.OrgByOrgIdsSerializer;`);
            tableByModeVOImports.push(`import ${projectInfo.basePackage}.auto.enums.*;`);

            apiClassName = util.capFirst(entityName) + "QueryModelVO";
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/mda/${apiClassName}.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/mda/Table_AdvanceByMode_VO.ftpl.ejs`),
                    {
                        basePackage: basePackage,
                        extendClassName: className,
                        apiClassName: apiClassName,
                        util: util,
                        tableByModeVOImports: tableByModeVOImports,
                        table: table
                    }
                )
            )

            apiClassName = util.capFirst(entityName) + "SaveOrUpdateModelVO";
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/mda/${apiClassName}.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/mda/Table_AdvanceByMode_Result_VO.ftpl.ejs`),
                    {
                        basePackage: basePackage,
                        extendClassName: className,
                        apiClassName: apiClassName,
                        util: util,
                        table: table,
                        idType: idType
                    }
                )
            )

            if (!projectInfo.isMonolithic) {
                let tablFlowVOImports: string[] = [];
                tablFlowVOImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.Task;`);
                tablFlowVOImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.TaskPerms;`);
                apiClassName = util.capFirst(entityName) + "ModelFlowVO";
                await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/mda/${apiClassName}.java`,
                    await ejs.render(
                        await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/mda/Table_Advance_Flow_VO.ftpl.ejs`),
                        {
                            basePackage: basePackage,
                            extendClassName: className,
                            apiClassName: apiClassName,
                            util: util,
                            tablFlowVOImports: tablFlowVOImports
                        }
                    )
                )

            }
            // Form对象
            basePackage = projectInfo.basePackage + ".auto.pojo.form.mda";
            let tableByModeFormImports: string[] = [];
            tableByModeFormImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.AttachmentFieldInfo;`);
            tableByModeFormImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.AddressFieldInfo;`);
            // tableByModeFormImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.UserFieldInfo;`);
            // tableByModeFormImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.DeptFieldInfo;`);
            tableByModeFormImports.push(`import ${projectInfo.basePackage}.auto.enums.*;`);

            apiClassName = util.capFirst(entityName) + "ModelForm";
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/mda/${apiClassName}.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/mda/Table_AdvanceByMode_Form.ftpl.ejs`),
                    {
                        basePackage: basePackage,
                        entityName: entityName,
                        extendClassName: className,
                        apiClassName: apiClassName,
                        util: util,
                        tableByModeFormImports: tableByModeFormImports,
                        table: table,
                        optionArray: optionArray
                    }
                )
            )

            if (!projectInfo.isMonolithic) {
                apiClassName = util.capFirst(entityName) + "ModelFlowForm";
                await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/mda/${apiClassName}.java`,
                    await ejs.render(
                        await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/mda/Table_Advance_Flow_Form.ftpl.ejs`),
                        {
                            basePackage: basePackage,
                            entityName: entityName,
                            extendClassName: className,
                            apiClassName: apiClassName,
                            util: util,
                            apiType: apiType,
                            tableByModeFormImports: tableByModeFormImports,
                            table: table,
                            optionArray: optionArray
                        }
                    )
                )
            }
        }
        basePackage = projectInfo.basePackage + ".auto.service.basics.impl";

        if (!projectInfo.isDubbo) {
            await fs.writeFile(`${autoSourceBasePath}/service/basics/impl/package-info.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/service/basics/impl/package-info.ftpl.ejs`),
                {
                    basePackage: basePackage
                }));
        }
    }
}
