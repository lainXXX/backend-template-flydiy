///////////////////////////// 8.0数据模型 /////////////////////////////
/**
 * 模型字段类型映射（V2）
 */
export class Model_Field_Type_Mapping_V2 {

    /**
     * 主键
     */
    id: string;

    /**
     * 模型字段类型
     */
    fieldType: string;

    /**
     * 代码类型
     */
    codeType: string;

    /**
     * 代码属性类型
     */
    codeFieldType: string;

    /**
     * 数据库类型
     */
    dbType: string;

    /**
     * 数据类型
     */
    dataType: string;

}

/**
 * 模型（v2）
 */
export class Model_V2 {

    /**
     * 主键
     */
    id: string;

    /**
     * 模型名称
     */
    name: string;

    /**
     * 模型编码
     */
    code: string;

    /**
     * 模型显示名称
     */
    displayName: string;

    /**
     * 模型描述
     */
    description: string;

    /**
     * 模型扩展信息
     */
    extendJson: ExtendJson_8_0;
}

/**
 * 模型索引（V2）
 */
export class ModelIndex_V2 {

    /**
     * 主键
     */
    id: string;

    /**
     * 模型主键
     */
    modelId: string;

    /**
     * 索引名称
     */
    name: string;

    /**
     * 索引相关字段
     */
    columns: Model_Index_Column[];

    /**
     * 是否为唯一索引
     */
    isUnique: string;
}

/**
 * 模型配置（V2）
 */
export class Model_Config_V2 {

    /**
     * 主键
     */
    id: string;

    /**
     * 模型主键
     */
    modelId: string;

    /**
     * 是否启用逻辑删除
     */
    enableLogicDelete: string;

    /**
     * 是否启用租户
     */
    enableTenant: string;

    /**
     * 是否启用乐观锁
     */
    enableOptimisticLock: string;

    /**
     * 是否启用树形结构
     */
    enableTreeStructure: string;

    /**
     * 是否启用索引
     */
    enableIndex: string;

    /**
     * 是否启用工作流
     */
    enableWorkflow: string;

    /**
     * 模糊匹配字段
     */
    fuzzyMatchFieldNames: string[];

    /**
     * 模型配置扩展信息
     */
    extendJson: Model_Config_Extend_Json;

    /**
     * 模型字段默认排序规则
     */
    modelFieldSortRules: Model_Field_Sort_Rule_Json[];
}

/**
 * 模型字段（V2）
 */
export class Model_Field_V2 {

    /**
     * 主键
     */
    id: string;

    /**
     * 模型主键
     */
    modelId: string;

    /**
     * 字段名称
     */
    columnName: string;

    /**
     * 属性名称
     */
    fieldName: string;

    /**
     * 显示名称
     */
    displayName: string;

    /**
     * 字段类型
     */
    fieldType: string;

    /**
     * 代码字段类型
     */
    codeFieldType: string;

    /**
     * 字段业务类型
     */
    bizType: string;

    /**
     * 数据类型
     */
    dataType: string;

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
     * 是否为主键
     */
    isPrimaryKey: string;

    /**
     * 主键策略
     */
    primaryKeyPolicy: string;

    /**
     * 是否为系统字段
     */
    isSys: string;

    /**
     * 字典编码
     */
    dictCode: string;

    /**
     * 选项编码
     */
    optionsCode: string;

    /**
     * 表字段配置
     */
    modelFieldConfig: ModelFieldConfig;

    /**
     * 生成代码相关配置信息
     */
    codeConfig: CodeConfig;

    /**
     * 关联应用
     */
    refWorkId: string;

    /**
     * 关联模型字段
     */
    refProjectId: string;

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
     * 模型字段扩展信息
     */
    extendJson: ExtendJson_8_0;

    /**
     * 排序
     */
    sort: number;

}

/**
 * 必填规则（V2）
 */
export class Required_Rule_V2 {

    /**
     * 主键
     */
    id: string;

    /**
     * 关联模型主键
     */
    refModelIds: string;

    /**
     * 关联模型
     */
    refModelCodes: string[];

    /**
     * 关联模型字段名
     */
    refModelFieldNames: string[];

    /**
     * 关联模型字段ID
     */
    refModelFieldIds: string;

    /**
     * 逻辑类型
     */
    logicOperator: string;

    /**
     * 如果表达式
     */
    conditionExpression: string;

    /**
     * 那么表达式
     */
    actionExpression: string;

}

/**
 * 计算规则（V2）
 */
export class Compute_Rule_V2 {

    /**
     * 主键
     */
    id: string;

    /**
     * 关联模型主键
     */
    refModelId: string;

    /**
     * 关联模型
     */
    refModelCode: string;

    /**
     * 关联模型字段名
     */
    refModelFieldName: string;

    /**
     * 关联模型字段ID
     */
    refModelFieldId: string;

    /**
     * 公式
     */
    formula: string;

    /**
     * 公式显示
     */
    formula_show: string;

    /**
     * 计算规则扩展信息
     */
    extendJson: string;
}

/**
 * 提交校验规则（V2）
 */
export class Submit_Rule_V2 {

    /**
     * 主键
     */
    id: string;

    /**
     * 模型主键
     */
    modelId: string;

    /**
     * 模型字段ID
     */
    modelColumnId: string;

    /**
     * 校验类型
     */
    verityType: string;

    /**
     * 校验错误提示
     */
    verityErrorTip: string;

    /**
     * 校验脚本
     */
    scriptContent: string;

    /**
     * 规则类型
     */
    ruleType: string;

    /**
     * 规则json
     */
    ruleJson: string;

    /**
     * 最大值类型(文本长度/数值&日期输入校验才会有值)
     */
    maxValueType: string;

    /**
     * 最大值
     */
    maxValue: string;

    /**
     * 最小值类型(文本长度/数值&日期输入校验才会有值)
     */
    minValueType: string;

    /**
     * 最小值
     */
    minValue: string;

    /**
     * 提交校验规则扩展信息
     */
    extendJson: string;

}

/**
 * 序列号规则（V2）
 */
export class Sequence_Rule_V2 {

    /**
     * 主键
     */
    id: string;

    /**
     * 模型主键
     */
    modelId: string;

    /**
     * 模型字段ID
     */
    fieldId: string;

    /**
     * 序列号规则类型
     */
    ruleType: string;

    /**
     * 序列号简单规则
     */
    simpleRule: string;

    /**
     * 序列号规则
     */
    sequenceRule: string;

    /**
     * 规则示例
     */
    ruleDemo: string;

    /**
     * 描述
     */
    description: string;

    /**
     * 序列号规则扩展信息
     */
    extendJson: string;

    /**
     * 状态（0:禁用 1:启用）
     */
    status: string;

}

///////////////////////////// 8.0数据模型元数据 /////////////////////////////
/**
 * 模型
 */
export class Model_8_0 {

    /**
     * 主键
     */
    id: string;

    /**
     * 模型名称
     */
    name: string;

    /**
     * 模型编码
     */
    code: string;

    /**
     * 模型显示名称
     */
    displayName: string;

    /**
     * 模型描述
     */
    description: string;

    /**
     * 模型扩展信息
     */
    extendJson: ExtendJson_8_0;

    /**
     * 模型普通索引
     */
    modelOrdinaryIndex: Model_Index_8_0[];

    /**
     * 模型唯一索引
     */
    modelUniqueIndex: Model_Index_8_0[];

    /**
     * 模型配置
     */
    modelConfig: Model_Config_8_0;

    /**
     * 模型字段
     */
    modelFields: Model_Field_8_0[];

    /**
     * 模型关联类型
     */
    relationType: string;

    /**
     * 关联数量
     */
    refCount: string;

    /**
     * 主表字段
     */
    masterRelationField: Model_Field_8_0;

    /**
     * 关联字段（从表）
     */
    relationField: Model_Field_8_0;

    /**
     * 子模型
     */
    children: Model_8_0[];

}

/**
 * 模型索引
 */
export class Model_Index_8_0 {

    /**
     * 主键
     */
    id: string;

    /**
     * 模型主键
     */
    modelId: string;

    /**
     * 索引名称
     */
    name: string;

    /**
     * 索引相关字段
     */
    columns: Model_Index_Column[];

    /**
     * 字段名称
     */
    fieldNames: string[];

    /**
     * 是否为唯一索引
     */
    isUnique: boolean;
}

/**
 * 模型配置
 */
export class Model_Config_8_0 {

    /**
     * 主键
     */
    id: string;

    /**
     * 模型主键
     */
    modelId: string;

    /**
     * 是否启用逻辑删除
     */
    enableLogicDelete: boolean;

    /**
     * 是否启用租户
     */
    enableTenant: boolean;

    /**
     * 是否启用乐观锁
     */
    enableOptimisticLock: boolean;

    /**
     * 是否启用树形结构
     */
    enableTreeStructure: boolean;

    /**
     * 是否启用索引
     */
    enableIndex: boolean;

    /**
     * 是否启用工作流
     */
    enableWorkflow: boolean;

    /**
     * 模糊匹配字段
     */
    fuzzyMatchColumns: string[];

    /**
     * 模型配置扩展信息
     */
    extendJson: Model_Config_Extend_Json;

    /**
     * 模型字段默认排序规则
     */
    modelFieldSortRules: Model_Field_Sort_Rule_Json[];
}

/**
 * 模型字段
 */
export class Model_Field_8_0 {

    /**
     * 主键
     */
    id: string;

    /**
     * 模型主键
     */
    modelId: string;

    /**
     * 字段名称
     */
    columnName: string;

    /**
     * 属性名称
     */
    fieldName: string;

    /**
     * 代码字段类型
     */
    codeFieldType: string;

    /**
     * 显示名称
     */
    displayName: string;

    /**
     * 字段类型
     */
    fieldType: string;

    /**
     * 字段业务类型
     */
    bizType: string;

    /**
     * 数据类型
     */
    dataType: string;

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
    nullable: boolean;

    /**
     * 默认值
     */
    defaultValue: string;

    /**
     * 是否为主键
     */
    isPrimaryKey: boolean;

    /**
     * 主键策略
     */
    primaryKeyPolicy: string;

    /**
     * 是否为系统字段
     */
    isSys: boolean;

    /**
     * 字典编码
     */
    dictCode: string

    /**
     * 选项编码
     */
    optionsCode: string;

    /**
     * 模型字段配置
     */
    modelFieldConfig: ModelFieldConfig;

    /**
     * 枚举类型
     */
    enumType: string;

    /**
     * 关联应用
     */
    refWorkId: string;

    /**
     * 关联模型字段
     */
    refProjectId: string;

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
     * 模型字段扩展信息
     */
    extendJson: ExtendJson_8_0;

    /**
     * 排序
     */
    sort: number;

    codeConfig: CodeConfig;

}

export class ExtendJson_8_0 {
    fill: string; //自动填充注解
    annotation: ExtendJsonAnnotation_8_0; // 自定义注解
    skipControllers: string[]; // 忽略不生成的API
    omitBasicController: boolean; // 忽略不生成的BASIC API
    mapperAnnotation: ExtendJsonMapperAnnotation_8_0; // Mapper自定义注解
    encryptionConf: ExtendJsonEncryptionConf_8_0; //加密信息
    enableAuditLog: boolean; // 开启审计日志
    enableSharding: boolean; // 开启分库分表
}

export class ExtendJsonAnnotation_8_0 {
    type: string; // 方式 cover覆盖 append追加
    name: String; // 注解名称，多个逗号分隔
}

export class ExtendJsonMapperAnnotation_8_0 {
    type: string; // 方式 cover覆盖 append追加
    name: String; // 注解名称，多个逗号分隔
}

export class ExtendJsonEncryptionConf_8_0 {
    showType: string; // 加密类型，例如RSA
    type: String; // 类型，例如 nomal
    value: String; //值，例如rsa
}

export class ModelFieldConfig {
    translate: ColumnConfigTranslate; // 自定义注解
    enumConfig: ColumnConfigEnum; // 枚举字段
    fileConfig: ColumnConfigFile; // 附件字段
    imageConfig: ColumnConfigImage; // 图片字段
    datetimeConfig: ColumnConfigDatetime; // 日期字段
    addressConfig: ColumnConfigAddress; // 地址字段
}

export class ColumnConfigTranslate {
    modelColumn: string; // 字段类型关联当前模型字段ID
    refModel: string; // 字段类型关联模型ID
    refColumn: string; // 字段类型关联模型字段ID
    refColumnShow: string; // 字段类型关联模型需要显示的字段ID
}

export class ColumnConfigEnum {
    code: string; // 枚举编码
    name: string; // 枚举名称
    desc: string; // 枚举描述
    type: string; // 枚举类型
    values: ColumnConfigEnumValue[];
}

export class ColumnConfigEnumValue {
    value: string; // 枚举值
    desc: string; // 枚举值描述
}

export class ColumnConfigFile {
    fileCount: string; // 数量
    fileSize: string;  // 大小
    fileExt: string[]; // 格式类型
}

export class ColumnConfigImage {
    imageCount: string; // 数量
    imageSize: string;  // 大小
    imageExt: string[]; // 格式类型
}

export class ColumnConfigDatetime {
    dateFormat: string; // 日期格式
    isTimeStamp: boolean;  // 是否时间戳
}

export class ColumnConfigAddress {
    type: string; // 地址格式类型
    // provinceCode: string; // 省
    // provinceName: string; // 省
    // cityCode: string; // 市
    // cityName: string; // 市
    // areaCode: string; // 区
    // areaName: string; // 区
    // streetCode: string; // 街
    // streetName: string; // 街
    // detail: string; // 详细地址
    // addrAllPath: string; // 全路径地址
}

export class CodeConfig {
    fill: string;
    annotation: CodeConfigAnnotation;
    encryptionConfig: CodeConfigEncryptionConfig;
}

export class CodeConfigAnnotation {
    type: string; // 方式 cover覆盖 append追加
    name: String; // 注解名称，多个逗号分隔
}

export class CodeConfigEncryptionConfig {
    showType: string; // 加密类型，例如RSA
    type: String; // 类型，例如 nomal
    value: String; //值，例如rsa
}

export class Model_Config_Extend_Json {

    /**
     * 流程编码
     */
    workflow_code: string;

    /**
     * 流程名称
     */
    workflow_name: string;

    /**
     * 逻辑删除字段
     */
    logic_delete_column: string;

    /**
     * 租户字段
     */
    tenant_column: string;

    /**
     * 继承类
     */
    inherit_class: string;

    /**
     * 实现接口
     */
    implement_interface: string;

    /**
     * 实现内容
     */
    implement_content: string;

}

export class Model_Index_Column {

    /**
     * 字段ID
     */
    fieldId: string;

    /**
     * 字段名称
     */
    fieldName: string;

    /**
     * 数据库字段名称
     */
    columnName: string;

    /**
     * 排序方向
     */
    direction: string;
}

/**
 * 模型字段默认排序规则Json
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

/**
 * 模型字段业务类型枚举
 */
export enum ModelFieldBizTypeEnum {

    /**
     * 主从-主
     */
    RELATION_MS_MASTER = 'RELATION_MS_MASTER',

    /**
     * 主从-从
     */
    RELATION_MS_SLAVE = 'RELATION_MS_SLAVE',

    /**
     * 引用
     */
    RELATION_SINGLE_REF = 'RELATION_SINGLE_REF',

}