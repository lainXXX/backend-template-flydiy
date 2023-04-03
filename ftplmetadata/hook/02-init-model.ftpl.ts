import {fs, path, MD, env, ejs, _alias, _fn, util} from '@flydiy/sandbox';
import {LogicInfo_7_0} from "./04-init-logic.ftpl";
import {queryProject} from "./db-query/query-project";
import {queryModel} from "./db-query/query-model";
import {queryLogic} from "./db-query/query-logic";
import {querySql} from "./db-query/query-sql";

export async function preHandle(): Promise<void> {

    await queryProject();
    await queryModel();
    await queryLogic();
    await querySql();

    const models: Model_7_0[] = MD.models;
    const modelColumns: ModelColumn_7_0[] = MD.modelColumns;
    const modelIndexs: ModelIndex_7_0[] = MD.modelIndexs ? MD.modelIndexs : [];

    const requiredRules: RequiredRule_7_0[] = MD.requiredRules;

    const tables: TableInfo_6_0[] = [];
    for (const model of models) {
        const tableInfo = new TableInfo_6_0();
        const table = new Table_6_0();
        const indexJson: IndexJson_6_0[] = [];
        table.id = model.id;
        table.className = util.capFirst(model.code);
        table.tableDisplayName = model.displayName;
        table.logicEnable = (model.enableLogicDelete === '1');
        table.tableName = model.name;
        //工作流
        table.workKey = model.workflowCode;
        table.workName = model.workflowName;
        table.workTenantId = '';

        // 组合唯一索引，一个实体可能有多个
        const uniIndexMap: Map<string, string[]> = new Map();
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
            }
        }

        if (uniIndexMap.size > 0) {
            uniIndexMap.forEach((value: string[], key: string) => {
                const index = new IndexJson_6_0();
                index.indexName = key;
                index.columns = value;
                indexJson.push(index);
            });

            table.indexJson = indexJson;
        }

        let tableExtendJson_6_0: ExtendJson_6_0 = null;
        if (model.extendJson) {
            tableExtendJson_6_0 = JSON.parse(model.extendJson);
        }
        table.extendJson = tableExtendJson_6_0;

        tableInfo.table = table;

        const fields: Field_6_0[] = [];
        for (const column of modelColumns) {
            if (column.modelId === model.id) {
                const field = new Field_6_0();
                field.bizType = column.bizType;
                field.orderNo = column.sort;
                field.columnDisplayName = column.displayName;
                field.notNull = (column.nullable === '0');
                field.primaryKeyGenerationType = column.primaryKeyPolicy;
                field.dataPrecision = column.numberPrecision;
                field.propertyName = column.fieldName;
                field.propertyType = column.codeFieldType;
                field.searchType = column.searchType;
                field.orderType = column.orderType;
                field.dataDomainId = column.dataDomainId;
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
                field.columnName = column.name;
                field.primaryKey = (column.isPrimaryKey === '1');
                field.logicDelval = 1;
                field.enableTreeList = column.enableTreeList;
                let extendJson_6_0: ExtendJson_6_0 = null;
                if (column.extendJson != undefined && column.extendJson != null) {
                    extendJson_6_0 = JSON.parse(column.extendJson);
                }
                field.extendJson = extendJson_6_0;
                fields.push(field);
            }
        }
        tableInfo.fields = fields;
        tableInfo.apiDefinitions = getDefaultApi(table.className, fields);
        if (model.enableWorkflow === '1') {
            const api1 = getStartFlowApi(table.className, fields);
            const api2 = getApprovalFlowApi(table.className, fields);
            tableInfo.apiDefinitions.push(api1);
            tableInfo.apiDefinitions.push(api2);
        }
        tables.push(tableInfo)
    }
    MD.setValue('tables', tables);
    MD.setValue('requiredRules', requiredRules);
}

function getDefaultApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0[] {
    const apiDefinition60s: ApiDefinition_6_0[] = [];

    // apiDefinition60s.push(getDownloadTemplateApi(className,fields));
    fields.forEach(field => {
        //模型有父子关系才生成树形接口
        if (field.enableTreeList === '1') {
            apiDefinition60s.push(getTreeListApi(className, fields));
            return;
        }
    })
    apiDefinition60s.push(getListApi(className, fields));
    apiDefinition60s.push(getSaveBatchApi(className, fields));
    apiDefinition60s.push(getImportExcelApi(className, fields));
    apiDefinition60s.push(getDeleteByIdsApi(className, fields));
    apiDefinition60s.push(getDeleteByParamApi(className, fields));
    apiDefinition60s.push(getAdvanceListApi(className, fields));
    apiDefinition60s.push(getFindByIdApi(className, fields));
    apiDefinition60s.push(getAdvanceListCountApi(className, fields));
    apiDefinition60s.push(getDeleteByIdApi(className, fields));
    apiDefinition60s.push(getAdvancePageListApi(className, fields));
    apiDefinition60s.push(getFindByIdsApi(className, fields));
    apiDefinition60s.push(getSaveOrUpdateApi(className, fields));
    apiDefinition60s.push(getBatchUpdateApi(className, fields));
    apiDefinition60s.push(getPageListApi(className, fields));
    apiDefinition60s.push(getExportApi(className, fields));
    apiDefinition60s.push(getUpdateApi(className, fields));
    apiDefinition60s.push(getListOneApi(className, fields));
    apiDefinition60s.push(getListCountApi(className, fields));
    apiDefinition60s.push(getAdvanceListOneApi(className, fields));
    apiDefinition60s.push(getSaveApi(className, fields));
    return apiDefinition60s;
}

/**
 * 根据条件查询数量
 * @param className
 */
function getAdvanceListOneApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'advanceListOne';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/table/' + className.toLowerCase() + '/advance-list-one';
    apiDefinitionBase60.maxRemoveSize = 100;
    apiDefinitionBase60.httpType = 'POST';
    apiDefinitionBase60.recordInput = false;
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
        downloadTemplate.outParams.push(outParam60);
    }
    return downloadTemplate;
}

/**
 * 根据条件查询数量
 * @param className
 */
function getListCountApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'listCount';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/table/' + className.toLowerCase() + '/list-count';
    apiDefinitionBase60.maxRemoveSize = 100;
    apiDefinitionBase60.httpType = 'POST';
    apiDefinitionBase60.recordInput = false;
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
        inputParam60.propertyName = field.propertyName;
        inputParam60.propertyType = field.propertyType;
        downloadTemplate.inputParams.push(inputParam60);
    }
    return downloadTemplate;
}

/**
 * 单条记录查询
 * @param className
 */
function getListOneApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'listOne';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/table/' + className.toLowerCase() + '/list-one';
    apiDefinitionBase60.maxRemoveSize = 100;
    apiDefinitionBase60.httpType = 'POST';
    apiDefinitionBase60.recordInput = false;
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
        downloadTemplate.outParams.push(outParam60);
    }
    return downloadTemplate;
}

/**
 * 不分页列表查询API
 * @param className
 */
function getPageListApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'pageList';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/table/' + className.toLowerCase() + '/page-list';
    apiDefinitionBase60.maxRemoveSize = 100;
    apiDefinitionBase60.httpType = 'POST';
    apiDefinitionBase60.recordInput = false;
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
        downloadTemplate.outParams.push(outParam60);
    }
    return downloadTemplate;
}

/**
 * 批量更新
 * @param className
 */
function getBatchUpdateApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'updateBatch';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/table/' + className.toLowerCase() + '/update-batch';
    apiDefinitionBase60.maxRemoveSize = 100;
    apiDefinitionBase60.httpType = 'PUT';
    apiDefinitionBase60.recordInput = false;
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
    }
    return downloadTemplate;
}

/**
 * 单条新增或更新
 * @param className
 */
function getSaveOrUpdateApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'saveOrUpdate';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/table/' + className.toLowerCase() + '/save-or-update';
    apiDefinitionBase60.maxRemoveSize = 100;
    apiDefinitionBase60.httpType = 'POST';
    apiDefinitionBase60.recordInput = false;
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
    }
    return downloadTemplate;
}

/**
 * 根据IDS查询
 * @param className
 */
function getFindByIdsApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'findByIds';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/table/' + className.toLowerCase() + '/find-by-ids';
    apiDefinitionBase60.maxRemoveSize = 100;
    apiDefinitionBase60.httpType = 'POST';
    apiDefinitionBase60.recordInput = false;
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
        downloadTemplate.outParams.push(outParam60);
    }
    return downloadTemplate;
}

/**
 * 下载模板API
 * @param className
 */
function getDownloadTemplateApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'downloadTemplate';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/table/' + className.toLowerCase() + '/download-template';
    apiDefinitionBase60.maxRemoveSize = 100;
    apiDefinitionBase60.httpType = 'POST';
    apiDefinitionBase60.recordInput = false;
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
function getTreeListApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = -1;
    apiDefinitionBase60.methodName = 'treeList';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/table/' + className.toLowerCase() + '/tree-list';
    apiDefinitionBase60.maxRemoveSize = 100;
    apiDefinitionBase60.httpType = 'POST';
    apiDefinitionBase60.recordInput = false;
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
        downloadTemplate.inputParams.push(inputParam60);

        const outParam60 = new OutParam_6_0();
        outParam60.propertyDisplayName = field.columnDisplayName;
        outParam60.relatedPropertyName = field.propertyName;
        outParam60.array = false;
        outParam60.children = [];
        outParam60.propertyName = field.propertyName;
        outParam60.propertyType = field.propertyType;
        outParam60.returnRule = '';
        downloadTemplate.outParams.push(outParam60);
    }
    return downloadTemplate;
}

/**
 * 不分页列表查询API
 * @param className
 */
function getListApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'list';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/table/' + className.toLowerCase() + '/list';
    apiDefinitionBase60.maxRemoveSize = 100;
    apiDefinitionBase60.httpType = 'POST';
    apiDefinitionBase60.recordInput = false;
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
        downloadTemplate.inputParams.push(inputParam60);

        const outParam60 = new OutParam_6_0();
        outParam60.propertyDisplayName = field.columnDisplayName;
        outParam60.relatedPropertyName = field.propertyName;
        outParam60.array = false;
        outParam60.children = [];
        outParam60.propertyName = field.propertyName;
        outParam60.propertyType = field.propertyType;
        outParam60.returnRule = '';
        downloadTemplate.outParams.push(outParam60);
    }
    return downloadTemplate;
}

/**
 * 批量新增API
 * @param className
 */
function getSaveBatchApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'saveBatch';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/table/' + className.toLowerCase() + '/save-batch';
    apiDefinitionBase60.maxRemoveSize = 100;
    apiDefinitionBase60.httpType = 'POST';
    apiDefinitionBase60.recordInput = false;
    apiDefinitionBase60.enableLog = false;
    apiDefinitionBase60.relatedClassName = className;
    apiDefinitionBase60.methodDisplayName = '批量新增';
    apiDefinitionBase60.apiType = 'BATCH_CREATE';
    apiDefinitionBase60.status = 'FINISH';
    downloadTemplate.base = apiDefinitionBase60;
    downloadTemplate.inputParams = [];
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
    }
    downloadTemplate.apiOrders = [];
    downloadTemplate.outParams = [];
    return downloadTemplate;
}

/**
 * 导入API
 * @param className
 */
function getImportExcelApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'importExcel';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/table/' + className.toLowerCase() + '/import-excel';
    apiDefinitionBase60.maxRemoveSize = 100;
    apiDefinitionBase60.httpType = 'POST';
    apiDefinitionBase60.recordInput = false;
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
    }
    return downloadTemplate;
}

/**
 * 导出API
 * @param className
 */
function getExportApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'export';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/table/' + className.toLowerCase() + '/export';
    apiDefinitionBase60.maxRemoveSize = 100;
    apiDefinitionBase60.httpType = 'POST';
    apiDefinitionBase60.recordInput = false;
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
        downloadTemplate.outParams.push(outParam60);
    }
    return downloadTemplate;
}

/**
 * 流程审批
 * @param className
 */
function getApprovalFlowApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'flowApproval';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/table/' + className.toLowerCase() + '/flow-approval';
    apiDefinitionBase60.maxRemoveSize = 100;
    apiDefinitionBase60.httpType = 'POST';
    apiDefinitionBase60.recordInput = false;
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
    }
    return downloadTemplate;
}

/**
 * 启动流程
 * @param className
 */
function getStartFlowApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'startFlow';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/table/' + className.toLowerCase() + '/start-flow';
    apiDefinitionBase60.maxRemoveSize = 100;
    apiDefinitionBase60.httpType = 'POST';
    apiDefinitionBase60.recordInput = false;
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
    }
    return downloadTemplate;
}

/**
 * 根据IDS删除API
 * @param className
 */
function getDeleteByIdsApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'deleteByIds';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/table/' + className.toLowerCase() + '/delete-by-ids';
    apiDefinitionBase60.maxRemoveSize = 100;
    apiDefinitionBase60.httpType = 'POST';
    apiDefinitionBase60.recordInput = false;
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
function getDeleteByParamApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'deleteByParam';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/table/' + className.toLowerCase() + '/delete-by-param';
    apiDefinitionBase60.maxRemoveSize = 100;
    apiDefinitionBase60.httpType = 'POST';
    apiDefinitionBase60.recordInput = false;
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
        inputParam60.propertyName = field.propertyName;
        inputParam60.propertyType = field.propertyType;
        downloadTemplate.inputParams.push(inputParam60);
    }
    return downloadTemplate;
}

/**
 * 高级不分页查询API
 * @param className
 */
function getAdvanceListApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'advanceList';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/table/' + className.toLowerCase() + '/advance-list';
    apiDefinitionBase60.maxRemoveSize = 100;
    apiDefinitionBase60.httpType = 'POST';
    apiDefinitionBase60.recordInput = false;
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
        downloadTemplate.inputParams.push(inputParam60);

        const outParam60 = new OutParam_6_0();
        outParam60.propertyDisplayName = field.columnDisplayName;
        outParam60.relatedPropertyName = field.propertyName;
        outParam60.array = false;
        outParam60.children = [];
        outParam60.propertyName = field.propertyName;
        outParam60.propertyType = field.propertyType;
        outParam60.returnRule = '';
        downloadTemplate.outParams.push(outParam60);
    }
    return downloadTemplate;
}

/**
 * 根据ID查询API
 * @param className
 */
function getFindByIdApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'findById';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/table/' + className.toLowerCase() + '/{id}';
    apiDefinitionBase60.maxRemoveSize = 100;
    apiDefinitionBase60.httpType = 'GET';
    apiDefinitionBase60.recordInput = false;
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
        downloadTemplate.outParams.push(outParam60);
    }
    return downloadTemplate;
}

/**
 * 高级根据条件查询数量API
 * @param className
 */
function getAdvanceListCountApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'advanceListCount';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/table/' + className.toLowerCase() + '/advance-list-count';
    apiDefinitionBase60.maxRemoveSize = 100;
    apiDefinitionBase60.httpType = 'POST';
    apiDefinitionBase60.recordInput = false;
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
        downloadTemplate.inputParams.push(inputParam60);

        const outParam60 = new OutParam_6_0();
        outParam60.propertyDisplayName = field.columnDisplayName;
        outParam60.relatedPropertyName = field.propertyName;
        outParam60.array = false;
        outParam60.children = [];
        outParam60.propertyName = field.propertyName;
        outParam60.propertyType = field.propertyType;
        outParam60.returnRule = '';
        downloadTemplate.outParams.push(outParam60);
    }
    return downloadTemplate;
}

/**
 * 根据ID删除API
 * @param className
 */
function getDeleteByIdApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'deleteById';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/table/' + className.toLowerCase() + '/{id}';
    apiDefinitionBase60.maxRemoveSize = 100;
    apiDefinitionBase60.httpType = 'DELETE';
    apiDefinitionBase60.recordInput = false;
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
function getAdvancePageListApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'advancePageList';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/table/' + className.toLowerCase() + '/advance-page-list';
    apiDefinitionBase60.maxRemoveSize = 100;
    apiDefinitionBase60.httpType = 'POST';
    apiDefinitionBase60.recordInput = false;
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
        downloadTemplate.outParams.push(outParam60);
    }
    return downloadTemplate;
}

/**
 * 单条更新API
 * @param className
 */
function getUpdateApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'update';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/table/' + className.toLowerCase();
    apiDefinitionBase60.maxRemoveSize = 100;
    apiDefinitionBase60.httpType = 'PUT';
    apiDefinitionBase60.recordInput = false;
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
    }
    return downloadTemplate;
}

/**
 * 单条新增
 * @param className
 */
function getSaveApi(className: string, fields: Field_6_0[]): ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'save';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/table/' + className.toLowerCase();
    apiDefinitionBase60.maxRemoveSize = 100;
    apiDefinitionBase60.httpType = 'POST';
    apiDefinitionBase60.recordInput = false;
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
        downloadTemplate.outParams.push(outParam60);
    }
    return downloadTemplate;
}

export class Model_7_0 {
    id: string; //模型ID
    code: string;//类名
    name: string;//表名
    displayName: string;//模型展示名称
    description: string;//描述
    treeNames: string;//模型全路径
    enableWorkflow: string;//开启流程
    workflowCode: string;//流程编码
    workflowName: string;//流程名称
    enableTenant: string;//开启租户管理
    tenantColumn: string;//租户字段
    enableLogicDelete: string;//开启逻辑删除
    logicDeleteColumn: string;//逻辑删除字段
    extendJson: string; // 拓展注解对象
}

export class ModelColumn_7_0 {
    id: string;//模型字段ID
    name: string;//字段名称
    displayName: string;//字段展示名称
    fieldName: string;//属性名称
    modelId: string;//模型ID
    dataDomainId: string;//数据域ID
    isPrimaryKey: string;//是否主键
    primaryKeyPolicy: string;//主键策略
    uiSuggest: string;//UI策略
    length: number;//长度
    codeFieldType: string;// 代码属性类型
    numberPrecision: number;//精度
    nullable: string;//能否为空
    defaultValue: string;//默认值
    dictCode: string;//字典编码
    refModelId: string;//引用模型ID
    refModelColumnId: string;//引用模型字段ID
    isSysColumn: string;//是否系统字段
    sort: number;//排序值
    sequenceRule: string;//序列号规则
    sequenceRuleStatus: string;//序列号规则状态
    extendJson: string; // 拓展注解对象
    searchType: string; // 查询规则
    orderType: string; // 排序规则
    enableTreeList: string; // 是否树形查询接口
    bizType: string; // 业务类型
}

export class ModelIndex_7_0 {
    indexName: string;//索引名称
    modelId: string;//模型ID
    indexType: string;//索引类型
    columnName: string;//字段名称
    direction: string;//索引排序方向
}

export class TableInfo_6_0 {
    table: Table_6_0;
    fields: Field_6_0[];
    apiDefinitions: ApiDefinition_6_0[]
}

export class Table_6_0 {
    id: String;
    className: string;
    tableDisplayName: string;
    logicEnable: boolean;
    tableName: string;
    indexJson: IndexJson_6_0[];
    workTenantId: string;//工作流租户ID
    workName: string;//工作流名称
    workKey: string;//工作流key
    extendJson: ExtendJson_6_0; // 拓展注解对象
}

export class IndexJson_6_0 {
    indexName: string; // 组合索引名
    columns: string[]; // 组合索引字段
}

export class Field_6_0 {
    dataDomainId: string;//数据域ID
    sequenceRule: string;  //序列号规则
    sequenceRuleStatus: string; //序列号规则状态
    orderNo: number;  //排序序号
    columnDisplayName: string; //属性名称
    notNull: boolean; //是否允许为空
    primaryKeyGenerationType: string; //主键策略
    dataPrecision: number; //精度
    columnType: string; //模板没有用到
    propertyName: string; //数据类型
    propertyType: string; //字段名称
    unique: boolean; //是否唯一
    dataMaxLength: number; //数据长度
    logic: boolean; //是否逻辑删除
    columnName: string; //数据字段名
    primaryKey: boolean;//主键
    logicDelval: number;//
    extendJson: ExtendJson_6_0; // 拓展注解对象
    searchType: string; // 查询规则
    orderType: string; // 排序规则
    enableTreeList: string; // 是否有树形查询接口
    bizType: string; // 业务类型
}

export class ExtendJson_6_0 {
    fill: string; //自动填充注解
    annotation: ExtendJsonAnnotation_6_0; // 自定义注解
}

export class ExtendJsonAnnotation_6_0 {
    type: string; // 方式 cover覆盖 append追加
    name: String; // 注解名称，多个逗号分隔
}

export class ApiDefinition_6_0 {
    exposeApi: boolean;//是否暴露Controller true/false
    base: ApiDefinitionBase_6_0;
    inputParams: InputParam_6_0[];
    outParams: OutParam_6_0[];
    actionNodes: LogicActionNode_7_0[];
    sqlNodes: LogicSqlNode_7_0[];
    apiOrders: ApiOrder_6_0[]; // v7.0舍弃
}

export class SqlDetail_6_0 {
    sqlType: string;//sql语法,MYBATIS:mybatis语法 , SQL:sql语法
    sqlStatemen: string;//原始的SQL语句
    sqlParseStatement: string;//解析后的sql语句
}

export class ApiOrder_6_0 {
    orderRule: string;//排序规则 ASC DESC
    orderIndex: string;//排序索引
    propertyName: string;//属性名
    relatedPropertyName: string;//DTO主表PO属性名
}

/**
 * 参数基类
 */
export class ApiParamBase<T> {
    id!: string;// Id
    parentId: string;

    name!: string;// 名称
    propertyType: string;//java类型
    propertyName: string;//属性名
    propertyDisplayName: string;//入参显示名
    relatedPropertyName: string;//DTO主表PO属性名
    array: boolean;//是否数组true false
    children: ApiParamBase<T>[] = [];
}

export class InputParam_6_0 extends ApiParamBase<InputParam_6_0> {
    requestType: string;//请求类型 BODY QUERY
    requestSubType: string;//请求类型 BODY：JSON、FORM； QUERY：QUERY_STRING、PATH

    notNull: boolean;//true false
    buildIn: boolean;//是否内置参数true false
    searchRule: string;//查询规则
    validateRule: string;//验证规则
}

export class OutParam_6_0 extends ApiParamBase<OutParam_6_0> {
    returnRule: string;//返回规则
}

export class ApiDefinitionBase_6_0 {
    methodName: string;//接口编码
    className: string;//类名
    permission: string;//权限控制(authorization:授权访问,登录访问:login,免登录:guest)（只有高级查询会用到，这期不做设置默认值，授权）
    url: string;//接口地址
    httpType: string;//Http请求方式
    maxPageSize: number;//分页大小（这期不做，设置默认值200）
    maxRemoveSize: number;//最大删除数量（这期不做，设置默认值200）
    enableLog: boolean;//是否启用日志记录（这期不做，设置默认值false）
    recordInput: boolean;//是否记录入参（这期不做）
    recordOutput: boolean;//是否记录出参（这期不做）
    relatedClassName: string;//关联的类名
    methodDisplayName: string;//接口名称
    apiType: string;//API类型
    status: string;//API完成状态 FINISH UNFINISH
    sourceCode: string;
}

/**
 * 逻辑执行服务节点数据
 */
export class LogicActionNode_7_0 {
    logicId: string;
    logicCode: string;
    logicName: string;
    logicClassName: string;
    refType: string; // 引用方法类型（LogicActionRefType：Logic--逻辑、Model--模型逻辑、System--系统逻辑）

    // 执行服务的数据模型（根据modelType区分是数据表模型还是主从模型）
    modelId: string; // 引用模型Id
    modelType: string;  // 引用对象类型（ENTITY、DTO）默认为ENTITY，如果选择的模型包含引用对象--DTO
    modelCode: string; // 引用模型编码
    modelName: string; // 引用模型名称
    modelDisplayName: string; // 引用模型名称

    // 执行服务的方法名称
    methodId: string; // 引用方法Id
    methodApiType: string; // 引用方法Api类型：SEARCH、FIND_BY_ID
    methodName: string; // 引用方法名称
    methodDisplayName: string; // 引用方法名称
    returnVarId: string;
}

/**
 * 逻辑Sql节点数据
 */
export class LogicSqlNode_7_0 {
    logicId: string;
    logicCode: string;
    logicName: string;
    logicClassName: string;
    refType: string; // 'Model' | 'Logic' | 'System' | 'Sql'
    // sql模型
    sqlId: string; // 点击解析Sql后返回的Sql组件Id
    name: string; // Sql编码，默认为SqlModel+6位随机数
    className: string;  // Sq类名
    apiType: string; // 接口类型：分页查询--SEARCH、不分页查询--FINDALL、根据Id查询--FIND_BY_ID
    sqlType: string; // 'COMMON' | 'ADVANCED'
    sqlStatement: string; // 需要解析的sql语句
    sqlParseStatement: string; // 解析之后返回的sql语句
    inputParams: InputParam_6_0[];
    outParams: OutParam_6_0[];
}

/**
 * 必填规则
 */
export class RequiredRule_7_0 {
    requiredJson: string;
    requiredModelIds: string;
    conditionJson: string;
    requiredRuleStr: string; //实际上只用这个
    conditionModelIds: string;
    logicalOperator: string;
}

export async function postHandle(): Promise<void> {
    // console.info('postHandle.metadata--->', alias);
}
