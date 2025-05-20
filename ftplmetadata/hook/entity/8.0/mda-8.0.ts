///////////////////////////// 8.0 模型驱动 /////////////////////////////

import {Model_Index_8_0, ModelFieldConfig} from "./model-8.0";

/**
 * 模型
 */
export class Model {

    /**
     * 模型id
     */
    modelId: string;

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

    /**
     * 模型字段路径
     */
    modelFieldPath: ModelFieldPath;

    /**
     * 模型索引
     */
    modelUniqueIndexes: Model_Index[];

    /**
     * 模型字段默认排序规则
     */
    modelFieldSortRules: Model_Field_Sort_Rule_Json[];
}

/**
 * 模型字段
 */
export class ModelField {

    /**
     * 字段id
     */
    fieldId: string;

    /**
     * 业务类型
     */
    bizType: string;

    /**
     * 字段类型
     */
    fieldType: string;

    /**
     * 编码字段类型
     */
    codeFieldType: string;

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
     * 模型字段配置
     */
    modelFieldConfig: ModelFieldConfig;

    /**
     * 关联模型
     */
    refModelCode: string;

    /**
     * 关联模型字段名
     */
    refModelFieldName: string;

    /**
     * 关联模型字段属性名称
     */
    refModelDisplayFieldNames: string[];

    /**
     * 关联数量
     */
    refCount: string;

    /**
     * 动态赋值json
     */
    dynamicConfig: string;

    /**
     * 数据范围json
     */
    dataRangeConfig: string;

    /**
     * 选项编码
     */
    optionsCode: string;

    /**
     * 选项
     */
    options: string[];

}


/**
 * 模型规则
 */
export class ModelRule {

    /**
     * 模型编码
     */
    modelCode: String;

    /**
     * 必填规则
     */
    requiredRules: string[];

    /**
     * 提交校验规则
     */
    submitCheckRules: string[];

    /**
     * 计算规则
     */
    computedRules: string[];
}

/**
 * 模型字段路径
 */
export class ModelFieldPath {

    pageListPrefix: string;

    listPrefix: string;

    user: string[];

    org: string[];

    auditor: string[];
}

/**
 * 模型索引
 */
export class Model_Index {

    /**
     * 索引名称
     */
    name: string;

    /**
     * 索引相关字段
     */
    columns: Model_Index_Column[];

}

export class Model_Index_Column {

    /**
     * 字段编码
     */
    fieldName: string;

    /**
     * 字段名称
     */
    columnName: string;

    /**
     * 排序方向
     */
    direction: string;
}

/**
 * 模型字段默认排序规则
 */
export class Model_Field_Sort_Rule_Json {

    /**
     * 字段名称
     */
    fieldName: string;

    /**
     * 排序方向 
     */
    direction: string;

    /**
     * 排序优先级
     */
    priority: number;

}

