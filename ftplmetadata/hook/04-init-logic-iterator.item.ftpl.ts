import {util} from '@flydiy/sandbox';

import {
    ActionNodeData,
    DataDomainListVO,
    FuncNodeData,
    LogicGetByIdVO,
    LogicGraphicNodeData,
    LogicNodeData,
    SqlNodeData
} from "./logic-generator/interface";
import {
    DataModelVO,
    LogicInputParamVO,
    LogicOutputParamVO,
    LogicSqlParamVO,
    LogicSqlVO,
    LogicSystemVO,
    LogicVariableVO
} from "./logic-generator/logic-vo";
import {
    Api_6_0,
    ApiDefinition_6_0,
    ApiDefinitionBase_6_0,
    ApiParamBase, ApiParamConfigEnum, ApiParamEnumValue,
    InputParam_6_0,
    OutParam_6_0
} from "./entity/6.0/logic-6.0"
import {
    AINode_7_0,
    ConnectorAINode_7_0,
    LogicActionNode_7_0,
    LogicExcelNode_7_0,
    LogicFuncNode_7_0,
    LogicInfo_7_0,
    LogicInputParam_7_0,
    LogicOutputParam_7_0,
    LogicParamBase,
    LogicSystem_7_0,
    LogicSystemParam_7_0,
    LogicVariable_7_0
} from "./entity/7.0/logic-7.0"
import {LogicSqlNode_7_0, SqlInfo_7_0, SqlParam_7_0} from "./entity/7.0/sql-7.0";
import {FN} from "../function/util/fn.util";
import {Model_7_0, ModelColumn_7_0} from "./entity/7.0/model-7.0";

import {LogicInfoMap, LogicOption, ModelColumnMap, ModelMap, TableMap} from "./04-init-logic-iterator.ftpl";
import {MainIteratorItemHandler} from "../handler.interface";
import {LogicEdge, LogicManagerUtil, LogicNode} from "./logic-generator";
import {ConnectorNodeData} from "./entity/7.0/logic-graphic";
import {TableInfo_6_0} from "./entity/6.0/model-6.0";
import {Model_8_0} from "./entity/8.0/model-8.0";


export function register() {
    return new InitLogicIteratorItem();
}

export class InitLogicIteratorItem extends MainIteratorItemHandler<string, LogicInfo_7_0[], LogicOption> {
    fn: {
        getModelCodeByLogicRefId: any,
        getTableById: any,
    }

    // 处理元数据，生成：逻辑基本信息、出入参信息、逻辑执行服务、逻辑Sql模型数据
    async action(logicClassName: string, logicArray: LogicInfo_7_0[], options: LogicOption) {
        const logicInputParams: LogicInputParam_7_0[] = options.logicInputParams;
        const logicOutputParams: LogicOutputParam_7_0[] = options.logicOutputParams;
        const logicVariables: LogicVariable_7_0[] = options.logicVariables;
        const sqlInfos: SqlInfo_7_0[] = options.sqlInfos;
        const sqlParams: SqlParam_7_0[] = options.sqlParams;
        const sysFunctions: LogicSystem_7_0[] = options.sysFunctions;
        const sysFunctionParams: LogicSystemParam_7_0[] = options.sysFunctionParams;
        const dataDomains = options.dataDomains;
        const isHaveModel = options.isHaveModel;

        const tableMap: TableMap = options.tableMap;
        const modelMap: ModelMap = options.modelMap;
        const modelColumnMap: ModelColumnMap = options.modelColumnMap;
        const logicInfoMap: LogicInfoMap = options.logicInfoMap;

        const root_parentId = '00000000000000000000000000000000';

        const apis: Api_6_0[] = [];

        const api = new Api_6_0();
        api.workTenantId = 'default';
        api.className = logicClassName;
        api.moduleType = logicArray[0].moduleType; // 类型 ENTITY DTO SQL

        //工作流信息
        if (api.moduleType == 'ENTITY') {
            const logic = logicArray.find(m => m.apiType === 'START_WORK_FLOW');
            if (logic) {
                // const model = models.find(m => m.id === logic.referenceId);
                const model = modelMap[logic.referenceId];
                if (model.enableWorkflow == '1') {
                    api.workKey = model.workflowCode;
                    api.workName = model.workflowName;
                }
            }
        }

        this.fn = {
            getTableById: (referenceId: string) => this.getTableById(tableMap, referenceId),
            getModelCodeByLogicRefId: (id: string) => this.getModelCodeByLogicRefId(modelMap, id),
        }

        // 数据预先筛选---入参
        let logicIds: string[] = logicArray.map(m => m.id);
        const inputAllParams: InputParam_6_0[] = logicInputParams.filter(
            m => logicIds.includes(m.logicId) && (m.dataDomainId !== 'REF' && m.dataDomainId !== 'MASTER_SLAVE')
        ).map(m => this.inParamConvertV7ToV6(m, modelMap, modelColumnMap));
        // 数据-入参列表
        const logicInPutAllParams = logicInputParams.filter(
            m => logicIds.includes(m.logicId)
                && m.dataDomainId !== 'REF'
                && !(m.name === 'message' && m.entityAttrId === null)
                && !(m.name === 'statusCode' && m.entityAttrId === null)
        ).map(m => this.inputParamConvertV7ToVLogic(m));

        // 数据预先筛选---出参
        logicIds = logicArray
            .map(m => m.id);
        const outAllParams = logicOutputParams.filter(
            m => logicIds.includes(m.logicId)
                && m.dataDomainId !== 'REF'
                && m.dataDomainId !== 'MASTER_SLAVE'
            // && !((m.name === 'message' && m.entityAttrId === null))
            // && !((m.name === 'statusCode' && m.entityAttrId === null))
        ).map(m => this.outParamConvertV7ToV6(m, modelMap, modelColumnMap));
        // 数据-出参列表
        const logicOutPutAllParams = logicOutputParams.filter(
            m => logicIds.includes(m.logicId)
                && m.dataDomainId !== 'REF'
                && !(m.name === 'message' && m.entityAttrId === null)
                && !(m.name === 'statusCode' && m.entityAttrId === null)
        ).map(m => this.outputParamConvertV7ToVLogic(m));

        // 数据预先筛选---变量列表
        const logicVariableAllParams = logicVariables.filter(
            m => logicIds.includes(m.logicId)
        ).map(m => this.variableParamConvertV7ToVLogic(m));

        const customVariableAllParams = logicVariables.filter(
            m => logicIds.includes(m.logicId) && m.isCustom === '1' && m.refObjectId === '' && ((m.parentId === '00000000000000000000000000000000' && m.dataDomainId === 'OBJECT') || m.parentId !== '00000000000000000000000000000000')
        ).map(m => this.variableParamConvertV7ToVLogic(m));

        // 数据预先筛选---Sql模型列表
        const sqlAllModels = sqlInfos.filter(m => logicIds.includes(m.logicId));
        const sqlIds: string[] = sqlAllModels.map(m => m.id);
        const sqlAllParams = sqlParams.filter(m => sqlIds.includes(m.sqlId));
        const logicExcelNodes: LogicExcelNode_7_0[] = [];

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
                apiBase.isQuery = this.isQuery(logic.apiType);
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
                apiBase.repeatCheckHttp = logic.repeatCheckHttp;
                apiBase.moduleType = logic.moduleType;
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
                apiBase.isHaveModel = isHaveModel;
                let refModels = []
                if (apiBase.subType === 'MODEL') {
                    if (logic.referenceId !== null && logic.referenceId !== '') {
                        refModels.push(modelMap[logic.referenceId].code)
                    }
                    if (logic.sonModelIds !== null && logic.sonModelIds !== '') {
                        for (const sonModelId of logic.sonModelIds.split(',')) {
                            // 检查 sonModelId 是否存在于 modelColumnMap
                            const columnMapItem = modelColumnMap[sonModelId];
                            if (!columnMapItem) {
                                console.warn(`sonModelId ${sonModelId} not found in modelColumnMap`);
                                continue; // 跳过当前循环
                            }
                            const model = columnMapItem.modelId ? modelMap[columnMapItem.modelId] : null;
                            const refModel = columnMapItem.refModelId ? modelMap[columnMapItem.refModelId] : null;
                            if (model !== undefined && model !== null && !refModels.includes(model.code)) {
                                refModels.push(model.code)
                            }
                            if (refModel !== undefined && refModel !== null && !refModels.includes(refModel.code)) {
                                refModels.push(refModel.code)
                            }
                        }
                        ;
                    }
                }
                apiBase.refModels = "{" + JSON.stringify(refModels).slice(1, -1) + "}";
                apiDefinition.base = apiBase;
            }

            // 入参处理
            const inputParams: InputParam_6_0[] = [];
            // 将扁平的入参列表转换为树状的列表
            inputAllParams.filter(m => m.logicId === logic.id && m.parentId === root_parentId)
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
            // 将扁平的出参列表转换为树状的列表
            outAllParams.filter(m => m.logicId === logic.id
                && m.parentId === root_parentId
                && !((m.name === 'message' && m.entityAttrId === null) && logic.subType !== 'CONNECTOR')
                && !((m.name === 'statusCode' && m.entityAttrId === null) && logic.subType !== 'CONNECTOR'))
                .forEach(m => {
                    // 设置出参属性的ClassType
                    m.realTypeName = m.propertyType === 'Object'
                        ? util.capFirst(logic.className) + util.capFirst(logic.code)
                        : m.propertyType;

                    //设置空串，出参不处理
                    let temp = '';
                    let refCode = temp;
                    if (m.propertyType === 'Object') {
                        refCode = this.fn.getModelCodeByLogicRefId(m.entityAttrId);
                    }
                    m.refModelCode = refCode;
                    this.handlerNestParamV6(m, outAllParams, temp);
                    outParams.push(m);
                });
            apiDefinition.outParams = outParams;

            // 变量处理
            const customVariables: LogicVariableVO[] = [];
            customVariableAllParams.filter(m => m.logicId === logic.id && m.parentId === root_parentId)
                .forEach(m => {
                    this.handlerNestParamLogic(m, customVariableAllParams);
                    customVariables.push(m);
                });
            apiDefinition.customVariables = customVariables;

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
                if (exportNode && exportNode.length > 0) {
                    apiDefinition.base.isExprot = true;
                }
                // --------------数据-逻辑出入参数据 --------------
                const inputParams: LogicInputParamVO[] = []; // 数据-入参列表
                // 将扁平的入参列表转换为树状的列表
                logicInPutAllParams.filter(m => m.logicId === logic.id && m.parentId === root_parentId)
                    .forEach(m => {
                        this.handlerNestParamLogic(m, logicInPutAllParams);
                        inputParams.push(m);
                    });

                const outputParams: LogicOutputParamVO[] = []; // 数据-出参列表
                // 将扁平的出参列表转换为树状的列表
                logicOutPutAllParams.filter(m => m.logicId === logic.id && m.parentId === root_parentId)
                    .forEach(m => {
                        this.handlerNestParamLogic(m, logicOutPutAllParams);
                        outputParams.push(m);
                    });

                // --------------数据-变量列表 --------------
                const variables: LogicVariableVO[] = [];
                // 将扁平的变量列表转换为树状的列表
                logicVariableAllParams.filter(m => m.logicId === logic.id && m.parentId === root_parentId)
                    .forEach(m => {
                        this.handlerNestParamLogic(m, logicVariableAllParams);
                        variables.push(m);
                    });

                //  --------------数据-Sql模型列表 --------------
                const sqlModels: LogicSqlVO[] = [];
                sqlAllModels.filter(m => m.logicId === logic.id)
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
                        sqlAllParams.filter(m => m.sqlId === sqlModel.id!)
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
                    parentPropertyName: undefined,
                };
                const dataModels: DataModelVO[] = []; // 数据-数据模型列表
                for (const modelId in modelMap) {
                    const model = modelMap[modelId];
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

                const sysMethods: LogicSystemVO[] = [];
                const dataModelMethods: LogicSystemVO[] = []; // 数据-数据模型列表
                for (const sysFunction of sysFunctions) {
                    if (sysFunction.type === 'UTILS' && sysFunction.logicType === 'BACKEND') {
                        sysMethods.push({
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
                        });
                    }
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
                for (const dataDomain of dataDomains) {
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
                    logicInfo, sysMethods, dataModels, dataModelMethods, dataTypes);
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
                    // const model = models.find(model => model.id === m.refObjId);
                    const model = modelMap[m.refObjId];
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
                    // const callLogicInfo = logicInfos.find(callLogic => callLogic.id === m.refFunId);
                    const callLogicInfo = logicInfoMap[m.refFunId];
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
                const excelData = this.getAllNodeDataByNodeType<FuncNodeData>('CustomExportLogicNode', metadata.nodes);
                excelData.map(m => {
                    const excelNode = new LogicExcelNode_7_0();
                    excelNode.exportTemplateId = m.exportTemplateId;
                    excelNode.exportTemplateName = m.exportTemplateName;
                    logicExcelNodes.push(excelNode);
                });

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
                        variable =>
                            variable.nodeId === connectorAINode.id
                            && variable.refParamType === 'INPUT'
                            && variable.dataDomainId === 'OBJECT')
                    if (nodeInPutVariable) {
                        connectorAINode.nodeInputParams = nodeInPutVariable.children;
                    }
                    const nodeOutPutVariable = variables.find(
                        variable =>
                            variable.nodeId === connectorAINode.id
                            && variable.refParamType === 'OUTPUT'
                            && variable.dataDomainId === 'OBJECT')
                    if (nodeOutPutVariable) {
                        connectorAINode.nodeOutputParams = nodeOutPutVariable.children;
                    }
                    connectorAINodes.push(connectorAINode);
                });

                const newConnectorData = this.getAllNodeDataByNodeType<ConnectorNodeData>('NConnectorLogicNode', metadata.nodes);
                newConnectorData.map(m => {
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
                        variable =>
                            variable.nodeId === connectorAINode.id
                            && variable.refParamType === 'INPUT'
                            && variable.dataDomainId === 'OBJECT')
                    if (nodeInPutVariable) {
                        connectorAINode.nodeInputParams = nodeInPutVariable.children;
                    }
                    const nodeOutPutVariable = variables.find(
                        variable =>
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

        // console.log('--------------apiDefinitions：' + api.className + '----', apiDefinitions.map(m => m.base.methodName).join(', '));
        return {
            "apis": apis,
            "excelFile": logicExcelNodes,
        }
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
    private inParamConvertV7ToV6(paramV7: LogicInputParam_7_0, modelMap: ModelMap, modelColumnMap: ModelColumnMap): InputParam_6_0 {
        const result = new InputParam_6_0();
        result.id = paramV7.id;
        result.logicId = paramV7.logicId;
        result.parentId = paramV7.parentId;
        result.buildIn = paramV7.isBuildIn === '1';
        result.dataDomainId = paramV7.dataDomainId;
        result.fieldType = paramV7.fieldType;
        // 兼容V2版本的OPTION类型
        if (paramV7.fieldType == 'LOCATION_ADDRESS') {
            result.propertyType = "AddressFieldInfo";
        } else if (paramV7.fieldType == 'TAG') {
            result.propertyType = "List<String>";
        }  else if (paramV7.fieldType == 'DATETIME') {
            result.propertyType = "Date";
        } else if (paramV7.fieldType == 'TREE') {
            if (paramV7.dataType == "VARCHAR") {
                result.propertyType = "String";
            } else if (paramV7.dataType == "INT") {
                result.propertyType = "Integer";
            } else if (paramV7.dataType == "BIGINT") {
                result.propertyType = "Long";
            }
        } else if (paramV7.fieldType == 'OPTIONS_SINGLE_CHOICE') {
            // const modelColumn = modelColumns.find(m => m.id === paramV7.entityAttrId);
            const modelColumn = modelColumnMap[paramV7.entityAttrId];
            if (modelColumn != null) {
                result.propertyType = util.capFirst(modelColumn.optionsCode) + "Enum";
            } else {
                if (paramV7.dataType == "VARCHAR") {
                    result.propertyType = "String";
                } else if (paramV7.dataType == "INT") {
                    result.propertyType = "Integer";
                }
            }
        } else if (paramV7.fieldType == 'OPTIONS_MULTIPLE_CHOICE') {
            // const modelColumn = modelColumns.find(m => m.id === paramV7.entityAttrId);
            const modelColumn = modelColumnMap[paramV7.entityAttrId];
            if (modelColumn != null) {
                result.propertyType = "String";
            } else {
                if (paramV7.dataType == "VARCHAR") {
                    result.propertyType = "String";
                } else if (paramV7.dataType == "INT") {
                    result.propertyType = "Integer";
                }
            }
        } else if (paramV7.dataDomainId == 'OBJECT') {
            result.propertyType = 'Object';
            result.refModelCode = this.fn.getModelCodeByLogicRefId(paramV7.entityAttrId);
        } else if (paramV7.dataDomainId == 'ENUM') {
            result.enumType = 'String';
            // const modelColumn = modelColumns.find(m => m.id === paramV7.entityAttrId);
            const modelColumn = modelColumnMap[paramV7.entityAttrId];

            if (modelColumn != null) {
                const columnConfig = modelColumn.columnConfig;
                if (columnConfig && columnConfig.enum && columnConfig.enum.code && columnConfig.enum.type) {
                    result.enumType = columnConfig.enum.type
                }
                const table = this.fn.getTableById(modelColumn.modelId);
                result.propertyType = util.capFirst(table.code) + util.capFirst(paramV7.name) + 'Enum';
                result.enumField = true
            }
        } else if (paramV7.dataDomainId == 'DICT' || paramV7.dataDomainId == 'DICT_NUM') {
            // const modelColumn = modelColumns.find(m => m.id === paramV7.entityAttrId);
            const modelColumn = modelColumnMap[paramV7.entityAttrId];
            if (modelColumn != null) {
                result.dictCode = modelColumn.dictCode;
            }
            result.propertyType = paramV7.codeFieldType;
        } else if (paramV7.dataDomainId == 'DATETIME') {
            const modelColumn = modelColumnMap[paramV7.entityAttrId];
            if (modelColumn != null) {
                result.columnType = modelColumn.dataType;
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
                // const model = models.find(m => m.id === paramV7.entityAttrId);
                const model = modelMap[paramV7.entityAttrId];
                result.relatedPropertyName = model?.code;
            }
        } else {
            // const modelColumn = modelColumns.find(m => m.id === paramV7.entityAttrId);
            const modelColumn = modelColumnMap[paramV7.entityAttrId];
            result.relatedPropertyName = modelColumn?.fieldName;
        }
        return result;
    }

    // 将V7版本的出参转换为V6
    private outParamConvertV7ToV6(paramV7: LogicOutputParam_7_0, modelMap: ModelMap, modelColumnMap: ModelColumnMap): OutParam_6_0 {
        const result = new OutParam_6_0()
        result.id = paramV7.id;
        result.logicId = paramV7.logicId;
        result.parentId = paramV7.parentId;
        result.dataDomainId = paramV7.dataDomainId;
        result.fieldType = paramV7.fieldType;
        if (paramV7.fieldType == 'LOCATION_ADDRESS') {
            result.propertyType = "AddressFieldInfo";
        } else if (paramV7.fieldType == 'TAG') {
            result.propertyType = "List<String>";
        }  else if (paramV7.fieldType == 'DATETIME') {
            result.propertyType = "Date";
        } else if (paramV7.fieldType == 'TREE') {
            if (paramV7.dataType == "VARCHAR") {
                result.propertyType = "String";
            } else if (paramV7.dataType == "INT") {
                result.propertyType = "Integer";
            } else if (paramV7.dataType == "BIGINT") {
                result.propertyType = "Long";
            }
        } else if (paramV7.fieldType == 'OPTIONS_SINGLE_CHOICE') {
            // const modelColumn = modelColumns.find(m => m.id === paramV7.entityAttrId);
            const modelColumn = modelColumnMap[paramV7.entityAttrId];
            if (modelColumn != null) {
                result.propertyType = util.capFirst(modelColumn.optionsCode) + "Enum";
            } else {
                if (paramV7.dataType == "VARCHAR") {
                    result.propertyType = "String";
                } else if (paramV7.dataType == "INT") {
                    result.propertyType = "Integer";
                }
            }
        } else if (paramV7.fieldType == 'OPTIONS_MULTIPLE_CHOICE') {
            // const modelColumn = modelColumns.find(m => m.id === paramV7.entityAttrId);
            const modelColumn = modelColumnMap[paramV7.entityAttrId];
            if (modelColumn != null) {
                result.propertyType = "String";
            } else {
                if (paramV7.dataType == "VARCHAR") {
                    result.propertyType = "String";
                } else if (paramV7.dataType == "INT") {
                    result.propertyType = "Integer";
                }
            }
        } else if (paramV7.dataDomainId == 'OBJECT') {
            result.propertyType = 'Object';
            result.refModelCode = this.fn.getModelCodeByLogicRefId(paramV7.entityAttrId);
        } else if (paramV7.dataDomainId == 'ENUM') {
            result.enumType = 'String';
            const enumConfig: ApiParamConfigEnum = new ApiParamConfigEnum();
            const values: ApiParamEnumValue[] = [];
            const modelColumn = modelColumnMap[paramV7.entityAttrId];
            if (modelColumn != null && modelColumn != undefined) {
                const columnConfig = modelColumn.columnConfig;
                if (columnConfig && columnConfig.enum && columnConfig.enum.code && columnConfig.enum.type) {
                    result.enumType = columnConfig.enum.type
                    enumConfig.code = columnConfig.enum.code;
                    enumConfig.name = columnConfig.enum.name;
                    enumConfig.desc = columnConfig.enum.desc;
                    enumConfig.type = columnConfig.enum.type;
                    if (columnConfig.enum.values) {
                        columnConfig.enum.values.forEach(columnEnumValue => {
                            const paramEnumValue: ApiParamEnumValue = new ApiParamEnumValue();
                            paramEnumValue.value = columnEnumValue.value;
                            paramEnumValue.desc = columnEnumValue.desc;
                            values.push(paramEnumValue);
                        })
                    }
                    enumConfig.values = values;
                }
                result.enumConfig = enumConfig;
                const table = this.fn.getTableById(modelColumn.modelId);
                result.propertyType = util.capFirst(table.code) + util.capFirst(paramV7.name) + 'Enum';
                result.enumField = true
            }
        } else if (paramV7.dataDomainId == 'DICT' || paramV7.dataDomainId == 'DICT_NUM') {
            // const modelColumn = modelColumns.find(m => m.id === paramV7.entityAttrId);
            const modelColumn = modelColumnMap[paramV7.entityAttrId];
            if (modelColumn != null && modelColumn != undefined) {
                result.dictCode = modelColumn.dictCode;
            }
            result.propertyType = paramV7.codeFieldType;
        } else if (paramV7.dataDomainId == 'DATETIME') {
            const modelColumn = modelColumnMap[paramV7.entityAttrId];
            if (modelColumn != null && modelColumn != undefined) {
                result.columnType = modelColumn.dataType;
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
            const model = modelMap[paramV7.entityAttrId];
            result.relatedPropertyName = model?.code;
        } else {
            // const modelColumn = modelColumns.find(m => m.id === paramV7.entityAttrId);
            const modelColumn = modelColumnMap[paramV7.entityAttrId];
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
        result.fieldType = paramV7.fieldType;
        result.dataType = paramV7.dataType;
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
        result.fieldType = paramV7.fieldType;
        result.dataType = paramV7.dataType;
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
        result.fieldType = paramV7.fieldType;
        result.dataType = paramV7.dataType;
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
                // 迁移至：outParamConvertV7ToV6
                // let refCode = refModelCode;
                // if (m.propertyType === 'Object') {
                //     refCode = this.fn.getModelCodeByLogicRefId(m.entityAttrId);
                // }
                // m.refModelCode = refCode;
                // 设置子属性的ClassType
                m.realTypeName = m.propertyType === 'Object'
                    ? parent.realTypeName + util.capFirst(m.propertyName)
                    : m.propertyType;
                parent.children.push(m);
                // console.log(`------parent.realTypeName: ${parent.realTypeName}--m.propertyName: ${m.propertyName}`);
                this.handlerNestParamV6(m, allNodes, refModelCode);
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

    /**
     * 转换api类型
     * @param apiType
     */
    private isQuery(apiType: string): boolean {
        switch (apiType) {
            case 'SEARCH':
            case 'FIND_BY_ID':
            case 'BATCH_FINDONE':
            case 'FINDONE_BY_PARAM':
            case 'FINDALL':
            case 'COUNT_SEARCH':
            case 'EXPORT':
            case 'NEW_EXPORT':
            case 'DOWNLOAD_TEMPLATE':
            case 'PROCESS_TASKS':
            case 'PROCESS_CHART':
            case 'PROCESS_STATUS':
            case 'PROCESS_START':
            case 'TREE_LIST':
            case 'FUZZY_SEARCH':
            case 'FUZZY_FINDALL':
            case 'ADVANCE_SEARCH':
            case 'ADVANCE_FINDONE_BY_PARAM':
            case 'ADVANCE_FINDALL':
            case 'ADVANCE_COUNT_SEARCH':
            case 'ADVANCE_EXPORT':
            case 'NONE':
                return true;
            default:
                return false;
        }

    }

    /**
     * 根据模型Id获取表信息
     * @param tableMap
     * @param id
     */
    private getTableById(tableMap: TableMap, id: string): Model_8_0 {
        return tableMap[id];
    };

    /**
     * 通过逻辑获取对应的模型code(标识符)
     * referenceId 引用模型id
     */
    private getModelCodeByLogicRefId(modelMap: ModelMap, referenceId: string): string {
        if (referenceId == undefined) {
            return null;
        }
        // return FN.getTableById(tables, id);
        const model = modelMap[referenceId];
        return model ? model.code : null;
    };
}
