import {_fn, MD, util} from '@flydiy/sandbox';
import {Model_7_0, ModelColumn_7_0} from "./02-init-model.ftpl";
import {
    ActionNodeData,
    AssignRow, ConnectorNodeData, FuncNodeData,
    LogicGraphicMetadata,
    LogicGraphicNodeData,
    LogicNodeData, SqlNodeData
} from "./logic/logic-graphic";
import {queryProject} from "./db-query/query-project";
import {queryModel} from "./db-query/query-model";
import {queryLogic} from "./db-query/query-logic";
import {querySql} from "./db-query/query-sql";

export async function preHandle(): Promise<void> {

    await queryProject();
    await queryModel();
    await queryLogic();
    await querySql();

    const logicInfos: LogicInfo_7_0[] = MD.logicInfos;
    const logicVariables: LogicVariable_7_0[] = MD.logicVariables;


    // console.log(`---逻辑入参个数：${logicInputParams?.length}；逻辑出参个数：${logicOutputParams?.length}；变量个数：${logicVariables?.length}；系统方法个数: ${sysFunctions?.length}`);
    let connectorAINodesAll: ConnectorAINode_7_0[] = [];

    //根据类名分类
    const map: Map<string, LogicInfo_7_0[]> = new Map();
    for (const logic of logicInfos) {
        if (logic.mainType === 'BACKEND') {
            const capClassName = util.capFirst(logic.className);
            let logicArray = map.get(capClassName);
            if (logicArray == null) {
                logicArray = [];
            }
            logicArray.push(logic);
            map.set(capClassName, logicArray);
        }
    }
    const keyList: string[] = [];
    map.forEach((value: LogicInfo_7_0[], key: string) => {
        keyList.push(key + '==' + value.map(m => m.code).join(', '));
    });
    console.log(`=====logic map: ${keyList.join(', ')}`);

    // 处理元数据，生成：逻辑基本信息、出入参信息、逻辑执行服务、逻辑Sql模型数据
    let value: string[] = Array.from(map.keys());
    for (const logicClassName of value) {
        const logicArray: LogicInfo_7_0[] = map.get(logicClassName);
        const api = new Api_6_0();
        api.workTenantId = 'default';
        api.className = logicClassName;
        api.moduleType = logicArray[0].moduleType; // 类型 ENTITY DTO SQL

        // 设置API接口方法的基本信息、出入参、逻辑图形化中的节点数据
        for (let logic of logicArray) {
            const apiDefinition = new ApiDefinition_6_0();
            apiDefinition.exposeApi = logic.isPublic === "1";

            // 逻辑图形化中的节点数据：actionNodes、sqlNodes
            if (logic.metadata) {
                const metadata = JSON.parse(logic.metadata) as LogicGraphicMetadata;

                // 获取逻辑中的所有连接器节点，包括：节点所使用的模型Id（refObjId）及接口方法Id（refFunId）
                const connectorAINodes: ConnectorAINode_7_0[] = [];
                const connectorAIData = getAllNodeDataByNodeType<ConnectorNodeData>('ConnectorLogicNode', metadata.nodes);
                connectorAIData.map(m => {
                    const connectorAINode = new ConnectorAINode_7_0();
                    connectorAINode.logicId = logic.id;
                    connectorAINode.logicCode = logic.code;
                    connectorAINode.logicName = logic.name;
                    connectorAINode.logicClassName = logic.className;
                    connectorAINode.name = m.methodName;
                    connectorAINode.className = util.capFirst(logic.className) + 'ConnectorAI';
                    connectorAINode.refType = m.refType ? m.refType : 'Sql';
                    connectorAINode.connectorId = m.connectorId;
                    connectorAINode.displayName = m.displayName;
                    connectorAINode.requestType = m.requestType;
                    connectorAINode.url = m.url;
                    connectorAINode.baseUrl = m.baseUrl;
                    const outputParams: OutParam_6_0[] = [];
                    const inputParams: InputParam_6_0[] = [];
                    for (const connectorParam of m.rows) {
                        var logicVariableINPUT = logicVariables.filter(m => m.id === connectorParam.varFieldId && m.refParamType === 'INPUT');
                        if (logicVariableINPUT.length > 0) {
                            const inputParam = new InputParam_6_0();
                            var logicVariable70 = logicVariableINPUT[0];
                            inputParam.propertyName = logicVariable70.name
                            inputParam.propertyType = logicVariable70.dataDomainId
                            inputParam.array = logicVariable70.isArray == "1" ? true : false;
                            inputParam.propertyDisplayName = logicVariable70.displayName;
                            inputParams.push(inputParam);
                        }
                    }

                    var logicVariableOUTPUT = logicVariables.filter(aa => aa.id === m.returnVarId && aa.refParamType === 'OUTPUT');
                    if (logicVariableOUTPUT.length > 0) {
                        const outputParam = new OutParam_6_0();
                        var logicVariable70 = logicVariableOUTPUT[0];
                        outputParam.propertyName = logicVariable70.name
                        outputParam.propertyType = logicVariable70.dataDomainId
                        outputParam.array = logicVariable70.isArray == "1" ? true : false;
                        outputParam.propertyDisplayName = logicVariable70.displayName;
                        outputParams.push(outputParam);
                    }

                    connectorAINode.inputParams = inputParams;
                    connectorAINode.outParams = outputParams;

                    connectorAINodes.push(connectorAINode);
                });

                apiDefinition.connectorAINodes = connectorAINodes;
                //合并
                connectorAINodesAll = connectorAINodesAll.concat(connectorAINodes);
            }

        }

    }
    //去重
    const connectormap: Map<string, ConnectorAINode_7_0> = new Map();
    let connectorFinal: ConnectorAINode_7_0[] = [];
    for (let i = 0; i < connectorAINodesAll.length; i++) {
        if (connectormap.has(connectorAINodesAll[i].name)) {  // 如果有该key值
            connectormap.set(connectorAINodesAll[i].name, connectorAINodesAll[i]);
        } else {
            connectormap.set(connectorAINodesAll[i].name, connectorAINodesAll[i]);   // 如果没有该key值
            connectorFinal.push(connectorAINodesAll[i]);
        }
    }

    MD.setValue('connectors', connectorFinal);
}


/**
 * 获取执行方法的所有节点数据
 *
 */
function getAllNodeDataByNodeType<T>(nodeType: string, graphicNodes: LogicGraphicNodeData[]): LogicNodeData<T>[] {
    return graphicNodes
        .filter(m => m.type === nodeType)
        .map(m => {
            return m.data as LogicNodeData<T>;
        });
}


export async function postHandle(): Promise<void> {
    // console.info('postHandle.metadata--->', alias);
}

/**
 * 逻辑基础信息
 */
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
    /**
     * Id
     */
    id!: string;
    /**
     * 名称
     */
    name!: string;
    /**
     * 显示名称
     */
    displayName!: string;
    /**
     * 数据域Id
     */
    dataDomainId!: string;
    /**
     * 是否数组
     */
    isArray: string = '0';
    /**
     * 描述
     */
    remark: string = '';
    /**
     * 排序
     */
    sort: number = 0;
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
    isBuildIn: boolean;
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
 * 连接器AI节点数据
 */
export class ConnectorAINode_7_0 {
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

/**
 * API分类，用来生成Controller的类名
 */
export class Api_6_0 {
    moduleType: string; //API类型 ENTITY SQL DTO
    className: string;//Java类名
    logicEnable: boolean;//是否开启逻辑删除
    workTenantId: string;//工作流租户ID
    workName: string;//工作流名称
    workKey: string;//工作流key
    apiDefinitions: ApiDefinition_6_0[];
}

/**
 * API接口方法，用来生成Controller的下的每个方法
 */
export class ApiDefinition_6_0 {
    exposeApi: boolean;//是否暴露Controller true/false
    base: ApiDefinitionBase_6_0;
    inputParams: InputParam_6_0[];
    outParams: OutParam_6_0[];
    actionNodes: LogicActionNode_7_0[];
    funcNodes: LogicFuncNode_7_0[];
    sqlNodes: LogicSqlNode_7_0[];
    apiOrders: ApiOrder_6_0[]; // v7.0舍弃
    connectorAINodes: ConnectorAINode_7_0[];
}

/**
 * 参数基类
 */
export class ApiParamBase<T> {
    id!: string;// Id
    parentId: string;

    /**
     * 逻辑编码
     */
    className!: string;
    /**
     * java类型
     */
    propertyType: string;
    /**
     * 属性名
     */
    propertyName: string;
    /**
     * 入参显示名
     */
    propertyDisplayName: string;
    /**
     * DTO主表PO属性名
     */
    relatedPropertyName: string;
    /**
     * 实际生成的对象类型名称
     */
    realTypeName: string;
    /**
     * 是否数组
     */
    array: boolean;
    children: T[] = [];
}

/**
 * API入参
 */
export class InputParam_6_0 extends ApiParamBase<InputParam_6_0> {
    /**
     * 请求类型 BODY QUERY
     */
    requestType: string;
    /**
     * 请求类型 BODY：JSON、FORM； QUERY：QUERY_STRING、PATH
     */
    requestSubType: string;
    /**
     * 是否可空
     */
    notNull: boolean;
    /**
     * 是否内置参数
     */
    buildIn: boolean;
    /**
     * 查询规则
     */
    searchRule: string;
    /**
     * 验证规则
     */
    validateRule: string;

    /**
     * 引用模型code(标识符)
     */
    refModelCode: string;

    /**
     * 引用模型字段id
     */
    entityAttrId: string;
}

/**
 * API出参
 */
export class OutParam_6_0 extends ApiParamBase<OutParam_6_0> {
    /**
     * 返回规则
     */
    returnRule: string;
}

/**
 * API基本信息
 */
export class ApiDefinitionBase_6_0 {
    apiType: string;//API类型
    mainType: string;//主类型：FRONTEND、BACKEND
    subType: string;//子类型：BACKEND：CUSTOM、MODEL、SWAGGER、REFERENCE
    status: string;//API完成状态 FINISH UNFINISH
    url: string;//接口地址
    httpType: string;//Http请求方式
    methodName: string;//接口编码
    methodDisplayName: string;//接口名称
    className: string;//类名
    isWrapper: boolean;//是否启用包装类
    relatedClassName: string;//关联的类名
    permission: string;//权限控制(authorization:授权访问,登录访问:login,免登录:guest)（只有高级查询会用到，这期不做设置默认值，授权）
    maxPageSize: number;//分页大小（这期不做，设置默认值200）
    maxRemoveSize: number;//最大删除数量（这期不做，设置默认值200）
    enableLog: boolean;//是否启用日志记录（这期不做，设置默认值false）
    recordInput: boolean;//是否记录入参（这期不做）
    recordOutput: boolean;//是否记录出参（这期不做）
    sourceCode: string;
    refModelCode: string;//引用模型code
}

export class ApiOrder_6_0 {
    orderRule: string;//排序规则 ASC DESC
    orderIndex: string;//排序索引
    propertyName: string;//属性名
    relatedPropertyName: string;//DTO主表PO属性名
}
