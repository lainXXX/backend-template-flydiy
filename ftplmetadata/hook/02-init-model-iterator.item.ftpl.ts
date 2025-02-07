import {util} from '@flydiy/sandbox';

import {
    ColumnConfig_6_0,
    ColumnConfigEnum_6_0,
    ColumnConfigEnumValue_6_0,
    ColumnConfigTranslate_6_0,
    ExtendJson_6_0,
    ExtendJsonAnnotation_6_0,
    ExtendJsonMapperAnnotation_6_0,
    Field_6_0,
    Index_6_0,
    IndexJson_6_0,
    Table_6_0,
    TableInfo_6_0
} from "./entity/6.0/model-6.0";
import {ExtendJsonEncryptionConf_7_0, Model_7_0, ModelColumn_7_0, ModelIndex_7_0} from "./entity/7.0/model-7.0";
import {ApiDefinition_6_0, ApiDefinitionBase_6_0, InputParam_6_0, OutParam_6_0} from "./entity/6.0/logic-6.0";
import {ModelOption} from "./02-init-model-iterator.ftpl";
import {MainIteratorItemHandler} from "../handler.interface";

export function register() {
    return new InitModelIteratorItem();
}

export class InitModelIteratorItem extends MainIteratorItemHandler<Model_7_0, any, ModelOption> {

    async action(model: Model_7_0, ext: any, options: ModelOption) {

        const models: Model_7_0[] = options.models;
        const modelColumns: ModelColumn_7_0[] = options.modelColumns;
        const modelIndexs: ModelIndex_7_0[] = options.modelIndexs;
        const templateCode = options.project.templateCode;

        const tableInfo = new TableInfo_6_0();
        const table = new Table_6_0();
        const indexJson: IndexJson_6_0[] = [];
        table.id = model.id;
        table.className = util.capFirst(model.code);
        table.tableDisplayName = model.displayName;
        table.logicEnable = (model.enableLogicDelete === '1');
        table.optimisticLock = false;
        table.inheritClass = model.inheritClass;
        table.implementInterface = model.implementInterface;
        table.implementContent = model.implementContent;
        table.fuzzyMatchConfig = model.fuzzyMatchConfig;
        table.tableName = model.name;
        //工作流
        table.workKey = model.workflowCode;
        table.workName = model.workflowName;
        table.workTenantId = '';
        const indexList: Index_6_0[] = [];
        // 组合唯一索引，一个实体可能有多个
        const uniIndexMap: Map<string, string[]> = new Map();
        const uniIndexColMap: Map<string, string[]> = new Map();
        for (const index of modelIndexs) {
            if (index.modelId === model.id && index.indexType === 'unique') {
                let columns = uniIndexMap.get(index.indexName);
                if (columns == null) {
                    columns = [];
                }
                for (const cl of modelColumns) {
                    if (cl.modelId === model.id && cl.name === index.columnName) {
                        columns.push(cl.fieldName);
                    }
                }
                uniIndexMap.set(index.indexName, columns);
                let columnNames = uniIndexColMap.get(index.indexName);
                if (columnNames == null) {
                    columnNames = [];
                }
                columnNames.push(index.columnName)
                uniIndexColMap.set(index.indexName, columnNames)
            }
            if (index.modelId === model.id && index.indexType === 'common') {
                const index_6_0 = new Index_6_0();
                index_6_0.indexType = index.indexType;
                index_6_0.indexName = index.indexName;
                index_6_0.columnName = index.columnName;
                indexList.push(index_6_0);
            }
        }
        table.index = indexList;

        if (uniIndexMap.size > 0) {
            uniIndexMap.forEach((value: string[], key: string) => {
                const index = new IndexJson_6_0();
                index.indexName = key;
                index.columns = value;
                index.columnNames = uniIndexColMap.get(key);
                indexJson.push(index);
            });

            table.indexJson = indexJson;
        }

        const extendJson_6_0: ExtendJson_6_0 = new ExtendJson_6_0();
        const extendJsonAnnotation_6_0: ExtendJsonAnnotation_6_0 = new ExtendJsonAnnotation_6_0();
        if (model.extendJson != undefined && model.extendJson != null) {
            extendJson_6_0.fill = model.extendJson.fill;
            const annotation70 = model.extendJson.annotation;
            if (annotation70 != null && annotation70 != undefined) {
                extendJsonAnnotation_6_0.name = annotation70.name;
                extendJsonAnnotation_6_0.type = annotation70.type;
            }
            //Mapper注解添加
            const extendJsonMapperAnnotation60 = new ExtendJsonMapperAnnotation_6_0();
            const mapperAnnotation70 = model.extendJson.mapperAnnotation;
            if (mapperAnnotation70 != null && mapperAnnotation70 != undefined) {
                extendJsonMapperAnnotation60.name = mapperAnnotation70.name;
                extendJsonMapperAnnotation60.type = mapperAnnotation70.type;
            }
            extendJson_6_0.mapperAnnotation = extendJsonMapperAnnotation60;
            extendJson_6_0.annotation = extendJsonAnnotation_6_0;
            extendJson_6_0.skipControllers = model.extendJson.skipControllers;
            extendJson_6_0.omitBasicController = model.extendJson.omitBasicController;
            extendJson_6_0.enableAuditLog = model.extendJson.enableAuditLog;
            extendJson_6_0.enableSharding = model.extendJson.enableSharding;
        }
        table.extendJson = extendJson_6_0;

        // 获取此模型关联的所有模型
        const refModelIds = [];
        for (const column of modelColumns) {
            if (column.modelId === model.id) {
                if (column.refModelId !== '' && !refModelIds.includes(column.refModelId)) {
                    refModelIds.push(column.refModelId);
                }
            }
            if (column.refModelId === model.id) {
                if (!refModelIds.includes(column.modelId)) {
                    refModelIds.push(column.modelId)
                }
            }
        }
        let refModelCodes = []
        refModelCodes.push(table.className)
        if (refModelIds.length != 0) {
            for (const model of models) {
                if (refModelIds.includes(model.id)) {
                    refModelCodes.push(util.capFirst(model.code))
                }
            }
        }
        table.refModelCodes = "{" + JSON.stringify(refModelCodes).slice(1, -1) + "}";
        tableInfo.table = table;

        const fields: Field_6_0[] = [];
        for (const column of modelColumns) {
            if (column.modelId === model.id) {
                if (column.name === 'id') {
                    table.idType = column.codeFieldType;
                }
                const field = new Field_6_0();
                field.id = column.id;
                field.bizType = column.bizType;
                field.orderNo = column.sort;
                field.columnDisplayName = column.displayName;
                field.notNull = (column.nullable === '0');
                field.isSysColumn = (column.isSysColumn === '1')
                field.primaryKeyGenerationType = column.primaryKeyPolicy;
                field.dataPrecision = column.numberPrecision;
                field.propertyName = column.fieldName;
                field.propertyType = column.codeFieldType;
                field.searchType = column.searchType;
                field.orderType = column.orderType;
                field.dataDomainId = column.dataDomainId;
                field.dictCode = column.dictCode;
                field.refModelId = column.refModelId;
                field.refModelColumnId = column.refModelColumnId;

                if (column.refModelDisplayIds != '' && column.refModelDisplayIds != null) {
                    let refModelDisplayIds = column.refModelDisplayIds.split(',');
                    field.refModelDisplayIds = refModelDisplayIds;
                }

                if (column.dataDomainId === 'REF' || column.dataDomainId === 'MASTER_SLAVE') {
                    for (const modelColumn of modelColumns) {
                        if (modelColumn.id === column.refModelColumnId) {
                            field.propertyType = modelColumn.codeFieldType;
                            break;
                        }
                    }
                }
                field.sequenceRule = column.sequenceRule;
                field.sequenceRuleStatus = column.sequenceRuleStatus;
                field.unique = false;
                for (const index of modelIndexs) {
                    if (index.modelId === column.modelId
                        && index.indexType === 'unique'
                        && index.columnName === column.name) {
                        field.unique = true
                        break;
                    }
                }
                field.dataMaxLength = column.length;
                field.logic = false;
                if (model.enableLogicDelete === '1'
                    && column.bizType === 'IS_DELETED') {
                    field.logic = true;
                }
                field.optimisticLock = false;
                if (model.enableOptimisticLock === '1'
                    && column.bizType === 'VERSION') {
                    field.optimisticLock = true;
                    table.optimisticLock = true;
                }
                field.columnName = column.name;
                field.primaryKey = (column.isPrimaryKey === '1');
                field.logicDelval = 1;
                field.enableTreeList = column.enableTreeList;
                const extendJson_6_0: ExtendJson_6_0 = new ExtendJson_6_0();
                const extendJsonAnnotation_6_0: ExtendJsonAnnotation_6_0 = new ExtendJsonAnnotation_6_0();
                const extendJsonEncryptionConf_7_0: ExtendJsonEncryptionConf_7_0 = new ExtendJsonEncryptionConf_7_0();
                if (column.extendJson != undefined && column.extendJson != null) {
                    extendJson_6_0.fill = column.extendJson.fill;
                    const annotation70 = column.extendJson.annotation;
                    if (annotation70 != null && annotation70 != undefined) {
                        extendJsonAnnotation_6_0.name = annotation70.name;
                        extendJsonAnnotation_6_0.type = annotation70.type;
                    }
                    extendJson_6_0.annotation = extendJsonAnnotation_6_0;
                    // 加密信息赋值
                    const extendJsonEncryptionConf70 = column.extendJson.encryptionConf;
                    if (extendJsonEncryptionConf70 != null && extendJsonEncryptionConf70 != undefined) {
                        extendJsonEncryptionConf_7_0.value = extendJsonEncryptionConf70.value;
                        extendJsonEncryptionConf_7_0.type = extendJsonEncryptionConf70.type;
                        extendJsonEncryptionConf_7_0.showType = extendJsonEncryptionConf70.showType;
                    }
                    extendJson_6_0.encryptionConf = extendJsonEncryptionConf_7_0;
                }
                field.extendJson = extendJson_6_0;

                // 字段翻译
                const columnConfig_6_0: ColumnConfig_6_0 = new ColumnConfig_6_0();
                const columnConfigTranslate: ColumnConfigTranslate_6_0 = new ColumnConfigTranslate_6_0();
                const columnConfig = column.columnConfig;
                if (columnConfig && columnConfig.translate && columnConfig.translate) {
                    const translateConfig = columnConfig.translate;
                    if (translateConfig.modelColumn && translateConfig.refModel && translateConfig.refColumn && translateConfig.refColumnShow) {
                        columnConfigTranslate.modelColumn = translateConfig.modelColumn;
                        columnConfigTranslate.refModel = translateConfig.refModel;
                        columnConfigTranslate.refColumn = translateConfig.refColumn;
                        columnConfigTranslate.refColumnShow = translateConfig.refColumnShow;
                        columnConfig_6_0.translate = columnConfigTranslate;
                    }
                }

                // 枚举
                if (columnConfig && columnConfig.enum && columnConfig.enum.code) {
                    const columnConfigEnum60: ColumnConfigEnum_6_0 = new ColumnConfigEnum_6_0();
                    const enumValues: ColumnConfigEnumValue_6_0[] = [];
                    const enumConfig = columnConfig.enum;
                    columnConfigEnum60.code = enumConfig.code;
                    columnConfigEnum60.desc = enumConfig.desc;
                    columnConfigEnum60.name = enumConfig.name;
                    columnConfigEnum60.type = enumConfig.type ? enumConfig.type : 'String'
                    for (let eConfig of enumConfig.values) {
                        let columnConfigEnumValue: ColumnConfigEnumValue_6_0 = new ColumnConfigEnumValue_6_0();
                        columnConfigEnumValue.value = eConfig.value;
                        columnConfigEnumValue.desc = eConfig.desc;
                        enumValues.push(columnConfigEnumValue);
                    }
                    columnConfigEnum60.values = enumValues;
                    columnConfig_6_0.enum = columnConfigEnum60;

                    // 设置该枚举字段对应的数据类型
                    field.enumType = columnConfigEnum60.type
                }
                field.columnConfig = columnConfig_6_0;

                field.columnType = column.dataType;
                field.defaultValue = column.defaultValue;

                fields.push(field);
            }
        }
        tableInfo.fields = fields;
        tableInfo.apiDefinitions = this.getDefaultApi(table.className, fields);

        //新版流程接口生成，运行态模板添加
        if (templateCode === 'server-runtime') {
            tableInfo.apiDefinitions.push(this.getProcessStartFlowApi(table.className, fields));
            tableInfo.apiDefinitions.push(this.getProcessTaskHandleFlowApi(table.className, fields));
            tableInfo.apiDefinitions.push(this.getProcessTasksFlowApi(table.className, fields));
            tableInfo.apiDefinitions.push(this.getProcessChartFlowApi(table.className, fields));
            tableInfo.apiDefinitions.push(this.getProcessStatusFlowApi(table.className, fields));
            tableInfo.apiDefinitions.push(this.getProcessPermsFlowApi(table.className, fields));
        }
        if (model.enableWorkflow === '1') {
            const api1 = this.getStartFlowApi(table.className, fields);
            const api2 = this.getApprovalFlowApi(table.className, fields);
            tableInfo.apiDefinitions.push(api1);
            tableInfo.apiDefinitions.push(api2);
        }

        return {
            "tables": tableInfo
        }
    }

    private getDefaultApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0[] {
        const apiDefinition60s: ApiDefinition_6_0[] = [];

        // apiDefinition60s.push(getDownloadTemplateApi(className,fields));
        fields.forEach(field => {
            //模型有父子关系才生成树形接口
            if (field.enableTreeList === '1') {
                apiDefinition60s.push(this.getTreeListApi(className, fields));
                return;
            }
        })
        apiDefinition60s.push(this.getListApi(className, fields));
        apiDefinition60s.push(this.getSaveBatchApi(className, fields));
        apiDefinition60s.push(this.getImportExcelApi(className, fields));
        apiDefinition60s.push(this.getNewImportExcelApi(className, fields));
        apiDefinition60s.push(this.getDeleteByIdsApi(className, fields));
        apiDefinition60s.push(this.getDeleteByParamApi(className, fields));
        apiDefinition60s.push(this.getAdvanceListApi(className, fields));
        apiDefinition60s.push(this.getFindByIdApi(className, fields));
        apiDefinition60s.push(this.getAdvanceListCountApi(className, fields));
        apiDefinition60s.push(this.getDeleteByIdApi(className, fields));
        apiDefinition60s.push(this.getAdvancePageListApi(className, fields));
        apiDefinition60s.push(this.getAdvanceExportApi(className, fields));
        apiDefinition60s.push(this.getFindByIdsApi(className, fields));
        apiDefinition60s.push(this.getSaveOrUpdateApi(className, fields));
        apiDefinition60s.push(this.getBatchUpdateApi(className, fields));
        apiDefinition60s.push(this.getPageListApi(className, fields));
        apiDefinition60s.push(this.getExportApi(className, fields));
        apiDefinition60s.push(this.getUpdateApi(className, fields));
        apiDefinition60s.push(this.getListOneApi(className, fields));
        apiDefinition60s.push(this.getListCountApi(className, fields));
        apiDefinition60s.push(this.getAdvanceListOneApi(className, fields));
        apiDefinition60s.push(this.getSaveApi(className, fields));
        apiDefinition60s.push(this.getFuzzyListApi(className, fields));
        apiDefinition60s.push(this.getFuzzyPageListApi(className, fields));
        apiDefinition60s.push(this.getUniversalSelectionApi(className, fields));
        return apiDefinition60s;
    }

    /**
     * 根据条件查询数量
     * @param className
     */
    private getAdvanceListOneApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'advanceListOne';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/advance-list-one';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'POST';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '高级单条记录查询';
        apiDefinitionBase60.apiType = 'ADVANCE_FINDONE_BY_PARAM';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];
        for (const field of fields) {
            const inputParam60 = new InputParam_6_0();
            inputParam60.buildIn = false;
            inputParam60.propertyDisplayName = field.columnDisplayName;
            inputParam60.searchRule = "equals";
            inputParam60.relatedPropertyName = field.propertyName;
            inputParam60.validateRule = '';
            inputParam60.requestType = 'BODY';
            inputParam60.array = false;
            inputParam60.children = [];
            inputParam60.notNull = false;
            inputParam60.dataDomainId = field.dataDomainId;
            inputParam60.propertyName = field.propertyName;
            inputParam60.propertyType = field.propertyType;
            downloadTemplate.inputParams.push(inputParam60);

            const outParam60 = new OutParam_6_0();
            outParam60.propertyDisplayName = field.columnDisplayName;
            outParam60.relatedPropertyName = field.propertyName;
            outParam60.array = false;
            outParam60.children = [];
            outParam60.propertyName = field.propertyName;
            outParam60.propertyType = field.propertyType;
            outParam60.returnRule = '';
            if (field.propertyType == 'Enum' && field.columnConfig && field.columnConfig.enum && field.columnConfig.enum.type) {
                outParam60.enumType = field.columnConfig.enum.type
            }
            outParam60.dataDomainId = field.dataDomainId;
            outParam60.dictCode = field.dictCode;
            downloadTemplate.outParams.push(outParam60);
        }
        return downloadTemplate;
    }

    /**
     * 根据条件查询数量
     * @param className
     */
    private getListCountApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'listCount';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/list-count';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'POST';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '根据条件查询数量';
        apiDefinitionBase60.apiType = 'COUNT_SEARCH';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];
        for (const field of fields) {
            const inputParam60 = new InputParam_6_0();
            inputParam60.buildIn = false;
            inputParam60.propertyDisplayName = field.columnDisplayName;
            inputParam60.searchRule = "equals";
            inputParam60.relatedPropertyName = field.propertyName;
            inputParam60.validateRule = '';
            inputParam60.requestType = 'BODY';
            inputParam60.array = false;
            inputParam60.children = [];
            inputParam60.notNull = false;
            inputParam60.dataDomainId = field.dataDomainId;
            inputParam60.propertyName = field.propertyName;
            inputParam60.propertyType = field.propertyType;
            if (field.propertyType == 'Enum' && field.columnConfig && field.columnConfig.enum && field.columnConfig.enum.type) {
                inputParam60.enumType = field.columnConfig.enum.type
            }
            downloadTemplate.inputParams.push(inputParam60);
        }
        return downloadTemplate;
    }

    /**
     * 单条记录查询
     * @param className
     */
    private getListOneApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'listOne';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/list-one';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'POST';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '单条记录查询';
        apiDefinitionBase60.apiType = 'FINDONE_BY_PARAM';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];
        for (const field of fields) {
            const inputParam60 = new InputParam_6_0();
            inputParam60.buildIn = false;
            inputParam60.propertyDisplayName = field.columnDisplayName;
            inputParam60.searchRule = "equals";
            inputParam60.relatedPropertyName = field.propertyName;
            inputParam60.validateRule = '';
            inputParam60.requestType = 'BODY';
            inputParam60.array = false;
            inputParam60.children = [];
            inputParam60.notNull = false;
            inputParam60.dataDomainId = field.dataDomainId;
            inputParam60.propertyName = field.propertyName;
            inputParam60.propertyType = field.propertyType;
            if (field.propertyType == 'Enum' && field.columnConfig && field.columnConfig.enum && field.columnConfig.enum.type) {
                inputParam60.enumType = field.columnConfig.enum.type
            }
            downloadTemplate.inputParams.push(inputParam60);

            const outParam60 = new OutParam_6_0();
            outParam60.propertyDisplayName = field.columnDisplayName;
            outParam60.relatedPropertyName = field.propertyName;
            outParam60.array = false;
            outParam60.children = [];
            outParam60.propertyName = field.propertyName;
            outParam60.propertyType = field.propertyType;
            outParam60.returnRule = '';
            if (field.propertyType == 'Enum' && field.columnConfig && field.columnConfig.enum && field.columnConfig.enum.type) {
                outParam60.enumType = field.columnConfig.enum.type
            }
            outParam60.dataDomainId = field.dataDomainId;
            outParam60.dictCode = field.dictCode;
            downloadTemplate.outParams.push(outParam60);
        }
        return downloadTemplate;
    }

    /**
     * 不分页列表查询API
     * @param className
     */
    private getPageListApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'pageList';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/page-list';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'POST';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '分页列表查询';
        apiDefinitionBase60.apiType = 'SEARCH';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];
        for (const field of fields) {
            const inputParam60 = new InputParam_6_0();
            inputParam60.buildIn = false;
            inputParam60.propertyDisplayName = field.columnDisplayName;
            inputParam60.searchRule = "equals";
            inputParam60.relatedPropertyName = field.propertyName;
            inputParam60.validateRule = '';
            inputParam60.requestType = 'BODY';
            inputParam60.array = false;
            inputParam60.children = [];
            inputParam60.notNull = false;
            inputParam60.dataDomainId = field.dataDomainId;
            inputParam60.propertyName = field.propertyName;
            inputParam60.propertyType = field.propertyType;
            if (field.propertyType == 'Enum' && field.columnConfig && field.columnConfig.enum && field.columnConfig.enum.type) {
                inputParam60.enumType = field.columnConfig.enum.type
            }
            downloadTemplate.inputParams.push(inputParam60);

            const outParam60 = new OutParam_6_0();
            outParam60.propertyDisplayName = field.columnDisplayName;
            outParam60.relatedPropertyName = field.propertyName;
            outParam60.array = false;
            outParam60.children = [];
            outParam60.propertyName = field.propertyName;
            outParam60.propertyType = field.propertyType;
            outParam60.returnRule = '';
            if (field.propertyType == 'Enum' && field.columnConfig && field.columnConfig.enum && field.columnConfig.enum.type) {
                outParam60.enumType = field.columnConfig.enum.type
            }
            outParam60.dataDomainId = field.dataDomainId;
            outParam60.dictCode = field.dictCode;
            downloadTemplate.outParams.push(outParam60);
        }
        return downloadTemplate;
    }

    /**
     * 分页列表模糊查询API
     * @param className
     */
    private getFuzzyPageListApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'fuzzyPageList';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/fuzzy-page-list';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'POST';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '分页列表模糊查询';
        apiDefinitionBase60.apiType = 'FUZZY_SEARCH';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];

        const inputParam60 = new InputParam_6_0();
        inputParam60.buildIn = false;
        inputParam60.propertyDisplayName = '模糊查询关键字';
        inputParam60.searchRule = "equals";
        // inputParam60.relatedPropertyName = field.propertyName;
        inputParam60.validateRule = '';
        inputParam60.requestType = 'BODY';
        inputParam60.array = false;
        inputParam60.children = [];
        inputParam60.notNull = false;
        inputParam60.propertyName = 'keyword';
        inputParam60.propertyType = 'String';
        downloadTemplate.inputParams.push(inputParam60);

        for (const field of fields) {
            const outParam60 = new OutParam_6_0();
            outParam60.propertyDisplayName = field.columnDisplayName;
            outParam60.relatedPropertyName = field.propertyName;
            outParam60.array = false;
            outParam60.children = [];
            outParam60.propertyName = field.propertyName;
            outParam60.propertyType = field.propertyType;
            outParam60.returnRule = '';
            if (field.propertyType == 'Enum' && field.columnConfig && field.columnConfig.enum && field.columnConfig.enum.type) {
                outParam60.enumType = field.columnConfig.enum.type
            }
            outParam60.dataDomainId = field.dataDomainId;
            outParam60.dictCode = field.dictCode;
            downloadTemplate.outParams.push(outParam60);
        }
        return downloadTemplate;
    }

    /**
     * 批量更新
     * @param className
     */
    private getBatchUpdateApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'updateBatch';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/update-batch';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'PUT';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '批量更新';
        apiDefinitionBase60.apiType = 'BATCH_UPDATE';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];
        for (const field of fields) {
            const inputParam60 = new InputParam_6_0();
            inputParam60.buildIn = field.isSysColumn;
            inputParam60.propertyDisplayName = field.columnDisplayName;
            inputParam60.searchRule = "equals";
            inputParam60.relatedPropertyName = field.propertyName;
            inputParam60.validateRule = '';
            inputParam60.requestType = 'BODY';
            inputParam60.array = field.propertyType.includes('List') || field.propertyType.includes('[]');
            inputParam60.children = [];
            inputParam60.notNull = field.notNull;
            inputParam60.dataDomainId = field.dataDomainId;
            inputParam60.propertyName = field.propertyName;
            inputParam60.propertyType = field.propertyType;
            if (field.propertyType == 'Enum' && field.columnConfig && field.columnConfig.enum && field.columnConfig.enum.type) {
                inputParam60.enumType = field.columnConfig.enum.type
            }
            downloadTemplate.inputParams.push(inputParam60);
        }
        return downloadTemplate;
    }

    /**
     * 单条新增或更新
     * @param className
     */
    private getSaveOrUpdateApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'saveOrUpdate';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/save-or-update';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'POST';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '单条新增或更新';
        apiDefinitionBase60.apiType = 'SAVE_OR_UPDATE';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];
        for (const field of fields) {
            const inputParam60 = new InputParam_6_0();
            inputParam60.buildIn = field.isSysColumn;
            inputParam60.propertyDisplayName = field.columnDisplayName;
            inputParam60.searchRule = "equals";
            inputParam60.relatedPropertyName = field.propertyName;
            inputParam60.validateRule = '';
            inputParam60.requestType = 'BODY';
            inputParam60.array = field.propertyType.includes('List') || field.propertyType.includes('[]');
            inputParam60.children = [];
            inputParam60.notNull = field.notNull;
            inputParam60.dataDomainId = field.dataDomainId;
            inputParam60.propertyName = field.propertyName;
            inputParam60.propertyType = field.propertyType;
            if (field.propertyType == 'Enum' && field.columnConfig && field.columnConfig.enum && field.columnConfig.enum.type) {
                inputParam60.enumType = field.columnConfig.enum.type
            }
            downloadTemplate.inputParams.push(inputParam60);
        }
        return downloadTemplate;
    }

    /**
     * 根据IDS查询
     * @param className
     */
    private getFindByIdsApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'findByIds';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/find-by-ids';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'POST';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '根据ID批量查询';
        apiDefinitionBase60.apiType = 'BATCH_FINDONE';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];
        for (const field of fields) {
            const outParam60 = new OutParam_6_0();
            outParam60.propertyDisplayName = field.columnDisplayName;
            outParam60.relatedPropertyName = field.propertyName;
            outParam60.array = false;
            outParam60.children = [];
            outParam60.propertyName = field.propertyName;
            outParam60.propertyType = field.propertyType;
            outParam60.returnRule = '';
            outParam60.dataDomainId = field.dataDomainId;
            outParam60.dictCode = field.dictCode;
            downloadTemplate.outParams.push(outParam60);
        }
        return downloadTemplate;
    }

    /**
     * 下载模板API
     * @param className
     */
    private getDownloadTemplateApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'downloadTemplate';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/download-template';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'POST';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '下载模板';
        apiDefinitionBase60.apiType = 'DOWNLOAD_TEMPLATE';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];
        return downloadTemplate;
    }

    /**
     * 树形列表数据查询API
     * @param className
     */
    private getTreeListApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = -1;
        apiDefinitionBase60.methodName = 'treeList';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/tree-list';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'POST';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '树形数据查询';
        apiDefinitionBase60.apiType = 'TREE_LIST';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];
        for (const field of fields) {
            const inputParam60 = new InputParam_6_0();
            inputParam60.buildIn = false;
            inputParam60.propertyDisplayName = field.columnDisplayName;
            inputParam60.searchRule = "equals";
            inputParam60.relatedPropertyName = field.propertyName;
            inputParam60.validateRule = '';
            inputParam60.requestType = 'BODY';
            inputParam60.array = false;
            inputParam60.children = [];
            inputParam60.notNull = false;
            inputParam60.propertyName = field.propertyName;
            inputParam60.propertyType = field.propertyType;
            inputParam60.dataDomainId = field.dataDomainId;
            downloadTemplate.inputParams.push(inputParam60);

            const outParam60 = new OutParam_6_0();
            outParam60.propertyDisplayName = field.columnDisplayName;
            outParam60.relatedPropertyName = field.propertyName;
            outParam60.array = false;
            outParam60.children = [];
            outParam60.propertyName = field.propertyName;
            outParam60.propertyType = field.propertyType;
            outParam60.returnRule = '';
            outParam60.dataDomainId = field.dataDomainId;
            outParam60.dictCode = field.dictCode;
            downloadTemplate.outParams.push(outParam60);
        }
        return downloadTemplate;
    }

    /**
     * 通用选择数据查询API
     * @param className
     */
    private getUniversalSelectionApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = -1;
        apiDefinitionBase60.methodName = 'universalSelection';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/universal-selection';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'POST';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '通用选择查询';
        apiDefinitionBase60.apiType = 'UNIVERSAL_SELECTION';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];
        for (const field of fields) {
            const inputParam60 = new InputParam_6_0();
            inputParam60.buildIn = false;
            inputParam60.propertyDisplayName = field.columnDisplayName;
            inputParam60.searchRule = "equals";
            inputParam60.relatedPropertyName = field.propertyName;
            inputParam60.validateRule = '';
            inputParam60.requestType = 'BODY';
            inputParam60.array = false;
            inputParam60.children = [];
            inputParam60.notNull = false;
            inputParam60.propertyName = field.propertyName;
            inputParam60.propertyType = field.propertyType;
            downloadTemplate.inputParams.push(inputParam60);

            const outParam60 = new OutParam_6_0();
            outParam60.propertyDisplayName = field.columnDisplayName;
            outParam60.relatedPropertyName = field.propertyName;
            outParam60.array = false;
            outParam60.children = [];
            outParam60.propertyName = field.propertyName;
            outParam60.propertyType = field.propertyType;
            outParam60.returnRule = '';
            outParam60.dataDomainId = field.dataDomainId;
            outParam60.dictCode = field.dictCode;
            downloadTemplate.outParams.push(outParam60);
        }
        return downloadTemplate;
    }

    /**
     * 不分页列表查询API
     * @param className
     */
    private getListApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'list';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/list';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'POST';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '不分页列表查询';
        apiDefinitionBase60.apiType = 'FINDALL';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];
        for (const field of fields) {
            const inputParam60 = new InputParam_6_0();
            inputParam60.buildIn = false;
            inputParam60.propertyDisplayName = field.columnDisplayName;
            inputParam60.searchRule = "equals";
            inputParam60.relatedPropertyName = field.propertyName;
            inputParam60.validateRule = '';
            inputParam60.requestType = 'BODY';
            inputParam60.array = false;
            inputParam60.children = [];
            inputParam60.notNull = false;
            inputParam60.propertyName = field.propertyName;
            inputParam60.propertyType = field.propertyType;
            inputParam60.dataDomainId = field.dataDomainId;
            if (field.propertyType == 'Enum' && field.columnConfig && field.columnConfig.enum && field.columnConfig.enum.type) {
                inputParam60.enumType = field.columnConfig.enum.type
            }
            downloadTemplate.inputParams.push(inputParam60);

            const outParam60 = new OutParam_6_0();
            outParam60.propertyDisplayName = field.columnDisplayName;
            outParam60.relatedPropertyName = field.propertyName;
            outParam60.array = false;
            outParam60.children = [];
            outParam60.propertyName = field.propertyName;
            outParam60.propertyType = field.propertyType;
            outParam60.returnRule = '';
            if (field.propertyType == 'Enum' && field.columnConfig && field.columnConfig.enum && field.columnConfig.enum.type) {
                outParam60.enumType = field.columnConfig.enum.type
            }
            outParam60.dataDomainId = field.dataDomainId;
            outParam60.dictCode = field.dictCode;
            downloadTemplate.outParams.push(outParam60);
        }
        return downloadTemplate;
    }

    /**
     * 不分页列表模糊查询API
     * @param className
     */
    private getFuzzyListApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'fuzzyList';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/fuzzy-list';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'POST';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '不分页列表模糊查询';
        apiDefinitionBase60.apiType = 'FUZZY_FINDALL';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];

        const inputParam60 = new InputParam_6_0();
        inputParam60.buildIn = false;
        inputParam60.propertyDisplayName = '模糊查询关键字';
        inputParam60.searchRule = "equals";
        // inputParam60.relatedPropertyName = 'keyword';
        inputParam60.validateRule = '';
        inputParam60.requestType = 'BODY';
        inputParam60.array = false;
        inputParam60.children = [];
        inputParam60.notNull = false;
        inputParam60.propertyName = 'keyword';
        inputParam60.propertyType = 'String';
        downloadTemplate.inputParams.push(inputParam60);

        for (const field of fields) {
            const outParam60 = new OutParam_6_0();
            outParam60.propertyDisplayName = field.columnDisplayName;
            outParam60.relatedPropertyName = field.propertyName;
            outParam60.array = false;
            outParam60.children = [];
            outParam60.propertyName = field.propertyName;
            outParam60.propertyType = field.propertyType;
            outParam60.returnRule = '';
            if (field.propertyType == 'Enum' && field.columnConfig && field.columnConfig.enum && field.columnConfig.enum.type) {
                outParam60.enumType = field.columnConfig.enum.type
            }
            outParam60.dataDomainId = field.dataDomainId;
            outParam60.dictCode = field.dictCode;
            downloadTemplate.outParams.push(outParam60);
        }
        return downloadTemplate;
    }

    /**
     * 批量新增API
     * @param className
     */
    private getSaveBatchApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'saveBatch';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/save-batch';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'POST';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '批量新增';
        apiDefinitionBase60.apiType = 'BATCH_CREATE';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        for (const field of fields) {
            const inputParam60 = new InputParam_6_0();
            inputParam60.buildIn = field.isSysColumn;
            inputParam60.propertyDisplayName = field.columnDisplayName;
            inputParam60.searchRule = "equals";
            inputParam60.relatedPropertyName = field.propertyName;
            inputParam60.validateRule = '';
            inputParam60.requestType = 'BODY';
            inputParam60.array = field.propertyType.includes('List') || field.propertyType.includes('[]');
            inputParam60.children = [];
            inputParam60.notNull = field.notNull;
            inputParam60.dataDomainId = field.dataDomainId;
            inputParam60.propertyName = field.propertyName;
            inputParam60.propertyType = field.propertyType;
            if (field.propertyType == 'Enum' && field.columnConfig && field.columnConfig.enum && field.columnConfig.enum.type) {
                inputParam60.enumType = field.columnConfig.enum.type
            }
            downloadTemplate.inputParams.push(inputParam60);
        }
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];
        return downloadTemplate;
    }

    /**
     * 导入API
     * @param className
     */
    private getImportExcelApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'importExcel';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/import-excel';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'POST';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '导入';
        apiDefinitionBase60.apiType = 'IMPORT';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];
        for (const field of fields) {
            const inputParam60 = new InputParam_6_0();
            inputParam60.buildIn = field.isSysColumn;
            inputParam60.propertyDisplayName = field.columnDisplayName;
            inputParam60.searchRule = "equals";
            inputParam60.relatedPropertyName = field.propertyName;
            inputParam60.validateRule = '';
            inputParam60.requestType = 'BODY';
            inputParam60.array = false;
            inputParam60.children = [];
            inputParam60.notNull = field.notNull;
            inputParam60.propertyName = field.propertyName;
            inputParam60.propertyType = field.propertyType;
            inputParam60.dictCode = field.dictCode;
            if (field.propertyType == 'Enum' && field.columnConfig && field.columnConfig.enum && field.columnConfig.enum.type) {
                inputParam60.enumType = field.columnConfig.enum.type
            }
            downloadTemplate.inputParams.push(inputParam60);
        }
        return downloadTemplate;
    }

    /**
     * 导入API
     * @param className
     */
    private getNewImportExcelApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'importExcel';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/import-excel/big-data';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'POST';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '新版导入';
        apiDefinitionBase60.apiType = 'NEW_IMPORT';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];
        for (const field of fields) {
            const inputParam60 = new InputParam_6_0();
            inputParam60.buildIn = false;
            inputParam60.propertyDisplayName = field.columnDisplayName;
            inputParam60.searchRule = "equals";
            inputParam60.relatedPropertyName = field.propertyName;
            inputParam60.validateRule = '';
            inputParam60.requestType = 'BODY';
            inputParam60.array = false;
            inputParam60.children = [];
            inputParam60.notNull = field.notNull;
            inputParam60.propertyName = field.propertyName;
            inputParam60.propertyType = field.propertyType;
            inputParam60.dictCode = field.dictCode;
            if (field.propertyType == 'Enum' && field.columnConfig && field.columnConfig.enum && field.columnConfig.enum.type) {
                inputParam60.enumType = field.columnConfig.enum.type
            }
            downloadTemplate.inputParams.push(inputParam60);
        }
        return downloadTemplate;
    }

    /**
     * 导出API
     * @param className
     */
    private getExportApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'export';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/export';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'POST';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '导出';
        apiDefinitionBase60.apiType = 'EXPORT';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];
        for (const field of fields) {
            const inputParam60 = new InputParam_6_0();
            inputParam60.buildIn = false;
            inputParam60.propertyDisplayName = field.columnDisplayName;
            inputParam60.searchRule = "equals";
            inputParam60.relatedPropertyName = field.propertyName;
            inputParam60.validateRule = '';
            inputParam60.requestType = 'BODY';
            inputParam60.array = false;
            inputParam60.children = [];
            inputParam60.notNull = false;
            inputParam60.dataDomainId = field.dataDomainId;
            inputParam60.propertyName = field.propertyName;
            inputParam60.propertyType = field.propertyType;
            if (field.propertyType == 'Enum' && field.columnConfig && field.columnConfig.enum && field.columnConfig.enum.type) {
                inputParam60.enumType = field.columnConfig.enum.type
            }
            downloadTemplate.inputParams.push(inputParam60);

            const outParam60 = new OutParam_6_0();
            outParam60.propertyDisplayName = field.columnDisplayName;
            outParam60.relatedPropertyName = field.propertyName;
            outParam60.array = false;
            outParam60.children = [];
            outParam60.propertyName = field.propertyName;
            outParam60.propertyType = field.propertyType;
            outParam60.returnRule = '';
            if (field.propertyType == 'Enum' && field.columnConfig && field.columnConfig.enum && field.columnConfig.enum.type) {
                outParam60.enumType = field.columnConfig.enum.type
            }
            outParam60.dataDomainId = field.dataDomainId;
            outParam60.dictCode = field.dictCode;
            downloadTemplate.outParams.push(outParam60);
        }
        return downloadTemplate;
    }

    /**
     * 流程审批
     * @param className
     */
    private getApprovalFlowApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'flowApproval';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/flow-approval';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'POST';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '流程审批';
        apiDefinitionBase60.apiType = 'WORK_FLOW_APPROVAL';
        apiDefinitionBase60.status = 'FINISH';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];
        for (const field of fields) {
            const inputParam60 = new InputParam_6_0();
            inputParam60.buildIn = field.isSysColumn;
            inputParam60.propertyDisplayName = field.columnDisplayName;
            inputParam60.searchRule = "equals";
            inputParam60.relatedPropertyName = field.propertyName;
            inputParam60.validateRule = '';
            inputParam60.requestType = 'BODY';
            inputParam60.array = false;
            inputParam60.children = [];
            inputParam60.notNull = field.notNull;
            inputParam60.propertyName = field.propertyName;
            inputParam60.propertyType = field.propertyType;
            downloadTemplate.inputParams.push(inputParam60);
        }
        return downloadTemplate;
    }

    /**
     * 启动流程
     * @param className
     */
    private getStartFlowApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'startFlow';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/start-flow';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'POST';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '启动流程';
        apiDefinitionBase60.apiType = 'START_WORK_FLOW';
        apiDefinitionBase60.status = 'FINISH';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];
        for (const field of fields) {
            const inputParam60 = new InputParam_6_0();
            inputParam60.buildIn = field.isSysColumn;
            inputParam60.propertyDisplayName = field.columnDisplayName;
            inputParam60.searchRule = "equals";
            inputParam60.relatedPropertyName = field.propertyName;
            inputParam60.validateRule = '';
            inputParam60.requestType = 'BODY';
            inputParam60.array = field.propertyType.includes('List') || field.propertyType.includes('[]');
            inputParam60.children = [];
            inputParam60.notNull = field.notNull;
            inputParam60.propertyName = field.propertyName;
            inputParam60.propertyType = field.propertyType;
            inputParam60.dataDomainId = field.dataDomainId;
            downloadTemplate.inputParams.push(inputParam60);
        }
        return downloadTemplate;
    }

    /**
     * 新版启动流程
     * @param className
     */
    private getProcessStartFlowApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'processStart';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/process-start';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'POST';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '新版启动流程';
        apiDefinitionBase60.apiType = 'PROCESS_START';
        apiDefinitionBase60.status = 'FINISH';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];
        for (const field of fields) {
            const inputParam60 = new InputParam_6_0();
            inputParam60.buildIn = field.isSysColumn;
            inputParam60.propertyDisplayName = field.columnDisplayName;
            inputParam60.searchRule = "equals";
            inputParam60.relatedPropertyName = field.propertyName;
            inputParam60.validateRule = '';
            inputParam60.requestType = 'BODY';
            inputParam60.array = field.propertyType.includes('List') || field.propertyType.includes('[]');
            inputParam60.children = [];
            inputParam60.notNull = field.notNull;
            inputParam60.propertyName = field.propertyName;
            inputParam60.propertyType = field.propertyType;
            inputParam60.dataDomainId = field.dataDomainId;
            downloadTemplate.inputParams.push(inputParam60);
        }
        return downloadTemplate;
    }

    /**
     * 新版流程任务操作
     * @param className
     */
    private getProcessTaskHandleFlowApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'processTaskHandle';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/process-task-handle';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'POST';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '新版流程任务操作';
        apiDefinitionBase60.apiType = 'PROCESS_TASK_HANDLE';
        apiDefinitionBase60.status = 'FINISH';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];
        for (const field of fields) {
            const inputParam60 = new InputParam_6_0();
            inputParam60.buildIn = field.isSysColumn;
            inputParam60.propertyDisplayName = field.columnDisplayName;
            inputParam60.searchRule = "equals";
            inputParam60.relatedPropertyName = field.propertyName;
            inputParam60.validateRule = '';
            inputParam60.requestType = 'BODY';
            inputParam60.array = field.propertyType.includes('List') || field.propertyType.includes('[]');
            inputParam60.children = [];
            inputParam60.notNull = field.notNull;
            inputParam60.propertyName = field.propertyName;
            inputParam60.propertyType = field.propertyType;
            inputParam60.dataDomainId = field.dataDomainId;
            downloadTemplate.inputParams.push(inputParam60);
        }
        return downloadTemplate;
    }

    /**
     * 查询审批任务列表
     * @param className
     */
    private getProcessTasksFlowApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'processTasks';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/process-tasks/{id}';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'GET';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '新版查询审批任务列表';
        apiDefinitionBase60.apiType = 'PROCESS_TASKS';
        apiDefinitionBase60.status = 'FINISH';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];
        return downloadTemplate;
    }

    /**
     * 查询流程图
     * @param className
     */
    private getProcessChartFlowApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'processChart';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/process-chart/{id}';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'GET';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '新版查询流程图';
        apiDefinitionBase60.apiType = 'PROCESS_CHART';
        apiDefinitionBase60.status = 'FINISH';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];
        return downloadTemplate;
    }

    /**
     * 查询流程状态
     * @param className
     */
    private getProcessStatusFlowApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'processStatus';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/process-status/{id}';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'GET';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '查询流程状态';
        apiDefinitionBase60.apiType = 'PROCESS_STATUS';
        apiDefinitionBase60.status = 'FINISH';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];
        return downloadTemplate;
    }

    /**
     * 获取节点模型字段权限和操作权限
     * @param className
     */
    private getProcessPermsFlowApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const apiDefinition60 = new ApiDefinition_6_0();
        apiDefinition60.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'processPerms';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/process-perms';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'POST';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '获取节点模型字段权限和操作权限';
        apiDefinitionBase60.apiType = 'PROCESS_PERMS';
        apiDefinitionBase60.status = 'FINISH';
        apiDefinition60.base = apiDefinitionBase60;
        apiDefinition60.inputParams = [];
        apiDefinition60.apiOrders = [];
        apiDefinition60.outParams = [];
        for (const field of fields) {
            const inputParam60 = new InputParam_6_0();
            inputParam60.buildIn = false;
            inputParam60.propertyDisplayName = field.columnDisplayName;
            inputParam60.searchRule = "equals";
            inputParam60.relatedPropertyName = field.propertyName;
            inputParam60.validateRule = '';
            inputParam60.requestType = 'BODY';
            inputParam60.array = false;
            inputParam60.children = [];
            inputParam60.notNull = false;
            inputParam60.propertyName = field.propertyName;
            inputParam60.propertyType = field.propertyType;
            inputParam60.dataDomainId = field.dataDomainId;
            apiDefinition60.inputParams.push(inputParam60);
        }
        return apiDefinition60;
    }

    /**
     * 根据IDS删除API
     * @param className
     */
    private getDeleteByIdsApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'deleteByIds';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/delete-by-ids';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'POST';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '根据IDS删除';
        apiDefinitionBase60.apiType = 'BATCH_DELETE';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];
        return downloadTemplate;
    }

    /**
     * 根据条件删除API
     * @param className
     */
    private getDeleteByParamApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'deleteByParam';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/delete-by-param';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'POST';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '根据条件删除';
        apiDefinitionBase60.apiType = 'DELETE_BY_PARAM';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];
        for (const field of fields) {
            const inputParam60 = new InputParam_6_0();
            inputParam60.buildIn = false;
            inputParam60.propertyDisplayName = field.columnDisplayName;
            inputParam60.searchRule = "equals";
            inputParam60.relatedPropertyName = field.propertyName;
            inputParam60.validateRule = '';
            inputParam60.requestType = 'BODY';
            inputParam60.array = false;
            inputParam60.children = [];
            inputParam60.notNull = false;
            inputParam60.dataDomainId = field.dataDomainId;
            inputParam60.propertyName = field.propertyName;
            inputParam60.propertyType = field.propertyType;
            if (field.propertyType == 'Enum' && field.columnConfig && field.columnConfig.enum && field.columnConfig.enum.type) {
                inputParam60.enumType = field.columnConfig.enum.type
            }
            downloadTemplate.inputParams.push(inputParam60);
        }
        return downloadTemplate;
    }

    /**
     * 高级不分页查询API
     * @param className
     */
    private getAdvanceListApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'advanceList';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/advance-list';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'POST';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '高级不分页查询';
        apiDefinitionBase60.apiType = 'ADVANCE_FINDALL';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];
        for (const field of fields) {
            const inputParam60 = new InputParam_6_0();
            inputParam60.buildIn = false;
            inputParam60.propertyDisplayName = field.columnDisplayName;
            inputParam60.searchRule = "equals";
            inputParam60.relatedPropertyName = field.propertyName;
            inputParam60.validateRule = '';
            inputParam60.requestType = 'BODY';
            inputParam60.array = false;
            inputParam60.children = [];
            inputParam60.notNull = false;
            inputParam60.propertyName = field.propertyName;
            inputParam60.propertyType = field.propertyType;
            inputParam60.dataDomainId = field.dataDomainId;
            downloadTemplate.inputParams.push(inputParam60);

            const outParam60 = new OutParam_6_0();
            outParam60.propertyDisplayName = field.columnDisplayName;
            outParam60.relatedPropertyName = field.propertyName;
            outParam60.array = false;
            outParam60.children = [];
            outParam60.propertyName = field.propertyName;
            outParam60.propertyType = field.propertyType;
            outParam60.returnRule = '';
            if (field.propertyType == 'Enum' && field.columnConfig && field.columnConfig.enum && field.columnConfig.enum.type) {
                outParam60.enumType = field.columnConfig.enum.type
            }
            outParam60.dataDomainId = field.dataDomainId;
            outParam60.dictCode = field.dictCode;
            downloadTemplate.outParams.push(outParam60);
        }
        return downloadTemplate;
    }

    /**
     * 根据ID查询API
     * @param className
     */
    private getFindByIdApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'findById';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/{id}';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'GET';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '根据ID查询';
        apiDefinitionBase60.apiType = 'FINDONE';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];
        for (const field of fields) {
            const outParam60 = new OutParam_6_0();
            outParam60.propertyDisplayName = field.columnDisplayName;
            outParam60.relatedPropertyName = field.propertyName;
            outParam60.array = false;
            outParam60.children = [];
            outParam60.propertyName = field.propertyName;
            outParam60.propertyType = field.propertyType;
            outParam60.returnRule = '';
            if (field.propertyType == 'Enum' && field.columnConfig && field.columnConfig.enum && field.columnConfig.enum.type) {
                outParam60.enumType = field.columnConfig.enum.type
            }
            outParam60.dataDomainId = field.dataDomainId;
            outParam60.dictCode = field.dictCode;
            downloadTemplate.outParams.push(outParam60);
        }
        return downloadTemplate;
    }

    /**
     * 高级根据条件查询数量API
     * @param className
     */
    private getAdvanceListCountApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'advanceListCount';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/advance-list-count';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'POST';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '高级根据条件查询数量';
        apiDefinitionBase60.apiType = 'ADVANCE_COUNT_SEARCH';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];
        for (const field of fields) {
            const inputParam60 = new InputParam_6_0();
            inputParam60.buildIn = false;
            inputParam60.propertyDisplayName = field.columnDisplayName;
            inputParam60.searchRule = "equals";
            inputParam60.relatedPropertyName = field.propertyName;
            inputParam60.validateRule = '';
            inputParam60.requestType = 'BODY';
            inputParam60.array = false;
            inputParam60.children = [];
            inputParam60.notNull = false;
            inputParam60.propertyName = field.propertyName;
            inputParam60.propertyType = field.propertyType;
            inputParam60.dataDomainId = field.dataDomainId;
            downloadTemplate.inputParams.push(inputParam60);

            const outParam60 = new OutParam_6_0();
            outParam60.propertyDisplayName = field.columnDisplayName;
            outParam60.relatedPropertyName = field.propertyName;
            outParam60.array = false;
            outParam60.children = [];
            outParam60.propertyName = field.propertyName;
            outParam60.propertyType = field.propertyType;
            outParam60.returnRule = '';
            outParam60.dataDomainId = field.dataDomainId;
            outParam60.dictCode = field.dictCode;
            downloadTemplate.outParams.push(outParam60);
        }
        return downloadTemplate;
    }

    /**
     * 根据ID删除API
     * @param className
     */
    private getDeleteByIdApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'deleteById';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/{id}';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'DELETE';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '根据ID删除';
        apiDefinitionBase60.apiType = 'DELETE';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];
        return downloadTemplate;
    }

    /**
     * 高级分页列表查询API
     * @param className
     */
    private getAdvancePageListApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'advancePageList';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/advance-page-list';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'POST';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '高级分页列表查询';
        apiDefinitionBase60.apiType = 'ADVANCE_SEARCH';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];

        for (const field of fields) {
            const inputParam60 = new InputParam_6_0();
            inputParam60.buildIn = false;
            inputParam60.propertyDisplayName = field.columnDisplayName;
            inputParam60.searchRule = "equals";
            inputParam60.relatedPropertyName = field.propertyName;
            inputParam60.validateRule = '';
            inputParam60.requestType = 'BODY';
            inputParam60.array = false;
            inputParam60.children = [];
            inputParam60.notNull = false;
            inputParam60.dataDomainId = field.dataDomainId;
            inputParam60.propertyName = field.propertyName;
            inputParam60.propertyType = field.propertyType;
            downloadTemplate.inputParams.push(inputParam60);

            const outParam60 = new OutParam_6_0();
            outParam60.propertyDisplayName = field.columnDisplayName;
            outParam60.relatedPropertyName = field.propertyName;
            outParam60.array = false;
            outParam60.children = [];
            outParam60.propertyName = field.propertyName;
            outParam60.propertyType = field.propertyType;
            outParam60.returnRule = '';
            if (field.propertyType == 'Enum' && field.columnConfig && field.columnConfig.enum && field.columnConfig.enum.type) {
                outParam60.enumType = field.columnConfig.enum.type
            }
            outParam60.dataDomainId = field.dataDomainId;
            outParam60.dictCode = field.dictCode;
            downloadTemplate.outParams.push(outParam60);
        }
        return downloadTemplate;
    }

    /**
     * 高级导出API
     * @param className
     */
    private getAdvanceExportApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'advanceExport';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className) + '/advance-export';
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'POST';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '高级导出';
        apiDefinitionBase60.apiType = 'ADVANCE_EXPORT';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];

        for (const field of fields) {
            const inputParam60 = new InputParam_6_0();
            inputParam60.buildIn = false;
            inputParam60.propertyDisplayName = field.columnDisplayName;
            inputParam60.searchRule = "equals";
            inputParam60.relatedPropertyName = field.propertyName;
            inputParam60.validateRule = '';
            inputParam60.requestType = 'BODY';
            inputParam60.array = false;
            inputParam60.children = [];
            inputParam60.notNull = false;
            inputParam60.dataDomainId = field.dataDomainId;
            inputParam60.propertyName = field.propertyName;
            inputParam60.propertyType = field.propertyType;
            downloadTemplate.inputParams.push(inputParam60);

            const outParam60 = new OutParam_6_0();
            outParam60.propertyDisplayName = field.columnDisplayName;
            outParam60.relatedPropertyName = field.propertyName;
            outParam60.array = false;
            outParam60.children = [];
            outParam60.propertyName = field.propertyName;
            outParam60.propertyType = field.propertyType;
            outParam60.returnRule = '';
            if (field.propertyType == 'Enum' && field.columnConfig && field.columnConfig.enum && field.columnConfig.enum.type) {
                outParam60.enumType = field.columnConfig.enum.type
            }
            outParam60.dataDomainId = field.dataDomainId;
            outParam60.dictCode = field.dictCode;
            downloadTemplate.outParams.push(outParam60);
        }
        return downloadTemplate;
    }

    /**
     * 单条更新API
     * @param className
     */
    private getUpdateApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'update';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className);
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'PUT';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '单条更新';
        apiDefinitionBase60.apiType = 'UPDATE';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];

        for (const field of fields) {
            const inputParam60 = new InputParam_6_0();
            inputParam60.buildIn = field.isSysColumn;
            inputParam60.propertyDisplayName = field.columnDisplayName;
            inputParam60.searchRule = "equals";
            inputParam60.relatedPropertyName = field.propertyName;
            inputParam60.validateRule = '';
            inputParam60.requestType = 'BODY';
            inputParam60.array = field.propertyType.includes('List') || field.propertyType.includes('[]');
            inputParam60.children = [];
            inputParam60.notNull = field.notNull;
            inputParam60.dataDomainId = field.dataDomainId;
            inputParam60.propertyName = field.propertyName;
            inputParam60.propertyType = field.propertyType;
            if (field.propertyType == 'Enum' && field.columnConfig && field.columnConfig.enum && field.columnConfig.enum.type) {
                inputParam60.enumType = field.columnConfig.enum.type
            }
            downloadTemplate.inputParams.push(inputParam60);
        }
        return downloadTemplate;
    }

    /**
     * 单条新增
     * @param className
     */
    private getSaveApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
        const downloadTemplate = new ApiDefinition_6_0();
        downloadTemplate.exposeApi = '0';
        const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
        apiDefinitionBase60.recordOutputParams = false;
        apiDefinitionBase60.maxPageSize = 10000;
        apiDefinitionBase60.methodName = 'save';
        apiDefinitionBase60.className = className;
        apiDefinitionBase60.permission = 'authorization';
        apiDefinitionBase60.url = '/api/v1/table/' + util.uncapFirst(className);
        apiDefinitionBase60.maxRemoveSize = 10000;
        apiDefinitionBase60.httpType = 'POST';
        apiDefinitionBase60.recordInputParams = false;
        apiDefinitionBase60.enableLog = false;
        apiDefinitionBase60.relatedClassName = className;
        apiDefinitionBase60.methodDisplayName = '单条新增';
        apiDefinitionBase60.apiType = 'CREATE';
        apiDefinitionBase60.status = 'FINISH';
        downloadTemplate.base = apiDefinitionBase60;
        downloadTemplate.inputParams = [];
        downloadTemplate.apiOrders = [];
        downloadTemplate.outParams = [];

        for (const field of fields) {
            const inputParam60 = new InputParam_6_0();
            inputParam60.buildIn = field.isSysColumn;
            inputParam60.propertyDisplayName = field.columnDisplayName;
            inputParam60.searchRule = "equals";
            inputParam60.relatedPropertyName = field.propertyName;
            inputParam60.validateRule = '';
            inputParam60.requestType = 'BODY';
            inputParam60.array = field.propertyType.includes('List') || field.propertyType.includes('[]');
            inputParam60.children = [];
            inputParam60.notNull = field.notNull;
            inputParam60.dataDomainId = field.dataDomainId;
            inputParam60.propertyName = field.propertyName;
            inputParam60.propertyType = field.propertyType;
            if (field.propertyType == 'Enum' && field.columnConfig && field.columnConfig.enum && field.columnConfig.enum.type) {
                inputParam60.enumType = field.columnConfig.enum.type
            }
            downloadTemplate.inputParams.push(inputParam60);

            const outParam60 = new OutParam_6_0();
            outParam60.propertyDisplayName = field.columnDisplayName;
            outParam60.relatedPropertyName = field.propertyName;
            outParam60.array = false;
            outParam60.children = [];
            outParam60.propertyName = field.propertyName;
            outParam60.propertyType = field.propertyType;
            outParam60.returnRule = '';
            if (field.propertyType == 'Enum' && field.columnConfig && field.columnConfig.enum && field.columnConfig.enum.type) {
                outParam60.enumType = field.columnConfig.enum.type
            }
            outParam60.dataDomainId = field.dataDomainId;
            outParam60.dictCode = field.dictCode;
            downloadTemplate.outParams.push(outParam60);
        }
        return downloadTemplate;
    }

}
