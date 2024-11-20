import {InputParam_6_0, OutParam_6_0} from "../6.0/logic-6.0";
import {LogicVariableVO} from "../../logic-generator/logic-vo";

export class LogicInfo_7_0 {
    id: string; //逻辑ID
    type: string;//类型：GROUP、LOGIC
    mainType: string;//主类型：FRONTEND、BACKEND
    subType: string;//子类型：BACKEND：CUSTOM、MODEL、SWAGGER、REFERENCE
    apiType: string;//api类型：SEARCH、FINDONE、CREATE、UPDATE 等
    name: string;//名称
    code: string;//编码
    className: string;//JAVA类名
    status: string;//状态（0：未完成；1：完成）
    isPublic: string;//是否公开
    isWrapper: string;//是否启用包装类
    methodType: string;//方法类型（POST、GET、PUT、DELETE）
    url: string;//接口地址
    referenceId: string;//引用模型Id
    moduleType: string;//逻辑的模型类型 ENTITY SQL DTO
    description: string;//逻辑描述
    cron: string;//定时任务表达式
    urlPrefix: string;//swagger导入逻辑须带请求前缀
    sonModelIds: string;//子模型ids

    /**
     * 逻辑图形数据
     */
    metadata: string;
    sourceCode: string;
    permission: string; // 接口权限控制类型
    serviceCustomAnnotationMethod: string; // Service自定义注解添加规则
    serviceCustomAnnotation: string; // Service自定义注解
    controllerCustomAnnotationMethod: string; // Controller自定义注解添加规则
    controllerCustomAnnotation: string; // Controller自定义注解
    enableLog: string;
    recordInputParams: string;
    recordOutputParams: string;
    logLevel: string;
    logDescription: string;
    enableTransaction: string; // 是否开启事务
    repeatCheckHttp: string; //当前逻辑防抖时间
}

/**
 * 参数基类
 */
export class LogicParamBase<T> {
    id!: string;// Id
    parentId?: string;
    name!: string;// 名称
    displayName!: string;// 显示名称
    dataDomainId!: string;// 数据域Id
    fieldType: string;// V2版本字段类型
    dataType: string;// V2版本数据域Id
    isArray: string = 'false';// 是否主键
    remark: string = '';// 描述
    sort: number = 0;// 排序
    children: LogicParamBase<T>[] = [];
}


/**
 * 逻辑入参
 */
export class LogicInputParam_7_0 extends LogicParamBase<LogicInputParam_7_0> {
    /**
     * 逻辑Id
     */
    logicId: string;
    /**
     * 父Id
     */
    parentId: string;
    /**
     * 请求类型(BODY、QUERY、HEADER)
     */
    requestType: string;
    /**
     * 请求类型 BODY：JSON、FORM； QUERY：QUERY_STRING、PATH
     */
    requestSubType: string;
    /**
     * 验证规则
     */
    validateRule: string;
    /**
     * 是否必填
     */
    isNotNull: string;
    /**
     * 实体属性字段弹窗Id
     */
    entityAttrId: string;
    /**
     * 是否内置（0:否 1:是）
     */
    isBuildIn: string;
    /**
     * 固定值
     */
    defaultValue: string;
    /**
     * 查询规则
     */
    searchRule: string;
    /**
     * 更新规则
     */
    updateRule: string;
    /**
     * 代码属性类型
     */
    codeFieldType: string;
    /**
     * 描述
     */
    description: string;
}

/**
 * 逻辑出参
 */
export class LogicOutputParam_7_0 extends LogicParamBase<LogicInputParam_7_0> {
    /**
     * 验证规则
     */
    logicId: string;//逻辑Id
    /**
     * 验证规则
     */
    parentId: string;//父Id
    /**
     * 验证规则
     */
    returnRule: string;//返回值规则
    /**
     * 验证规则
     */
    entityAttrId: string;//实体属性字段弹窗Id
    /**
     * 验证规则
     */
    codeFieldType: string;// 代码属性类型
    /**
     * 验证规则
     */
    mockRule: string;// mock规则
    /**
     * 验证规则
     */
    description: string;// 描述
}

/**
 * 逻辑变量
 */
export class LogicVariable_7_0 extends LogicParamBase<LogicVariable_7_0> {
    /**
     * 逻辑Id
     */
    logicId?: string;
    /**
     * 父Id
     */
    parentId: string;
    /**
     * 引用参数类型：INPUT、OUTPUT
     */
    refParamType?: string;
    /**
     * 引用对象类型：MODEL、SQL
     */
    refObjectType?: string;
    /**
     * 引用对象Id
     */
    refObjectId?: string;
    /**
     * 流程节点id
     */
    nodeId?: string;
    /**
     * 备用：作用域（变量的影响范围）
     */
    nodeScope?: string;
    /**
     * 描述
     */
    description?: string;
    /**
     * 应用ID
     */
    workId?: string;
    /**
     * 模块ID
     */
    projectId?: string;
    /**
     * 代码属性类型
     */
    codeFieldType: string;
    /**
     * 是否自定义变量
     */
    isCustom: string;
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
 * 逻辑执行逻辑节点数据
 */
export class LogicFuncNode_7_0 {
    logicId: string;
    logicCode: string;
    logicName: string;
    logicClassName: string;
    refType: string; // 引用方法类型（LogicActionRefType：Logic--逻辑、Model--模型逻辑、System--系统逻辑）

    // 执行服务的数据模型（根据modelType区分是数据表模型还是主从模型）
    modelId: string; // 引用逻辑Id
    modelType: string;  // 引用逻辑类型（ENTITY、DTO）默认为ENTITY，如果选择的模型包含引用对象--DTO
    modelCode: string; // 引用逻辑编码
    modelName: string; // 引用逻辑名称
    modelClassName: string; // 引用逻辑名称

    // 执行服务的方法名称
    apiType: string;//api类型：SEARCH、FINDONE、CREATE、UPDATE 等
    subType: string;//子类型：BACKEND：CUSTOM、MODEL、SWAGGER、REFERENCE
}

/**
 * 逻辑执自定义导出节点数据
 */
export class LogicExcelNode_7_0 {
    exportTemplateId: string;
    exportTemplateName: string;
}

/**
 * 连接器节点数据
 */
export class ConnectorAINode_7_0 {
    id: string;
    logicId: string;
    logicCode: string;
    logicName: string;
    logicClassName: string;
    refType: string; // 'Model' | 'Logic' | 'System' | 'Sql'
    // 连接器
    connectorId: string; // 点击解析Sql后返回的Sql组件Id
    name: string; // Sql编码，默认为SqlModel+6位随机数
    className: string;  // Sq类名
    displayName: string; //方法显示名称
    requestType: string; //请求类型
    url: string;
    baseUrl: string;
    inputParams: InputParam_6_0[];
    outParams: OutParam_6_0[];
    nodeInputParams: LogicVariableVO[] = [];
    nodeOutputParams: LogicVariableVO[] = [];
    apiType: string;
}

/**
 * 连接器AI节点数据
 */
export class AINode_7_0 {
    logicId: string;
    logicCode: string;
    logicName: string;
    logicClassName: string;
    refType: string; // 'Model' | 'Logic' | 'System' | 'Sql'
    connectorId: string; // 点击解析Sql后返回的Sql组件Id
    name: string; // Sql编码，默认为SqlModel+6位随机数
    className: string;  // Sq类名
    displayName: string; //方法显示名称
    requestType: string; //请求类型
    url: string;
    baseUrl: string;
    inputParams: InputParam_6_0[];
    outParams: OutParam_6_0[];
}

/**
 * 系统函数模型
 */
export class LogicSystem_7_0 {
    id!: string; // 逻辑Id
    logicType: string = 'BACKEND';
    type: string = 'UTILS';
    subType: string = 'STRING';
    name: string = '';
    displayName: string = '';
    path: string = '';
    description: string = '';
    inputParams: LogicSystemParam_7_0[] = [];
    outputParams: LogicSystemParam_7_0[] = [];
}

/**
 * 系统函数模型出入参数
 */
export class LogicSystemParam_7_0 extends LogicParamBase<LogicSystemParam_7_0> {
    systemId!: string;
    type: string = 'INPUT';
}

/**
 * 系统函数模型出入参数
 */
export class LogicSwaggerSetting {
    id: string;
    code: string;
    domainUrl: string;
}
