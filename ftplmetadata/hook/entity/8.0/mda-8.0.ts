///////////////////////////// 8.0 模型驱动 /////////////////////////////

/**
 * 模型
 */
export class Model {

    /**
     * 模型名称
     */
    modelName: string;

    /**
     * 模型编码
     */
    modelCode: string;

    /**
     * 表名称
     */
    tableName: string;

    /**
     * 是否开启树结构
     */
    enableTreeStructure: boolean;

    /**
     * 是否开启逻辑删除
     */
    enableLogicDelete: boolean;

    /**
     * 模型描述
     */
    description: string;

    /**
     * 模型字段集
     */
    modelFields: ModelField[];
}

/**
 * 模型字段
 */
export class ModelField {

    /**
     * 业务类型
     */
    bizType: string;

    /**
     * 字段类型
     */
    fieldType: string;

    /**
     * 字段名称
     */
    fieldName: string;

    /**
     * 数据库列名
     */
    columnName: string;

    /**
     * 字段显示名称
     */
    displayName: string;

    /**
     * 是否为内置字段
     */
    isSys: string;

    /**
     * 长度
     */
    length: number;

    /**
     * 精度
     */
    precision: number;

    /**
     * 能否为空（0:否 1:是）
     */
    nullable: string;

    /**
     * 默认值
     */
    defaultValue: string;

    /**
     * 关联模型
     */
    refModelCode: string;

    /**
     * 关联模型字段名
     */
    refModelFieldName: string;

    /**
     * 关联数量
     */
    refCount: string;

}
