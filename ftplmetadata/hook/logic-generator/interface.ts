import {LogicParamBase, LogicInputParamVO, LogicOutputParamVO, LogicSqlVO, LogicVariableVO} from './logic-vo';

export type RelationshipEnum = 'LIST' | 'LIST_DEPENDENCE' | 'LIST_TREE' | 'OBJ_REF';

export type LogicType = 'GROUP' | 'LOGIC';
export type LogicMainType = 'FRONTEND' | 'BACKEND';
export type LogicSubType = 'CUSTOM' | 'MODEL' | 'SWAGGER' | 'REFERENCE';
export type MethodType = 'POST' | 'GET' | 'PUT' | 'DELETE';
export type LogicParamType = 'INPUT' | 'OUTPUT' | 'VARIABLE' | 'SQL';
export type LogicSqlType = 'COMMON' | 'ADVANCED';
export type RequestType = 'BODY' | 'QUERY' | 'HEADER';
export type RequestSubType = 'FORM' | 'JSON' | 'QUERY_STRING' | 'PATH';
export type ReturnType = 'JSON' | 'TEXT' | 'FILE' | 'NONE';
export type ReturnRule = 'address' | 'identity' | 'sex' | 'phone';
export type METHOD_TYPE = 'POST' | 'GET' | 'PUT' | 'DELETE';

export type LogicAssignType = 'Static' | 'Dynamic' | 'Expression';
export type LogicActionRefType = 'Model' | 'Logic' | 'System' | 'Sql';
export type LogicNodeCallType = 'FUNC' | 'USER' | 'CONNECTOR' | 'ASSIGN' | 'OTHER';

export interface AssignRow {
    /*
    左侧变量引用对象类型：LogicParamType（入参：INPUT、出参：OUTPUT、变量：VARIABLE、Sql：SQL）
     */
    varType: string;
    /*
    左侧变量引用对象的Id，根据对象类型从LogicInfo中获取（inputParams、outputParams、variables、SqlModels）
     */
    varFieldId: string;
    /*
    左侧变量引用对象是否为对象
     */
    varIsObject: boolean;
    /*
    左侧变量引用对象是否为数组
     */
    varIsArray: boolean;
    /*
   * 左侧变量引用对象全路径
   *      类型包括：inputRoot、outputRoot、variableRoot、sqlModelRoot
   *      主对象包括：逻辑入参对象Id、逻辑出参对象Id、变量对象Id、Sql模型Id
   *      子属性Id：逻辑入参属性Id、逻辑出参属性Id、变量属性Id、Sql模型入参Id、Sql模型出参Id
   */
    varPath: string;
    /**
     * 查询规则：
     *    字符串-string、longtext（equals、notEquals、equalsOrIsNull、startsWith、endsWith、contains）
     *    整型-int、长整型-long、数值-decimal、日期-date、datetime（equals、notEquals、greaterThan、greaterOrEqualThan、lessThan、lessOrEqualThan）
     *    布尔-bool（equals、notEquals）
     *    数组-isArray（in、not in、range）
     */
    searchRule?: string;
    /*
    右侧赋值类型：LogicAssignType（静态值：Static、下拉值：Dynamic、表达式：Expression
     */
    assignType: string;
    /*
    赋值为静态值
     */
    staticValue: string;
    /*
    右侧下拉框赋值类型：LogicParamType（入参：INPUT、出参：OUTPUT、变量：VARIABLE、Sql：SQL）
     */
    dynamicType: string;
    /*
    右侧赋值引用对象的Id，根据赋值类型从LogicInfo中获取（inputParams、outputParams、variables、SqlModels）
     */
    dynamicFieldId: string;
    /*
    * 右侧赋值引用对象全路径
    *      类型包括：inputRoot、outputRoot、variableRoot、sqlModelRoot
    *      主对象包括：逻辑入参对象Id、逻辑出参对象Id、变量对象Id、Sql模型Id
    *      子属性Id：逻辑入参属性Id、逻辑出参属性Id、变量属性Id、Sql模型入参Id、Sql模型出参Id
     */
    dynamicPath: string;
    /*
    赋值为表达式
     */
    expression: string;
    children: AssignRow[];
    parentAssignName?: string;
}

export interface AssignRowDetail extends AssignRow {
    isPaginatedApi: boolean;
    apiType?: string;

    /*
    左侧变量的上级变量对象
     */
    mainVarParam?: LogicParamBase<never>;
    mainVarName?: string;
    mainVarRawName: string;

    /*
    左侧变量引用对象
     */
    varParam?: LogicParamBase<never>;
    /*
    参数是否已经存在定义，例如：逻辑的出入参、循环中的当前Item变量
    用来判断在赋值组件中是否要生成变量定义
     */
    varExistParamDefinition: boolean;
    /*
    左侧变量引用对象的属性名称
     */
    varName: string;
    /*
    左侧变量引用对象的属性原始名称
     */
    varRawName: string;
    /*
    左侧变量引用对象的类型
     */
    varRealType: string;

    /*
    右侧赋值对象的上级变量对象
     */
    mainAssignName?: string;
    mainAssignRawName: string;
    mainAssignParam?: LogicParamBase<never>;

    /*
    右侧赋值对象
     */
    assignParam?: LogicParamBase<never>;
    /*
    右侧赋值对象是否为对象
     */
    assignIsObject: boolean;
    /*
    右侧赋值对象是否为数组
     */
    assignIsArray: boolean;
    /*
    右侧赋值对象的属性名称
     */
    assignName: string;
    /*
    右侧赋值对象的属性原始名称
     */
    assignRawName: string;
    /*
    右侧赋值对象的类型
     */
    assignRealType: string;
    /*
    右侧赋值对象的值
     */
    assignValue: string;

    /*
    设置代码空格倍数
     */
    thisNTimesSpace: number;

    children: AssignRowDetail[];
}

export interface AssignLogicNodeData extends LogicNodeData {
    rows: AssignRow[];
}

export interface ActionNodeData extends LogicNodeData {
    refType: string; // 引用方法类型（LogicActionRefType：Logic--逻辑、Model--模型逻辑、System--系统逻辑）
    refObjType: string; // 引用对象类型（ENTITY、DTO）默认为ENTITY，如果选择的模型包含引用对象--DTO
    refObjId: string; // 引用对象的Id
    refFunId: string; // 调用方法的：LogicSystemId
    returnVarId: string; // 返回变量的Id
    rows: AssignRow[];
    sorts: SortRule[];
}

export interface SortRule {
    /*
    数据模型属性d
     */
    sortFieldId: string;
    /*
    排序类型：（升序：ASC、降序：DESC）
     */
    sortType: string;
    /*
    排序号
   */
    orderIndex: number;
}

/*
*  当“true条件分支“和”false的条件分支”的edge线段交汇后的节点，即为if条件后的方法体；
    if(condition){
           //edge，其label设置为："真/true"的下一节点至交汇节点生成的方法体，设置到子流程：trueFlowData
    }else{
          //edge，其label设置为："假/false"的下一节点至交汇节点生成的方法体，设置到子流程：falseFlowData
    }
   //交汇后的下一节点的方法体
* */
export interface ConditionNodeData extends LogicNodeData {
    assignType: LogicAssignType; // 类型（静态值：Static、下拉值：Dynamic、表达式：Expression）
    staticValue: string; // 赋值为静态值
    dynamicType: LogicParamType; // 赋值为下拉值的类型（入参：Input、出参：Output、变量：Variable）
    dynamicFieldId: string; // 赋值Id
    expression: string; // 赋值为表达式
}

export interface EachNodeData extends LogicNodeData {
    // refType: LogicParamType;
    // refObjId: string;
    assignType: string; // 右侧赋值类型：LogicAssignType（静态值：Static、下拉值：Dynamic、表达式：Expression）
    staticValue: string; // 赋值为静态值
    dynamicType: string; // 右侧下拉框赋值类型：LogicParamType（入参：INPUT、出参：OUTPUT、变量：VARIABLE、Sql：SQL）
    dynamicFieldId: string;// 右侧赋值引用对象的Id，根据赋值类型从LogicInfo中获取（inputParams、outputParams、variables、SqlModels）
    dynamicPath: string; // 选中对象的路径
    expression: string; // 赋值为表达式
    refParamPath: string; // 选中对象的路径
    refVariableId: string; // 选中对象生成的变量Id
    startIndex: number;
    endIndex: number;
}

export interface FuncNodeData extends LogicNodeData {
    /**
     * 引用方法类型（LogicActionRefType：Logic--逻辑、Model--模型逻辑、System--系统逻辑）
     */
    refType: string;
    /**
     * 调用逻辑的Id：LogicSystemId
     */
    refFunId: string;
    /**
     * 返回变量的Id
     */
    returnVarId: string;
    rows: AssignRow[];
}

export interface SqlNodeData extends LogicNodeData {
    refType: LogicActionRefType;
    refObjId: string; // 点击解析Sql后返回的Sql组件Id
    name: string; // Sql编码，默认为SqlModel+6位随机数
    apiType: string; // 接口类型：分页查询--SEARCH、不分页查询--FINDALL、根据Id查询--FIND_BY_ID
    sqlType: LogicSqlType; // COMMON
    sqlStatement: string; // 需要解析的sql语句
    sqlParseStatement: string; // 解析之后返回的sql语句
    returnVarId: string; // sql节点绑定的出参变量id
    inputParams: AssignRow[];
    outputParams: AssignRow[];
}

/**
 * 注释节点的数据
 */
export interface NoteLogicNodeData extends LogicNodeData {
    /**
     * 注释类型：doc--多行；single--单行
     */
    type: string;
    /**
     * 注释内容
     */
    content: string;
}

/**
 * 抛出异常节点的数据
 */
export interface RaiseExceptionLogicNodeData extends LogicNodeData {
    type: string;
    content: string;
}

/**
 * 连接器节点的数据
 */
export interface ConnectorLogicNodeData extends LogicNodeData {
    text: string;
    refType: string; // 引用方法类型（LogicActionRefType：Logic--逻辑、Model--模型逻辑、System--系统逻辑、Connector--连接器）
    refFunId: string; // 调用方法的：LogicSystemId
    returnVarId?: string; // 返回变量的Id
    requestType: string;
    methodName: string;
    apiType: string; // 导入连接器的api类型
    rows: AssignRow[];
}

/**
 * 用户操作节点的数据
 */
export interface UserNodeData extends LogicNodeData {
    /**
     * 引用方法类型（LogicActionRefType：Logic--逻辑、Model--模型逻辑、System--系统逻辑）
     */
    refType: string;
    /**
     * 调用逻辑的Id：LogicSystemId
     */
    refFunId: string;
    /**
     * 返回变量的Id
     */
    returnVarId: string;
    rows: AssignRow[];
}

/**
 * Excel导出节点的数据
 */
export interface ExportNodeData extends LogicNodeData {
    /**
     * 引用类型（INPUT--入参、OUTPUT--出参、VARIABLE--变量）
     */
    refParamType: string;
    /**
     * 参数Id
     */
    refParamId: string;
    /**
     * 是否大数据导出：超出一万条记录后
     */
    isBigExport: boolean;
}

/**
 * 画布数据-元数据
 */
export interface LogicGraphicMetadata {
    id: string;
    label: string;
    logicId: string;
    nodes: LogicGraphicNodeData[];
    edges: LogicGraphicEdgeData[];
}

/**
 * 画布数据-节点-元数据
 */
export interface LogicGraphicNodeData {
    type: string; // 类型
    data: LogicNodeData; // 数据
}

/**
 * 根据id获取逻辑数据VO
 */
export interface LogicGetByIdVO {
    serviceCustomAnnotation?: string;
    controllerCustomAnnotation?: string;
    permission?: string;
    /**
     * 逻辑ID
     */
    id: string;
    /**
     * 父级ID
     */
    parentId: string;
    /**
     * 分组类型（LogicType：GROUP、LOGIC）
     */
    type?: string;
    /**
     * API类型（LogicApiType：SEARCH、FINDONE、CREATE、UPDATE）
     */
    apiType?: string;
    /**
     * 主类型（LogicMainType：FRONTEND：前端、BACKEND：后端）
     */
    mainType?: string;
    /**
     * 主类型的子类型：（LogicSubType：BACKEND--CUSTOM、MODEL、SWAGGER、REFERENCE）
     */
    subType?: string; // 数据-逻辑类型：CUSTOM: 自定义逻辑、MODEL: 模型导入、SWAGGER: Swagger导入、Reference：引用逻辑
    /**
     * 状态（0：未完成；1：完成）
     */
    status?: string;
    /**
     * 逻辑编码
     */
    code: string;
    /**
     * 逻辑名称
     */
    name: string;
    /**
     * JAVA类名
     */
    className: string;
    /**
     * 是否公开请求
     */
    isPublic?: string;
    /**
     * 请求类型（METHOD_TYPE：POST、GET、PUT、DELETE）
     */
    methodType?: METHOD_TYPE;
    /**
     * 请求地址
     */
    url?: string;
    /**
     * 是否添加包装类
     */
    isWrapper?: string;
    /**
     * 是否后端代理
     */
    isBackend?: string;
    /**
     * 是否发布
     */
    isPublish?: string;
    /**
     * 逻辑描述
     */
    description: string;
    /**
     * 逻辑图形数据
     */
    graphic: LogicGraphicVO;
    /**
     * 逻辑入参列表
     */
    inputParams: LogicInputParamVO[];
    /**
     * 逻辑出参列表
     */
    outputParams: LogicOutputParamVO[];
    /**
     * 逻辑变量列表
     */
    variables: LogicVariableVO[];
    /**
     * Sql模型列表
     */
    sqlModels: LogicSqlVO[];
    /**
     * 包装类规则
     */
    // logicPackageRule: PackageRule;
    /**
     * 树形接口的上级Id属性
     */
    parentPropertyName: string;

    urlPrefix?: string;
    /*
   * 项目配置中的数据模型类名的前缀
   */
    basicPrefixClassName?: string;
    /*
     * 项目配置中的主从模型类名的前缀
     */
    masterPrefixClassName?: string;
    /*
     * 项目配置中的逻辑类名的前缀
     */
    logicPrefixClassName?: string;
}

/**
 * 逻辑图形化数据VO
 */
export interface LogicGraphicVO {
    id: string;
    logicId: string;
    metadata: LogicGraphicMetadata;
    sourceCode: string;
}

/**
 * 画布数据-边-元数据
 */
export interface LogicGraphicEdgeData {
    type: string; // 类型
    data: LogicEdgeData; // 数据
}

/**
 * any: LogicNodeData由各个组件控制它的类型
 * @author 韦志华
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type LogicNodeData<T = { [index: string]: any }> = BaseLogicNodeData & T;

export interface BaseLogicNodeData {
    id: string;
    x: number;
    y: number;
    label: string;
    count?: number;
}

/**
 * any: LogicNodeData由各个组件控制它的类型
 * @author 韦志华
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type LogicEdgeData<T = { [index: string]: any }> = BaseLogicEdgeData & T;

export interface BaseLogicEdgeData {
    id: string;
    label: string;
    source: string;
    target: string;
}

/**
 * 字段类型
 *
 * DataDomainVO
 */
export interface DataDomainVO {
    /**
     * 编码
     */
    code: string;
    /**
     * 数据类型ID
     */
    datatypeId: string;
    /**
     * 数据类型VO
     */
    dataTypeVO?: DomainDatatypeVO;
    /**
     * 显示名称
     */
    displayName: string;
    /**
     * 主键
     */
    id: string;
    /**
     * 是否系统内置
     */
    isSys: string;
    /**
     * 数据长度
     */
    length: number;
    /**
     * 数字精度
     */
    numberPrecision: number;
    /**
     * 备注信息
     */
    remarks?: string;
    /**
     * UI建议
     */
    uiOptions?: Array<{ label: string, value: string }>;
    /**
     * 数据数据库类型ID
     */
    dbDatatype?: string;
    /**
     * 代码类型
     */
    codeFieldType: string;
}

/**
 * 数据类型VO
 *
 * DomainDatatypeVO
 */
export interface DomainDatatypeVO {
    /**
     * 数据类型编码
     */
    code: string;
    /**
     * 显示名称
     */
    displayName?: string;
    /**
     * 主键
     */
    id?: string;
    /**
     * 是否系统内置
     */
    isSys?: string;
    /**
     * 备注信息
     */
    remarks?: string;
}

/**
 * DataDomainListVO
 * 数据域列表(字段类型)
 */
export interface DataDomainListVO {
    /**
     * 编码
     */
    code: string;
    /**
     * 属性类型(代码)
     */
    codeFieldType?: string;
    /**
     * 广义的数据类型
     */
    datatype?: string;
    /**
     * 数据类型(数据库)
     */
    dbDatatype?: string;
    /**
     * 显示名称
     */
    displayName: string;
    /**
     * 字段类型ID
     */
    id: string;
    /**
     * 是否系统内置
     */
    isSys: string;
    /**
     * 数据长度
     */
    length?: number;
    /**
     * 数字精度
     */
    numberPrecision?: number;
    /**
     * 备注信息
     */
    remarks?: string;
    /**
     * UI建议
     */
    uiSuggest?: string;
}

/**
 * 单个模型详细信息
 *
 * ModelDetailsGetByIdVO，单个模型详细信息
 *
 * 关联模型ID也使用这个
 */
export interface ModelDetailsGetByIdVO {
    /**
     * 模型编码（类名）
     */
    code?: string;
    /**
     * 创建者
     */
    createdBy: string;
    /**
     * 创建时间
     */
    createdDate: Date;
    /**
     * 模型描述
     */
    description?: string;
    /**
     * 模型显示名
     */
    displayName: string;
    /**
     * 拓展信息
     */
    extendJson?: { [key: string]: unknown };
    /**
     * 模型ID
     */
    id: string;
    /**
     * 更新者
     */
    lastModifiedBy: string;
    /**
     * 更新时间
     */
    lastModifiedDate: Date;
    /**
     * 模型字段
     */
    modelColumns: ModelColumnVO[];
    /**
     * 模型名称
     */
    name?: string;
    /**
     * 父级ID
     */
    parentId?: string;
    /**
     * 所有父级编号
     */
    parentIds?: string;
    /**
     * 模型关系(引用和被引用)
     */
    relationships?: ModelRelationshipVO[];
    /**
     * 备注信息
     */
    remarks?: string;
    /**
     * 是否最末级 （1 是 0 不是）
     */
    treeLeaf?: string;
    /**
     * 左值
     */
    treeLeft?: number;
    /**
     * 层次级别
     */
    treeLevel?: number;
    /**
     * 全节点名
     */
    treeNames?: string;
    /**
     * 右值
     */
    treeRight?: number;
    /**
     * 排序号
     */
    treeSort?: number;
    /**
     * 所有级别排序号
     */
    treeSorts?: string;
    /**
     * 类型（GROUP、MODEL）
     */
    type?: string;
}

/**
 * ModelColumnVO
 *
 * 模型字段VO（可用于普通模型和关联模型的字段属性）
 */
export interface ModelColumnVO {
    /**
     * 字段类型
     */
    dataDomainId?: string;
    /**
     * 字段类型VO
     */
    dataDomainVO?: DataDomainVO;
    /**
     * 数据类型
     */
    datatype?: string;
    /**
     * 默认值
     */
    defaultValue?: string;
    /**
     * 显示名称
     */
    displayName: string;
    /**
     * 属性名称
     */
    fieldName?: string;
    /**
     * 主键
     */
    id: string;
    /**
     * 是否内置字段
     */
    isSysColumn?: '0' | '1';
    /**
     * 长度
     */
    length?: number;
    /**
     * 字段名称
     */
    name?: string;
    /**
     * 能否为空
     */
    nullable?: string;
    /**
     * 数字精度
     */
    numberPrecision?: number;
    /**
     * 主键策略
     */
    primaryKeyPolicy?: string;
    /**
     * 关联模型字段ID
     */
    refModelColumnId?: string;
    /**
     * 关联模型字段名称
     */
    refModelColumnName?: string;
    /**
     * 关联模型字段VO
     */
    refModelColumnVO?: ModelColumnVO;
    /**
     * 关联模型ID
     */
    refModelId?: string;
    /**
     * 备注信息
     */
    remarks?: string;
    /**
     * 排序号
     */
    sort?: number;
    /**
     * UI建议
     */
    uiSuggest?: string;
    /**
     * 是否主键
     */
    isPrimaryKey?: string;
    /**
     * 用来匹配模型字段业务类型配置对象的字段
     */
    bizType?: string;
}

/**
 * ModelRelationshipVO
 */
export interface ModelRelationshipVO {
    masterModel?: ModelDetailsGetByIdVO;
    masterModelColumn?: ModelColumnVO;
    relationshipEnum?: RelationshipEnum;
    slaveModel?: ModelDetailsGetByIdVO;
    slaveModelColumn?: ModelColumnVO;
}
