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
    enableOptimisticLock: string;// 开启乐观锁字段
    inheritClass: string;// 继承类
    implementInterface: string;// 实现接口
    implementContent: string;// 实现内容
    extendJson: ExtendJson_7_0; // 拓展注解对象
    fuzzyMatchConfig: string[]; // 模糊匹配相关字段配置
}

export class ModelSysColumn_7_0 {
    id: string;//模型字段ID
    name: string;//字段名称
    displayName: string;//字段展示名称
    fieldName: string;//属性名称
    dataDomainId: string;//数据域ID
    length: number;//长度
    numberPrecision: number;//精度
    dictCode: string;//字典编码
    bizType: string; // 业务类型
    dataType: string; // 数据库数据类型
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
    optionsCode: string;//字典编码
    refModelId: string;//引用模型ID
    refModelColumnId: string;//引用模型字段ID
    isSysColumn: string;//是否系统字段
    sort: number;//排序值
    sequenceRule: string;//序列号规则
    sequenceRuleStatus: string;//序列号规则状态
    extendJson: ExtendJson_7_0; // 拓展注解对象
    searchType: string; // 查询规则
    orderType: string; // 排序规则
    enableTreeList: string; // 是否树形查询接口
    bizType: string; // 业务类型
    columnConfig: ColumnConfig_7_0; // 字段配置
    dataType: string; // 数据库数据类型
    refModelDisplayIds: string; // 关联模型显示字段IDS
}

export class ExtendJson_7_0 {
    fill: string; //自动填充注解
    annotation: ExtendJsonAnnotation_7_0; // 自定义注解
    skipControllers: string[]; // 忽略不生成的API
    omitBasicController: boolean; // 忽略不生成的BASIC API
    mapperAnnotation: ExtendJsonMapperAnnotation_7_0; // Mapper自定义注解
    encryptionConf: ExtendJsonEncryptionConf_7_0; //加密信息
    enableAuditLog: boolean; // 开启审计日志
    enableSharding: boolean; // 开启分库分表
}

export class ColumnConfig_7_0 {
    translate: ColumnConfigTranslate_7_0; // 自定义注解
    enum: ColumnConfigEnum_7_0; // 枚举字段
}

export class ColumnConfigTranslate_7_0 {
    modelColumn: string; // 字段类型关联当前模型字段ID
    refModel: string; // 字段类型关联模型ID
    refColumn: string; // 字段类型关联模型字段ID
    refColumnShow: string; // 字段类型关联模型需要显示的字段ID
}

export class ColumnConfigEnum_7_0 {
    code: string; // 枚举编码
    name: string; // 枚举名称
    desc: string; // 枚举描述
    type: string; // 枚举类型
    values: ColumnConfigEnumValue_7_0[];
}

export class ColumnConfigEnumValue_7_0 {
    value: string; // 枚举值
    desc: string; // 枚举值描述
}

export class ExtendJsonAnnotation_7_0 {
    type: string; // 方式 cover覆盖 append追加
    name: String; // 注解名称，多个逗号分隔
}

export class ExtendJsonMapperAnnotation_7_0 {
    type: string; // 方式 cover覆盖 append追加
    name: String; // 注解名称，多个逗号分隔
}

export class ExtendJsonEncryptionConf_7_0 {
    showType: string; // 加密类型，例如RSA
    type: String; // 类型，例如 nomal
    value: String; //值，例如rsa
}


export class ModelIndex_7_0 {
    indexName: string;//索引名称
    modelId: string;//模型ID
    indexType: string;//索引类型
    columnName: string;//字段名称
    direction: string;//索引排序方向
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

export class RequiredRuleStr_7_0 {
    operator: string;
    requiredContents: Array<RequiredContents_7_0>;
    conditions: Array<Conditions_7_0>

}

export class RequiredContents_7_0 {
    errorTip: string;
    modelColumnCode: string;
    "modelCode": string;
}

export class Conditions_7_0 {
    modelColumnCode: string;
    modelCode: string;
    type: string;
    value: string;
}
