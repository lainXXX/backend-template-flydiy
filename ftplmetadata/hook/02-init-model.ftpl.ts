import {fs, path, MD, env, ejs, _alias, _fn, util} from '@flydiy/sandbox';

export async function preHandle(): Promise<void> {

    const models = MD.models;
    const modelColumns = MD.models;
    const modelIndexs​ = MD.modelIndexs​;

    const tables: TableInfo[] = [];
    for (const model of models) {
        const tableInfo = new TableInfo();
        const table = new Table();
        table.className = model.code;
        table.tableDisplayName = model.display_name;
        table.logicEnable = (model.enable_logic_delete === '1');
        table.tableName = model.name;
        tableInfo.table = table;

        const fields: Field[] = [];
        for (const column of modelColumns) {
            if (column.model_id === model.id) {
                const field = new Field();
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
                if (model.enable_logic_delete === '1' && model.​logic_delete_column === column.name){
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

}

export class TableInfo {
    table: Table;
    fields: Field[];
}

export class Table {
    className: string;
    tableDisplayName: string;
    logicEnable: boolean;
    tableName: string;

}

export class Field {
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
