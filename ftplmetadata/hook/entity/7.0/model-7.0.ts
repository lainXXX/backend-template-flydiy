import {ColumnConfig_6_0, ColumnConfigTranslate_6_0, InputParam_6_0, OutParam_6_0} from "../6.0/model-6.0";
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
    extendJson: ExtendJson_7_0; // 拓展注解对象
    fuzzyMatchConfig: string[]; // 模糊匹配相关字段配置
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
    extendJson: ExtendJson_7_0; // 拓展注解对象
    searchType: string; // 查询规则
    orderType: string; // 排序规则
    enableTreeList: string; // 是否树形查询接口
    bizType: string; // 业务类型
    columnConfig: ColumnConfig_7_0; // 字段配置
    dataType: string; // 数据库数据类型
}

export class ExtendJson_7_0 {
    fill: string; //自动填充注解
    annotation: ExtendJsonAnnotation_7_0; // 自定义注解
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

export class ModelIndex_7_0 {
    indexName: string;//索引名称
    modelId: string;//模型ID
    indexType: string;//索引类型
    columnName: string;//字段名称
    direction: string;//索引排序方向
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
