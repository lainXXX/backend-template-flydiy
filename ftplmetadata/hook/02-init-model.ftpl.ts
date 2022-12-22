import {fs, path, MD, env, ejs, _alias, _fn, util} from '@flydiy/sandbox';

export async function preHandle(): Promise<void> {

    const models: Model_7_0[] = MD.models;
    const modelColumns: ModelColumn_7_0[] = MD.models;
    const modelIndexs​: ModelIndex_7_0[] = MD.modelIndexs​;

    const tables: TableInfo_6_0[] = [];
    for (const model of models) {
        const tableInfo = new TableInfo_6_0();
        const table = new Table_6_0();
        table.className = model.code;
        table.tableDisplayName = model.display_name;
        table.logicEnable = (model.enable_logic_delete === '1');
        table.tableName = model.name;
        tableInfo.table = table;

        const fields: Field_6_0[] = [];
        for (const column of modelColumns) {
            if (column.model_id === model.id) {
                const field = new Field_6_0();
                field.orderNo = column.sort;
                field.columnDisplayName = column.display_name;
                field.notNull = (column.nullable === '0');
                field.primaryKeyGenerationType = column.primary_key_policy;
                field.dataPrecision = column.number_precision;
                // field.columnType
                field.propertyName = column.field_name;
                field.propertyType = column.code_field_type;

                field.unique = false;
                for (const index of modelIndexs​) {
                    if (index.model_id === column.model_id
                        && index.index_type === 'unique'
                        && index.column_name === column.name) {
                        field.unique = true
                        break;
                    }
                }
                field.dataMaxLength = column.length;
                field.logic = false;
                if (model.enable_logic_delete === '1'
                    && model.​logic_delete_column === column.name) {
                    field.logic = true;
                }
                field.columnName = column.name;
                field.primaryKey = (column.is_primary_key === '1');
                field.logicDelval = 1;
                fields.push(field);
            }
            tableInfo.fields = fields;
        }
        tables.push(tableInfo)
    }
    MD.tables = tables;
}

export class Model_7_0 {
    id: string; //模型ID
    code: string;//类名
    name: string;//表名
    display_name: string;//模型展示名称
​    description: string;//描述
    tree_names: string;//模型全路径
    enable_workflow: string;//开启流程
    workflow_code: string;//流程编码
    enable_tenant: string;//开启租户管理
    tenant_column: string;//租户字段
    enable_logic_delete: string;//开启逻辑删除
    logic_delete_column: string;//逻辑删除字段
}

export class ModelColumn_7_0 {
    id: string;//模型字段ID
    name: string;//字段名称
    display_name: string;//字段展示名称
    field_name: string;//属性名称
    model_id: string;//模型ID
    data_domain_id: string;//数据域ID
​    is_primary_key: string;//是否主键
​    primary_key_policy: string;//主键策略
​    ui_suggest: string;//UI策略
    length: number;//长度
    code_field_type: string;// 代码属性类型
​    number_precision: number;//精度
    nullable: string;//能否为空
    default_value: string;//默认值
​    dict_code: string;//字典编码
    ​ref_model_id: string;//引用模型ID
​    ref_model_column_id: string;//引用模型字段ID
​    is_sys_column: string;//是否系统字段
    sort: number;//排序值
}

export class ModelIndex_7_0 {
    index_name: string;//索引名称
    model_id: string;//模型ID
    index_type: string;//索引类型
    column_name: string;//字段名称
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
