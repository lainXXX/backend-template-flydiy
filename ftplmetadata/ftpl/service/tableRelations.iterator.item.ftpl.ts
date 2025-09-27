import {ejs, fs, util} from '@flydiy/sandbox';
import {MainIteratorItemHandler} from "../../handler.interface";
import {TableRelationExt, TableRelationOption} from "./tableRelations.iterator.ftpl";
import {FN} from "../../function/util/fn.util";
import {AttachmentField_6_0, AutoAddressField_6_0, StaffDeptMulti_6_0} from "../../hook/entity/6.0/logic-6.0";
import {Model_8_0} from "../../hook/entity/8.0/model-8.0";
import {
    AuditorRefData_6_0,
    DeptRefData_6_0,
    DictRefData_6_0,
    EnumRefData_6_0,
    RefRefData_6_0,
    StaffRefData_6_0
} from "../../hook/entity/6.0/model-6.0";


export function register() {
    return new TableRelationIteratorItemFtpl();
}

export class TableRelationIteratorItemFtpl extends MainIteratorItemHandler<Model_8_0, TableRelationExt, TableRelationOption> {

    async action(current: Model_8_0, ext: TableRelationExt, options: TableRelationOption) {
        await this.runEach(current, ext, options);
        return {};
    }

    private async runEach(table: Model_8_0, ext: TableRelationExt, options: TableRelationOption) {
        const projectInfo = options.projectInfo;
        const tableClassNamePrefix = options.tableClassNamePrefix;
        const tableRelationClassNamePrefix = options.tableRelationClassNamePrefix;
        const autoSourceBasePath = options.autoSourceBasePath;
        const autoEjsBasePath = options.autoEjsBasePath;
        const baseDependence = options.baseDependence;
        const autoXmlBasePath = options.autoXmlBasePath;
        const autoSourceApiBasePath = options.autoSourceApiBasePath;
        const autoEjsApiBasePath = options.autoEjsApiBasePath;
        const associationModels = ext.associationModels;
        const autoSourceControllerBasePath =options.autoSourceControllerBasePath;
        const autoSourceServiceBasePath  = options.autoSourceServiceBasePath;
        const fn = {
            getPrimaryKey: (className: any) => FN.getPrimaryKey_V8(associationModels, className),
            getTable: (className: any) => FN.getTable_V8(associationModels, className),
            getField: (className: any, propertyName: any) => FN.getField_V8(associationModels, className, propertyName),
            getFieldById: (tableId: any, fieldId: any) => FN.getFieldById_V8(associationModels, tableId, fieldId),
            getTableById: (id: any) => FN.getTableById_V8(associationModels, id),
            getTableByCode: (code: any) => FN.getTableByCode(associationModels, code),
            getFieldByTableCodeFieldName: (tableCode: any, fieldName: any) => FN.getFieldByTableCodeFieldName(associationModels, tableCode, fieldName),
            distinct: FN.distinct,
            distinctVO: FN.distinctVO,
            distinctForm: FN.distinctForm,
            getLogicField: FN.getLogicField_V8,
        }
        const optionList = options.optionList;

        let auditorRefData: AuditorRefData_6_0[] = [];
        let auditorFields = table.modelFields.filter(t => t.fieldType === 'USER_SINGLE_CHOICE' && t.isSys && t.bizType !== "COMMON");
        auditorFields.forEach(field => {
            const refData: AuditorRefData_6_0 = new AuditorRefData_6_0();
            refData.fieldName = field.fieldName;
            refData.classType = "master";
            refData.isRadio = "USER_SINGLE_CHOICE" == field.fieldType;
            auditorRefData.push(refData);
        });

        if (table.children && table.children.length > 0) {
            table.children.forEach(child => {
                let slaveAuditorields = child.modelFields.filter(t => t.fieldType === 'USER_SINGLE_CHOICE' && t.isSys && t.bizType !== "COMMON");
                slaveAuditorields.forEach(field => {
                    const refData: AuditorRefData_6_0 = new AuditorRefData_6_0();
                    refData.fieldName = field.fieldName;
                    refData.isRadio = "USER_SINGLE_CHOICE" == field.fieldType;
                    refData.classType = "oneToMany";
                    if (child.relationType === 'RELATION_MS_MASTER' && child.refCount === 'REF_MANY') {
                        refData.classType = "manyToOne";
                    }
                    auditorRefData.push(refData);
                });
            });
        }

        // 获取主键类型
        let masterPrimaryKeyField = ext.masterPrimaryKeyField;
        let idType = masterPrimaryKeyField.codeFieldType;
        let className = util.capFirst(tableRelationClassNamePrefix) + util.capFirst(table.code) + 'Master';
        let masterClassName = util.capFirst(table.code);

        // 是否生成basic的controller
        let skipControllers: string[] = [];
        if (table.extendJson && table.extendJson.skipControllers) {
            skipControllers = table.extendJson.skipControllers;
        }

        let workFlow = false;

        let basePackage = projectInfo.basePackage + ".auto.web.master";

        // controller
        let tableRelationControllerImports: string[] = [];

        if (workFlow && !projectInfo.isMonolithic) {
            tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}StartMasterFlowForm;`);
        }

        if (projectInfo.templateCode === 'server-runtime' && !projectInfo.isMonolithic) {
            tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}ProcessStartForm;`);
            tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}ProcessTaskHandleForm;`);
            tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ProcessStartVO;`);
            tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ProcessTasksVO;`);
            tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ProcessChartVO;`);
            tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ProcessStatusVO;`);
            tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ProcessPermsVO;`);
            tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ProcessPermsQuery;`);
        }

        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveForm;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}UpdateForm;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveBatchForm;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}UpdateBatchForm;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveOrUpdateForm;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}DeleteByParamQuery;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}PageListQuery;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ListOneQuery;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ListQuery;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ExportQuery;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ListCountQuery;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}FindByIdsVO;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}FindByIdVO;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListVO;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListOneVO;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}PageListVO;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${util.capFirst(table.code)}ExportVO;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${util.capFirst(table.code)}Form;`);
        if (projectInfo.isDubbo) {
            tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.service.master.${className}RemoteService;`);
            tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.service.basics.${util.capFirst(table.code)}RemoteService;`);
        } else {
            tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.service.master.${className}Service;`);
            tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.service.basics.${util.capFirst(table.code)}Service;`);
        }

        if (table.children && table.children.length > 0) {
            table.children.forEach(child => {
                if (child.relationType === 'RELATION_MS_SLAVE') {
                    tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${util.capFirst(child.code)}ExportVO;`);
                    tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${util.capFirst(child.code)}Form;`);
                    if (projectInfo.isDubbo) {
                        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.service.basics.${util.capFirst(child.code)}RemoteService;`);
                    } else {
                        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.service.basics.${util.capFirst(child.code)}Service;`);
                    }
                }
            });
        }

        let dataScopes: string = null;
        let userArray: string[] = [];
        let orgArray: string[] = [];
        let auditorArray: string[] = [];
        let dataScopeArray: string[] = [];
        this.buildDataScope(dataScopeArray, table)
        if (dataScopeArray != null && dataScopeArray.length > 0) {
            dataScopes = dataScopeArray.join(", ");
        }
        this.buildUserArray(userArray, table);
        this.buildOrgArray(orgArray, table);
        this.buildAuditorArray(auditorArray, table)


        // 字典refData
        let dictRefData: DictRefData_6_0[] = [];
        let dictFields = table.modelFields.filter(t => "OPTIONS_SINGLE_CHOICE" == t.fieldType || "OPTIONS_MULTIPLE_CHOICE" == t.fieldType).map(k => k.fieldName);
        dictFields.forEach(field => {
            const refData: DictRefData_6_0 = new DictRefData_6_0();
            refData.fieldName = field;
            refData.classType = "master";
            dictRefData.push(refData);
        });
        if (table.children && table.children.length > 0) {
            table.children.forEach(child => {
                let slaveDictArr = child.modelFields.filter(t => "OPTIONS_SINGLE_CHOICE" == t.fieldType || "OPTIONS_MULTIPLE_CHOICE" == t.fieldType).map(k => k.fieldName);
                slaveDictArr.forEach(field => {
                    const refData: DictRefData_6_0 = new DictRefData_6_0();
                    refData.fieldName = field;
                    refData.classType = "oneToMany";
                    if (child.relationType === 'RELATION_MS_MASTER' && child.refCount === 'REF_MANY') {
                        refData.classType = "manyToOne";
                    }
                    dictRefData.push(refData);
                });
            });
        }

        // 主表引用refData
        let refRefData: RefRefData_6_0[] = [];
        let refFields = table.modelFields.filter(t => "RELATION_MS_MASTER" == t.fieldType);
        refFields.forEach(field => {
            const slaveTable = fn.getTableByCode(field.refModelCode);
            const slaveField = fn.getFieldByTableCodeFieldName(field.refModelCode, field.refModelFieldName);

            // 主表多字段引用从表同一个字段
            let existsDataArr: RefRefData_6_0[] = refRefData.filter(t => (slaveTable.code == t.modelName && slaveField.fieldName == t.fieldName));
            if (existsDataArr != null && existsDataArr.length > 0) {
                if (!existsDataArr[0].masterField.includes(field.fieldName)) {
                    existsDataArr[0].masterField.push(field.fieldName);
                }
                return;
            }

            const refData: RefRefData_6_0 = new RefRefData_6_0();
            refData.masterField = [];
            refData.masterField.push(field.fieldName)
            refData.modelName = util.capFirst(slaveTable.code);
            refData.fieldName = slaveField.fieldName;
            refData.mapperName = util.uncapFirst(projectInfo.tableClassNamePrefix + slaveTable.code) + 'Mapper';
            refData.logicEnabled = slaveTable.modelConfig.enableLogicDelete;
            refData.classType = "master";
            refRefData.push(refData);
        });

        // 从表引用refData
        if (table.children && table.children.length > 0) {
            table.children.forEach(child => {
                let slaveRefFields = child.modelFields.filter(t => "RELATION_MS_SLAVE" == t.fieldType || "RELATION_SINGLE_REF" == t.fieldType);
                slaveRefFields.forEach(field => {
                    // 从表引用字段关联的表信息
                    const refTable = fn.getTableByCode(field.refModelCode);
                    const refField = fn.getFieldByTableCodeFieldName(field.refModelCode, field.refModelFieldName);

                    // 从表多字段引用同一个字段
                    let existsDataArr: RefRefData_6_0[] = refRefData.filter(t => (refTable.code == t.modelName && refField.fieldName == t.fieldName));
                    if (existsDataArr != null && existsDataArr.length > 0) {
                        if (!existsDataArr[0].masterField.includes(field.fieldName)) {
                            existsDataArr[0].masterField.push(field.fieldName);
                        }
                        return;
                    }

                    const refData: RefRefData_6_0 = new RefRefData_6_0();
                    refData.masterField = [];
                    refData.masterField.push(field.fieldName)
                    refData.modelName = util.capFirst(refTable.code);
                    refData.fieldName = refField.fieldName;
                    refData.mapperName = util.uncapFirst(projectInfo.tableClassNamePrefix + refTable.code) + 'Mapper';
                    refData.logicEnabled = refTable.modelConfig.enableLogicDelete;
                    refData.classType = "oneToMany";
                    if (child.relationType === 'RELATION_MS_MASTER' && child.refCount === 'REF_MANY') {
                        refData.classType = "manyToOne";
                    }
                    refRefData.push(refData);
                });
            });
        }

        // 人员多选refData
        let staffRefData: StaffRefData_6_0[] = [];
        let staffFields = table.modelFields.filter(t => ("USER_MULTIPLE_CHOICE" == t.fieldType || "USER_SINGLE_CHOICE" == t.fieldType) && !t.isSys);
        staffFields.forEach(field => {
            const refData: StaffRefData_6_0 = new StaffRefData_6_0();
            refData.fieldName = field.fieldName;
            refData.classType = "master";
            refData.isRadio = "USER_SINGLE_CHOICE" == field.fieldType;
            staffRefData.push(refData);
        });

        if (table.children && table.children.length > 0) {
            // 人员多选从表字段
            table.children.forEach(child => {
                let slaveStaffFields = child.modelFields.filter(t => ("USER_MULTIPLE_CHOICE" == t.fieldType || "USER_SINGLE_CHOICE" == t.fieldType) && !t.isSys);
                slaveStaffFields.forEach(field => {
                    const refData: StaffRefData_6_0 = new StaffRefData_6_0();
                    refData.fieldName = field.fieldName;
                    refData.isRadio = "USER_SINGLE_CHOICE" == field.fieldType;
                    refData.classType = "oneToMany";
                    if (child.relationType === 'RELATION_MS_MASTER' && child.refCount === 'REF_MANY') {
                        refData.classType = "manyToOne";
                    }
                    staffRefData.push(refData);
                });
            });
        }

        // 部门多选refData
        let deptRefData: DeptRefData_6_0[] = [];
        let deptFields = table.modelFields.filter(t => "DEPT_MULTIPLE_CHOICE" == t.fieldType || "DEPT_SINGLE_CHOICE" == t.fieldType || "orgBy" == t.fieldName);
        deptFields.forEach(field => {
            const refData: DeptRefData_6_0 = new DeptRefData_6_0();
            refData.fieldName = field.fieldName;
            refData.classType = "master";
            refData.isRadio = "DEPT_SINGLE_CHOICE" == field.fieldType || "orgBy" == field.fieldName;
            deptRefData.push(refData);
        });

        if (table.children && table.children.length > 0) {
            // 部门多选从表字段
            table.children.forEach(child => {
                let slaveDeptFields = child.modelFields.filter(t => "DEPT_MULTIPLE_CHOICE" == t.fieldType || "DEPT_SINGLE_CHOICE" == t.fieldType || "orgBy" == t.fieldName);
                slaveDeptFields.forEach(field => {
                    const refData: DeptRefData_6_0 = new DeptRefData_6_0();
                    refData.fieldName = field.fieldName;
                    refData.classType = "oneToMany";
                    refData.isRadio = "DEPT_SINGLE_CHOICE" == field.fieldType || "orgBy" == field.fieldName;
                    if (child.relationType === 'RELATION_MS_MASTER' && child.refCount === 'REF_MANY') {
                        refData.classType = "manyToOne";
                    }
                    deptRefData.push(refData);
                });
            });
        }

        let enumFields = table.modelFields.filter(t => "OPTIONS_SINGLE_CHOICE" == t.fieldType || "OPTIONS_MULTIPLE_CHOICE" == t.fieldType).map(k => k.fieldName);
        let enumRefData: EnumRefData_6_0[] = [];
        const masterEnumRefData: EnumRefData_6_0 = new EnumRefData_6_0();
        masterEnumRefData.classType = "master";
        masterEnumRefData.className = util.capFirst(masterClassName);
        masterEnumRefData.enumFields = enumFields;
        enumRefData.push(masterEnumRefData);
        if (table.children && table.children.length > 0) {
            table.children.forEach(child => {
                let slaveEnumFields = child.modelFields.filter(t => "OPTIONS_SINGLE_CHOICE" == t.fieldType || "OPTIONS_MULTIPLE_CHOICE" == t.fieldType).map(k => k.fieldName);
                const slaveEnumRefData: EnumRefData_6_0 = new EnumRefData_6_0();
                slaveEnumRefData.classType = "oneToMany";
                slaveEnumRefData.className = util.capFirst(child.code);
                slaveEnumRefData.enumFields = slaveEnumFields;
                if (child.relationType === 'RELATION_MS_MASTER' && child.refCount === 'REF_MANY') {
                    slaveEnumRefData.classType = "manyToOne";
                }
                enumRefData.push(slaveEnumRefData);
            });
        }

        if (!projectInfo.isDubbo) {
            await fs.writeFile(`${autoSourceBasePath}/web/master/${className}Controller.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/web/master/Table_RelationController.ftpl.ejs`),
                {
                    table: table,
                    projectInfo: projectInfo,
                    className: className,
                    idType: idType,
                    workFlow: workFlow,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    skipControllers: skipControllers,
                    tableRelationControllerImports: tableRelationControllerImports,
                    util: util,
                    enumRefData: enumRefData,
                    auditorFields: auditorFields,
                    auditorRefData: auditorRefData,
                    dictRefData: dictRefData,
                    refRefData: refRefData,
                    staffRefData: staffRefData,
                    deptRefData: deptRefData,
                    dataScopes: dataScopes,
                    fn: fn
                }));
        } else {
            await fs.writeFile(`${autoSourceControllerBasePath}/web/master/${className}Controller.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/web/master/Table_RelationController.ftpl.ejs`),
                {
                    table: table,
                    projectInfo: projectInfo,
                    className: className,
                    idType: idType,
                    workFlow: workFlow,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    skipControllers: skipControllers,
                    tableRelationControllerImports: tableRelationControllerImports,
                    util: util,
                    enumRefData: enumRefData,
                    auditorFields: auditorFields,
                    auditorRefData: auditorRefData,
                    dictRefData: dictRefData,
                    refRefData: refRefData,
                    staffRefData: staffRefData,
                    deptRefData: deptRefData,
                    dataScopes: dataScopes,
                    fn: fn
                }));
        }
        // service
        basePackage = projectInfo.basePackage + ".auto.service.master";

        let tableRelationServiceImports: string[] = [];

        if (workFlow && !projectInfo.isMonolithic) {
            tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}StartMasterFlowForm;`);
        }
        if (projectInfo.templateCode === 'server-runtime' && !projectInfo.isMonolithic) {
            tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}ProcessStartForm;`);
            tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ProcessPermsQuery;`);
            tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}ProcessTaskHandleForm;`);
            tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ProcessStartVO;`);
            tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ProcessTasksVO;`);
            tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ProcessChartVO;`);
            tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ProcessStatusVO;`);
            tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ProcessPermsVO;`);
        }

        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.*;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.*;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveForm;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}UpdateForm;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveBatchForm;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}UpdateBatchForm;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveOrUpdateForm;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveOrUpdateForm.SlaveDeleteIds;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}DeleteByParamQuery;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}PageListQuery;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ListOneQuery;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ListQuery;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ListCountQuery;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}FindByIdsVO;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}FindByIdVO;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListVO;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListOneVO;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}PageListVO;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ExportQuery;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${util.capFirst(table.code)}ExportVO;`);

        let tableRelationRemoteServiceImports: string[] = [...tableRelationServiceImports];
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.${masterClassName}PO;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.service.basics.${masterClassName}Service;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.dao.${util.capFirst(table.code)}Mapper;`);

        if (projectInfo.isDubbo) {
            await fs.writeFile(`${autoSourceApiBasePath}/service/master/${className}RemoteService.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/service/master/Table_RelationRemoteService.ftpl.ejs`),
                {
                    table: table,
                    projectInfo: projectInfo,
                    className: className,
                    workFlow: workFlow,
                    idType: idType,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    tableRelationServiceImports: tableRelationRemoteServiceImports,
                    util: util
                }));

            await fs.writeFile(`${autoSourceServiceBasePath}/service/master/${className}Service.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/service/master/Table_RelationService.ftpl.ejs`),
                {
                    table: table,
                    projectInfo: projectInfo,
                    className: className,
                    workFlow: workFlow,
                    idType: idType,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    tableRelationServiceImports: tableRelationServiceImports,
                    util: util
                }));
        } else {
            await fs.writeFile(`${autoSourceBasePath}/service/master/${className}Service.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/service/master/Table_RelationService.ftpl.ejs`),
                {
                    table: table,
                    projectInfo: projectInfo,
                    className: className,
                    workFlow: workFlow,
                    idType: idType,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    tableRelationServiceImports: tableRelationServiceImports,
                    util: util
                }));
        }

        let tableRelationServiceRuleImports: string[] = [];
        tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.dao.${util.capFirst(table.code)}Mapper;`);
        tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.rule.${className}QueryRule;`);
        tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.${masterClassName}PO;`);
        tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.*;`);

        let tableRelationRemoteServiceRuleImports: string[] = [];
        tableRelationRemoteServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.rule.${className}QueryRule;`);
        tableRelationRemoteServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.*;`);

        if (projectInfo.isDubbo) {
            await fs.writeFile(`${autoSourceApiBasePath}/service/master/${className}RemoteServiceRule.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/service/master/Table_RelationRemoteServiceRule.ftpl.ejs`),
                {
                    table: table,
                    projectInfo: projectInfo,
                    className: className,
                    idType: idType,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    tableRelationServiceRuleImports: tableRelationRemoteServiceRuleImports,
                    util: util
                }));

            await fs.writeFile(`${autoSourceServiceBasePath}/service/master/${className}ServiceRule.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/service/master/Table_RelationServiceRule.ftpl.ejs`),
                {
                    table: table,
                    projectInfo: projectInfo,
                    className: className,
                    idType: idType,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    tableRelationServiceRuleImports: tableRelationServiceRuleImports,
                    util: util
                }));
        } else {
            await fs.writeFile(`${autoSourceBasePath}/service/master/${className}ServiceRule.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/service/master/Table_RelationServiceRule.ftpl.ejs`),
                {
                    table: table,
                    projectInfo: projectInfo,
                    className: className,
                    idType: idType,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    tableRelationServiceRuleImports: tableRelationServiceRuleImports,
                    util: util
                }));
        }

        // serviceImpl
        basePackage = projectInfo.basePackage + ".auto.service.master.impl";

        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.util.DataCheckUtil;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.util.DataCheckUtil.Pair;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.util.${className}SearchUtil;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.util.MasterRefUtil;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.service.master.${className}Service;`);
        if (projectInfo.isDubbo) {
            tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.service.master.${className}RemoteService;`);
            tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.service.basics.${masterClassName}RemoteService;`);
        }
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.plugin.master.*;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.convert.master.*;`);

        if (projectInfo.templateCode === 'server-runtime' && !projectInfo.isMonolithic) {
            tableRelationServiceImports.push('import cn.flydiy.cloud.plugin.flowcenter.constant.ProcessStatusEnum;');
            tableRelationServiceImports.push('import cn.flydiy.cloud.plugin.flowcenter.feign.FlowCenterFeignClient;');
            tableRelationServiceImports.push('import cn.flydiy.cloud.plugin.flowcenter.pojo.vo.ProcessHandlerParamsVo;');
            tableRelationServiceImports.push('import cn.flydiy.cloud.plugin.flowcenter.pojo.vo.ProcessOperationVO;');
            tableRelationServiceImports.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.form.TaskHandleForm;`);
            tableRelationServiceImports.push(`import cn.flydiy.cloud.plugin.process.engine.support.enums.TaskHandleActionEnum;`);
            tableRelationServiceImports.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.query.TaskListQuery;`);
            tableRelationServiceImports.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.dto.TaskListDTO;`);
            tableRelationServiceImports.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.query.ProcessChartQuery;`);
            tableRelationServiceImports.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.dto.ProcessChartDTO;`);
            tableRelationServiceImports.push(`import cn.flydiy.cloud.common.io.PropertiesUtils;`);
            tableRelationServiceImports.push(`import com.baomidou.mybatisplus.core.metadata.TableInfoHelper;`);
            tableRelationServiceImports.push(`import cn.flydiy.cloud.plugin.process.engine.support.feign.ProcessEngineFeignClient;`);
            tableRelationServiceImports.push(`import cn.flydiy.cloud.plugin.process.engine.support.enums.BusinessRefTypeEnum;`);
            tableRelationServiceImports.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.query.ProcessStatusQuery;`);
            tableRelationServiceImports.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.dto.ProcessStartedResultDTO;`);
            tableRelationServiceImports.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.dto.ProcessStatusDTO;`);
            tableRelationServiceImports.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.form.ProcessStartForm;`);
            tableRelationServiceImports.push(`import cn.flydiy.cloud.base.enums.StatusCodeEnum;`);
            tableRelationServiceImports.push(`import cn.hutool.json.JSONUtil;`);
            tableRelationServiceImports.push(`import cn.flydiy.cloud.base.response.ResponseInfo;`);
            tableRelationServiceImports.push(`import org.springframework.transaction.interceptor.TransactionAspectSupport;`);
            tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.util.${className}ProcessStructUtil;`);
            tableRelationServiceImports.push("import cn.flydiy.cloud.plugin.process.engine.support.pojo.query.ProcessNodeModelActionQuery;");
            tableRelationServiceImports.push("import cn.flydiy.cloud.plugin.process.engine.support.pojo.dto.*;");
        }

        let importName = null;
        let children = table.children;

        if (children && children.length > 0) {
            children.forEach(child => {
                if (importName === child.code) {
                    return true;
                }
                tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.dao.${util.capFirst(tableClassNamePrefix + child.code)}Mapper;`);
                tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.${util.capFirst(child.code)}PO;`);
                tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.service.basics.${util.capFirst(child.code)}Service;`);
                importName = child.code
            });
        }
        if (projectInfo.templateCode === 'server-runtime') {
            tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.extend.datascope.RuntimeDataSocpeFieldFilterUtil;`);
        }

        let enableStaffMulti = false;
        let enableDeptMulti = false;
        let enableOptionMulti = false;
        let hasAttachmentField = false;
        let hasAddressField =false;
        let slaveMultiMetaRecord: Record<string, StaffDeptMulti_6_0[]> = {};
        let slaveAttachMetaRecord: Record<string, AttachmentField_6_0[]> = {};
        let slaveAddressMetaRecord: Record<string, AutoAddressField_6_0[]> = {};
        if (children && children.length > 0) {
            // 设置子表人员多选&附件&地址
            children.forEach(child => {
                let slaveMultiMeta: StaffDeptMulti_6_0[] = [];
                let slaveAttachMeta: AttachmentField_6_0[] = [];
                let slaveAddressMeta: AutoAddressField_6_0[] = [];
                child.modelFields.forEach(field => {
                    if (field.fieldType === 'USER_MULTIPLE_CHOICE') {
                        let staffMulti = new StaffDeptMulti_6_0();
                        staffMulti.tableName = util.capFirst(child.code) + 'PO.TABLE_NAME';
                        staffMulti.columnName = util.capFirst(child.code) + 'PO.' + util.toUpperCase(field.columnName) + '_NAME';
                        staffMulti.propertyName = util.toCamelCase(field.fieldName, false);
                        staffMulti.varName = util.uncapFirst(child.code) + util.capFirst(child.relationField.fieldName) + util.toCamelCase(field.columnName, true) + 'Staff';
                        staffMulti.type = 'USER_MULTIPLE_CHOICE';
                        staffMulti.multiMapper = 'multiUserRefMapper';
                        staffMulti.poName = 'MultiUserRefPO';
                        staffMulti.multiField = "userId";
                        slaveMultiMeta.push(staffMulti);
                        enableStaffMulti = true;
                    } else if (field.fieldType === 'DEPT_MULTIPLE_CHOICE') {
                        let deptMulti = new StaffDeptMulti_6_0();
                        deptMulti.tableName = util.capFirst(child.code) + 'PO.TABLE_NAME';
                        deptMulti.columnName = util.capFirst(child.code) + 'PO.' + util.toUpperCase(field.columnName) + '_NAME';
                        deptMulti.propertyName = util.toCamelCase(field.fieldName, false);
                        deptMulti.varName = util.uncapFirst(child.code) + util.capFirst(child.relationField.fieldName) + util.toCamelCase(field.columnName, true) + 'Dept';
                        deptMulti.type = 'DEPT_MULTIPLE_CHOICE';
                        deptMulti.multiMapper = 'multiDeptRefMapper';
                        deptMulti.poName = 'MultiDeptRefPO';
                        deptMulti.multiField = "deptId";
                        slaveMultiMeta.push(deptMulti);
                        enableDeptMulti = true;
                    } else if (field.fieldType === 'OPTIONS_MULTIPLE_CHOICE') {
                        let deptMulti = new StaffDeptMulti_6_0();
                        deptMulti.tableName = util.capFirst(child.code) + 'PO.TABLE_NAME';
                        deptMulti.columnName = util.capFirst(child.code) + 'PO.' + util.toUpperCase(field.columnName) + '_NAME';
                        deptMulti.propertyName = util.toCamelCase(field.fieldName, false);
                        deptMulti.varName = util.uncapFirst(child.code) + util.capFirst(child.relationField.fieldName) + util.toCamelCase(field.columnName, true) + 'Option';
                        deptMulti.type = 'OPTIONS_MULTIPLE_CHOICE';
                        deptMulti.multiMapper = 'multiOptionRefMapper';
                        deptMulti.poName = 'MultiOptionRefPO';
                        deptMulti.multiField = "stringValue";
                        slaveMultiMeta.push(deptMulti);
                        enableOptionMulti = true;
                    } else if (field.fieldType === 'FILE_ATTACHMENT' || field.fieldType === 'FILE_IMAGE') {
                        let attach = new AttachmentField_6_0();
                        attach.tableName = util.capFirst(child.code) + 'PO.TABLE_NAME';
                        attach.columnName = util.capFirst(child.code) + 'PO.' + util.toUpperCase(field.columnName) + '_NAME';
                        attach.propertyName = util.toCamelCase(field.fieldName, false);
                        attach.varName = util.uncapFirst(child.code) + util.capFirst(child.relationField.fieldName) + util.toCamelCase(field.columnName, true) + 'Attach';
                        attach.attachMapper = 'multiFileRefMapper';
                        attach.poName = 'MultiFileRefPO';
                        attach.attachField = "fileId";
                        slaveAttachMeta.push(attach);
                        hasAttachmentField = true;
                    } else if (field.fieldType === 'LOCATION_ADDRESS') {
                        let autoAddress = new AutoAddressField_6_0();
                        autoAddress.tableName = util.capFirst(child.code) + 'PO.TABLE_NAME';
                        autoAddress.columnName = util.capFirst(child.code) + 'PO.' + util.toUpperCase(field.columnName) + '_NAME';
                        autoAddress.propertyName = util.toCamelCase(field.fieldName, false);
                        autoAddress.varName = util.uncapFirst(child.code) + util.capFirst(child.relationField.fieldName) + util.toCamelCase(field.columnName, true) + 'Address';
                        autoAddress.addressMapper = 'autoAddressRefMapper';
                        autoAddress.poName = 'AutoAddressRefPO';
                        slaveAddressMeta.push(autoAddress);
                        hasAddressField = true;
                    }
                });
                if (slaveMultiMeta && slaveMultiMeta.length > 0) {
                    slaveMultiMetaRecord[child.code] = slaveMultiMeta;
                }
                if (slaveAttachMeta && slaveAttachMeta.length > 0) {
                    slaveAttachMetaRecord[child.code] = slaveAttachMeta;
                }
                if (slaveAddressMeta && slaveAddressMeta.length > 0) {
                    slaveAddressMetaRecord[child.code] = slaveAddressMeta;
                }
            });
        }

        // 设置主表人员多选信息
        let multiMeta: StaffDeptMulti_6_0[] = [];
        let attachMeta: AttachmentField_6_0[] = [];
        let addressMeta: AutoAddressField_6_0[] =[];
        table.modelFields.forEach(field => {
            if (field.fieldType === 'USER_MULTIPLE_CHOICE') {
                let staffMulti = new StaffDeptMulti_6_0();
                staffMulti.tableName = util.capFirst(table.code) + 'PO.TABLE_NAME';
                staffMulti.columnName = util.capFirst(table.code) + 'PO.' + util.toUpperCase(field.columnName) + '_NAME';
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
                deptMulti.tableName = util.capFirst(table.code) + 'PO.TABLE_NAME';
                deptMulti.columnName = util.capFirst(table.code) + 'PO.' + util.toUpperCase(field.columnName) + '_NAME';
                deptMulti.propertyName = util.toCamelCase(field.fieldName, false);
                deptMulti.varName = util.toCamelCase(field.columnName, false) + 'Dept';
                deptMulti.type = 'DEPT_MULTIPLE_CHOICE';
                deptMulti.multiMapper = 'multiDeptRefMapper';
                deptMulti.poName = 'MultiDeptRefPO';
                deptMulti.multiField = "deptId";
                multiMeta.push(deptMulti);
                enableDeptMulti = true;
            } else if (field.fieldType === 'OPTIONS_MULTIPLE_CHOICE') {
                let deptMulti = new StaffDeptMulti_6_0();
                deptMulti.tableName = util.capFirst(table.code) + 'PO.TABLE_NAME';
                deptMulti.columnName = util.capFirst(table.code) + 'PO.' + util.toUpperCase(field.columnName) + '_NAME';
                deptMulti.propertyName = util.toCamelCase(field.fieldName, false);
                deptMulti.varName = util.toCamelCase(field.columnName, false) + 'Option';
                deptMulti.type = 'OPTIONS_MULTIPLE_CHOICE';
                deptMulti.multiMapper = 'multiOptionRefMapper';
                deptMulti.poName = 'MultiOptionRefPO';
                deptMulti.multiField = "stringValue";
                multiMeta.push(deptMulti);
                enableOptionMulti = true;
            } else if (field.fieldType === 'FILE_ATTACHMENT' || field.fieldType === 'FILE_IMAGE') {
                let attach = new AttachmentField_6_0();
                attach.tableName = util.capFirst(table.code) + 'PO.TABLE_NAME';
                attach.columnName = util.capFirst(table.code) + 'PO.' + util.toUpperCase(field.columnName) + '_NAME';
                attach.propertyName = util.toCamelCase(field.fieldName, false);
                attach.varName = util.toCamelCase(field.columnName, false) + 'Attach';
                attach.attachMapper = 'multiFileRefMapper';
                attach.poName = 'MultiFileRefPO';
                attach.attachField = "fileId";
                attachMeta.push(attach);
                hasAttachmentField = true;
            } else if (field.fieldType === 'LOCATION_ADDRESS') {
                let autoAddress = new AutoAddressField_6_0();
                autoAddress.tableName = util.capFirst(table.code) + 'PO.TABLE_NAME';
                autoAddress.columnName = util.capFirst(table.code) + 'PO.' + util.toUpperCase(field.columnName) + '_NAME';
                autoAddress.propertyName = util.toCamelCase(field.fieldName, false);
                autoAddress.varName = util.toCamelCase(field.columnName, false) + 'Address';
                autoAddress.addressMapper = 'autoAddressRefMapper';
                autoAddress.poName = 'AutoAddressRefPO';
                addressMeta.push(autoAddress);
                hasAddressField = true;
            }
        })
        if (enableStaffMulti) {
            tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.dao.MultiUserRefMapper;`);
            tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.MultiUserRefPO;`);
        }
        if (enableDeptMulti) {
            tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.dao.MultiDeptRefMapper;`);
            tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.MultiDeptRefPO;`);
        }
        if (enableOptionMulti) {
            tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.dao.MultiOptionRefMapper;`);
            tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.MultiOptionRefPO;`);
        }
        if (hasAttachmentField) {
            tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.dao.MultiFileRefMapper;`);
            tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.MultiFileRefPO;`);
            tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.*;`);
            tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.convert.system.AttachmentFieldInfoConvert;`);
        }
        if (hasAddressField) {
            tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.dao.AutoAddressRefMapper;`);
            tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.AutoAddressRefPO;`);
            tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.AddressFieldInfo;`);
            tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.convert.system.AddressFieldInfoConvert;`);
        }

        if (projectInfo.isDubbo) {
            await fs.writeFile(`${autoSourceServiceBasePath}/service/master/impl/${className}ServiceImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/service/master/impl/Table_RelationServiceImpl.ftpl.ejs`),
                {
                    table: table,
                    projectInfo: projectInfo,
                    className: className,
                    workFlow: workFlow,
                    idType: idType,
                    masterPrimaryKeyGenerationType: masterPrimaryKeyField.primaryKeyPolicy,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    tableRelationServiceImports: tableRelationServiceImports,
                    multiMeta: multiMeta,
                    enableStaffMulti: enableStaffMulti,
                    enableDeptMulti: enableDeptMulti,
                    enableOptionMulti: enableOptionMulti,
                    hasAddressField: hasAddressField,
                    attachMeta: attachMeta,
                    addressMeta: addressMeta,
                    hasAttachmentField: hasAttachmentField,
                    util: util,
                    fn: fn,
                    tableClassNamePrefix: tableClassNamePrefix,
                    tableRelationClassNamePrefix: tableRelationClassNamePrefix,
                    slaveMultiMetaRecord: slaveMultiMetaRecord,
                    slaveAttachMetaRecord: slaveAttachMetaRecord,
                    slaveAddressMetaRecord: slaveAddressMetaRecord
                }));
        } else {
            await fs.writeFile(`${autoSourceBasePath}/service/master/impl/${className}ServiceImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/service/master/impl/Table_RelationServiceImpl.ftpl.ejs`),
                {
                    table: table,
                    projectInfo: projectInfo,
                    className: className,
                    workFlow: workFlow,
                    idType: idType,
                    masterPrimaryKeyGenerationType: masterPrimaryKeyField.primaryKeyPolicy,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    tableRelationServiceImports: tableRelationServiceImports,
                    multiMeta: multiMeta,
                    enableStaffMulti: enableStaffMulti,
                    enableDeptMulti: enableDeptMulti,
                    enableOptionMulti: enableOptionMulti,
                    hasAddressField: hasAddressField,
                    attachMeta: attachMeta,
                    addressMeta: addressMeta,
                    hasAttachmentField: hasAttachmentField,
                    util: util,
                    fn: fn,
                    tableClassNamePrefix: tableClassNamePrefix,
                    tableRelationClassNamePrefix: tableRelationClassNamePrefix,
                    slaveMultiMetaRecord: slaveMultiMetaRecord,
                    slaveAttachMetaRecord: slaveAttachMetaRecord,
                    slaveAddressMetaRecord: slaveAddressMetaRecord
                }));
        }

        tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.util.MasterRefUtil;`);
        tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.util.${className}SearchUtil;`);
        tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.service.master.${className}ServiceRule;`);
        if (projectInfo.isDubbo) {
            tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.service.master.${className}RemoteServiceRule;`);
        }
        tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.plugin.master.*;`);
        tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.convert.master.*;`);
        tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.*;`);

        importName = null;
        children = table.children;
        if (children && children.length > 0) {
            children.forEach(child => {
                if (importName === child.code) {
                    return true;
                }
                tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.dao.${util.capFirst(tableClassNamePrefix + child.code)}Mapper;`);
                tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.service.basics.${util.capFirst(tableClassNamePrefix + child.code)}Service;`);
                tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.${util.capFirst(child.code)}PO;`);
                importName = child.code;
            });
        }
        if (enableStaffMulti) {
            tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.dao.MultiUserRefMapper;`);
            tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.MultiUserRefPO;`);
        }
        if (enableDeptMulti) {
            tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.dao.MultiDeptRefMapper;`);
            tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.MultiDeptRefPO;`);
        }
        if (enableOptionMulti) {
            tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.dao.MultiOptionRefMapper;`);
            tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.MultiOptionRefPO;`);
        }
        if (hasAttachmentField) {
            tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.dao.MultiFileRefMapper;`);
            tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.MultiFileRefPO;`);
            tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.*;`);
            tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.convert.system.AttachmentFieldInfoConvert;`);
        }
        if (hasAddressField) {
            tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.dao.AutoAddressRefMapper;`);
            tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.AutoAddressRefPO;`);
            tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.AddressFieldInfo;`);
            tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.convert.system.AddressFieldInfoConvert;`);
        }
        tableRelationServiceRuleImports.push(`import cn.hutool.core.util.ObjectUtil;`);
        tableRelationServiceRuleImports.push(`import cn.hutool.core.util.StrUtil;`);
        tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.${util.capFirst(tableClassNamePrefix + masterClassName)}QueryRule;`);

        const child = table.children;
        if (child != null && child.length > 0) {
            child.forEach(child => {
                tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.${util.capFirst(tableClassNamePrefix + child.code)}QueryRule;`);
            })
        }

        if (projectInfo.isDubbo) {
            await fs.writeFile(`${autoSourceServiceBasePath}/service/master/impl/${className}ServiceRuleImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/service/master/impl/Table_RelationServiceRuleImpl.ftpl.ejs`),
                {
                    table: table,
                    projectInfo: projectInfo,
                    className: className,
                    idType: idType,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    tableRelationServiceRuleImports: tableRelationServiceRuleImports,
                    multiMeta: multiMeta,
                    enableStaffMulti: enableStaffMulti,
                    enableDeptMulti: enableDeptMulti,
                    enableOptionMulti: enableOptionMulti,
                    hasAttachmentField: hasAttachmentField,
                    hasAddressField: hasAddressField,
                    attachMeta: attachMeta,
                    addressMeta: addressMeta,
                    util: util,
                    fn: fn,
                    tableClassNamePrefix: tableClassNamePrefix,
                    tableRelationClassNamePrefix: tableRelationClassNamePrefix,
                    slaveMultiMetaRecord: slaveMultiMetaRecord,
                    slaveAttachMetaRecord: slaveAttachMetaRecord,
                    slaveAddressMetaRecord: slaveAddressMetaRecord,
                }));
        } else {
            await fs.writeFile(`${autoSourceBasePath}/service/master/impl/${className}ServiceRuleImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/service/master/impl/Table_RelationServiceRuleImpl.ftpl.ejs`),
                {
                    table: table,
                    projectInfo: projectInfo,
                    className: className,
                    idType: idType,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    tableRelationServiceRuleImports: tableRelationServiceRuleImports,
                    multiMeta: multiMeta,
                    enableStaffMulti: enableStaffMulti,
                    enableDeptMulti: enableDeptMulti,
                    enableOptionMulti: enableOptionMulti,
                    hasAttachmentField: hasAttachmentField,
                    hasAddressField: hasAddressField,
                    attachMeta: attachMeta,
                    addressMeta: addressMeta,
                    util: util,
                    fn: fn,
                    tableClassNamePrefix: tableClassNamePrefix,
                    tableRelationClassNamePrefix: tableRelationClassNamePrefix,
                    slaveMultiMetaRecord: slaveMultiMetaRecord,
                    slaveAttachMetaRecord: slaveAttachMetaRecord,
                    slaveAddressMetaRecord: slaveAddressMetaRecord,
                }));
        }

        // plugin
        basePackage = projectInfo.basePackage + ".auto.plugin.master";

        let tableRelationPluginImports: string[] = [];
        if (workFlow && !projectInfo.isMonolithic) {
            tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}StartMasterFlowForm;`);
        }
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.plugin.basics.${tableClassNamePrefix + masterClassName}Plugin;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveForm;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}UpdateForm;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveBatchForm;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}UpdateBatchForm;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveOrUpdateForm;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}DeleteByParamQuery;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}PageListQuery;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ListOneQuery;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ListQuery;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ListCountQuery;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}FindByIdsVO;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}FindByIdVO;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListVO;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListOneVO;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}PageListVO;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.rule.${className}QueryRule;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ExportQuery;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${util.capFirst(table.code)}ExportVO;`);


        if (projectInfo.templateCode === 'server-runtime' && !projectInfo.isMonolithic) {
            tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}ProcessStartForm;`);
            tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}ProcessTaskHandleForm;`);
        }

        await fs.writeFile(`${autoSourceBasePath}/plugin/master/${className}Plugin.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/plugin/master/Table_RelationPlugin.ftpl.ejs`),
            {
                table: table,
                projectInfo: projectInfo,
                className: className,
                idType: idType,
                workFlow: workFlow,
                baseDependence: baseDependence,
                basePackage: basePackage,
                tableRelationPluginImports: tableRelationPluginImports,
                masterClassName: masterClassName,
                util: util,
                tableClassNamePrefix: tableClassNamePrefix,
                tableRelationClassNamePrefix: tableRelationClassNamePrefix
            }));

        // convert
        basePackage = projectInfo.basePackage + ".auto.convert.master";

        let tableRelationConvertImports: string[] = [];
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.*;`);
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.*;`);
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.*;`);
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.rule.*;`);
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.*;`);
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveForm;`);
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.FindSequenceQueryRule;`);
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.util.SequenceRuleUtil;`);
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}UpdateForm;`);
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveBatchForm;`);
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}UpdateBatchForm;`);
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveOrUpdateForm;`);
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}FindByIdsVO;`);
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}FindByIdVO;`);
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListVO;`);
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListOneVO;`);
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}PageListVO;`);
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.util.ObjectIsNotNullUtil;`);


        if (table.children && table.children.length > 0) {
            table.children.forEach(child => {
                if (child.relationType == 'RELATION_MS_SLAVE') {
                    tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveForm.${className}Save${util.capFirst(child.code)}Form;`);
                    tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}UpdateForm.${className}Update${util.capFirst(child.code)}Form;`);
                    tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveBatchForm.${className}SaveBatch${util.capFirst(child.code)}Form;`);
                    tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}UpdateBatchForm.${className}UpdateBatch${util.capFirst(child.code)}Form;`);
                    tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveOrUpdateForm.${className}SaveOrUpdate${util.capFirst(child.code)}Form;`);
                }
                tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}FindByIdsVO.${className}FindByIds${util.capFirst(child.code)}VO;`);
                tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}FindByIdVO.${className}FindById${util.capFirst(child.code)}VO;`);
                tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListVO.${className}List${util.capFirst(child.code)}VO;`);
                tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListOneVO.${className}ListOne${util.capFirst(child.code)}VO;`);
                tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}PageListVO.${className}PageList${util.capFirst(child.code)}VO;`);
            })
        }

        if (workFlow && !projectInfo.isMonolithic) {
            tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}StartMasterFlowForm;`);
            if (table.children && table.children.length > 0) {
                table.children.forEach(child => {
                    if (child.relationType == 'RELATION_MS_SLAVE') {
                        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}StartMasterFlowForm.${className}StartMasterFlow${util.capFirst(child.code)}Form;`);
                    }
                })
            }
        }

        if (projectInfo.templateCode === 'server-runtime' && !projectInfo.isMonolithic) {
            tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}ProcessStartForm;`);
            tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}ProcessTaskHandleForm;`);
            if (table.children && table.children.length > 0) {
                table.children.forEach(child => {
                    if (child.relationType == 'RELATION_MS_SLAVE') {
                        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}ProcessStartForm.${className}ProcessStart${util.capFirst(child.code)}Form;`);
                        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}ProcessTaskHandleForm.${className}ProcessTaskHandle${util.capFirst(child.code)}Form;`);
                    }
                })
            }
        }

        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${util.capFirst(table.code)}ExportVO;`);

        await fs.writeFile(`${autoSourceBasePath}/convert/master/${className}Convert.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/convert/master/Table_RelationConvert.ftpl.ejs`),
            {
                table: table,
                projectInfo: projectInfo,
                className: className,
                idType: idType,
                workFlow: workFlow,
                baseDependence: baseDependence,
                basePackage: basePackage,
                tableRelationConvertImports: tableRelationConvertImports,
                util: util,
                fn: fn,
                tableClassNamePrefix: tableClassNamePrefix,
                tableRelationClassNamePrefix: tableRelationClassNamePrefix
            }));

        // util
        basePackage = projectInfo.basePackage + ".auto.util";

        let tableRelationUtilImports: string[] = [];
        tableRelationUtilImports.push(`import ${projectInfo.basePackage}.auto.enums.SearchTypeEnum;`);
        tableRelationUtilImports.push(`import ${basePackage}.ObjectIsNotNullUtil;`);

        tableRelationUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.rule.${util.capFirst(tableRelationClassNamePrefix + masterClassName)}MasterQueryRule;`);
        tableRelationUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}Query;`);
        tableRelationUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.${util.capFirst(masterClassName)}PO;`);
        tableRelationUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.${util.capFirst(tableClassNamePrefix + masterClassName)}QueryRule;`);

        if (table.children != null && table.children.length > 0) {
            table.children.forEach(child => {
                tableRelationUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.${util.capFirst(child.code)}PO;`);
                tableRelationUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.${util.capFirst(tableClassNamePrefix + child.code)}QueryRule;`);
                tableRelationUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}Query.${util.capFirst(className)}${util.capFirst(child.code)}Query;`);
            })
        }
        if (hasAddressField) {
            tableRelationUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.AddressFieldInfo;`);
        }

        let utilClassName = className + 'SearchUtil';
        await fs.writeFile(`${autoSourceBasePath}/util/${utilClassName}.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/util/Table_RelationSearchUtil.ftpl.ejs`),
            {
                table: table,
                projectInfo: projectInfo,
                utilClassName: utilClassName,
                className: className,
                idType: idType,
                baseDependence: baseDependence,
                basePackage: basePackage,
                tableRelationUtilImports: tableRelationUtilImports,
                util: util,
                fn: fn,
                tableClassNamePrefix: tableClassNamePrefix,
                tableRelationClassNamePrefix: tableRelationClassNamePrefix
            }));

        if (projectInfo.templateCode === 'server-runtime' && !projectInfo.isMonolithic) {
            let processStructUtilClassName = className + 'ProcessStructUtil';
            await fs.writeFile(`${autoSourceBasePath}/util/${processStructUtilClassName}.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsBasePath}/util/Table_RelationProcessStructUtil.ftpl.ejs`),
                    {
                        table: table,
                        projectInfo: projectInfo,
                        className: processStructUtilClassName,
                        idType: idType,
                        masterPrimaryKeyField: masterPrimaryKeyField,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util,
                        fn: fn,
                        tableClassNamePrefix: tableClassNamePrefix,
                        tableRelationClassNamePrefix: tableRelationClassNamePrefix,
                    }));
        }
//
//         // dao
//         basePackage = projectInfo.basePackage + ".auto.dao";
//
//         let tableRelationDaoImports: string[] = [];
//
//         tableRelationDaoImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.${masterClassName}PO;`);
//
//         // 废弃：不生成每个实体的MasterMapper
//         // await fs.writeFile(`${autoSourceBasePath}/dao/${className}Mapper.java`, await ejs.render(
//         //     await fs.getFtplEjs(`/${autoEjsBasePath}/dao/Table_RelationMapper.ftpl.ejs`),
//         //     {
//         //         table: table,
//         //         projectInfo: projectInfo,
//         //         className: className,
//         //         idType: idType,
//         //         baseDependence: baseDependence,
//         //         basePackage: basePackage,
//         //         tableRelationDaoImports: tableRelationDaoImports,
//         //         util: util,
//         //         fn: fn,
//         //         tableClassNamePrefix: tableClassNamePrefix,
//         //         tableRelationClassNamePrefix: tableRelationClassNamePrefix,
//         //         table: table
//         //     }));
//
//         // xml
//         let namespace = `${projectInfo.basePackage}.auto.dao.${className}Mapper`;
//         let resultType = `${projectInfo.basePackage}.auto.pojo.po.${masterClassName}PO`;
//         await fs.writeFile(`/${autoXmlBasePath}/${className}Mapper.xml`, await ejs.render(
//             await fs.getFtplEjs(`/${autoEjsBasePath}/mapper/Table_RelationMapperXml.ftpl.ejs`),
//             {
//                 tableRelation: table,
//                 projectInfo: projectInfo,
//                 className: className,
//                 idType: idType,
//                 baseDependence: baseDependence,
//                 namespace: namespace,
//                 resultType: resultType,
//                 util: util,
//                 fn: fn,
//                 tableClassNamePrefix: tableClassNamePrefix,
//                 tableRelationClassNamePrefix: tableRelationClassNamePrefix
//             }));
//
//---------------------------------------------------------pojo-----------------------------------------------------------------------------

        // form
        basePackage = projectInfo.basePackage + ".auto.pojo.form.master";
        let pojoCommonImports: string[] = [];
        pojoCommonImports.push(`import ${projectInfo.basePackage}.auto.enums.*;`);
        pojoCommonImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.AttachmentFieldInfo;`);
        pojoCommonImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.AddressFieldInfo;`);

        let saveClassName = className + 'Save';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/master/${saveClassName}Form.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/master/Table_RelationForm.ftpl.ejs`),
                {
                    tableRelation: table,
                    projectInfo: projectInfo,
                    className: saveClassName,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    pojoCommonImports: pojoCommonImports,
                    util: util,
                    fn: fn,
                    tableClassNamePrefix: tableClassNamePrefix,
                    tableRelationClassNamePrefix: tableRelationClassNamePrefix,
                    optionList: optionList
                }));

        let updateClassName = className + 'Update';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/master/${updateClassName}Form.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/master/Table_RelationForm.ftpl.ejs`),
                {
                    tableRelation: table,
                    projectInfo: projectInfo,
                    className: updateClassName,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    pojoCommonImports: pojoCommonImports,
                    util: util,
                    fn: fn,
                    tableClassNamePrefix: tableClassNamePrefix,
                    tableRelationClassNamePrefix: tableRelationClassNamePrefix,
                    optionList: optionList
                }));

        let saveBatchClassName = className + 'SaveBatch';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/master/${saveBatchClassName}Form.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/master/Table_RelationForm.ftpl.ejs`),
                {
                    tableRelation: table,
                    projectInfo: projectInfo,
                    className: saveBatchClassName,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    pojoCommonImports: pojoCommonImports,
                    util: util,
                    fn: fn,
                    tableClassNamePrefix: tableClassNamePrefix,
                    tableRelationClassNamePrefix: tableRelationClassNamePrefix,
                    optionList: optionList
                }));

        let updateBatchClassName = className + 'UpdateBatch';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/master/${updateBatchClassName}Form.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/master/Table_RelationForm.ftpl.ejs`),
                {
                    tableRelation: table,
                    projectInfo: projectInfo,
                    className: updateBatchClassName,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    pojoCommonImports: pojoCommonImports,
                    util: util,
                    fn: fn,
                    tableClassNamePrefix: tableClassNamePrefix,
                    tableRelationClassNamePrefix: tableRelationClassNamePrefix,
                    optionList: optionList
                }));

        let saveOrUpdateClassName = className + 'SaveOrUpdate';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/master/${saveOrUpdateClassName}Form.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/master/Table_RelationForm.ftpl.ejs`),
                {
                    tableRelation: table,
                    projectInfo: projectInfo,
                    className: saveOrUpdateClassName,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    pojoCommonImports: pojoCommonImports,
                    util: util,
                    fn: fn,
                    tableClassNamePrefix: tableClassNamePrefix,
                    tableRelationClassNamePrefix: tableRelationClassNamePrefix,
                    optionList: optionList
                }));

//         if (workFlow) {
//             let startFlowClassName = className + 'StartMasterFlow';
//             let startFlowTableRelationClassName = tableRelationClassName + 'StartMaster'
//             await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/master/${startFlowClassName}Form.java`,
//                 await ejs.render(
//                     await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/master/Table_RelationForm.ftpl.ejs`),
//                     {
//                         tableRelation: table,
//                         projectInfo: projectInfo,
//                         className: startFlowClassName,
//                         idType: idType,
//                         masterPrimaryKeyField: masterPrimaryKeyField,
//                         startFlow: true,
//                         baseDependence: baseDependence,
//                         basePackage: basePackage,
//                         util: util,
//                         fn: fn,
//                         tableClassNamePrefix: tableClassNamePrefix,
//                         tableRelationClassNamePrefix: tableRelationClassNamePrefix,
//                         tableRelationClassName: startFlowTableRelationClassName
//                     }));
//         }

        if (projectInfo.templateCode === 'server-runtime' && !projectInfo.isMonolithic) {

            let processTaskHandleClassName = className + 'ProcessTaskHandle';
            // let processTaskHandleRelationClassName = tableRelationClassName + 'ProcessTaskHandle';
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/master/${processTaskHandleClassName}Form.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/master/Process_Task_Handle_Table_RelationForm.ftpl.ejs`),
                    {
                        tableRelation: table,
                        projectInfo: projectInfo,
                        className: processTaskHandleClassName,
                        idType: idType,
                        masterPrimaryKeyField: masterPrimaryKeyField,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        pojoCommonImports: pojoCommonImports,
                        util: util,
                        fn: fn,
                        tableClassNamePrefix: tableClassNamePrefix,
                        tableRelationClassNamePrefix: tableRelationClassNamePrefix,
                        // tableRelationClassName: processTaskHandleRelationClassName
                        optionList: optionList
                    }));

            let startProcessClassName = className + 'ProcessStart';
            // let startProcessRelationClassName = tableRelationClassName + 'ProcessStart';
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/master/${startProcessClassName}Form.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/master/Start_Process_Table_RelationForm.ftpl.ejs`),
                    {
                        tableRelation: table,
                        projectInfo: projectInfo,
                        className: startProcessClassName,
                        idType: idType,
                        masterPrimaryKeyField: masterPrimaryKeyField,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        pojoCommonImports: pojoCommonImports,
                        util: util,
                        fn: fn,
                        tableClassNamePrefix: tableClassNamePrefix,
                        tableRelationClassNamePrefix: tableRelationClassNamePrefix,
                        //tableRelationClassName: startProcessRelationClassName
                        optionList: optionList
                    }));
        }

        // query
        basePackage = projectInfo.basePackage + ".auto.pojo.query.master";

        let relationQueryImports: string[] = [];
        relationQueryImports.push(`import ${projectInfo.basePackage}.auto.enums.*;`);
        relationQueryImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.AttachmentFieldInfo;`);
        relationQueryImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.AddressFieldInfo;`);

        let masterQueryName = className;
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/master/${masterQueryName}Query.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/master/Table_RelationQuery.ftpl.ejs`),
                {
                    tableRelation: table,
                    projectInfo: projectInfo,
                    className: masterQueryName,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    relationQueryImports: relationQueryImports,
                    util: util,
                    fn: fn,
                    tableClassNamePrefix: tableClassNamePrefix,
                    tableRelationClassNamePrefix: tableRelationClassNamePrefix,
                    optionList: optionList
                }));

        let apiQueryImports: string[] = [];
        apiQueryImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${masterQueryName}Query;`);

        let deleteByParamClassName = className + 'DeleteByParam';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/master/${deleteByParamClassName}Query.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/master/Table_RelationApiTypeQuery.ftpl.ejs`),
                {
                    tableRelation: table,
                    projectInfo: projectInfo,
                    className: deleteByParamClassName,
                    masterQueryName: masterQueryName,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    apiQueryImports: apiQueryImports,
                    util: util,
                    fn: fn,
                    tableClassNamePrefix: tableClassNamePrefix,
                    tableRelationClassNamePrefix: tableRelationClassNamePrefix
                }));

        let exportClassName = className + 'Export';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/master/${exportClassName}Query.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/master/Table_RelationApiTypeQuery.ftpl.ejs`),
                {
                    tableRelation: table,
                    projectInfo: projectInfo,
                    className: exportClassName,
                    masterQueryName: masterQueryName,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    apiQueryImports: apiQueryImports,
                    util: util,
                    fn: fn,
                    tableClassNamePrefix: tableClassNamePrefix,
                    tableRelationClassNamePrefix: tableRelationClassNamePrefix
                }));

        let pageListClassName = className + 'PageList';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/master/${pageListClassName}Query.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/master/Table_RelationApiTypeQuery.ftpl.ejs`),
                {
                    tableRelation: table,
                    projectInfo: projectInfo,
                    className: pageListClassName,
                    masterQueryName: masterQueryName,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    apiQueryImports: apiQueryImports,
                    util: util,
                    fn: fn,
                    tableClassNamePrefix: tableClassNamePrefix,
                    tableRelationClassNamePrefix: tableRelationClassNamePrefix
                }));

        let listOneClassName = className + 'ListOne';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/master/${listOneClassName}Query.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/master/Table_RelationApiTypeQuery.ftpl.ejs`),
                {
                    tableRelation: table,
                    projectInfo: projectInfo,
                    className: listOneClassName,
                    masterQueryName: masterQueryName,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    apiQueryImports: apiQueryImports,
                    util: util,
                    fn: fn,
                    tableClassNamePrefix: tableClassNamePrefix,
                    tableRelationClassNamePrefix: tableRelationClassNamePrefix
                }));

        let listClassName = className + 'List';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/master/${listClassName}Query.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/master/Table_RelationApiTypeQuery.ftpl.ejs`),
                {
                    tableRelation: table,
                    projectInfo: projectInfo,
                    className: listClassName,
                    masterQueryName: masterQueryName,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    apiQueryImports: apiQueryImports,
                    util: util,
                    fn: fn,
                    tableClassNamePrefix: tableClassNamePrefix,
                    tableRelationClassNamePrefix: tableRelationClassNamePrefix
                }));

        let listCountClassName = className + 'ListCount';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/master/${listCountClassName}Query.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/master/Table_RelationApiTypeQuery.ftpl.ejs`),
                {
                    tableRelation: table,
                    projectInfo: projectInfo,
                    className: listCountClassName,
                    masterQueryName: masterQueryName,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    apiQueryImports: apiQueryImports,
                    util: util,
                    fn: fn,
                    tableClassNamePrefix: tableClassNamePrefix,
                    tableRelationClassNamePrefix: tableRelationClassNamePrefix
                }));

        if (!projectInfo.isMonolithic) {
            let processPermsImports: string[] = [];
            processPermsImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.ProcessPermsParameterCriteria;`);
            let processPermsRelationClassName = className + 'ProcessPerms';
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/master/${className}ProcessPermsQuery.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/master/Process_Perms_Table_RelationQuery.ftpl.ejs`),
                    {
                        table: table,
                        projectInfo: projectInfo,
                        className: className,
                        idType: idType,
                        masterPrimaryKeyField: masterPrimaryKeyField,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        processPermsImports: processPermsImports,
                        util: util,
                        fn: fn,
                        tableClassNamePrefix: tableClassNamePrefix,
                        tableRelationClassNamePrefix: tableRelationClassNamePrefix,
                        tableRelationClassName: processPermsRelationClassName
                    }));

        }
        // queryRule
        basePackage = projectInfo.basePackage + ".auto.pojo.query.master.rule";
        let queryRuleImports: string[] = [];
        queryRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.${util.capFirst(tableClassNamePrefix) + table.code}QueryRule;`);

        if (table.children != null && table.children.length > 0) {
            table.children.forEach(child => {
                queryRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.${util.capFirst(tableClassNamePrefix) + util.capFirst(child.code)}QueryRule;`);
            })
        }
        let queryRuleClassName = className + 'QueryRule';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/master/rule/${queryRuleClassName}.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/master/rule/Table_RelationQueryRule.ftpl.ejs`),
                {
                    table: table,
                    projectInfo: projectInfo,
                    className: queryRuleClassName,
                    idType: idType,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    queryRuleImports: queryRuleImports,
                    util: util,
                    fn: fn,
                    tableClassNamePrefix: tableClassNamePrefix,
                    tableRelationClassNamePrefix: tableRelationClassNamePrefix
                }));

        // vo
        basePackage = projectInfo.basePackage + ".auto.pojo.vo.master";
        let tableRelationVOImports: string[] = [];
        tableRelationVOImports.push(`import ${projectInfo.basePackage}.auto.annotation.TranslateField;`);
        tableRelationVOImports.push(`import ${projectInfo.basePackage}.auto.enums.*;`);
        tableRelationVOImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.AttachmentFieldInfo;`);
        tableRelationVOImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.AddressFieldInfo;`);

        let findByIdsClassName = className + 'FindByIds';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/master/${findByIdsClassName}VO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/master/Table_RelationVO.ftpl.ejs`),
                {
                    tableRelation: table,
                    projectInfo: projectInfo,
                    className: findByIdsClassName,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    tableRelationVOImports: tableRelationVOImports,
                    util: util,
                    fn: fn,
                    tableClassNamePrefix: tableClassNamePrefix,
                    tableRelationClassNamePrefix: tableRelationClassNamePrefix
                }));

        let findByIdClassName = className + 'FindById';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/master/${findByIdClassName}VO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/master/Table_RelationVO.ftpl.ejs`),
                {
                    tableRelation: table,
                    projectInfo: projectInfo,
                    className: findByIdClassName,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    tableRelationVOImports: tableRelationVOImports,
                    util: util,
                    fn: fn,
                    tableClassNamePrefix: tableClassNamePrefix,
                    tableRelationClassNamePrefix: tableRelationClassNamePrefix
                }));

        let listClassNameVO = className + 'List';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/master/${listClassNameVO}VO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/master/Table_RelationVO.ftpl.ejs`),
                {
                    tableRelation: table,
                    projectInfo: projectInfo,
                    className: listClassNameVO,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    tableRelationVOImports: tableRelationVOImports,
                    util: util,
                    fn: fn,
                    tableClassNamePrefix: tableClassNamePrefix,
                    tableRelationClassNamePrefix: tableRelationClassNamePrefix
                }));

        let listOneClassNameVO = className + 'ListOne';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/master/${listOneClassNameVO}VO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/master/Table_RelationVO.ftpl.ejs`),
                {
                    tableRelation: table,
                    projectInfo: projectInfo,
                    className: listOneClassNameVO,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    tableRelationVOImports: tableRelationVOImports,
                    util: util,
                    fn: fn,
                    tableClassNamePrefix: tableClassNamePrefix,
                    tableRelationClassNamePrefix: tableRelationClassNamePrefix
                }));

        let pageListClassNameVO = className + 'PageList';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/master/${pageListClassNameVO}VO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/master/Table_RelationVO.ftpl.ejs`),
                {
                    tableRelation: table,
                    projectInfo: projectInfo,
                    className: pageListClassNameVO,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    tableRelationVOImports: tableRelationVOImports,
                    util: util,
                    fn: fn,
                    tableClassNamePrefix: tableClassNamePrefix,
                    tableRelationClassNamePrefix: tableRelationClassNamePrefix
                }));

        if (projectInfo.templateCode === 'server-runtime' && !projectInfo.isMonolithic) {

            let processChartClassNameVO = className + 'ProcessChart';
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/master/${processChartClassNameVO}VO.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/master/Process_Chart_Table_RelationVO.ftpl.ejs`),
                    {
                        tableRelation: table,
                        projectInfo: projectInfo,
                        className: processChartClassNameVO,
                        idType: idType,
                        masterPrimaryKeyField: masterPrimaryKeyField,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        tableRelationVOImports: tableRelationVOImports,
                        util: util,
                        fn: fn,
                        tableClassNamePrefix: tableClassNamePrefix,
                        tableRelationClassNamePrefix: tableRelationClassNamePrefix
                    }));

            let processStatusClassNameVO = className + 'ProcessStatus';
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/master/${processStatusClassNameVO}VO.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/master/Process_Status_Table_RelationVO.ftpl.ejs`),
                    {
                        tableRelation: table,
                        projectInfo: projectInfo,
                        className: processStatusClassNameVO,
                        idType: idType,
                        masterPrimaryKeyField: masterPrimaryKeyField,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        tableRelationVOImports: tableRelationVOImports,
                        util: util,
                        fn: fn,
                        tableClassNamePrefix: tableClassNamePrefix,
                        tableRelationClassNamePrefix: tableRelationClassNamePrefix
                    }));

            let processTasksClassNameVO = className + 'ProcessTasks';
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/master/${processTasksClassNameVO}VO.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/master/Process_Tasks_Table_RelationVO.ftpl.ejs`),
                    {
                        tableRelation: table,
                        projectInfo: projectInfo,
                        className: processTasksClassNameVO,
                        idType: idType,
                        masterPrimaryKeyField: masterPrimaryKeyField,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        tableRelationVOImports: tableRelationVOImports,
                        util: util,
                        fn: fn,
                        tableClassNamePrefix: tableClassNamePrefix,
                        tableRelationClassNamePrefix: tableRelationClassNamePrefix
                    }));

            let startProcessClassNameVO = className + 'ProcessStart';
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/master/${startProcessClassNameVO}VO.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/master/Start_Process_Table_RelationVO.ftpl.ejs`),
                    {
                        tableRelation: table,
                        projectInfo: projectInfo,
                        className: startProcessClassNameVO,
                        idType: idType,
                        masterPrimaryKeyField: masterPrimaryKeyField,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        tableRelationVOImports: tableRelationVOImports,
                        util: util,
                        fn: fn,
                        tableClassNamePrefix: tableClassNamePrefix,
                        tableRelationClassNamePrefix: tableRelationClassNamePrefix
                    }));

            let processPermsClassNameVO = className + 'ProcessPerms';
            let processPermsImports: string[] = [];
            processPermsImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.TaskPerms;`);
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/master/${processPermsClassNameVO}VO.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/master/Process_Perms_Table_RelationVO.ftpl.ejs`),
                    {
                        tableRelation: table,
                        projectInfo: projectInfo,
                        className: processPermsClassNameVO,
                        idType: idType,
                        masterPrimaryKeyField: masterPrimaryKeyField,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        processPermsImports: processPermsImports,
                        // masterClassName: mClassName,
                        util: util,
                        fn: fn,
                        tableClassNamePrefix: tableClassNamePrefix,
                        tableRelationClassNamePrefix: tableRelationClassNamePrefix
                    }));
        }

        basePackage = projectInfo.basePackage + ".auto.service.master.impl";

        if (!projectInfo.isDubbo) {
            await fs.writeFile(`${autoSourceBasePath}/service/master/impl/package-info.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/service/master/impl/package-info.ftpl.ejs`),
                {
                    basePackage: basePackage
                }));
        }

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
