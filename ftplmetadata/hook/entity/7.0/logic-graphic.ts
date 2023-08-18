/**
 * 画布数据-元数据
 */
import {LogicParamBase} from "./logic-7.0";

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
 * 画布数据-赋值组件行对象
 */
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
    左侧变量引用对象全路径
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
    右侧赋值引用对象全路径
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
    左侧变量是否为使用出入参的变量
     */
    varIsInputOrOutput: boolean;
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
    右侧赋值对象是否为s数组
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

/**
 * 画布数据-赋值组件数据
 */
export interface AssignNodeData extends LogicNodeData {
    rows: AssignRow[];
}

/**
 * 画布数据-执行服务组件数据(逻辑调用模型)
 */
export interface ActionNodeData extends LogicNodeData {
    refType: string; // 引用方法类型（LogicActionRefType：Logic--逻辑、Model--模型逻辑、System--系统逻辑）
    refObjType: string; // 引用对象类型（ENTITY、DTO）默认为ENTITY，如果选择的模型包含引用对象--DTO
    refObjId: string; // 引用对象的Id
    refFunId: string; // 调用方法的：LogicSystemId
    returnVarId: string; // 返回变量的Id
    rows: AssignRow[];
}

/**
 * 画布数据-连接器AI组件数据
 */
export interface ConnectorNodeData extends LogicNodeData {
    id: string; // 节点id
    refType: string; // 引用方法类型（LogicActionRefType：Logic--逻辑、Model--模型逻辑、System--系统逻辑、Connector--连接器）
    methodName: string; // 引用方法名称
    connectorId: string; // 调用方法的：ConnectorId
    returnVarId: string; // 返回变量的Id
    displayName: string; //方法显示名称
    requestType: string; //请求类型
    url: string; //url
    baseUrl: string; //基础url
    rows: AssignRow[];
    apiType: string;
}

/**
 * 画布数据-AI组件行对象
 */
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
    左侧变量引用对象全路径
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
    右侧赋值引用对象全路径
     */
    dynamicPath: string;
    /*
    赋值为表达式
     */
    expression: string;
    children: AssignRow[];
    parentAssignName?: string;
}


/**
 * 画布数据-执行服务组件数据(逻辑调用逻辑)
 */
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

/*
* 画布数据-条件判断组件数据
*  当“true条件分支“和”false的条件分支”的edge线段交汇后的节点，即为if条件后的方法体；
    if(condition){
           //edge，其label设置为："真/true"的下一节点至交汇节点生成的方法体，设置到子流程：trueFlowData
    }else{
          //edge，其label设置为："假/false"的下一节点至交汇节点生成的方法体，设置到子流程：falseFlowData
    }
   //交汇后的下一节点的方法体
* */
export interface ConditionNodeData extends LogicNodeData {
    assignType: string; // 类型（静态值：Static、下拉值：Dynamic、表达式：Expression）
    staticValue: string; // 赋值为静态值
    dynamicType: string; // 右侧下拉框赋值类型：LogicParamType（入参：INPUT、出参：OUTPUT、变量：VARIABLE、Sql：SQL）
    dynamicFieldId: string; // 右侧赋值引用对象的Id，根据赋值类型从LogicInfo中获取（inputParams、outputParams、variables、SqlModels）
    expression: string; // 赋值为表达式
}

/*
* 画布数据-Sql组件数据
* */
export interface SqlNodeData extends LogicNodeData {
    refType: string; // 'Model' | 'Logic' | 'System' | 'Sql'
    refObjId: string; // 点击解析Sql后返回的Sql组件Id
    name: string; // Sql编码，默认为SqlModel+6位随机数
    apiType: string; // 接口类型：分页查询--SEARCH、不分页查询--FINDALL、根据Id查询--FIND_BY_ID
    sqlType: string; // 'COMMON' | 'ADVANCED'
    sqlStatement: string; // 需要解析的sql语句
    sqlParseStatement: string; // 解析之后返回的sql语句
    inputParams: AssignRow[];
    outputParams: AssignRow[];
}
