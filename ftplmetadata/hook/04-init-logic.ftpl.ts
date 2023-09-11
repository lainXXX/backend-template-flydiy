import {util} from '@flydiy/sandbox';

import {
    ActionNodeData,
    FuncNodeData,
    LogicGraphicNodeData,
    LogicNodeData,
    SqlNodeData
} from "./logic-generator/interface";
import {
    LogicInputParamVO,
    LogicOutputParamVO,
    LogicSqlParamVO,
    LogicSqlVO,
    LogicVariableVO
} from "./logic-generator/logic-vo";
import {
    Api_6_0,
    ApiDefinition_6_0,
    ApiDefinitionBase_6_0,
    ApiParamBase,
    InputParam_6_0,
    OutParam_6_0
} from "./entity/6.0/logic-6.0"
import {
    AINode_7_0,
    ConnectorAINode_7_0,
    LogicActionNode_7_0,
    LogicFuncNode_7_0,
    LogicInfo_7_0,
    LogicInputParam_7_0,
    LogicOutputParam_7_0,
    LogicParamBase,
    LogicSystem_7_0,
    LogicSystemParam_7_0,
    LogicVariable_7_0,
} from "./entity/7.0/logic-7.0"
import {LogicEdge, LogicNode} from "./logic-generator/logic-node";
import {LogicManagerUtil} from "./logic-generator";
import {Model_7_0, ModelColumn_7_0} from "./entity/7.0/model-7.0";
import {ConnectorNodeData} from "./entity/7.0/logic-graphic";
import {LogicSqlNode_7_0, SqlInfo_7_0, SqlParam_7_0} from "./entity/7.0/sql-7.0";
import {MainHandler} from "./core";
import {FN} from "../function/util/fn.util";

export function register() {
    return new InitLogic();
}

export class InitLogic extends MainHandler {


    in : {
        logicInfos:  LogicInfo_7_0[] ,
        logicInputParams: LogicInputParam_7_0[] ,
        logicOutputParams: LogicOutputParam_7_0[] ,
        logicVariables: LogicVariable_7_0[] ,
        sqlInfos: SqlInfo_7_0[] ,
        sqlParams: SqlParam_7_0[] ,
        sysFunctions: LogicSystem_7_0[] ,
        sysFunctionParams: LogicSystemParam_7_0[] ,
        models: Model_7_0[] ,
        modelColumns: ModelColumn_7_0[] ,
        dataDomains: any,
        tables: any[],
    }

    fn:{
        getModelCodeByLogicRefId:any,
        getTableById:any,
    }

    out = {
        apis: undefined
    };

    init(MD: any) {
        this.in = {
            logicInfos:  MD.logicInfos as LogicInfo_7_0[] ,
            logicInputParams:  MD.logicInputParams as LogicInputParam_7_0[] ,
            logicOutputParams:  MD.logicOutputParams as LogicOutputParam_7_0[] ,
            logicVariables:  MD.logicVariables as LogicVariable_7_0[] ,
            sqlInfos:  MD.sqlInfos as SqlInfo_7_0[] ,
            sqlParams:  MD.sqlParams as SqlParam_7_0[] ,
            sysFunctions:  MD.sysFunctions as LogicSystem_7_0[] ,
            sysFunctionParams:  MD.sysFunctionParams as LogicSystemParam_7_0[] ,
            models:  MD.models as Model_7_0[] ,
            modelColumns:  MD.modelColumns as ModelColumn_7_0[] ,
            dataDomains: MD.dataDomains,
            tables: MD.tables,

        }
        this.fn = {
            getModelCodeByLogicRefId:(referenceId: string)=>FN.getModelCodeByLogicRefId(this.in.models,referenceId),
            getTableById:(id: any)=>FN.getTableById(this.in.tables,id),
        }
    }

    async  action(){

    const logicInfos: LogicInfo_7_0[] = this.in.logicInfos;
    const logicInputParams: LogicInputParam_7_0[] = this.in.logicInputParams;
    const logicOutputParams: LogicOutputParam_7_0[] = this.in.logicOutputParams;
    const logicVariables: LogicVariable_7_0[] = this.in.logicVariables;
    const sqlInfos: SqlInfo_7_0[] = this.in.sqlInfos;
    const sqlParams: SqlParam_7_0[] = this.in.sqlParams;
    const sysFunctions: LogicSystem_7_0[] = this.in.sysFunctions;
    const sysFunctionParams: LogicSystemParam_7_0[] = this.in.sysFunctionParams;
    const models: Model_7_0[] = this.in.models;
    const modelColumns: ModelColumn_7_0[] = this.in.modelColumns;

    const root_parentId = '00000000000000000000000000000000';

    // 根据类名分类
    const map: Map<string, LogicInfo_7_0[]> = new Map();
    logicInfos.filter(m => m.mainType  === 'BACKEND')
        .forEach(logic => {
            const capClassName = util.capFirst(logic.className);
            let logicArray = map.get(capClassName);
            if (logicArray == null) {
                logicArray = [];
                logicArray.push(logic);
                map.set(capClassName, logicArray);
            } else {
                logicArray.push(logic);
            }
        });

    // // 打印所有生成的类及其下的方法
    // const keyList: string[] = [];
    // map.forEach((value: LogicInfo_7_0[], key: string) => {
    //     keyList.push(key + '==' + value.map(m => m.code).join(', '));
    // });
    // console.log(`=====logic map: ${keyList.join(', ')}`);

    const currentTimeMillis = Date.now();
    this.printExecuteTime('开始时间', currentTimeMillis);

    // 处理元数据，生成：逻辑基本信息、出入参信息、逻辑执行服务、逻辑Sql模型数据
    const apis: Api_6_0[] = [];
    const iterator = map.values();
    let result: IteratorResult<LogicInfo_7_0[]>;
    while (result = iterator.next(), !result.done) {
        const logicArray = result.value;
        const api: Api_6_0 = new Api_6_0();
        api.workTenantId = 'default';
        api.className = util.capFirst(logicArray[0].className);;
        api.moduleType = logicArray[0].moduleType; // 类型 ENTITY DTO SQL

        //工作流信息
        if (api.moduleType == 'ENTITY') {
            const logic = logicArray.find(m => m.apiType === 'START_WORK_FLOW');
            if (logic) {
                const model = models.find(m => m.id === logic.referenceId);
                if (model.enableWorkflow == '1') {
                    api.workKey = model.workflowCode;
                    api.workName = model.workflowName;
                }
            }
        }

        // 设置API接口方法的基本信息、出入参、逻辑图形化中的节点数据
        const apiDefinitions: ApiDefinition_6_0[] = [];
        for (const logic of logicArray) {
            const apiDefinition = new ApiDefinition_6_0();
            apiDefinition.exposeApi = logic.isPublic;
            const apiBase = new ApiDefinitionBase_6_0();
            let serviceCustomAnnotation = [];
            let controllerCustomAnnotation = [];
            // base：基本信息
            {
                apiBase.logicId = logic.id;
                apiBase.mainType = logic.mainType;
                apiBase.subType = logic.subType;
                apiBase.apiType = this.convertApiType(logic.apiType);
                apiBase.className = util.capFirst(logic.className);
                apiBase.httpType = logic.methodType;
                apiBase.url = logic.url;
                apiBase.methodName = logic.code;
                apiBase.methodDisplayName = logic.name;
                apiBase.isWrapper = logic.isWrapper === '1';
                apiBase.status = logic.status === '0' ? "UNFINISH" : "FINISH";
                apiBase.description = logic.description;
                apiBase.cron = logic.cron;
                apiBase.relatedClassName = util.capFirst(logic.className);
                // 7.0当前版本没有实现，设置默认值
                apiBase.maxPageSize = 10000;
                apiBase.maxRemoveSize = 10000;
                apiBase.enableLog = logic.enableLog === '1';
                apiBase.recordInputParams = logic.recordInputParams === '1';
                apiBase.recordOutputParams = logic.recordOutputParams === '1';
                apiBase.logLevel = logic.logLevel;
                apiBase.logDescription = logic.logDescription;
                apiBase.sourceCode = logic.sourceCode;
                apiBase.refModelCode = this.fn.getModelCodeByLogicRefId(logic.referenceId);
                apiBase.logicId = logic.id;
                apiBase.permission = logic.permission;
                apiBase.serviceCustomAnnotationMethod = logic.serviceCustomAnnotationMethod;
                if (logic.serviceCustomAnnotation != undefined && logic.serviceCustomAnnotation != null && logic.serviceCustomAnnotation != '') {
                    serviceCustomAnnotation = logic.serviceCustomAnnotation.split('\n');
                }
                apiBase.serviceCustomAnnotation = serviceCustomAnnotation;
                apiBase.controllerCustomAnnotationMethod = logic.controllerCustomAnnotationMethod;
                if (logic.controllerCustomAnnotation != undefined && logic.controllerCustomAnnotation != null && logic.controllerCustomAnnotation != '') {
                    controllerCustomAnnotation = logic.controllerCustomAnnotation.split('\n');
                }
                apiBase.controllerCustomAnnotation = controllerCustomAnnotation;
                apiBase.enableTransaction = logic.enableTransaction === '1';
                apiDefinition.base = apiBase;
            }

            // 入参处理
            const inputParams: InputParam_6_0[] = [];
            const inputAllParams = logicInputParams.filter(
                m => m.logicId === logic.id && (m.dataDomainId !== 'REF' && m.dataDomainId !== 'MASTER_SLAVE')
            ).map(m => this.inParamConvertV7ToV6(m, models, modelColumns));
            // 将扁平的入参列表转换为树状的列表
            inputAllParams.filter(m => m.parentId === root_parentId)
                .forEach(m => {
                    // 设置入参属性的ClassType
                    m.refModelCode = apiBase.refModelCode;
                    m.realTypeName = m.propertyType === 'Object'
                        ? util.capFirst(logic.className) + util.capFirst(logic.code)
                        : m.propertyType;
                    this.handlerNestParamV6(m, inputAllParams, apiBase.refModelCode);
                    inputParams.push(m);
                });
            apiDefinition.inputParams = inputParams;

            // 出参处理
            const outParams: OutParam_6_0[] = [];
            const outAllParams = logicOutputParams.filter(
                m => m.logicId === logic.id
                    && m.dataDomainId !== 'REF'
                    && m.dataDomainId !== 'MASTER_SLAVE'
                    && !((m.name === 'message' && m.entityAttrId === null) && logic.subType !== 'CONNECTOR')
                    && !((m.name === 'statusCode' && m.entityAttrId === null) && logic.subType !== 'CONNECTOR')
            ).map(m => this.outParamConvertV7ToV6(m, models, modelColumns));
            // 将扁平的出参列表转换为树状的列表
            outAllParams.filter(m => m.parentId === root_parentId)
                .forEach(m => {
                    // 设置出参属性的ClassType
                    //设置空串，出参不处理
                    let temp = '';
                    m.realTypeName = m.propertyType === 'Object'
                        ? util.capFirst(logic.className) + util.capFirst(logic.code)
                        : m.propertyType;
                    this.handlerNestParamV6(m, outAllParams, temp);
                    outParams.push(m);
                });
            apiDefinition.outParams = outParams;

            // 逻辑图形化中的节点数据：actionNodes、sqlNodes
            if (logic.metadata) {
                const metadata = logic.metadata;
                // 创建逻辑节点
                const allNodes: LogicNode[] = [];
                metadata.nodes.forEach((nodeData) => {
                    const logicNode = LogicManagerUtil.createNode(nodeData.type, nodeData.data);
                    allNodes.push(logicNode);
                });
                // 创建逻辑边
                const allEdges: LogicEdge[] = [];
                metadata.edges.forEach((edgeData) => {
                    const logicEdge = LogicManagerUtil.createEdge(edgeData.type, edgeData.data);
                    allEdges.push(logicEdge);
                });

                // 找到开始节点
                // const startNode = metadata.nodes.find(m => m.type === 'StartLogicNode');
                const exportNode = metadata.nodes.filter(m => m.type === 'ExportLogicNode');
                if (exportNode && exportNode.length>0) {
                    apiDefinition.base.isExprot = true;
                }
                // if (startNode) {
                // --------------数据-逻辑出入参数据 --------------
                const inputParams: LogicInputParamVO[] = []; // 数据-入参列表
                const logicInPutAllParams = logicInputParams.filter(
                    m => m.logicId === logic.id
                        && m.dataDomainId !== 'REF'
                        && !(m.name === 'message' && m.entityAttrId === null)
                        && !(m.name === 'statusCode' && m.entityAttrId === null)
                ).map(m => this.inputParamConvertV7ToVLogic(m));
                // 将扁平的入参列表转换为树状的列表
                logicInPutAllParams.filter(m =>m.parentId === root_parentId)
                    .forEach(m => {
                        this.handlerNestParamLogic(m, logicInPutAllParams);
                        inputParams.push(m);
                    });

                const outputParams: LogicOutputParamVO[] = []; // 数据-出参列表
                const logicOutPutAllParams = logicOutputParams.filter(
                    m => m.logicId === logic.id
                        && m.dataDomainId !== 'REF'
                        && !(m.name === 'message' && m.entityAttrId === null)
                        && !(m.name === 'statusCode' && m.entityAttrId === null)
                ).map(m => this.outputParamConvertV7ToVLogic(m));
                // 将扁平的出参列表转换为树状的列表
                logicOutPutAllParams.filter(m =>m.parentId === root_parentId)
                    .forEach(m => {
                        this.handlerNestParamLogic(m, logicOutPutAllParams);
                        outputParams.push(m);
                    });

                // --------------数据-变量列表 --------------
                const variables: LogicVariableVO[] = [];
                const logicVariableAllParams = logicVariables.filter(
                    m => m.logicId === logic.id
                ).map(m => this.variableParamConvertV7ToVLogic(m));
                // 将扁平的变量列表转换为树状的列表
                logicVariableAllParams.filter(m => m.parentId === root_parentId)
                    .forEach(m => {
                        this.handlerNestParamLogic(m, logicVariableAllParams);
                        variables.push(m);
                    });

                //  --------------数据-Sql模型列表 --------------
                const sqlModels: LogicSqlVO[] = [];
                sqlInfos.filter(m => m.logicId === logic.id)
                    .forEach(sqlInfo => {
                        const sqlModel = new LogicSqlVO();
                        const inputParams: LogicSqlParamVO[] = [];
                        const outputParams: LogicSqlParamVO[] = [];
                        sqlModel.id! = sqlInfo.id;
                        sqlModel.nodeId! = sqlInfo.nodeId;
                        sqlModel.logicId! = sqlInfo.logicId;
                        sqlModel.name = sqlInfo.name;
                        sqlModel.sqlType = sqlInfo.sqlType;
                        sqlModel.sqlStatement = sqlInfo.sqlStatement;
                        sqlModel.sqlParseStatement = sqlInfo.sqlParseStatement;
                        sqlModel.inputParams = inputParams;
                        sqlModel.outputParams = outputParams;
                        // Sql模型出入参
                        sqlParams.filter(m => m.sqlId === sqlModel.id!)
                            .forEach(sqlParam => {
                                const Param = new LogicSqlParamVO();
                                Param.sqlId! = sqlParam.sqlId;
                                Param.type = sqlParam.type;
                                if (sqlParam.type === 'INPUT') {
                                    inputParams.push(Param);
                                } else if (sqlParam.type === 'OUTPUT') {
                                    outputParams.push(Param);
                                }
                            });
                        sqlModels.push(sqlModel)
                    });

                //  --------------生成逻辑的源代码 --------------
                /*
                const startNode = metadata.nodes.find(m => m.type === 'StartLogicNode');
                const logicInfo: LogicGetByIdVO = {
                    parentId: "",
                    id: logic.id,
                    code: logic.code,
                    name: logic.name,
                    mainType: logic.mainType,
                    subType: logic.subType,
                    apiType: logic.apiType,
                    className: util.capFirst(logic.className),
                    url: logic.url,
                    isPublic: logic.isPublic, //是否公开
                    isWrapper: logic.isWrapper, //是否启用包装类
                    status: logic.status === '0' ? "UNFINISH" : "FINISH",
                    sqlModels: sqlModels,
                    variables: variables,
                    description: logic.description,
                    graphic: undefined,
                    inputParams: inputParams,
                    outputParams: outputParams,
                };
                const dataModels: DataModelVO[] = []; // 数据-数据模型列表
                for (const model of MD.models) {
                    dataModels.push({
                        parentId: "",
                        id: model.id,
                        name: model.code,
                        displayName: model.displayName,
                        dataDomainId: '',
                        datatype: '',
                        isArray: false,
                        remark: '',
                        sort: 0,
                        children: []
                    })
                }

                const dataModelMethods: LogicSystemVO[] = []; // 数据-数据模型列表
                for (const sysFunction of MD.sysFunctions) {
                    if (sysFunction.type !== 'MODEL' || sysFunction.logicType !== 'BACKEND') {
                        continue ;
                    }
                    dataModelMethods.push({
                        id: sysFunction.id,
                        logicType: sysFunction.logicType,
                        type:  sysFunction.type,
                        subType:  sysFunction.subType,
                        name:  sysFunction.name,
                        displayName:  sysFunction.displayName,
                        path:  sysFunction.path,
                        description:  sysFunction.description,
                        inputParams:  [],
                        outputParams: [],
                    })
                }
                const dataTypes: DataDomainListVO[] = []; // 数据-数据类型列表
                for (const dataDomain of MD.dataDomains) {
                    // 只需要codeFieldType和id    所查询出来的数据少了3条 id:  OBJECT  MASTER_SLAVE  REF
                    dataTypes.push({
                        code: '',
                        codeFieldType: dataDomain.codeFieldType,
                        datatype: '',
                        dbDatatype: '',
                        displayName: '',
                        id: dataDomain.id,
                        isSys: '',
                        length: 0,
                        numberPrecision: 0,
                        remarks: '',
                        uiSuggest: '',
                    })
                }
                apiDefinition.base.sourceCode = await LogicManagerUtil.generateCodeByData(startNode.data.id, allNodes, allEdges,
                    logicInfo, sysFunctions, dataModels, dataModelMethods, dataTypes);
                */

                // 获取逻辑中的所有执行方法节点，包括：节点所使用的模型Id（refObjId）及接口方法Id（refFunId）
                const actionNodes: LogicActionNode_7_0[] = [];
                const actionData = this.getAllNodeDataByNodeType<ActionNodeData>('ActionLogicNode', metadata.nodes);
                actionData.map(m => {
                    const actionNode = new LogicActionNode_7_0();
                    actionNode.logicId = logic.id;
                    actionNode.logicCode = logic.code;
                    actionNode.logicName = logic.name;
                    actionNode.logicClassName = logic.className
                    actionNode.refType = m.refType ? m.refType : 'Model';
                    actionNode.modelType = m.refObjType ? m.refObjType : 'ENTITY';
                    actionNode.modelId = m.refObjId;
                    actionNode.methodId = m.refFunId;
                    actionNode.returnVarId = m.returnVarId;
                    const model = models.find(model => model.id === m.refObjId);
                    if (model) {
                        actionNode.modelCode = model.code;
                        actionNode.modelName = model.name;
                        actionNode.modelDisplayName = model.displayName;
                    }
                    const func = sysFunctions.find(func => func.id === m.refFunId);
                    if (func) {
                        actionNode.methodApiType = this.convertApiType(func.subType);
                        actionNode.methodName = func.name;
                        actionNode.methodDisplayName = func.displayName;
                    }
                    actionNodes.push(actionNode);
                });

                apiDefinition.actionNodes = actionNodes;

                // 获取逻辑中的所有执行逻辑节点，包括：节点所使用的模型Id（refObjId）及接口方法Id（refFunId）
                const funcNodes: LogicFuncNode_7_0[] = [];
                const funcData = this.getAllNodeDataByNodeType<FuncNodeData>('FuncLogicNode', metadata.nodes);
                funcData.map(m => {
                    const funcNode = new LogicFuncNode_7_0();
                    funcNode.refType = 'Logic';
                    funcNode.logicId = logic.id;
                    funcNode.logicCode = logic.code;
                    funcNode.logicName = logic.name;
                    funcNode.logicClassName = logic.className;
                    funcNode.modelId = m.refFunId;

                    // 所调用的逻辑
                    const callLogicInfo = logicInfos.find(callLogic => callLogic.id === m.refFunId);
                    if (callLogicInfo) {
                        funcNode.apiType = callLogicInfo.apiType;
                        funcNode.modelCode = callLogicInfo.code;
                        funcNode.modelName = callLogicInfo.name;
                        funcNode.modelClassName = callLogicInfo.className;
                        funcNode.subType = callLogicInfo.subType;
                    }

                    funcNodes.push(funcNode);
                });

                apiDefinition.funcNodes = funcNodes;

                // 获取逻辑中的所有Sql节点，包括：节点所使用的模型Id（refObjId）及接口方法Id（refFunId）
                const sqlNodes: LogicSqlNode_7_0[] = [];
                const sqlData = this.getAllNodeDataByNodeType<SqlNodeData>('SqlLogicNode', metadata.nodes);
                sqlData.map(m => {
                    const sqlNode = new LogicSqlNode_7_0();
                    sqlNode.logicId = logic.id;
                    sqlNode.logicCode = logic.code;
                    sqlNode.logicName = logic.name;
                    sqlNode.logicClassName = logic.className;
                    sqlNode.name = m.name;
                    sqlNode.className = util.capFirst(logic.className) + 'Sql';
                    sqlNode.apiType = this.convertApiType(m.apiType);
                    sqlNode.sqlType = m.sqlType;
                    sqlNode.sqlStatement = m.sqlStatement;
                    sqlNode.sqlParseStatement = m.sqlParseStatement;
                    sqlNode.refType = m.refType ? m.refType : 'Sql';
                    sqlNode.sqlId = m.refObjId;
                    const sqlModel = sqlInfos.find(model => model.id === m.refObjId);
                    if (sqlModel) {
                        //入参
                        const sqlInputParams = sqlParams.filter(m => m.sqlId === sqlModel.id && m.type === 'INPUT');
                        const inputParams: InputParam_6_0[] = [];
                        for (const logicInputParam of sqlInputParams) {
                            const inputParam = new InputParam_6_0()
                            inputParam.propertyDisplayName = logicInputParam.displayName;
                            inputParam.array = logicInputParam.isArray !== '0';
                            inputParam.propertyName = logicInputParam.name;
                            inputParam.propertyType = logicInputParam.codeFieldType;
                            //暂时没有，赋默认值
                            inputParam.buildIn = false;
                            inputParam.notNull = false;
                            inputParam.children = [];
                            inputParams.push(inputParam);
                        }
                        sqlNode.inputParams = inputParams;

                        //出参
                        const sqlOutputParams = sqlParams.filter(m => m.sqlId === sqlModel.id && m.type === 'OUTPUT');
                        const outParams: OutParam_6_0[] = [];
                        for (const logicOutputParam of sqlOutputParams) {
                            const outputParam = new OutParam_6_0()
                            outputParam.propertyDisplayName = logicOutputParam.displayName;
                            outputParam.array = logicOutputParam.isArray !== '0';
                            outputParam.propertyName = logicOutputParam.name;
                            outputParam.propertyType = logicOutputParam.codeFieldType;
                            outputParam.children = [];
                            outParams.push(outputParam);
                        }
                        sqlNode.outParams = outParams;
                    }

                    sqlNodes.push(sqlNode);
                });

                apiDefinition.sqlNodes = sqlNodes;

                // 获取逻辑中的所有连接器节点，包括：节点所使用的模型Id（refObjId）及接口方法Id（refFunId）
                const connectorAINodes: ConnectorAINode_7_0[] = [];
                const connectorAIData = this.getAllNodeDataByNodeType<ConnectorNodeData>('ConnectorLogicNode', metadata.nodes);
                connectorAIData.map(m => {
                    const connectorAINode = new ConnectorAINode_7_0();
                    connectorAINode.logicId = logic.id;
                    connectorAINode.id = m.id;
                    connectorAINode.logicCode = logic.code;
                    connectorAINode.logicName = logic.name;
                    connectorAINode.logicClassName = logic.className;
                    connectorAINode.name = m.methodName;
                    connectorAINode.className = util.capFirst(logic.className) + 'ConnectorAI';
                    connectorAINode.refType = m.refType ? m.refType : 'Sql';
                    connectorAINode.connectorId = m.connectorId;
                    connectorAINode.displayName = m.displayName;
                    connectorAINode.requestType = m.requestType;
                    const nodeInPutVariable = variables.find(
                        variable=>
                            variable.nodeId === connectorAINode.id
                            && variable.refParamType === 'INPUT'
                            && variable.dataDomainId === 'OBJECT')
                    if (nodeInPutVariable) {
                        connectorAINode.nodeInputParams = nodeInPutVariable.children;
                    }
                    const nodeOutPutVariable = variables.find(
                        variable=>
                            variable.nodeId === connectorAINode.id
                            && variable.refParamType === 'OUTPUT'
                            && variable.dataDomainId === 'OBJECT')
                    if (nodeOutPutVariable) {
                        connectorAINode.nodeOutputParams = nodeOutPutVariable.children;
                    }
                    connectorAINodes.push(connectorAINode);
                });

                apiDefinition.connectorAINodes = connectorAINodes;

                // 获取逻辑中的所有ai节点，包括：节点所使用的模型Id（refObjId）及接口方法Id（refFunId）
                const aINodes: AINode_7_0[] = [];
                const aIData = this.getAllNodeDataByNodeType<ConnectorNodeData>('AiLogicNode', metadata.nodes);
                aIData.map(m => {
                    const connectorAINode = new AINode_7_0();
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
                    aINodes.push(connectorAINode);
                });

                apiDefinition.aINodes = aINodes;
            }
            apiDefinitions.push(apiDefinition);
        }
        api.apiDefinitions = apiDefinitions;
        apis.push(api);
    }

    const currentTimeMillis1 = Date.now();
    this.printExecuteTime('结束时间', currentTimeMillis1);
    console.log('---------------逻辑执行时间', currentTimeMillis1 - currentTimeMillis);

    this.out.apis = apis;
}

private printExecuteTime(title: string, currentTimeMillis: number) {
    const currentDate = new Date(currentTimeMillis);
    const formattedDate = `${currentDate.getFullYear()}-${currentDate.getMonth() + 1}-${currentDate.getDate()} ${currentDate.getHours()}:${currentDate.getMinutes()}:${currentDate.getSeconds()} ${currentDate.getMilliseconds()}`;
    console.log(`------------------${title}`, formattedDate);
}

//解析入参验证规则注解
private handlerValidateRule(validateRule: string, displayName: string, dataDomainId: string): string {
    if (validateRule == undefined) {
        return '';
    }
    if (validateRule.startsWith("@length")) {
        const substring: string = validateRule.substring(validateRule.indexOf(":") + 1);
        const split: String[] = substring.split(",");
        if (split.length == 1) {
            return "@Length(max = " + split[0] + ",message = \"" + displayName + "必须小于等于" + split[0] + "\")";
        } else if (split.length == 2) {
            return "@Length(min = " + split[0] + ",max = " + split[1] + ",message = \"" + displayName + "必须大于等于" + split[0] + "小于等于" + split[1] + "\")";
        }
    } else if (validateRule.startsWith("@range")) {
        const substring: string = validateRule.substring(validateRule.indexOf(":") + 1);
        const split: string[] = substring.split(",");
        if (split.length == 1) {
            return "@Range(max = " + split[0] + ",message = \"" + displayName + "必须小于等于" + split[0] + "\")";
        } else if (split.length == 2) {
            return "@Range(min = " + split[0] + ",max = " + split[1] + ",message = \"" + displayName + "必须大于等于" + split[0] + "小于等于" + split[1] + "\")";
        }
    } else if (validateRule.startsWith("@pattern")) {
        const substring: string = validateRule.substring(validateRule.indexOf(":") + 1);
        const substring1: string = substring.substring(1, substring.length - 1);
        return "@BlankOrPattern(regexp = \"" + substring1 + "\",message = \"" + displayName + "不合法\")";
    } else if (validateRule.startsWith("@IP")) {
        return "@BlankOrPattern(regexp = PatternConstant.IP_PATTERN,message = \"ip不合法\")";
    } else if (validateRule.startsWith("@IDCard")) {
        return "@BlankOrPattern(regexp = PatternConstant.IDCARD_Pattern,message = \"身份证不合法\")";
    } else if (validateRule.startsWith("@Url")) {
        return "@BlankOrPattern(regexp = PatternConstant.URL_PATTERN,message = \"url不合法\")";
    } else if (validateRule.startsWith("@Email")) {
        return "@Email(message = \"邮箱地址不合法\")";
    } else if (validateRule.startsWith("@PostCode")) {
        return "@BlankOrPattern(regexp = PatternConstant.POSTCODE_PATTERN,message = \"邮政编码不合法\")";
    } else if (validateRule.startsWith("@Mobile")) {
        return "@BlankOrPattern(regexp = PatternConstant.MOBILE_PATTERN,message = \"电话号码不合法\")";
    } else if (validateRule.startsWith("@option")) {
        try {
            let option: string = "\"";
            if ("TEXT" == dataDomainId) {
                const substring: string = validateRule.substring(validateRule.indexOf(":") + 1);
                const splits: string[] = substring.split(",");
                for (var s of splits) {
                    option += s + ",";
                }
                option = option.substring(0, option.length - 1) + "\"";
                return "@StringEnumPattern(options = " + option + ")";
            } else if ("NUMBER" == dataDomainId || "LONG" == dataDomainId) {
                const substring: string = validateRule.substring(validateRule.indexOf(":") + 1);
                const splits: string[] = substring.split(",");
                for (var s of splits) {
                    option += s + ",";
                }
                option = option.substring(0, option.length - 1) + "\"";
                return "@IntegerEnumPattern(options = " + option + ")";
            }
        } catch (error) {
            throw new Error('固定值校验解析出错,固定值校验传入有误！"');

        }

    }

    return validateRule;
}

//解析出参脱敏
private handlerReturnRule(returnRule: string): string {
    if (returnRule == undefined) {
        return '';
    }
    if (returnRule.startsWith("@desen")) {
        const substring: string = returnRule.substring(returnRule.indexOf(":") + 1);
        if (substring == "Phone") {
            return "@ParameterFormatStrategy(paramterType = ParameterFormatStrategy.ParameterTypeEnum.OUT,formatType = ParameterFormatStrategy.FormatTypeEnum.DESEN, desenType = DesenTypeEnum.Phone)";
        } else if ((substring == "IdCard" || substring == "Idcard")) {
            return "@ParameterFormatStrategy(paramterType = ParameterFormatStrategy.ParameterTypeEnum.OUT,formatType = ParameterFormatStrategy.FormatTypeEnum.DESEN, desenType = DesenTypeEnum.IdCard)";
        } else if (substring == "Email") {
            return "@ParameterFormatStrategy(paramterType = ParameterFormatStrategy.ParameterTypeEnum.OUT,formatType = ParameterFormatStrategy.FormatTypeEnum.DESEN, desenType = DesenTypeEnum.Email)";
        } else if (substring == "Address") {
            return "@ParameterFormatStrategy(paramterType = ParameterFormatStrategy.ParameterTypeEnum.OUT,formatType = ParameterFormatStrategy.FormatTypeEnum.DESEN, desenType = DesenTypeEnum.Address)";
        } else if (substring == "BankCard") {
            return "@ParameterFormatStrategy(paramterType = ParameterFormatStrategy.ParameterTypeEnum.OUT,formatType = ParameterFormatStrategy.FormatTypeEnum.DESEN, desenType = DesenTypeEnum.BankCard)";
        } else if (substring == "Degree") {
            return "@ParameterFormatStrategy(paramterType = ParameterFormatStrategy.ParameterTypeEnum.OUT,formatType = ParameterFormatStrategy.FormatTypeEnum.DESEN, desenType = DesenTypeEnum.Degree)";
        } else if (substring == "DriverLicense") {
            return "@ParameterFormatStrategy(paramterType = ParameterFormatStrategy.ParameterTypeEnum.OUT,formatType = ParameterFormatStrategy.FormatTypeEnum.DESEN, desenType = DesenTypeEnum.DriverLicense)";
        } else if (substring == "Education") {
            return "@ParameterFormatStrategy(paramterType = ParameterFormatStrategy.ParameterTypeEnum.OUT,formatType = ParameterFormatStrategy.FormatTypeEnum.DESEN, desenType = DesenTypeEnum.Education)";
        } else if (substring == "Gender") {
            return "@ParameterFormatStrategy(paramterType = ParameterFormatStrategy.ParameterTypeEnum.OUT,formatType = ParameterFormatStrategy.FormatTypeEnum.DESEN, desenType = DesenTypeEnum.Gender)";
        } else if (substring == "Guid") {
            return "@ParameterFormatStrategy(paramterType = ParameterFormatStrategy.ParameterTypeEnum.OUT,formatType = ParameterFormatStrategy.FormatTypeEnum.DESEN, desenType = DesenTypeEnum.Guid)";
        } else if (substring == "Iccid") {
            return "@ParameterFormatStrategy(paramterType = ParameterFormatStrategy.ParameterTypeEnum.OUT,formatType = ParameterFormatStrategy.FormatTypeEnum.DESEN, desenType = DesenTypeEnum.Iccid)";
        } else if (substring == "Imei") {
            return "@ParameterFormatStrategy(paramterType = ParameterFormatStrategy.ParameterTypeEnum.OUT,formatType = ParameterFormatStrategy.FormatTypeEnum.DESEN, desenType = DesenTypeEnum.Imei)";
        } else if (substring == "Ipv4") {
            return "@ParameterFormatStrategy(paramterType = ParameterFormatStrategy.ParameterTypeEnum.OUT,formatType = ParameterFormatStrategy.FormatTypeEnum.DESEN, desenType = DesenTypeEnum.Ipv4)";
        } else if (substring == "Ipv6") {
            return "@ParameterFormatStrategy(paramterType = ParameterFormatStrategy.ParameterTypeEnum.OUT,formatType = ParameterFormatStrategy.FormatTypeEnum.DESEN, desenType = DesenTypeEnum.Ipv6)";
        } else if (substring == "MacAddress") {
            return "@ParameterFormatStrategy(paramterType = ParameterFormatStrategy.ParameterTypeEnum.OUT,formatType = ParameterFormatStrategy.FormatTypeEnum.DESEN, desenType = DesenTypeEnum.MacAddress)";
        } else if (substring == "MarriageHistory") {
            return "@ParameterFormatStrategy(paramterType = ParameterFormatStrategy.ParameterTypeEnum.OUT,formatType = ParameterFormatStrategy.FormatTypeEnum.DESEN, desenType = DesenTypeEnum.MarriageHistory)";
        } else if (substring == "Meid") {
            return "@ParameterFormatStrategy(paramterType = ParameterFormatStrategy.ParameterTypeEnum.OUT,formatType = ParameterFormatStrategy.FormatTypeEnum.DESEN, desenType = DesenTypeEnum.Meid)";
        } else if (substring == "Name") {
            return "@ParameterFormatStrategy(paramterType = ParameterFormatStrategy.ParameterTypeEnum.OUT,formatType = ParameterFormatStrategy.FormatTypeEnum.DESEN, desenType = DesenTypeEnum.Name)";
        } else if (substring == "Nation") {
            return "@ParameterFormatStrategy(paramterType = ParameterFormatStrategy.ParameterTypeEnum.OUT,formatType = ParameterFormatStrategy.FormatTypeEnum.DESEN, desenType = DesenTypeEnum.Nation)";
        } else if (substring == "OfficerId") {
            return "@ParameterFormatStrategy(paramterType = ParameterFormatStrategy.ParameterTypeEnum.OUT,formatType = ParameterFormatStrategy.FormatTypeEnum.DESEN, desenType = DesenTypeEnum.OfficerId)";
        } else if (substring == "Passport") {
            return "@ParameterFormatStrategy(paramterType = ParameterFormatStrategy.ParameterTypeEnum.OUT,formatType = ParameterFormatStrategy.FormatTypeEnum.DESEN, desenType = DesenTypeEnum.Passport)";
        } else if (substring == "Password") {
            return "@ParameterFormatStrategy(paramterType = ParameterFormatStrategy.ParameterTypeEnum.OUT,formatType = ParameterFormatStrategy.FormatTypeEnum.DESEN, desenType = DesenTypeEnum.Password)";
        } else if (substring == "Religion") {
            return "@ParameterFormatStrategy(paramterType = ParameterFormatStrategy.ParameterTypeEnum.OUT,formatType = ParameterFormatStrategy.FormatTypeEnum.DESEN, desenType = DesenTypeEnum.Religion)";
        } else if (substring == "Birthday") {
            return "@ParameterFormatStrategy(paramterType = ParameterFormatStrategy.ParameterTypeEnum.OUT,formatType = ParameterFormatStrategy.FormatTypeEnum.DESEN, desenType = DesenTypeEnum.Birthday)";
        }
    }
    return returnRule;
}

// 将V7版本的入参转换为V6
private inParamConvertV7ToV6(paramV7: LogicInputParam_7_0, models: Model_7_0[], modelColumns: ModelColumn_7_0[]): InputParam_6_0 {
    const result = new InputParam_6_0();
    result.id = paramV7.id;
    result.parentId = paramV7.parentId;
    result.buildIn = paramV7.isBuildIn === '1';
    if (paramV7.dataDomainId == 'OBJECT') {
        result.propertyType = 'Object';
    } else if (paramV7.dataDomainId == 'ENUM') {
        result.enumType = 'String';
        const modelColumn = modelColumns.find(m => m.id === paramV7.entityAttrId);
        const columnConfig = modelColumn.columnConfig;
        if (columnConfig && columnConfig.enum && columnConfig.enum.code && columnConfig.enum.type) {
            result.enumType = columnConfig.enum.type
        }
        const table = this.fn.getTableById(modelColumn.modelId);
        result.propertyType = util.capFirst(table.table.className) + util.capFirst(paramV7.name) + 'Enum';
        result.enumField = true
    } else if (paramV7.dataDomainId == 'DICT' || paramV7.dataDomainId == 'DICT_NUM') {
        const modelColumn = modelColumns.find(m => m.id === paramV7.entityAttrId);
        if (modelColumn != null && modelColumn != undefined) {
            result.dictCode = modelColumn.dictCode;
        }
        result.propertyType = paramV7.codeFieldType;
    } else {
        result.propertyType = paramV7.codeFieldType;
    }
    result.propertyName = paramV7.name;
    result.propertyDisplayName = paramV7.displayName;
    result.array = paramV7.isArray !== '0';
    result.notNull = paramV7.isNotNull !== '0';
    result.searchRule = paramV7.searchRule;
    result.validateRule = this.handlerValidateRule(paramV7.validateRule, paramV7.displayName, paramV7.dataDomainId);
    result.requestType = paramV7.requestType;
    result.requestSubType = paramV7.requestSubType;
    result.entityAttrId = paramV7.entityAttrId;
    // 已弃用：设置关联对象的数据模型的编码
    if (paramV7.dataDomainId == 'OBJECT') {
        if (paramV7.name == 'slaveDeleteIds') {
            result.relatedPropertyName = '';
        } else {
            const model = models.find(m => m.id === paramV7.entityAttrId);
            result.relatedPropertyName = model?.code;
        }
    } else {
        const modelColumn = modelColumns.find(m => m.id === paramV7.entityAttrId);
        result.relatedPropertyName = modelColumn?.fieldName;
    }
    return result;
}

// 将V7版本的出参转换为V6
private outParamConvertV7ToV6(paramV7: LogicOutputParam_7_0, models: Model_7_0[], modelColumns: ModelColumn_7_0[]): OutParam_6_0 {
    const result = new OutParam_6_0()
    result.id = paramV7.id;
    result.parentId = paramV7.parentId;
    if (paramV7.dataDomainId == 'OBJECT') {
        result.propertyType = 'Object';
    } else if (paramV7.dataDomainId == 'ENUM') {
        result.enumType = 'String';
        const modelColumn = modelColumns.find(m => m.id === paramV7.entityAttrId);
        const columnConfig = modelColumn.columnConfig;
        if (columnConfig && columnConfig.enum && columnConfig.enum.code && columnConfig.enum.type) {
            result.enumType = columnConfig.enum.type
        }
        const table = this.fn.getTableById(modelColumn.modelId);
        result.propertyType = util.capFirst(table.table.className) + util.capFirst(paramV7.name) + 'Enum';
        result.enumField = true
    } else if (paramV7.dataDomainId == 'DICT' || paramV7.dataDomainId == 'DICT_NUM') {
        const modelColumn = modelColumns.find(m => m.id === paramV7.entityAttrId);
        if (modelColumn != null && modelColumn != undefined) {
            result.dictCode = modelColumn.dictCode;
        }
        result.propertyType = paramV7.codeFieldType;
    } else {
        result.propertyType = paramV7.codeFieldType;
    }
    result.entityAttrId = paramV7.entityAttrId;
    result.propertyName = paramV7.name;
    result.propertyDisplayName = paramV7.displayName;
    result.array = paramV7.isArray !== '0';
    result.returnRule = this.handlerReturnRule(paramV7.returnRule);
    // 已弃用：设置关联对象的数据模型的编码
    if (paramV7.dataDomainId == 'OBJECT') {
        const model = models.find(m => m.id === paramV7.entityAttrId);
        result.relatedPropertyName = model?.code;
    } else {
        const modelColumn = modelColumns.find(m => m.id === paramV7.entityAttrId);
        result.relatedPropertyName = modelColumn?.fieldName;
    }

    return result;
}

// 将V7版本的出参转换为逻辑出参
private inputParamConvertV7ToVLogic(paramV7: LogicInputParam_7_0): LogicInputParamVO {
    const result = new LogicInputParamVO()
    result.key = paramV7.id;
    result.requestType = paramV7.requestType;
    result.requestSubtype = paramV7.requestSubType;
    if (paramV7.isNotNull === "0") {
        result.isNotNull = false;
    } else {
        result.isNotNull = true;
    }
    result.description = paramV7.description;
    result.entityAttrId = paramV7.entityAttrId;
    result.isBuildIn = paramV7.isBuildIn === '1'; // 模板0    前端为false
    result.logicId = paramV7.logicId;
    result.parentId = paramV7.parentId;
    result.searchRule = paramV7.searchRule;
    result.updateRule = paramV7.updateRule;
    result.validateRule = paramV7.validateRule;
    result.id = paramV7.id;
    result.name = paramV7.name;
    result.displayName = paramV7.displayName;
    result.dataDomainId = paramV7.dataDomainId;
    result.isArray = paramV7.isArray === '1';
    result.sort = paramV7.sort;
    // result.datatype = paramV7.datatype; 数据域Id   暂未找到数据来源  前端生成代码暂未使用
    return result;
}

// 将V7版本的出参转换为逻辑出参
private outputParamConvertV7ToVLogic(paramV7: LogicOutputParam_7_0): LogicOutputParamVO {
    const result = new LogicOutputParamVO()
    result.description = paramV7.description;
    result.entityAttrId = paramV7.entityAttrId;
    result.logicId = paramV7.logicId;
    result.mockRule = paramV7.mockRule;
    result.parentId = paramV7.parentId;
    result.id = paramV7.id;
    result.name = paramV7.name;
    result.displayName = paramV7.displayName;
    result.dataDomainId = paramV7.dataDomainId;
    result.isArray = paramV7.isArray === '1';
    result.sort = paramV7.sort;
    // result.datatype = paramV7.datatype; 数据域Id   暂未找到数据来源  前端生成代码暂未使用
    return result;
}

// 将V7版本的参数转换为逻辑参数
private variableParamConvertV7ToVLogic(paramV7: LogicVariable_7_0): LogicVariableVO {
    const result = new LogicVariableVO();
    result.logicId = paramV7.logicId;
    result.refParamType = paramV7.refParamType;
    result.refObjectType = paramV7.refObjectType;
    result.refObjectId = paramV7.refObjectId;
    result.nodeId = paramV7.nodeId;
    result.nodeScope = paramV7.nodeScope;
    result.id = paramV7.id;
    result.parentId = paramV7.parentId;
    result.name = paramV7.name;
    result.displayName = paramV7.displayName;
    result.dataDomainId = paramV7.dataDomainId;
    result.isArray = paramV7.isArray === '1';
    result.description = paramV7.description;
    result.sort = paramV7.sort;
    result.logicId = paramV7.logicId;
    result.workId = paramV7.workId;
    result.projectId = paramV7.projectId;
    result.codeFieldType = paramV7.codeFieldType;
    //result.datatype = paramV7.datatype; 数据域Id   暂未找到数据来源  前端生成代码暂未使用
    return result;
}

// 将扁平的出参列表转换为树状的列表
private handlerNestParamV6<T extends ApiParamBase<T>>(parent: T, allNodes: T[], refModelCode: string) {
    const children = allNodes.filter(m => m.parentId === parent.id);
    if (children) {
        children.forEach(m => {
            let refCode = refModelCode;
            if (m.propertyType === 'Object') {
                refCode = this.fn.getModelCodeByLogicRefId(m.entityAttrId);
            }
            m.refModelCode = refCode;
            // 设置子属性的ClassType
            m.realTypeName = m.propertyType === 'Object'
                ? parent.realTypeName + util.capFirst(m.propertyName)
                : m.propertyType;
            parent.children.push(m);
            // console.log(`------parent.realTypeName: ${parent.realTypeName}--m.propertyName: ${m.propertyName}`);
            this.handlerNestParamV6(m, allNodes, refCode);
        });
    }
}

// 将扁平的出参列表转换为树状的列表
private handlerNestParamLogic<T extends LogicParamBase<T>>(parent: T, allNodes: T[]) {
    const children = allNodes.filter(m => m.parentId === parent.id);
    if (children) {
        children.forEach(m => {
            parent.children.push(m);
            this.handlerNestParamLogic(m, allNodes);
        });
    }
}

/**
 * 获取执行方法的所有节点数据
 *
 */
private getAllNodeDataByNodeType<T>(nodeType: string, graphicNodes: LogicGraphicNodeData[]): LogicNodeData<T>[] {
    return graphicNodes
        .filter(m => m.type === nodeType)
        .map(m => {
            return m.data as LogicNodeData<T>;
        });
}

/**
 * 转换api类型
 * @param apiType
 */
private convertApiType(apiType: string): string {
    switch (apiType) {
        case 'FIND_BY_ID':
            apiType = 'FINDONE';
            break;
        case 'SAVE':
            apiType = 'CREATE';
            break;
        case 'DELETE_BY_ID':
            apiType = 'DELETE';
            break;
    }
    return apiType;
}


}
