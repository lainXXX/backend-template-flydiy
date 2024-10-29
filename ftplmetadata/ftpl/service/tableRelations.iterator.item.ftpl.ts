// import {ejs, fs, util} from '@flydiy/sandbox';
// import {MainIteratorItemHandler} from "../../handler.interface";
// import {
//     ColumnConfig_6_0, DeptRefData_6_0, DictRefData_6_0,
//     EnumRefData_6_0, Field_6_0, RefRefData_6_0, StaffRefData_6_0,
//     TableRelation_6_0
// } from "../../hook/entity/6.0/model-6.0";
// import {TableRelationExt, TableRelationOption} from "./tableRelations.iterator.ftpl";
// import {FN} from "../../function/util/fn.util";
// import {AttachmentField_6_0, StaffDeptMulti_6_0} from "../../hook/entity/6.0/logic-6.0";
//
//
// export function register() {
//     return new TableRelationIteratorItemFtpl();
// }
//
// export class TableRelationIteratorItemFtpl extends MainIteratorItemHandler<TableRelation_6_0, TableRelationExt, TableRelationOption> {
//
//     async action(current: TableRelation_6_0, ext: TableRelationExt, options: TableRelationOption) {
//         await this.runEach(current, ext, options);
//         return {};
//     }
//
//     private async runEach(tableRelation: TableRelation_6_0, ext: TableRelationExt, options: TableRelationOption) {
//         const projectInfo = options.projectInfo;
//         const tableClassNamePrefix = options.tableClassNamePrefix;
//         const tableRelationClassNamePrefix = options.tableRelationClassNamePrefix;
//         const autoSourceBasePath = options.autoSourceBasePath;
//         const autoEjsBasePath = options.autoEjsBasePath;
//         const baseDependence = options.baseDependence;
//         const autoXmlBasePath = options.autoXmlBasePath;
//         const autoSourceApiBasePath = options.autoSourceApiBasePath;
//         const autoEjsApiBasePath = options.autoEjsApiBasePath;
//         const associationModels = ext.associationModels;
//         const fn = {
//             getPrimaryKey: (className: any) => FN.getPrimaryKey(associationModels, className),
//             getTable: (className: any) => FN.getTable(associationModels, className),
//             getField: (className: any, propertyName: any) => FN.getField(associationModels, className, propertyName),
//             checkTranslateField: (columnConfig: ColumnConfig_6_0) => FN.checkTranslateField(associationModels, columnConfig),
//             getFieldById: (tableId: any, fieldId: any) => FN.getFieldById(associationModels, tableId, fieldId),
//             getTableById: (id: any) => FN.getTableById(associationModels, id),
//             distinct: FN.distinct,
//             distinctVO: FN.distinctVO,
//             distinctForm: FN.distinctForm,
//             getLogicField: FN.getLogicField,
//         }
//         const table = ext.table;
//
//         let auditorFields: string[] = [];
//         // if (table.masterFields != null && fieldSysList.length > 0) {
//         //     for (const item of fieldSysList) {
//         //         if (item.dataDomainId === 'USER_ID') {
//         //             auditorFields.push(item.propertyName)
//         //         }
//         //     }
//         // }
//
//
//         // 获取主键类型
//         let masterPrimaryKeyField = ext.masterPrimaryKeyField;
//         let masterPrimaryKeyGenerationType = ext.masterPrimaryKeyGenerationType;
//         let idType = masterPrimaryKeyField.propertyType;
//         let tableRelationClassName = tableRelation.base.className;
//         let className = util.capFirst(tableRelationClassNamePrefix) + tableRelation.base.className;
//         let masterClassName = tableRelation.base.masterClassName;
//         const masterTableInfo = fn.getTable(masterClassName)
//
//         // 是否生成basic的controller
//         let skipControllers: string[] = [];
//         if (masterTableInfo.table.extendJson && masterTableInfo.table.extendJson.skipControllers) {
//             skipControllers = masterTableInfo.table.extendJson.skipControllers;
//         }
//
//         const LIST_RELATION_TYPE = ['LIST_REF', 'REF_REF'];
//         // 查询主从表流程字段
//
//         // 屏蔽主从表流程
//         // let workFlow = this.fn.getBizField(masterClassName, "FLOW_STATUS");
//         let workFlow = false;
//
//         let basePackage = projectInfo.basePackage + ".auto.web.master";
//
//         // controller
//         let tableRelationControllerImports: string[] = [];
//         if (workFlow) {
//             tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}StartMasterFlowForm;`);
//         }
//         if (projectInfo.templateCode === 'server-runtime') {
//             tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}ProcessStartForm;`);
//             tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}ProcessTaskHandleForm;`);
//             tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ProcessStartVO;`);
//             tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ProcessTasksVO;`);
//             tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ProcessChartVO;`);
//             tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ProcessStatusVO;`);
//             tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ProcessPermsVO;`);
//             tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ProcessPermsQuery;`);
//         }
//         tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.service.master.${className}Service;`);
//         tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveForm;`);
//         tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}UpdateForm;`);
//         tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveBatchForm;`);
//         tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}UpdateBatchForm;`);
//         tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveOrUpdateForm;`);
//         tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}DeleteByParamQuery;`);
//         tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}PageListQuery;`);
//         tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ListOneQuery;`);
//         tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ListQuery;`);
//         tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ExportQuery;`);
//         tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ListCountQuery;`);
//         tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}FindByIdsVO;`);
//         tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}FindByIdVO;`);
//         tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListVO;`);
//         tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListOneVO;`);
//         tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}PageListVO;`);
//         tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${util.capFirst(tableRelation.base.masterClassName)}ExportVO;`);
//         tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${util.capFirst(tableRelation.base.masterClassName)}Form;`);
//         tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.service.basics.${util.capFirst(tableRelation.base.masterClassName)}Service;`);
//
//         tableRelation.children.forEach(children => {
//             const isOneToMany = LIST_RELATION_TYPE.includes(children.relationType);
//             if (isOneToMany) {
//                 tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.service.basics.${util.capFirst(children.slaveClassName)}Service;`);
//                 tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${util.capFirst(children.slaveClassName)}ExportVO;`);
//                 tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.${util.capFirst(children.slaveClassName)}Form;`);
//             }
//         });
//
//         // 字典refData
//         let dictRefData: DictRefData_6_0[] = [];
//         let dictFields = masterTableInfo.fields.filter(t => "DICT" == t.dataDomainId || "DICT_NUM" == t.dataDomainId).map(k => k.propertyName);
//         dictFields.forEach(field => {
//             const refData: DictRefData_6_0 = new DictRefData_6_0();
//             refData.fieldName = field;
//             refData.classType = "master";
//             dictRefData.push(refData);
//         });
//         tableRelation.children.forEach(child => {
//             const slaveTableInfo = fn.getTable(child.slaveClassName);
//             let slaveDictArr = slaveTableInfo.fields.filter(t => "DICT" == t.dataDomainId || "DICT_NUM" == t.dataDomainId).map(k => k.propertyName);
//             slaveDictArr.forEach(field => {
//                 const refData: DictRefData_6_0 = new DictRefData_6_0();
//                 refData.fieldName = field;
//                 refData.classType = "oneToMany";
//                 const isOneToMany = ['LIST_REF', 'REF_REF'].includes(child.relationType);
//                 if (isOneToMany) {
//                     refData.classType = "manyToOne";
//                 }
//                 dictRefData.push(refData);
//             });
//         });
//
//         // 主表引用refData
//         let refRefData: RefRefData_6_0[] = [];
//         let refFields = masterTableInfo.fields.filter(t => "REF" == t.dataDomainId);
//         refFields.forEach(field => {
//             const slaveTable = fn.getTableById(field.refModelId);
//             const slaveField = fn.getFieldById(field.refModelId, field.refModelColumnId);
//
//             // 主表多字段引用从表同一个字段
//             let existsDataArr: RefRefData_6_0[] = refRefData.filter(t => (slaveTable.table.className == t.modelName && slaveField.columnName == t.fieldName));
//             if (existsDataArr != null && existsDataArr.length > 0) {
//                 if (!existsDataArr[0].masterField.includes(field.propertyName)) {
//                     existsDataArr[0].masterField.push(field.propertyName);
//                 }
//                 return;
//             }
//
//             const refData: RefRefData_6_0 = new RefRefData_6_0();
//             refData.masterField = [];
//             refData.masterField.push(field.propertyName)
//             refData.modelName = util.capFirst(slaveTable.table.className);
//             refData.fieldName = slaveField.columnName;
//             refData.mapperName = util.uncapFirst(projectInfo.tableClassNamePrefix + slaveTable.table.className) + 'Mapper';
//             refData.logicEnabled = slaveTable.table.logicEnable;
//             refData.classType = "master";
//             refRefData.push(refData);
//         });
//
//         // 从表引用refData
//         tableRelation.children.forEach(child => {
//             const slaveTableInfo = fn.getTable(child.slaveClassName);
//             let slaveRefFields = slaveTableInfo.fields.filter(t => "REF" == t.dataDomainId);
//             slaveRefFields.forEach(field => {
//                 // 从表引用字段关联的表信息
//                 const refTable = fn.getTableById(field.refModelId);
//                 const refField = fn.getFieldById(field.refModelId, field.refModelColumnId);
//
//                 // 从表多字段引用同一个字段
//                 let existsDataArr: RefRefData_6_0[] = refRefData.filter(t => (refTable.table.className == t.modelName && refField.columnName == t.fieldName));
//                 if (existsDataArr != null && existsDataArr.length > 0) {
//                     if (!existsDataArr[0].masterField.includes(field.propertyName)) {
//                         existsDataArr[0].masterField.push(field.propertyName);
//                     }
//                     return;
//                 }
//
//                 const refData: RefRefData_6_0 = new RefRefData_6_0();
//                 refData.masterField = [];
//                 refData.masterField.push(field.propertyName)
//                 refData.modelName = util.capFirst(refTable.table.className);
//                 refData.fieldName = refField.columnName;
//                 refData.mapperName = util.uncapFirst(projectInfo.tableClassNamePrefix + refTable.table.className) + 'Mapper';
//                 refData.logicEnabled = refTable.table.logicEnable;
//                 refData.classType = "oneToMany";
//                 const isOneToMany = ['LIST_REF', 'REF_REF'].includes(child.relationType);
//                 if (isOneToMany) {
//                     refData.classType = "manyToOne";
//                 }
//                 refRefData.push(refData);
//             });
//         });
//
//         // 人员多选refData
//         let staffRefData: StaffRefData_6_0[] = [];
//         let staffFields = masterTableInfo.fields.filter(t => "USER_MULTIPLE_CHOICE" == t.dataDomainId || "STAFF_RADIO" == t.dataDomainId);
//         staffFields.forEach(field => {
//             const refData: StaffRefData_6_0 = new StaffRefData_6_0();
//             refData.fieldName = field.propertyName;
//             refData.classType = "master";
//             refData.isRadio = "STAFF_RADIO" == field.dataDomainId;
//             staffRefData.push(refData);
//         });
//
//         // 人员多选从表字段
//         tableRelation.children.forEach(child => {
//             const slaveTableInfo = fn.getTable(child.slaveClassName);
//             let slaveStaffFields = slaveTableInfo.fields.filter(t => "USER_MULTIPLE_CHOICE" == t.dataDomainId || "STAFF_RADIO" == t.dataDomainId);
//             slaveStaffFields.forEach(field => {
//                 const refData: StaffRefData_6_0 = new StaffRefData_6_0();
//                 refData.fieldName = field.propertyName;
//                 refData.isRadio = "STAFF_RADIO" == field.dataDomainId;
//                 refData.classType = "oneToMany";
//                 const isOneToMany = ['LIST_REF', 'REF_REF'].includes(child.relationType);
//                 if (isOneToMany) {
//                     refData.classType = "manyToOne";
//                 }
//                 staffRefData.push(refData);
//             });
//         });
//
//         // 部门多选refData
//         let deptRefData: DeptRefData_6_0[] = [];
//         let deptFields = masterTableInfo.fields.filter(t => "DEPT_MULTIPLE_CHOICE" == t.dataDomainId || "DEPT_RADIO" == t.dataDomainId || "orgBy" == t.propertyName);
//         deptFields.forEach(field => {
//             const refData: DeptRefData_6_0 = new DeptRefData_6_0();
//             refData.fieldName = field.propertyName;
//             refData.classType = "master";
//             refData.isRadio = "DEPT_RADIO" == field.dataDomainId || "orgBy" == field.propertyName;
//             deptRefData.push(refData);
//         });
//
//         // 部门多选从表字段
//         tableRelation.children.forEach(child => {
//             const slaveTableInfo = fn.getTable(child.slaveClassName);
//             let slaveDeptFields = slaveTableInfo.fields.filter(t => "DEPT_MULTIPLE_CHOICE" == t.dataDomainId || "DEPT_RADIO" == t.dataDomainId || "orgBy" == t.propertyName);
//             slaveDeptFields.forEach(field => {
//                 const refData: DeptRefData_6_0 = new DeptRefData_6_0();
//                 refData.fieldName = field.propertyName;
//                 refData.classType = "oneToMany";
//                 refData.isRadio = "DEPT_RADIO" == field.dataDomainId || "orgBy" == field.propertyName;
//                 const isOneToMany = ['LIST_REF', 'REF_REF'].includes(child.relationType);
//                 if (isOneToMany) {
//                     refData.classType = "manyToOne";
//                 }
//                 deptRefData.push(refData);
//             });
//         });
//
//         let enumFields = masterTableInfo.fields.filter(t => "ENUM" == t.dataDomainId).map(k => k.propertyName);
//         let enumRefData: EnumRefData_6_0[] = [];
//         const masterEnumRefData: EnumRefData_6_0 = new EnumRefData_6_0();
//         masterEnumRefData.classType = "master";
//         masterEnumRefData.className = util.capFirst(masterClassName);
//         masterEnumRefData.enumFields = enumFields;
//         enumRefData.push(masterEnumRefData);
//         tableRelation.children.forEach(children => {
//             const slaveTableInfo = fn.getTable(children.slaveClassName);
//             let slaveEnumFields = slaveTableInfo.fields.filter(t => "ENUM" == t.dataDomainId).map(k => k.propertyName);
//             const slaveEnumRefData: EnumRefData_6_0 = new EnumRefData_6_0();
//             slaveEnumRefData.classType = "oneToMany";
//             slaveEnumRefData.className = util.capFirst(children.slaveClassName);
//             slaveEnumRefData.enumFields = slaveEnumFields;
//             const isOneToMany = ['LIST_REF', 'REF_REF'].includes(children.relationType);
//             if (!isOneToMany) {
//                 slaveEnumRefData.classType = "manyToOne";
//             }
//             enumRefData.push(slaveEnumRefData);
//         });
//
//         await fs.writeFile(`${autoSourceBasePath}/web/master/${className}Controller.java`, await ejs.render(
//             await fs.getFtplEjs(`/${autoEjsBasePath}/web/master/Table_RelationController.ftpl.ejs`),
//             {
//                 table: table,
//                 tableRelation: tableRelation,
//                 projectInfo: projectInfo,
//                 className: className,
//                 idType: idType,
//                 workFlow: workFlow,
//                 baseDependence: baseDependence,
//                 basePackage: basePackage,
//                 skipControllers: skipControllers,
//                 tableRelationControllerImports: tableRelationControllerImports,
//                 util: util,
//                 enumRefData: enumRefData,
//                 auditorFields: auditorFields,
//                 dictRefData: dictRefData,
//                 refRefData: refRefData,
//                 staffRefData: staffRefData,
//                 deptRefData: deptRefData,
//                 fn: fn
//             }));
//
//         // service
//         basePackage = projectInfo.basePackage + ".auto.service.master";
//
//         let tableRelationServiceImports: string[] = [];
//         if (workFlow) {
//             tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}StartMasterFlowForm;`);
//         }
//         if (projectInfo.templateCode === 'server-runtime') {
//             tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}ProcessStartForm;`);
//             tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ProcessPermsQuery;`);
//             tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}ProcessTaskHandleForm;`);
//             tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ProcessStartVO;`);
//             tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ProcessTasksVO;`);
//             tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ProcessChartVO;`);
//             tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ProcessStatusVO;`);
//             tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ProcessPermsVO;`);
//         }
//         let newClassName = className.substring(0, className.length - 6)
//         tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.${masterClassName}PO;`);
//         tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.service.basics.${masterClassName}Service;`);
//         tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.dao.${newClassName}Mapper;`);
//         tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.basics.*;`);
//         tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.*;`);
//         tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveForm;`);
//         tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}UpdateForm;`);
//         tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveBatchForm;`);
//         tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}UpdateBatchForm;`);
//         tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveOrUpdateForm;`);
//         tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveOrUpdateForm.SlaveDeleteIds;`);
//         tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}DeleteByParamQuery;`);
//         tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}PageListQuery;`);
//         tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ListOneQuery;`);
//         tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ListQuery;`);
//         tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ListCountQuery;`);
//         tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}FindByIdsVO;`);
//         tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}FindByIdVO;`);
//         tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListVO;`);
//         tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListOneVO;`);
//         tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}PageListVO;`);
//         tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ExportQuery;`);
//         tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${util.capFirst(tableRelation.base.masterClassName)}ExportVO;`);
//
//         await fs.writeFile(`${autoSourceBasePath}/service/master/${className}Service.java`, await ejs.render(
//             await fs.getFtplEjs(`/${autoEjsBasePath}/service/master/Table_RelationService.ftpl.ejs`),
//             {
//                 tableRelation: tableRelation,
//                 projectInfo: projectInfo,
//                 className: className,
//                 workFlow: workFlow,
//                 idType: idType,
//                 baseDependence: baseDependence,
//                 basePackage: basePackage,
//                 tableRelationServiceImports: tableRelationServiceImports,
//                 util: util
//             }));
//
//         let tableRelationServiceRuleImports: string[] = [];
//         tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.dao.${newClassName}Mapper;`);
//         tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.rule.${className}QueryRule;`);
//         tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.${masterClassName}PO;`);
//         tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.*;`);
//
//         await fs.writeFile(`${autoSourceBasePath}/service/master/${className}ServiceRule.java`, await ejs.render(
//             await fs.getFtplEjs(`/${autoEjsBasePath}/service/master/Table_RelationServiceRule.ftpl.ejs`),
//             {
//                 tableRelation: tableRelation,
//                 projectInfo: projectInfo,
//                 className: className,
//                 idType: idType,
//                 baseDependence: baseDependence,
//                 basePackage: basePackage,
//                 tableRelationServiceRuleImports: tableRelationServiceRuleImports,
//                 util: util
//             }));
//
//         // serviceImpl
//         basePackage = projectInfo.basePackage + ".auto.service.master.impl";
//
//         tableRelationServiceImports.push('import cn.flydiy.cloud.plugin.flowcenter.constant.ProcessStatusEnum;');
//         tableRelationServiceImports.push('import cn.flydiy.cloud.plugin.flowcenter.feign.FlowCenterFeignClient;');
//         tableRelationServiceImports.push('import cn.flydiy.cloud.plugin.flowcenter.pojo.vo.ProcessHandlerParamsVo;');
//         tableRelationServiceImports.push('import cn.flydiy.cloud.plugin.flowcenter.pojo.vo.ProcessOperationVO;');
//         tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.util.DataCheckUtil;`);
//         tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.util.DataCheckUtil.Pair;`);
//         tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.util.${className}SearchUtil;`);
//         tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.util.MasterRefUtil;`);
//         tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.service.master.${className}Service;`);
//         tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.plugin.master.*;`);
//         tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.convert.master.*;`);
//
//         if (projectInfo.templateCode === 'server-runtime') {
//             tableRelationServiceImports.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.form.TaskHandleForm;`);
//             tableRelationServiceImports.push(`import cn.flydiy.cloud.plugin.process.engine.support.enums.TaskHandleActionEnum;`);
//             tableRelationServiceImports.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.query.TaskListQuery;`);
//             tableRelationServiceImports.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.dto.TaskListDTO;`);
//             tableRelationServiceImports.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.query.ProcessChartQuery;`);
//             tableRelationServiceImports.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.dto.ProcessChartDTO;`);
//             tableRelationServiceImports.push(`import cn.flydiy.cloud.common.io.PropertiesUtils;`);
//             tableRelationServiceImports.push(`import com.baomidou.mybatisplus.core.metadata.TableInfoHelper;`);
//             tableRelationServiceImports.push(`import cn.flydiy.cloud.plugin.process.engine.support.feign.ProcessEngineFeignClient;`);
//             tableRelationServiceImports.push(`import cn.flydiy.cloud.plugin.process.engine.support.enums.BusinessRefTypeEnum;`);
//             tableRelationServiceImports.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.query.ProcessStatusQuery;`);
//             tableRelationServiceImports.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.dto.ProcessStartedResultDTO;`);
//             tableRelationServiceImports.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.dto.ProcessStatusDTO;`);
//             tableRelationServiceImports.push(`import cn.flydiy.cloud.plugin.process.engine.support.pojo.form.ProcessStartForm;`);
//             tableRelationServiceImports.push(`import cn.flydiy.cloud.base.enums.StatusCodeEnum;`);
//             tableRelationServiceImports.push(`import cn.hutool.json.JSONUtil;`);
//             tableRelationServiceImports.push(`import cn.flydiy.cloud.base.response.ResponseInfo;`);
//             tableRelationServiceImports.push(`import org.springframework.transaction.interceptor.TransactionAspectSupport;`);
//             tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.util.${className}ProcessStructUtil;`);
//         }
//
//         let importName = null;
//         let childrens = tableRelation.children;
//         childrens.forEach(children => {
//             if (importName === children.slaveClassName) {
//                 return true;
//             }
//             tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.dao.${util.capFirst(tableClassNamePrefix + children.slaveClassName)}Mapper;`);
//             tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.${util.capFirst(children.slaveClassName)}PO;`);
//             tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.service.basics.${util.capFirst(children.slaveClassName)}Service;`);
//             importName = children.slaveClassName
//         });
//
//         if (projectInfo.templateCode === 'server-runtime') {
//             tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.extend.datascope.RuntimeDataSocpeFieldFilterUtil;`);
//         }
//
//         let enableStaffMulti = false;
//         let enableDeptMulti = false;
//         let hasAttachmentField = false;
//         // 设置子表人员多选&附件
//         childrens.forEach(child => {
//             let slaveMultiMeta: StaffDeptMulti_6_0[] = [];
//             let slaveAttachMeta: AttachmentField_6_0[] = [];
//             let slaveTableInfo = fn.getTable(child.slaveClassName);
//             slaveTableInfo.fields.forEach(field => {
//                 if (field.dataDomainId === 'USER_MULTIPLE_CHOICE') {
//                     let staffMulti = new StaffDeptMulti_6_0();
//                     staffMulti.tableName = slaveTableInfo.table.className + 'PO.TABLE_NAME';
//                     staffMulti.columnName = slaveTableInfo.table.className + 'PO.' + util.toUpperCase(field.columnName) + '_NAME';
//                     staffMulti.propertyName = util.toCamelCase(field.propertyName, false);
//                     staffMulti.varName = util.uncapFirst(slaveTableInfo.table.className) + util.capFirst(child.slavePropertyName) + util.toCamelCase(field.columnName, true) + 'Staff';
//                     staffMulti.type = 'USER_MULTIPLE_CHOICE';
//                     staffMulti.multiMapper = 'multiUserRefMapper';
//                     staffMulti.poName = 'MultiUserRefPO';
//                     staffMulti.multiField = "userId";
//                     slaveMultiMeta.push(staffMulti);
//                     enableStaffMulti = true;
//                 } else if (field.dataDomainId === 'DEPT_MULTIPLE_CHOICE') {
//                     let deptMulti = new StaffDeptMulti_6_0();
//                     deptMulti.tableName = slaveTableInfo.table.className + 'PO.TABLE_NAME';
//                     deptMulti.columnName = slaveTableInfo.table.className + 'PO.' + util.toUpperCase(field.columnName) + '_NAME';
//                     deptMulti.propertyName = util.toCamelCase(field.propertyName, false);
//                     deptMulti.varName = util.uncapFirst(slaveTableInfo.table.className) + util.capFirst(child.slavePropertyName) + util.toCamelCase(field.columnName, true) + 'Dept';
//                     deptMulti.type = 'DEPT_MULTIPLE_CHOICE';
//                     deptMulti.multiMapper = 'multiDeptRefMapper';
//                     deptMulti.poName = 'MultiDeptRefPO';
//                     deptMulti.multiField = "deptId";
//                     slaveMultiMeta.push(deptMulti);
//                     enableDeptMulti = true;
//                 } else if (field.dataDomainId === 'FILE_ATTACHMENT') {
//                     let attach = new AttachmentField_6_0();
//                     attach.tableName = slaveTableInfo.table.className + 'PO.TABLE_NAME';
//                     attach.columnName = slaveTableInfo.table.className + 'PO.' + util.toUpperCase(field.columnName) + '_NAME';
//                     attach.propertyName = util.toCamelCase(field.propertyName, false);
//                     attach.varName = util.uncapFirst(slaveTableInfo.table.className) + util.capFirst(child.slavePropertyName) + util.toCamelCase(field.columnName, true) + 'Attach';
//                     attach.attachMapper = 'multiFileRefMapper';
//                     attach.poName = 'MultiFileRefPO';
//                     attach.attachField = "fileId";
//                     slaveAttachMeta.push(attach);
//                     hasAttachmentField = true;
//                 }
//             });
//             child.multiMeta = slaveMultiMeta;
//             child.attachMeta = slaveAttachMeta;
//         });
//
//         // 设置主表人员多选信息
//         let multiMeta: StaffDeptMulti_6_0[] = [];
//         let attachMeta: AttachmentField_6_0[] = [];
//         table.fields.forEach(field => {
//             if (field.dataDomainId === 'USER_MULTIPLE_CHOICE') {
//                 let staffMulti = new StaffDeptMulti_6_0();
//                 staffMulti.tableName = table.table.className + 'PO.TABLE_NAME';
//                 staffMulti.columnName = table.table.className + 'PO.' + util.toUpperCase(field.columnName) + '_NAME';
//                 staffMulti.propertyName = util.toCamelCase(field.propertyName, false);
//                 staffMulti.varName = util.toCamelCase(field.columnName, false) + 'Staff';
//                 staffMulti.type = 'USER_MULTIPLE_CHOICE';
//                 staffMulti.multiMapper = 'multiUserRefMapper';
//                 staffMulti.poName = 'MultiUserRefPO';
//                 staffMulti.multiField = "userId";
//                 multiMeta.push(staffMulti);
//                 enableStaffMulti = true;
//             } else if (field.dataDomainId === 'DEPT_MULTIPLE_CHOICE') {
//                 let deptMulti = new StaffDeptMulti_6_0();
//                 deptMulti.tableName = table.table.className + 'PO.TABLE_NAME';
//                 deptMulti.columnName = table.table.className + 'PO.' + util.toUpperCase(field.columnName) + '_NAME';
//                 deptMulti.propertyName = util.toCamelCase(field.propertyName, false);
//                 deptMulti.varName = util.toCamelCase(field.columnName, false) + 'Dept';
//                 deptMulti.type = 'DEPT_MULTIPLE_CHOICE';
//                 deptMulti.multiMapper = 'multiDeptRefMapper';
//                 deptMulti.poName = 'MultiDeptRefPO';
//                 deptMulti.multiField = "deptId";
//                 multiMeta.push(deptMulti);
//                 enableDeptMulti = true;
//             } else if (field.dataDomainId === 'FILE_ATTACHMENT') {
//                 let attach = new AttachmentField_6_0();
//                 attach.tableName = table.table.className + 'PO.TABLE_NAME';
//                 attach.columnName = table.table.className + 'PO.' + util.toUpperCase(field.columnName) + '_NAME';
//                 attach.propertyName = util.toCamelCase(field.propertyName, false);
//                 attach.varName = util.toCamelCase(field.columnName, false) + 'Attach';
//                 attach.attachMapper = 'multiFileRefMapper';
//                 attach.poName = 'MultiFileRefPO';
//                 attach.attachField = "fileId";
//                 attachMeta.push(attach);
//                 hasAttachmentField = true;
//             }
//         })
//         if (enableStaffMulti) {
//             tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.dao.MultiUserRefMapper;`);
//             tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.MultiUserRefPO;`);
//         }
//         if (enableDeptMulti) {
//             tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.dao.MultiDeptRefMapper;`);
//             tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.MultiDeptRefPO;`);
//         }
//         if (hasAttachmentField) {
//             tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.dao.MultiFileRefMapper;`);
//             tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.MultiFileRefPO;`);
//             tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.AttachmentFieldInfo;`);
//             tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.convert.system.AttachmentFieldInfoConvert;`);
//         }
//
//         await fs.writeFile(`${autoSourceBasePath}/service/master/impl/${className}ServiceImpl.java`, await ejs.render(
//             await fs.getFtplEjs(`/${autoEjsBasePath}/service/master/impl/Table_RelationServiceImpl.ftpl.ejs`),
//             {
//                 tableRelation: tableRelation,
//                 projectInfo: projectInfo,
//                 className: className,
//                 workFlow: workFlow,
//                 idType: idType,
//                 masterPrimaryKeyGenerationType: masterPrimaryKeyGenerationType,
//                 baseDependence: baseDependence,
//                 basePackage: basePackage,
//                 tableRelationServiceImports: tableRelationServiceImports,
//                 multiMeta: multiMeta,
//                 enableStaffMulti: enableStaffMulti,
//                 enableDeptMulti: enableDeptMulti,
//                 attachMeta: attachMeta,
//                 hasAttachmentField: hasAttachmentField,
//                 util: util,
//                 fn: fn,
//                 tableClassNamePrefix: tableClassNamePrefix,
//                 tableRelationClassNamePrefix: tableRelationClassNamePrefix
//             }));
//
//         tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.util.MasterRefUtil;`);
//         tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.util.${className}SearchUtil;`);
//         tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.service.master.${className}ServiceRule;`);
//         tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.plugin.master.*;`);
//         tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.convert.master.*;`);
//         tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.*;`);
//
//         importName = null;
//         childrens = tableRelation.children;
//         childrens.forEach(children => {
//             if (importName === children.slaveClassName) {
//                 return true;
//             }
//             tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.dao.${util.capFirst(tableClassNamePrefix + children.slaveClassName)}Mapper;`);
//             tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.service.basics.${util.capFirst(tableClassNamePrefix + children.slaveClassName)}Service;`);
//             tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.${util.capFirst(children.slaveClassName)}PO;`);
//             importName = children.slaveClassName
//         });
//         if (enableStaffMulti) {
//             tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.dao.MultiUserRefMapper;`);
//             tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.MultiUserRefPO;`);
//         }
//         if (enableDeptMulti) {
//             tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.dao.MultiDeptRefMapper;`);
//             tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.MultiDeptRefPO;`);
//         }
//         if (hasAttachmentField) {
//             tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.dao.MultiFileRefMapper;`);
//             tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.MultiFileRefPO;`);
//         }
//         tableRelationServiceRuleImports.push(`import cn.hutool.core.util.ObjectUtil;`);
//         tableRelationServiceRuleImports.push(`import cn.hutool.core.util.StrUtil;`);
//         tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.${util.capFirst(tableClassNamePrefix + masterClassName)}QueryRule;`);
//
//         const child = tableRelation.children;
//         if (child != null && child.length > 0) {
//             child.forEach(child => {
//                 tableRelationServiceRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.${util.capFirst(tableClassNamePrefix + child.slaveClassName)}QueryRule;`);
//             })
//         }
//
//         await fs.writeFile(`${autoSourceBasePath}/service/master/impl/${className}ServiceRuleImpl.java`, await ejs.render(
//             await fs.getFtplEjs(`/${autoEjsBasePath}/service/master/impl/Table_RelationServiceRuleImpl.ftpl.ejs`),
//             {
//                 tableRelation: tableRelation,
//                 projectInfo: projectInfo,
//                 className: className,
//                 idType: idType,
//                 baseDependence: baseDependence,
//                 basePackage: basePackage,
//                 tableRelationServiceRuleImports: tableRelationServiceRuleImports,
//                 multiMeta: multiMeta,
//                 enableStaffMulti: enableStaffMulti,
//                 enableDeptMulti: enableDeptMulti,
//                 hasAttachmentField: hasAttachmentField,
//                 attachMeta: attachMeta,
//                 util: util,
//                 fn: fn,
//                 tableClassNamePrefix: tableClassNamePrefix,
//                 tableRelationClassNamePrefix: tableRelationClassNamePrefix
//             }));
//
//         // plugin
//         basePackage = projectInfo.basePackage + ".auto.plugin.master";
//
//         let tableRelationPluginImports: string[] = [];
//         if (workFlow) {
//             tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}StartMasterFlowForm;`);
//         }
//         tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.plugin.basics.${tableClassNamePrefix + masterClassName}Plugin;`);
//         tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveForm;`);
//         tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}UpdateForm;`);
//         tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveBatchForm;`);
//         tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}UpdateBatchForm;`);
//         tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveOrUpdateForm;`);
//         tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}DeleteByParamQuery;`);
//         tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}PageListQuery;`);
//         tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ListOneQuery;`);
//         tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ListQuery;`);
//         tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ListCountQuery;`);
//         tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}FindByIdsVO;`);
//         tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}FindByIdVO;`);
//         tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListVO;`);
//         tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListOneVO;`);
//         tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}PageListVO;`);
//         tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.rule.${className}QueryRule;`);
//         tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ExportQuery;`);
//         tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${util.capFirst(tableRelation.base.masterClassName)}ExportVO;`);
//
//
//         if (projectInfo.templateCode === 'server-runtime') {
//             tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}ProcessStartForm;`);
//             tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}ProcessTaskHandleForm;`);
//         }
//
//         await fs.writeFile(`${autoSourceBasePath}/plugin/master/${className}Plugin.java`, await ejs.render(
//             await fs.getFtplEjs(`/${autoEjsBasePath}/plugin/master/Table_RelationPlugin.ftpl.ejs`),
//             {
//                 tableRelation: tableRelation,
//                 projectInfo: projectInfo,
//                 className: className,
//                 idType: idType,
//                 workFlow: workFlow,
//                 baseDependence: baseDependence,
//                 basePackage: basePackage,
//                 tableRelationPluginImports: tableRelationPluginImports,
//                 masterClassName: masterClassName,
//                 util: util,
//                 tableClassNamePrefix: tableClassNamePrefix,
//                 tableRelationClassNamePrefix: tableRelationClassNamePrefix
//             }));
//
//         // convert
//         basePackage = projectInfo.basePackage + ".auto.convert.master";
//
//         let tableRelationConvertImports: string[] = [];
//         tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.*;`);
//         tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.*;`);
//         tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.*;`);
//         tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.rule.*;`);
//         tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.*;`);
//         tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveForm;`);
//         tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.FindSequenceQueryRule;`);
//         tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.util.SequenceRuleUtil;`);
//
//         tableRelation.children.forEach(children => {
//             if (children.relationType == 'LIST_REF' || children.relationType == 'REF_REF') {
//                 tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveForm.${className}Save${util.capFirst(children.slaveClassName)}Form;`);
//             }
//         })
//
//         tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}UpdateForm;`);
//         tableRelation.children.forEach(children => {
//             if (children.relationType == 'LIST_REF' || children.relationType == 'REF_REF') {
//                 tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}UpdateForm.${className}Update${util.capFirst(children.slaveClassName)}Form;`);
//             }
//         })
//
//         tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveBatchForm;`);
//         tableRelation.children.forEach(children => {
//             if (children.relationType == 'LIST_REF' || children.relationType == 'REF_REF') {
//                 tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveBatchForm.${className}SaveBatch${util.capFirst(children.slaveClassName)}Form;`);
//             }
//         })
//
//         tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}UpdateBatchForm;`);
//         tableRelation.children.forEach(children => {
//             if (children.relationType == 'LIST_REF' || children.relationType == 'REF_REF') {
//                 tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}UpdateBatchForm.${className}UpdateBatch${util.capFirst(children.slaveClassName)}Form;`);
//             }
//         })
//
//         tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveOrUpdateForm;`);
//         tableRelation.children.forEach(children => {
//             if (children.relationType == 'LIST_REF' || children.relationType == 'REF_REF') {
//                 tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveOrUpdateForm.${className}SaveOrUpdate${util.capFirst(children.slaveClassName)}Form;`);
//             }
//         })
//
//         if (workFlow) {
//             tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}StartMasterFlowForm;`);
//             tableRelation.children.forEach(children => {
//                 if (children.relationType == 'LIST_REF' || children.relationType == 'REF_REF') {
//                     tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}StartMasterFlowForm.${className}StartMasterFlow${util.capFirst(children.slaveClassName)}Form;`);
//                 }
//             })
//         }
//
//         tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}FindByIdsVO;`);
//         tableRelation.children.forEach(children => {
//             tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}FindByIdsVO.${className}FindByIds${util.capFirst(children.slaveClassName)}VO;`);
//         })
//
//         tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}FindByIdVO;`);
//         tableRelation.children.forEach(children => {
//             tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}FindByIdVO.${className}FindById${util.capFirst(children.slaveClassName)}VO;`);
//         })
//
//         tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListVO;`);
//         tableRelation.children.forEach(children => {
//             tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListVO.${className}List${util.capFirst(children.slaveClassName)}VO;`);
//         })
//
//         tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListOneVO;`);
//         tableRelation.children.forEach(children => {
//             tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListOneVO.${className}ListOne${util.capFirst(children.slaveClassName)}VO;`);
//         })
//
//         tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}PageListVO;`);
//         tableRelation.children.forEach(children => {
//             tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}PageListVO.${className}PageList${util.capFirst(children.slaveClassName)}VO;`);
//         })
//
//         tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.util.ObjectIsNotNullUtil;`);
//
//         if (projectInfo.templateCode === 'server-runtime') {
//             tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}ProcessStartForm;`);
//             tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}ProcessTaskHandleForm;`);
//             tableRelation.children.forEach(children => {
//                 if (children.relationType == 'LIST_REF' || children.relationType == 'REF_REF') {
//                     tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}ProcessStartForm.${className}ProcessStart${util.capFirst(children.slaveClassName)}Form;`);
//                     tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}ProcessTaskHandleForm.${className}ProcessTaskHandle${util.capFirst(children.slaveClassName)}Form;`);
//                 }
//             })
//         }
//
//         tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.basics.${util.capFirst(tableRelation.base.masterClassName)}ExportVO;`);
//
//         await fs.writeFile(`${autoSourceBasePath}/convert/master/${className}Convert.java`, await ejs.render(
//             await fs.getFtplEjs(`/${autoEjsBasePath}/convert/master/Table_RelationConvert.ftpl.ejs`),
//             {
//                 tableRelation: tableRelation,
//                 projectInfo: projectInfo,
//                 className: className,
//                 idType: idType,
//                 workFlow: workFlow,
//                 baseDependence: baseDependence,
//                 basePackage: basePackage,
//                 tableRelationConvertImports: tableRelationConvertImports,
//                 util: util,
//                 fn: fn,
//                 tableClassNamePrefix: tableClassNamePrefix,
//                 tableRelationClassNamePrefix: tableRelationClassNamePrefix
//             }));
//
//         // util
//         basePackage = projectInfo.basePackage + ".auto.util";
//
//         let tableRelationUtilImports: string[] = [];
//         tableRelationUtilImports.push(`import ${projectInfo.basePackage}.auto.enums.SearchTypeEnum;`);
//         tableRelationUtilImports.push(`import ${basePackage}.ObjectIsNotNullUtil;`);
//
//         tableRelationUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.rule.${util.capFirst(tableRelationClassNamePrefix + masterClassName)}MasterQueryRule;`);
//         tableRelationUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}Query;`);
//         tableRelationUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.${util.capFirst(masterClassName)}PO;`);
//         tableRelationUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.${util.capFirst(tableClassNamePrefix + masterClassName)}QueryRule;`);
//
//         const children = tableRelation.children;
//         if (children != null && children.length > 0) {
//             children.forEach(child => {
//                 tableRelationUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.${util.capFirst(child.slaveClassName)}PO;`);
//                 tableRelationUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.${util.capFirst(tableClassNamePrefix + child.slaveClassName)}QueryRule;`);
//                 tableRelationUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}Query.${util.capFirst(className)}${util.capFirst(child.slaveClassName)}Query;`);
//             })
//         }
//
//         let utilClassName = className + 'SearchUtil';
//         await fs.writeFile(`${autoSourceBasePath}/util/${utilClassName}.java`, await ejs.render(
//             await fs.getFtplEjs(`/${autoEjsBasePath}/util/Table_RelationSearchUtil.ftpl.ejs`),
//             {
//                 tableRelation: tableRelation,
//                 projectInfo: projectInfo,
//                 utilClassName: utilClassName,
//                 className: className,
//                 idType: idType,
//                 baseDependence: baseDependence,
//                 basePackage: basePackage,
//                 tableRelationUtilImports: tableRelationUtilImports,
//                 util: util,
//                 fn: fn,
//                 tableClassNamePrefix: tableClassNamePrefix,
//                 tableRelationClassNamePrefix: tableRelationClassNamePrefix
//             }));
//
//         if (projectInfo.templateCode === 'server-runtime') {
//             let processStructUtilClassName = className + 'ProcessStructUtil';
//             await fs.writeFile(`${autoSourceBasePath}/util/${processStructUtilClassName}.java`,
//                 await ejs.render(
//                     await fs.getFtplEjs(`/${autoEjsBasePath}/util/Table_RelationProcessStructUtil.ftpl.ejs`),
//                     {
//                         tableRelation: tableRelation,
//                         projectInfo: projectInfo,
//                         className: processStructUtilClassName,
//                         idType: idType,
//                         masterPrimaryKeyField: masterPrimaryKeyField,
//                         baseDependence: baseDependence,
//                         basePackage: basePackage,
//                         util: util,
//                         fn: fn,
//                         tableClassNamePrefix: tableClassNamePrefix,
//                         tableRelationClassNamePrefix: tableRelationClassNamePrefix,
//                     }));
//         }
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
//         //         tableRelation: tableRelation,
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
//                 tableRelation: tableRelation,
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
// //---------------------------------------------------------pojo-----------------------------------------------------------------------------
//
//         // form
//         basePackage = projectInfo.basePackage + ".auto.pojo.form.master";
//         let pojoCommonImports: string[] = [];
//         pojoCommonImports.push(`import ${projectInfo.basePackage}.auto.enums.*;`);
//         pojoCommonImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.AttachmentFieldInfo;`);
//
//         let saveClassName = className + 'Save';
//         let saveTableRelationClassName = tableRelationClassName + 'Save';
//         await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/master/${saveClassName}Form.java`,
//             await ejs.render(
//                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/master/Table_RelationForm.ftpl.ejs`),
//                 {
//                     tableRelation: tableRelation,
//                     projectInfo: projectInfo,
//                     className: saveClassName,
//                     idType: idType,
//                     masterPrimaryKeyField: masterPrimaryKeyField,
//                     baseDependence: baseDependence,
//                     basePackage: basePackage,
//                     pojoCommonImports: pojoCommonImports,
//                     util: util,
//                     fn: fn,
//                     tableClassNamePrefix: tableClassNamePrefix,
//                     tableRelationClassNamePrefix: tableRelationClassNamePrefix,
//                     tableRelationClassName: saveTableRelationClassName
//                 }));
//
//         let updateClassName = className + 'Update';
//         let updateTableRelationClassName = tableRelationClassName + 'Update';
//         await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/master/${updateClassName}Form.java`,
//             await ejs.render(
//                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/master/Table_RelationForm.ftpl.ejs`),
//                 {
//                     tableRelation: tableRelation,
//                     projectInfo: projectInfo,
//                     className: updateClassName,
//                     idType: idType,
//                     masterPrimaryKeyField: masterPrimaryKeyField,
//                     baseDependence: baseDependence,
//                     basePackage: basePackage,
//                     pojoCommonImports: pojoCommonImports,
//                     util: util,
//                     fn: fn,
//                     tableClassNamePrefix: tableClassNamePrefix,
//                     tableRelationClassNamePrefix: tableRelationClassNamePrefix,
//                     tableRelationClassName: updateTableRelationClassName
//                 }));
//
//         let saveBatchClassName = className + 'SaveBatch';
//         let saveBatchTableRelationClassName = tableRelationClassName + 'SaveBatch';
//         await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/master/${saveBatchClassName}Form.java`,
//             await ejs.render(
//                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/master/Table_RelationForm.ftpl.ejs`),
//                 {
//                     tableRelation: tableRelation,
//                     projectInfo: projectInfo,
//                     className: saveBatchClassName,
//                     idType: idType,
//                     masterPrimaryKeyField: masterPrimaryKeyField,
//                     baseDependence: baseDependence,
//                     basePackage: basePackage,
//                     pojoCommonImports: pojoCommonImports,
//                     util: util,
//                     fn: fn,
//                     tableClassNamePrefix: tableClassNamePrefix,
//                     tableRelationClassNamePrefix: tableRelationClassNamePrefix,
//                     tableRelationClassName: saveBatchTableRelationClassName
//                 }));
//
//         let updateBatchClassName = className + 'UpdateBatch';
//         let updateBatchTableRelationClassName = tableRelationClassName + 'UpdateBatch';
//         await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/master/${updateBatchClassName}Form.java`,
//             await ejs.render(
//                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/master/Table_RelationForm.ftpl.ejs`),
//                 {
//                     tableRelation: tableRelation,
//                     projectInfo: projectInfo,
//                     className: updateBatchClassName,
//                     idType: idType,
//                     masterPrimaryKeyField: masterPrimaryKeyField,
//                     baseDependence: baseDependence,
//                     basePackage: basePackage,
//                     pojoCommonImports: pojoCommonImports,
//                     util: util,
//                     fn: fn,
//                     tableClassNamePrefix: tableClassNamePrefix,
//                     tableRelationClassNamePrefix: tableRelationClassNamePrefix,
//                     tableRelationClassName: updateBatchTableRelationClassName
//                 }));
//
//         let saveOrUpdateClassName = className + 'SaveOrUpdate';
//         let saveOrUpdateTableRelationClassName = tableRelationClassName + 'SaveOrUpdate';
//         await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/master/${saveOrUpdateClassName}Form.java`,
//             await ejs.render(
//                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/master/Table_RelationForm.ftpl.ejs`),
//                 {
//                     tableRelation: tableRelation,
//                     projectInfo: projectInfo,
//                     className: saveOrUpdateClassName,
//                     idType: idType,
//                     masterPrimaryKeyField: masterPrimaryKeyField,
//                     baseDependence: baseDependence,
//                     basePackage: basePackage,
//                     pojoCommonImports: pojoCommonImports,
//                     util: util,
//                     fn: fn,
//                     tableClassNamePrefix: tableClassNamePrefix,
//                     tableRelationClassNamePrefix: tableRelationClassNamePrefix,
//                     tableRelationClassName: saveOrUpdateTableRelationClassName
//                 }));
//
//         if (workFlow) {
//             let startFlowClassName = className + 'StartMasterFlow';
//             let startFlowTableRelationClassName = tableRelationClassName + 'StartMaster'
//             await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/master/${startFlowClassName}Form.java`,
//                 await ejs.render(
//                     await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/master/Table_RelationForm.ftpl.ejs`),
//                     {
//                         tableRelation: tableRelation,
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
//
//         if (projectInfo.templateCode === 'server-runtime') {
//
//             let processTaskHandleClassName = className + 'ProcessTaskHandle';
//             let processTaskHandleRelationClassName = tableRelationClassName + 'ProcessTaskHandle';
//             await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/master/${processTaskHandleClassName}Form.java`,
//                 await ejs.render(
//                     await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/master/Process_Task_Handle_Table_RelationForm.ftpl.ejs`),
//                     {
//                         tableRelation: tableRelation,
//                         projectInfo: projectInfo,
//                         className: processTaskHandleClassName,
//                         idType: idType,
//                         masterPrimaryKeyField: masterPrimaryKeyField,
//                         baseDependence: baseDependence,
//                         basePackage: basePackage,
//                         pojoCommonImports: pojoCommonImports,
//                         util: util,
//                         fn: fn,
//                         tableClassNamePrefix: tableClassNamePrefix,
//                         tableRelationClassNamePrefix: tableRelationClassNamePrefix,
//                         tableRelationClassName: processTaskHandleRelationClassName
//                     }));
//
//             let startProcessClassName = className + 'ProcessStart';
//             let startProcessRelationClassName = tableRelationClassName + 'ProcessStart';
//             await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/master/${startProcessClassName}Form.java`,
//                 await ejs.render(
//                     await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/master/Start_Process_Table_RelationForm.ftpl.ejs`),
//                     {
//                         tableRelation: tableRelation,
//                         projectInfo: projectInfo,
//                         className: startProcessClassName,
//                         idType: idType,
//                         masterPrimaryKeyField: masterPrimaryKeyField,
//                         baseDependence: baseDependence,
//                         basePackage: basePackage,
//                         pojoCommonImports: pojoCommonImports,
//                         util: util,
//                         fn: fn,
//                         tableClassNamePrefix: tableClassNamePrefix,
//                         tableRelationClassNamePrefix: tableRelationClassNamePrefix,
//                         tableRelationClassName: startProcessRelationClassName
//                     }));
//         }
//
//         // query
//         basePackage = projectInfo.basePackage + ".auto.pojo.query.master";
//
//         let relationQueryImports: string[] = [];
//         relationQueryImports.push(`import ${projectInfo.basePackage}.auto.enums.*;`);
//         relationQueryImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.AttachmentFieldInfo;`);
//         let masterQueryName = className;
//         await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/master/${masterQueryName}Query.java`,
//             await ejs.render(
//                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/master/Table_RelationQuery.ftpl.ejs`),
//                 {
//                     tableRelation: tableRelation,
//                     projectInfo: projectInfo,
//                     className: masterQueryName,
//                     idType: idType,
//                     masterPrimaryKeyField: masterPrimaryKeyField,
//                     baseDependence: baseDependence,
//                     basePackage: basePackage,
//                     relationQueryImports: relationQueryImports,
//                     util: util,
//                     fn: fn,
//                     tableClassNamePrefix: tableClassNamePrefix,
//                     tableRelationClassNamePrefix: tableRelationClassNamePrefix
//                 }));
//
//         let apiQueryImports: string[] = [];
//         apiQueryImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${masterQueryName}Query;`);
//
//         let deleteByParamClassName = className + 'DeleteByParam';
//         await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/master/${deleteByParamClassName}Query.java`,
//             await ejs.render(
//                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/master/Table_RelationApiTypeQuery.ftpl.ejs`),
//                 {
//                     tableRelation: tableRelation,
//                     projectInfo: projectInfo,
//                     className: deleteByParamClassName,
//                     masterQueryName: masterQueryName,
//                     idType: idType,
//                     masterPrimaryKeyField: masterPrimaryKeyField,
//                     baseDependence: baseDependence,
//                     basePackage: basePackage,
//                     apiQueryImports: apiQueryImports,
//                     util: util,
//                     fn: fn,
//                     tableClassNamePrefix: tableClassNamePrefix,
//                     tableRelationClassNamePrefix: tableRelationClassNamePrefix
//                 }));
//
//         let exportClassName = className + 'Export';
//         await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/master/${exportClassName}Query.java`,
//             await ejs.render(
//                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/master/Table_RelationApiTypeQuery.ftpl.ejs`),
//                 {
//                     tableRelation: tableRelation,
//                     projectInfo: projectInfo,
//                     className: exportClassName,
//                     masterQueryName: masterQueryName,
//                     idType: idType,
//                     masterPrimaryKeyField: masterPrimaryKeyField,
//                     baseDependence: baseDependence,
//                     basePackage: basePackage,
//                     apiQueryImports: apiQueryImports,
//                     util: util,
//                     fn: fn,
//                     tableClassNamePrefix: tableClassNamePrefix,
//                     tableRelationClassNamePrefix: tableRelationClassNamePrefix
//                 }));
//
//         let pageListClassName = className + 'PageList';
//         await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/master/${pageListClassName}Query.java`,
//             await ejs.render(
//                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/master/Table_RelationApiTypeQuery.ftpl.ejs`),
//                 {
//                     tableRelation: tableRelation,
//                     projectInfo: projectInfo,
//                     className: pageListClassName,
//                     masterQueryName: masterQueryName,
//                     idType: idType,
//                     masterPrimaryKeyField: masterPrimaryKeyField,
//                     baseDependence: baseDependence,
//                     basePackage: basePackage,
//                     apiQueryImports: apiQueryImports,
//                     util: util,
//                     fn: fn,
//                     tableClassNamePrefix: tableClassNamePrefix,
//                     tableRelationClassNamePrefix: tableRelationClassNamePrefix
//                 }));
//
//         let listOneClassName = className + 'ListOne';
//         await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/master/${listOneClassName}Query.java`,
//             await ejs.render(
//                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/master/Table_RelationApiTypeQuery.ftpl.ejs`),
//                 {
//                     tableRelation: tableRelation,
//                     projectInfo: projectInfo,
//                     className: listOneClassName,
//                     masterQueryName: masterQueryName,
//                     idType: idType,
//                     masterPrimaryKeyField: masterPrimaryKeyField,
//                     baseDependence: baseDependence,
//                     basePackage: basePackage,
//                     apiQueryImports: apiQueryImports,
//                     util: util,
//                     fn: fn,
//                     tableClassNamePrefix: tableClassNamePrefix,
//                     tableRelationClassNamePrefix: tableRelationClassNamePrefix
//                 }));
//
//         let listClassName = className + 'List';
//         await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/master/${listClassName}Query.java`,
//             await ejs.render(
//                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/master/Table_RelationApiTypeQuery.ftpl.ejs`),
//                 {
//                     tableRelation: tableRelation,
//                     projectInfo: projectInfo,
//                     className: listClassName,
//                     masterQueryName: masterQueryName,
//                     idType: idType,
//                     masterPrimaryKeyField: masterPrimaryKeyField,
//                     baseDependence: baseDependence,
//                     basePackage: basePackage,
//                     apiQueryImports: apiQueryImports,
//                     util: util,
//                     fn: fn,
//                     tableClassNamePrefix: tableClassNamePrefix,
//                     tableRelationClassNamePrefix: tableRelationClassNamePrefix
//                 }));
//
//         let listCountClassName = className + 'ListCount';
//         await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/master/${listCountClassName}Query.java`,
//             await ejs.render(
//                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/master/Table_RelationApiTypeQuery.ftpl.ejs`),
//                 {
//                     tableRelation: tableRelation,
//                     projectInfo: projectInfo,
//                     className: listCountClassName,
//                     masterQueryName: masterQueryName,
//                     idType: idType,
//                     masterPrimaryKeyField: masterPrimaryKeyField,
//                     baseDependence: baseDependence,
//                     basePackage: basePackage,
//                     apiQueryImports: apiQueryImports,
//                     util: util,
//                     fn: fn,
//                     tableClassNamePrefix: tableClassNamePrefix,
//                     tableRelationClassNamePrefix: tableRelationClassNamePrefix
//                 }));
//
//         let processPermsImports: string[] = [];
//         processPermsImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.ProcessPermsParameterCriteria;`);
//         let processPermsRelationClassName = tableRelationClassName + 'ProcessPerms';
//         await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/master/${className}ProcessPermsQuery.java`,
//             await ejs.render(
//                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/master/Process_Perms_Table_RelationQuery.ftpl.ejs`),
//                 {
//                     tableRelation: tableRelation,
//                     projectInfo: projectInfo,
//                     className: className,
//                     idType: idType,
//                     masterPrimaryKeyField: masterPrimaryKeyField,
//                     baseDependence: baseDependence,
//                     basePackage: basePackage,
//                     processPermsImports: processPermsImports,
//                     util: util,
//                     fn: fn,
//                     tableClassNamePrefix: tableClassNamePrefix,
//                     tableRelationClassNamePrefix: tableRelationClassNamePrefix,
//                     tableRelationClassName: processPermsRelationClassName
//                 }));
//
//         // queryRule
//         basePackage = projectInfo.basePackage + ".auto.pojo.query.master.rule";
//         let queryRuleImports: string[] = [];
//         queryRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.${util.capFirst(tableClassNamePrefix) + tableRelation.base.masterClassName}QueryRule;`);
//
//         if (tableRelation.children != null && tableRelation.children.length > 0) {
//             tableRelation.children.forEach(child => {
//                 if (child.isSelfRef === 0) {
//                     queryRuleImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.${util.capFirst(tableClassNamePrefix) + util.capFirst(child.slaveClassName)}QueryRule;`);
//                 }
//             })
//         }
//         let queryRuleClassName = className + 'QueryRule';
//         await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/master/rule/${queryRuleClassName}.java`,
//             await ejs.render(
//                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/master/rule/Table_RelationQueryRule.ftpl.ejs`),
//                 {
//                     tableRelation: tableRelation,
//                     projectInfo: projectInfo,
//                     className: queryRuleClassName,
//                     idType: idType,
//                     baseDependence: baseDependence,
//                     basePackage: basePackage,
//                     queryRuleImports: queryRuleImports,
//                     util: util,
//                     fn: fn,
//                     tableClassNamePrefix: tableClassNamePrefix,
//                     tableRelationClassNamePrefix: tableRelationClassNamePrefix
//                 }));
//
//         // vo
//         basePackage = projectInfo.basePackage + ".auto.pojo.vo.master";
//         let tableRelationVOImports: string[] = [];
//         tableRelationVOImports.push(`import ${projectInfo.basePackage}.auto.annotation.TranslateField;`);
//         tableRelationVOImports.push(`import ${projectInfo.basePackage}.auto.enums.*;`);
//         tableRelationVOImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.AttachmentFieldInfo;`);
//
//         let findByIdsClassName = className + 'FindByIds';
//         await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/master/${findByIdsClassName}VO.java`,
//             await ejs.render(
//                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/master/Table_RelationVO.ftpl.ejs`),
//                 {
//                     tableRelation: tableRelation,
//                     projectInfo: projectInfo,
//                     className: findByIdsClassName,
//                     idType: idType,
//                     masterPrimaryKeyField: masterPrimaryKeyField,
//                     baseDependence: baseDependence,
//                     basePackage: basePackage,
//                     tableRelationVOImports: tableRelationVOImports,
//                     util: util,
//                     fn: fn,
//                     tableClassNamePrefix: tableClassNamePrefix,
//                     tableRelationClassNamePrefix: tableRelationClassNamePrefix
//                 }));
//
//         let findByIdClassName = className + 'FindById';
//         await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/master/${findByIdClassName}VO.java`,
//             await ejs.render(
//                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/master/Table_RelationVO.ftpl.ejs`),
//                 {
//                     tableRelation: tableRelation,
//                     projectInfo: projectInfo,
//                     className: findByIdClassName,
//                     idType: idType,
//                     masterPrimaryKeyField: masterPrimaryKeyField,
//                     baseDependence: baseDependence,
//                     basePackage: basePackage,
//                     tableRelationVOImports: tableRelationVOImports,
//                     util: util,
//                     fn: fn,
//                     tableClassNamePrefix: tableClassNamePrefix,
//                     tableRelationClassNamePrefix: tableRelationClassNamePrefix
//                 }));
//
//         let listClassNameVO = className + 'List';
//         await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/master/${listClassNameVO}VO.java`,
//             await ejs.render(
//                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/master/Table_RelationVO.ftpl.ejs`),
//                 {
//                     tableRelation: tableRelation,
//                     projectInfo: projectInfo,
//                     className: listClassNameVO,
//                     idType: idType,
//                     masterPrimaryKeyField: masterPrimaryKeyField,
//                     baseDependence: baseDependence,
//                     basePackage: basePackage,
//                     tableRelationVOImports: tableRelationVOImports,
//                     util: util,
//                     fn: fn,
//                     tableClassNamePrefix: tableClassNamePrefix,
//                     tableRelationClassNamePrefix: tableRelationClassNamePrefix
//                 }));
//
//         let listOneClassNameVO = className + 'ListOne';
//         await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/master/${listOneClassNameVO}VO.java`,
//             await ejs.render(
//                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/master/Table_RelationVO.ftpl.ejs`),
//                 {
//                     tableRelation: tableRelation,
//                     projectInfo: projectInfo,
//                     className: listOneClassNameVO,
//                     idType: idType,
//                     masterPrimaryKeyField: masterPrimaryKeyField,
//                     baseDependence: baseDependence,
//                     basePackage: basePackage,
//                     tableRelationVOImports: tableRelationVOImports,
//                     util: util,
//                     fn: fn,
//                     tableClassNamePrefix: tableClassNamePrefix,
//                     tableRelationClassNamePrefix: tableRelationClassNamePrefix
//                 }));
//
//         let pageListClassNameVO = className + 'PageList';
//         await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/master/${pageListClassNameVO}VO.java`,
//             await ejs.render(
//                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/master/Table_RelationVO.ftpl.ejs`),
//                 {
//                     tableRelation: tableRelation,
//                     projectInfo: projectInfo,
//                     className: pageListClassNameVO,
//                     idType: idType,
//                     masterPrimaryKeyField: masterPrimaryKeyField,
//                     baseDependence: baseDependence,
//                     basePackage: basePackage,
//                     tableRelationVOImports: tableRelationVOImports,
//                     util: util,
//                     fn: fn,
//                     tableClassNamePrefix: tableClassNamePrefix,
//                     tableRelationClassNamePrefix: tableRelationClassNamePrefix
//                 }));
//
//         if (projectInfo.templateCode === 'server-runtime') {
//
//             let processChartClassNameVO = className + 'ProcessChart';
//             await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/master/${processChartClassNameVO}VO.java`,
//                 await ejs.render(
//                     await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/master/Process_Chart_Table_RelationVO.ftpl.ejs`),
//                     {
//                         tableRelation: tableRelation,
//                         projectInfo: projectInfo,
//                         className: processChartClassNameVO,
//                         idType: idType,
//                         masterPrimaryKeyField: masterPrimaryKeyField,
//                         baseDependence: baseDependence,
//                         basePackage: basePackage,
//                         tableRelationVOImports: tableRelationVOImports,
//                         util: util,
//                         fn: fn,
//                         tableClassNamePrefix: tableClassNamePrefix,
//                         tableRelationClassNamePrefix: tableRelationClassNamePrefix
//                     }));
//
//             let processStatusClassNameVO = className + 'ProcessStatus';
//             await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/master/${processStatusClassNameVO}VO.java`,
//                 await ejs.render(
//                     await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/master/Process_Status_Table_RelationVO.ftpl.ejs`),
//                     {
//                         tableRelation: tableRelation,
//                         projectInfo: projectInfo,
//                         className: processStatusClassNameVO,
//                         idType: idType,
//                         masterPrimaryKeyField: masterPrimaryKeyField,
//                         baseDependence: baseDependence,
//                         basePackage: basePackage,
//                         tableRelationVOImports: tableRelationVOImports,
//                         util: util,
//                         fn: fn,
//                         tableClassNamePrefix: tableClassNamePrefix,
//                         tableRelationClassNamePrefix: tableRelationClassNamePrefix
//                     }));
//
//             let processTasksClassNameVO = className + 'ProcessTasks';
//             await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/master/${processTasksClassNameVO}VO.java`,
//                 await ejs.render(
//                     await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/master/Process_Tasks_Table_RelationVO.ftpl.ejs`),
//                     {
//                         tableRelation: tableRelation,
//                         projectInfo: projectInfo,
//                         className: processTasksClassNameVO,
//                         idType: idType,
//                         masterPrimaryKeyField: masterPrimaryKeyField,
//                         baseDependence: baseDependence,
//                         basePackage: basePackage,
//                         tableRelationVOImports: tableRelationVOImports,
//                         util: util,
//                         fn: fn,
//                         tableClassNamePrefix: tableClassNamePrefix,
//                         tableRelationClassNamePrefix: tableRelationClassNamePrefix
//                     }));
//
//             let startProcessClassNameVO = className + 'ProcessStart';
//             await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/master/${startProcessClassNameVO}VO.java`,
//                 await ejs.render(
//                     await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/master/Start_Process_Table_RelationVO.ftpl.ejs`),
//                     {
//                         tableRelation: tableRelation,
//                         projectInfo: projectInfo,
//                         className: startProcessClassNameVO,
//                         idType: idType,
//                         masterPrimaryKeyField: masterPrimaryKeyField,
//                         baseDependence: baseDependence,
//                         basePackage: basePackage,
//                         tableRelationVOImports: tableRelationVOImports,
//                         util: util,
//                         fn: fn,
//                         tableClassNamePrefix: tableClassNamePrefix,
//                         tableRelationClassNamePrefix: tableRelationClassNamePrefix
//                     }));
//
//             let processPermsClassNameVO = className + 'ProcessPerms';
//             let processPermsImports: string[] = [];
//             let mClassName = masterTableInfo.table.className;
//             processPermsImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.TaskPerms;`);
//             await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/master/${processPermsClassNameVO}VO.java`,
//                 await ejs.render(
//                     await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/master/Process_Perms_Table_RelationVO.ftpl.ejs`),
//                     {
//                         tableRelation: tableRelation,
//                         projectInfo: projectInfo,
//                         className: processPermsClassNameVO,
//                         idType: idType,
//                         masterPrimaryKeyField: masterPrimaryKeyField,
//                         baseDependence: baseDependence,
//                         basePackage: basePackage,
//                         processPermsImports: processPermsImports,
//                         masterClassName: mClassName,
//                         util: util,
//                         fn: fn,
//                         tableClassNamePrefix: tableClassNamePrefix,
//                         tableRelationClassNamePrefix: tableRelationClassNamePrefix
//                     }));
//         }
//     }
// }
