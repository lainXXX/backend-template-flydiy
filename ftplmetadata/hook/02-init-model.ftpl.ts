import {fs, path, MD, env, ejs, _alias, _fn, util } from '@flydiy/sandbox';
import {ApiDefinition_6_0, ApiDefinitionBase_6_0, InputParam_6_0, OutParam_6_0} from "./04-init-logic.ftpl";

export async function preHandle(): Promise<void> {

    const models: Model_7_0[] = MD.models;
    const modelColumns: ModelColumn_7_0[] = MD.modelColumns;
    const modelIndexs: ModelIndex_7_0[] = MD.modelIndexs ? MD.modelIndexs : [];

    const tables: TableInfo_6_0[] = [];
    for (const model of models) {
        const tableInfo = new TableInfo_6_0();
        const table = new Table_6_0();
        table.className = util.capFirst(model.code);
        table.tableDisplayName = model.displayName;
        table.logicEnable = (model.enableLogicDelete === '1');
        table.tableName = model.name;
        tableInfo.table = table;

        const fields: Field_6_0[] = [];
        for (const column of modelColumns) {
            if (column.modelId === model.id) {
                const field = new Field_6_0();
                field.orderNo = column.sort;
                field.columnDisplayName = column.displayName;
                field.notNull = (column.nullable === '0');
                field.primaryKeyGenerationType = column.primaryKeyPolicy;
                field.dataPrecision = column.numberPrecision;
                // field.columnType
                field.propertyName = column.fieldName;
                field.propertyType = column.codeFieldType;
                if(column.dataDomainId === 'REF'){
                    for (const modelColumn of modelColumns) {
                        if(modelColumn.id === column.refModelColumnId){
                            field.propertyType = modelColumn.codeFieldType;
                            break;
                        }
                    }
                }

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
                    && model.logicDeleteColumn === column.name) {
                    field.logic = true;
                }
                field.columnName = column.name;
                field.primaryKey = (column.isPrimaryKey === '1');
                field.logicDelval = 1;
                fields.push(field);
            }
        }
        tableInfo.fields = fields;
        tableInfo.apiDefinitions = getDefaultApi(table.className,fields);
        tables.push(tableInfo)
    }
    MD.setValue('tables', tables);
}

function getDefaultApi(className: string,fields: Field_6_0[]) :ApiDefinition_6_0[]{
    const apiDefinition60s: ApiDefinition_6_0[] = [];

    apiDefinition60s.push(getDownloadTemplateApi(className,fields));
    apiDefinition60s.push(getListApi(className,fields));
    apiDefinition60s.push(getSaveBatchApi(className,fields));
    apiDefinition60s.push(getImportExcelApi(className,fields));
    apiDefinition60s.push(getDeleteByIdsApi(className,fields));
    apiDefinition60s.push(getDeleteByParamApi(className,fields));
    apiDefinition60s.push(getAdvanceListApi(className,fields));
    apiDefinition60s.push(getFindByIdApi(className,fields));
    apiDefinition60s.push(getAdvanceListCountApi(className,fields));
    apiDefinition60s.push(getDeleteByIdApi(className,fields));
    apiDefinition60s.push(getAdvancePageListApi(className,fields));
    apiDefinition60s.push(getUpdateApi(className,fields));
    apiDefinition60s.push(getSaveApi(className,fields));
    return apiDefinition60s;
}

/**
 * 下载模板API
 * @param className
 */
function getDownloadTemplateApi(className: string,fields: Field_6_0[]) :ApiDefinition_6_0{
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'downloadTemplate';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/'+className.toLowerCase()+'/download-template';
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
 * 不分页列表查询API
 * @param className
 */
function getListApi(className: string,fields: Field_6_0[]) :ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'list';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/' + className.toLowerCase() + '/list';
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
        inputParam60.buildIn = true;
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
function getSaveBatchApi(className: string,fields: Field_6_0[]) :ApiDefinition_6_0{
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'saveBatch';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/'+className.toLowerCase()+'/save-batch';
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
        inputParam60.buildIn = true;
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
function getImportExcelApi(className: string,fields: Field_6_0[]) :ApiDefinition_6_0{
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'importExcel';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/'+className.toLowerCase()+'/import-excel';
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
    return downloadTemplate;
}

/**
 * 根据IDS删除API
 * @param className
 */
function getDeleteByIdsApi(className: string,fields: Field_6_0[]) :ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'deleteByIds';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/' + className.toLowerCase() + '/delete-by-ids';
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
function getDeleteByParamApi(className: string,fields: Field_6_0[]) :ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'deleteByParam';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/' + className.toLowerCase() + '/delete-by-param';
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
        inputParam60.buildIn = true;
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
function getAdvanceListApi(className: string,fields: Field_6_0[]) :ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'advanceList';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/' + className.toLowerCase() + '/advance-list';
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
        inputParam60.buildIn = true;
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
function getFindByIdApi(className: string,fields: Field_6_0[]) :ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'findById';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/' + className.toLowerCase() + '/{id}';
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
function getAdvanceListCountApi(className: string,fields: Field_6_0[]) :ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'advanceListCount';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/' + className.toLowerCase() + '/advance-list-count';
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
        inputParam60.buildIn = true;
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
function getDeleteByIdApi(className: string,fields: Field_6_0[]) :ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'deleteById';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/' + className.toLowerCase() + '/{id}';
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
function getAdvancePageListApi(className: string,fields: Field_6_0[]) :ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'advancePageList';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/' + className.toLowerCase() + '/advance-page-list';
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
        inputParam60.buildIn = true;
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
function getUpdateApi(className: string,fields: Field_6_0[]) :ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'update';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/' + className.toLowerCase() ;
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
        inputParam60.buildIn = true;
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
function getSaveApi(className: string,fields: Field_6_0[]) :ApiDefinition_6_0 {
    const downloadTemplate = new ApiDefinition_6_0();
    downloadTemplate.exposeApi = true;
    const apiDefinitionBase60 = new ApiDefinitionBase_6_0();
    apiDefinitionBase60.recordOutput = false;
    apiDefinitionBase60.maxPageSize = 100;
    apiDefinitionBase60.methodName = 'save';
    apiDefinitionBase60.className = className;
    apiDefinitionBase60.permission = 'authorization';
    apiDefinitionBase60.url = '/api/v1/' + className.toLowerCase();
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
        inputParam60.buildIn = true;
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
    className: string;
    tableDisplayName: string;
    logicEnable: boolean;
    tableName: string;
}

export class Field_6_0 {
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
}


export async function postHandle(): Promise<void> {
    // console.info('postHandle.metadata--->', alias);
}
