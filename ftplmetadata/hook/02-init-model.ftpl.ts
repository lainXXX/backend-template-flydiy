import {fs, path, MD, env, ejs, _alias, _fn, util } from '@flydiy/sandbox';

export async function preHandle(): Promise<void> {

    const models: Model_7_0[] = MD.models;
    const modelColumns: ModelColumn_7_0[] = MD.modelColumns;
    const modelIndexs​: ModelIndex_7_0[] = MD.modelIndexs ? MD.modelIndexs : [];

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
                for (const index of modelIndexs​) {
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
                    && model.​logicDeleteColumn === column.name) {
                    field.logic = true;
                }
                field.columnName = column.name;
                field.primaryKey = (column.isPrimaryKey === '1');
                field.logicDelval = 1;
                fields.push(field);
            }
        }
        tableInfo.fields = fields;
        tables.push(tableInfo)
    }
    // MD.tables = tables;
    MD.setValue('tables', tables);
}

export class Model_7_0 {
    id: string; //模型ID
    code: string;//类名
    name: string;//表名
    displayName: string;//模型展示名称
​    description: string;//描述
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
​    isPrimaryKey: string;//是否主键
​    primaryKeyPolicy: string;//主键策略
​    uiSuggest: string;//UI策略
    length: number;//长度
    codeFieldType: string;// 代码属性类型
​    numberPrecision: number;//精度
    nullable: string;//能否为空
    defaultValue: string;//默认值
​    dictCode: string;//字典编码
    ​refModelId: string;//引用模型ID
​    refModelColumnId: string;//引用模型字段ID
​    isSysColumn: string;//是否系统字段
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
