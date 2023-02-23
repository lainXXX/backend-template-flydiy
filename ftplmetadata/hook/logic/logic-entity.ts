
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
    methodType: string;//方法类型（POST、GET、PUT、DELETE）
    url: string;//接口地址
    referenceId: string;//引用模型Id
    moduleType: string;//逻辑的模型类型 ENTITY SQL DTO

    /**
     * 逻辑图形数据
     */
    metadata: string;
    sourceCode: string;
}

/**
 * 参数基类
 */
export class LogicParamBase<T> {
    id!: string;// Id
    name!: string;// 名称
    displayName!: string;// 显示名称
    dataDomainId!: string;// 数据域Id
    isArray: string = '0';// 是否主键
    remark: string = '';// 描述
    sort: number = 0;// 排序
    children: LogicParamBase<T>[] = [];
}

/**
 * 逻辑入参
 */
export class LogicInputParam_7_0 extends LogicParamBase<LogicInputParam_7_0> {
    logicId: string;//逻辑Id
    parentId: string;//父Id

    requestType: string;//请求类型(BODY、QUERY、HEADER)
    requestSubType: string;//请求类型 BODY：JSON、FORM； QUERY：QUERY_STRING、PATH
    validateRule: string;//验证规则
    isNotNull: string;//是否必填
    entityAttrId: string;//实体属性字段弹窗Id
    isBuildIn: boolean;//是否内置（0:否 1:是）
    defaultValue: string;//固定值
    searchRule: string;//查询规则
    updateRule: string;//更新规则

    codeFieldType: string;// 代码属性类型
}

/**
 * 逻辑出参
 */
export class LogicOutputParam_7_0 extends LogicParamBase<LogicInputParam_7_0> {
    logicId: string;//逻辑Id
    parentId: string;//父Id
    returnRule: string;//返回值规则
    entityAttrId: string;//实体属性字段弹窗Id
    codeFieldType: string;// 代码属性类型
}

/**
 * 逻辑变量
 */
export class LogicVariable_7_0 extends LogicParamBase<LogicVariable_7_0> {
    logicId?: string; // 逻辑Id
    parentId: string;//父Id
    refObjectType?: string; // 引用对象类型：MODEL、SQL
    refObjectId?: string; // 引用对象Id
    nodeId?: string; // 流程节点id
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
 * 数据模型
 */
export class DataModel_7_0 extends LogicParamBase<DataModel_7_0> {
    /**
     * 子对象
     */
    children: DataModel_7_0[] = [];
}

/**
 * 逻辑Sql模型
 */
export class SqlInfo_7_0 {
    id: string; //sqlID
    logicId: string;//逻辑Id
    name: string;//sql编码
    apiType: string;//sql的api类型：SEARCH、FIND_BY_ID、FINDALL
    sqlType: string;//SQL语法类型（COMMON、ADVANCED）
    sqlStatement: string;//原始的SQL语句
    sqlParseStatement: string;//解析后的sql语句
}

/**
 * 逻辑Sql模型出入参
 */
export class SqlParam_7_0 extends LogicParamBase<SqlParam_7_0> {
    sqlId: string;//sqlId
    parentId: string;//父Id
    type: string;//参数类型（入参：INPUT；出参：OUTPUT）

    codeFieldType: string;// 代码属性类型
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

export class ModelConfigs_7_0 {
    enable_workflow: string; //是否绑定流程
    workflow_code: string; //流程编码
    enable_logic_delete: string; //开启逻辑删除
    logic_delete_column: string; //逻辑删除字段
    enable_tenant: string; //开启租户管理
    tenant_column: string; //租户字段
    enable_index_config: string; //开启索引管理
    model_id: string; //模型ID
}



export class Api_6_0 {
    moduleType: string; //API类型 ENTITY SQL DTO
    className: string;//Java类名
    logicEnable: boolean;//是否开启逻辑删除
    workTenantId: string;//工作流租户ID
    workName: string;//工作流名称
    workKey: string;//工作流key
    apiDefinitions: ApiDefinition_6_0[];
}

export class ApiDefinition_6_0 {
    exposeApi: boolean;//是否暴露Controller true/false
    base: ApiDefinitionBase_6_0;
    inputParams: InputParam_6_0[];
    outParams: OutParam_6_0[];
    actionNodes: LogicActionNode_7_0[];
    sqlNodes: LogicSqlNode_7_0[];
    apiOrders: ApiOrder_6_0[]; // v7.0舍弃
    sqlDetail: SqlDetail_6_0; // v7.0舍弃
}

export class SqlDetail_6_0 {
    sqlType: string;//sql语法,MYBATIS:mybatis语法 , SQL:sql语法
    sqlStatemen: string;//原始的SQL语句
    sqlParseStatement: string;//解析后的sql语句
}

export class ApiOrder_6_0 {
    orderRule: string;//排序规则 ASC DESC
    orderIndex: string;//排序索引
    propertyName: string;//属性名
    relatedPropertyName: string;//DTO主表PO属性名
}

/**
 * 参数基类
 */
export class ApiParamBase<T> {
    id!: string;// Id
    parentId: string;

    name!: string;// 名称
    propertyType: string;//java类型
    propertyName: string;//属性名
    propertyDisplayName: string;//入参显示名
    relatedPropertyName: string;//DTO主表PO属性名
    array: boolean;//是否数组true false
    children: ApiParamBase<T>[] = [];
}

export class InputParam_6_0 extends ApiParamBase<InputParam_6_0>{
    requestType: string;//请求类型 BODY QUERY
    requestSubType: string;//请求类型 BODY：JSON、FORM； QUERY：QUERY_STRING、PATH

    notNull: boolean;//true false
    buildIn: boolean;//是否内置参数true false
    searchRule: string;//查询规则
    validateRule: string;//验证规则
}

export class OutParam_6_0  extends ApiParamBase<OutParam_6_0>{
    returnRule: string;//返回规则
}

export class ApiDefinitionBase_6_0 {
    methodName: string;//接口编码
    className: string;//类名
    permission: string;//权限控制(authorization:授权访问,登录访问:login,免登录:guest)（只有高级查询会用到，这期不做设置默认值，授权）
    url: string;//接口地址
    httpType: string;//Http请求方式
    maxPageSize: number;//分页大小（这期不做，设置默认值200）
    maxRemoveSize: number;//最大删除数量（这期不做，设置默认值200）
    enableLog: boolean;//是否启用日志记录（这期不做，设置默认值false）
    recordInput: boolean;//是否记录入参（这期不做）
    recordOutput: boolean;//是否记录出参（这期不做）
    relatedClassName: string;//关联的类名
    methodDisplayName: string;//接口名称
    apiType: string;//API类型
    status: string;//API完成状态 FINISH UNFINISH
}
