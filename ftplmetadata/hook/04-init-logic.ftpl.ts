import {_fn, MD, util} from '@flydiy/sandbox';

import {
    ActionNodeData,
    AssignLogicNodeData,
    AssignRow, AssignRowDetail,
    ConditionNodeData, DataDomainListVO,
    DataDomainVO,
    EachNodeData,
    EndNodeData,
    LogicEdgeData, LogicGetByIdVO,
    LogicGraphicEdgeData,
    FuncNodeData,
    LogicGraphicMetadata,
    LogicGraphicNodeData,
    LogicMainType,
    LogicNodeData,
    LogicParamType,
    LogicSqlType,
    LogicSubType,
    LogicType,
    MethodType, ModelDetailsGetByIdVO,
    SqlNodeData, StartNodeData
} from "./logic-generator/interface";
import {
    DataModelVO,
    LogicInputParamVO,
    LogicOutputParamVO, LogicParamBase, LogicSqlParamVO,
    LogicSqlVO, LogicSystemVO,
    LogicVariableVO
} from "./logic-generator/logic-vo";
import {
    Api_6_0,
    ApiDefinition_6_0,
    ApiDefinitionBase_6_0,
    InputParam_6_0,
    OutParam_6_0,
    ApiParamBase
} from "./entity/6.0/logic-6.0"
import {
    LogicInfo_7_0,
    LogicInputParam_7_0,
    LogicOutputParam_7_0,
    LogicVariable_7_0,
    SqlInfo_7_0,
    SqlParam_7_0,
    LogicSystem_7_0,
    LogicSystemParam_7_0,
    LogicActionNode_7_0,
    LogicFuncNode_7_0,
    LogicSqlNode_7_0
} from "./entity/7.0/logic-7.0"
import {LogicEdge, LogicNode} from "./logic-generator/logic-node";
import {LogicManagerUtil} from "./logic-generator";
import {Model_7_0, ModelColumn_7_0} from "./entity/7.0/model-7.0";
import {ConnectorAINode_7_0} from "./06-init-connector.ftpl";
import {ConnectorNodeData} from "./logic/logic-graphic";

export async function preHandle(): Promise<void> {

    const logicInfos: LogicInfo_7_0[] = MD.logicInfos;
    const logicInputParams: LogicInputParam_7_0[] = MD.logicInputParams;
    const logicOutputParams: LogicOutputParam_7_0[] = MD.logicOutputParams;
    const logicVariables: LogicVariable_7_0[] = MD.logicVariables;
    const sqlInfos: SqlInfo_7_0[] = MD.sqlInfos;
    const sqlParams: SqlParam_7_0[] = MD.sqlParams;
    const sysFunctions: LogicSystem_7_0[] = MD.sysFunctions;
    const sysFunctionParams: LogicSystemParam_7_0[] = MD.sysFunctionParams;
    const models: Model_7_0[] = MD.models;
    const modelColumns: ModelColumn_7_0[] = MD.modelColumns;
    const root_parentId = '00000000000000000000000000000000';

    // console.log(`---逻辑入参个数：${logicInputParams?.length}；逻辑出参个数：${logicOutputParams?.length}；变量个数：${logicVariables?.length}；系统方法个数: ${sysFunctions?.length}`);

    const apis: Api_6_0[] = [];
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
        for (let logic of logicArray) {
            const apiDefinition = new ApiDefinition_6_0();
            apiDefinition.exposeApi = logic.isPublic === "1";
            const apiBase = new ApiDefinitionBase_6_0();
            // base：基本信息
            {
                apiBase.logicId = logic.id;
                apiBase.mainType = logic.mainType;
                apiBase.subType = logic.subType;
                apiBase.apiType = convertApiType(logic.apiType);
                apiBase.className = util.capFirst(logic.className);
                apiBase.httpType = logic.methodType;
                apiBase.url = logic.url;
                apiBase.methodName = logic.code;
                apiBase.methodDisplayName = logic.name;
                apiBase.isWrapper = logic.isWrapper === '1';
                apiBase.status = logic.status === '0' ? "UNFINISH" : "FINISH";
                apiBase.relatedClassName = util.capFirst(logic.className);
                // 7.0当前版本没有实现，设置默认值
                apiBase.maxPageSize = 200;
                apiBase.maxRemoveSize = 200;
                apiBase.enableLog = false;
                apiBase.recordInput = false;
                apiBase.recordOutput = false;
                apiBase.sourceCode = logic.sourceCode;
                apiBase.refModelCode = _fn.getModelCodeByLogicRefId(logic.referenceId);
                apiBase.logicId = logic.id;
                apiDefinition.base = apiBase;
            }

            // 入参处理
            const inputParams: InputParam_6_0[] = [];
            const findInputParam = logicInputParams.filter(m => m.logicId === logic.id && (m.dataDomainId !== 'REF' && m.dataDomainId !== 'MASTER_SLAVE'));
            const inputAllParams = findInputParam.map(m => inParamConvertV7ToV6(m, models, modelColumns));
            // 将扁平的入参列表转换为树状的列表
            inputAllParams.forEach(m => {
                if (m.parentId === root_parentId) {
                    // 设置入参属性的ClassType
                    m.refModelCode = apiBase.refModelCode;
                    m.realTypeName = m.propertyType === 'Object'
                        ? util.capFirst(logic.className) + util.capFirst(logic.code)
                        : m.propertyType;
                    handlerNestParamV6(m, inputAllParams, apiBase.refModelCode);
                    inputParams.push(m);
                }
            });
            apiDefinition.inputParams = inputParams;

            // 出参处理
            const outParams: OutParam_6_0[] = [];
            const findOutputParam = logicOutputParams.filter(m => m.logicId === logic.id && m.dataDomainId !== 'REF' && m.dataDomainId !== 'MASTER_SLAVE' && m.name !== 'message' && m.name !== 'statusCode');
            const outAllParams = findOutputParam.map(m => outParamConvertV7ToV6(m, models, modelColumns));
            // 将扁平的出参列表转换为树状的列表
            outAllParams.forEach(m => {
                if (m.parentId === root_parentId) {
                    // 设置出参属性的ClassType
                    //设置空串，出参不处理
                    let temp = '';
                    m.realTypeName = m.propertyType === 'Object'
                        ? util.capFirst(logic.className) + util.capFirst(logic.code)
                        : m.propertyType;
                    handlerNestParamV6(m, outAllParams, temp);
                    outParams.push(m);
                }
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
                const startNode = metadata.nodes.find(m => m.type === 'StartLogicNode');
                if (startNode) {
                    const inputParams: LogicInputParamVO[] = []; // 数据-入参列表
                    const findLogicInputParam = logicInputParams.filter(m => m.logicId === logic.id && m.dataDomainId !== 'REF' && m.name !== 'message' && m.name !== 'statusCode');
                    const logicInPutAllParams = findLogicInputParam.map(m => inputParamConvertV7ToVLogic(m));
                    // 将扁平的入参列表转换为树状的列表
                    logicInPutAllParams.forEach(m => {
                        if (m.parentId === root_parentId) {
                            handlerNestParamLogic(m, logicInPutAllParams);
                            inputParams.push(m);
                        }
                    });
                    const outputParams: LogicOutputParamVO[] = []; // 数据-出参列表
                    const findLogicOutputParam = logicOutputParams.filter(m => m.logicId === logic.id && m.dataDomainId !== 'REF' && m.name !== 'message' && m.name !== 'statusCode');
                    const logicOutPutAllParams = findLogicOutputParam.map(m => outputParamConvertV7ToVLogic(m));
                    // 将扁平的入参列表转换为树状的列表
                    logicOutPutAllParams.forEach(m => {
                        if (m.parentId === root_parentId) {
                            handlerNestParamLogic(m, logicOutPutAllParams);
                            outputParams.push(m);
                        }
                    });
                    const variables: LogicVariableVO[] = []; // 数据-变量列表
                    for (const logicVariable of logicVariables) {
                        if (logicVariable.logicId === logic.id) {
                            const variable = new LogicVariableVO();
                            variable.logicId = logicVariable.logicId;
                            variable.refParamType = logicVariable.refParamType;
                            variable.refObjectType = logicVariable.refObjectType;
                            variable.refObjectId = logicVariable.refObjectId;
                            variable.nodeId = logicVariable.nodeId;
                            variable.nodeScope = logicVariable.nodeScope;
                            variables.push(variable);
                        }
                    }
                    const sqlModels: LogicSqlVO[] = []; // 数据-Sql模型列表
                    for (const sqlInfo of sqlInfos) {
                        if (sqlInfo.logicId === logic.id) {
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
                            for (const sqlParam of sqlParams) {
                                if (sqlParam.sqlId === sqlModel.id!) {
                                    const Param = new LogicSqlParamVO();
                                    Param.sqlId! = sqlParam.sqlId;
                                    Param.type = sqlParam.type;
                                    if (sqlParam.type === 'INPUT') {
                                        inputParams.push(Param);
                                    } else if (sqlParam.type === 'OUTPUT') {
                                        outputParams.push(Param);
                                    }
                                }
                            }
                            sqlModels.push(sqlModel)
                        }
                    }
                    const logicInfo: LogicGetByIdVO = {
                        parentId: "",
                        id: logic.id,
                        code: logic.code,
                        name: logic.name,
                        mainType: logic.mainType,
                        subType: logic.subType,
                        apiType: convertApiType(logic.apiType),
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
                    const dataTypes: DataDomainListVO[] = []; // 数据-数据类型列表
                    const sysFunctions: LogicSystemVO[] = []; // 数据-系统函数列表
                    const dataModels: DataModelVO[] = []; // 数据-数据模型列表
                    const dataModelMethods: LogicSystemVO[] = []; // 数据-数据模型列表
                    // const code = await LogicManagerUtil.generateCodeByData(startNode.data.id, allNodes, allEdges,
                    //     logicInfo, sysFunctions, dataModels, dataModelMethods, dataTypes);
                    // console.log(code);
                }

                // 获取逻辑中的所有执行方法节点，包括：节点所使用的模型Id（refObjId）及接口方法Id（refFunId）
                const actionNodes: LogicActionNode_7_0[] = [];
                const actionData = getAllNodeDataByNodeType<ActionNodeData>('ActionLogicNode', metadata.nodes);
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
                        actionNode.methodApiType = convertApiType(func.subType);
                        actionNode.methodName = func.name;
                        actionNode.methodDisplayName = func.displayName;
                    }
                    actionNodes.push(actionNode);
                });

                apiDefinition.actionNodes = actionNodes;
                // console.log(`-----actionNodes: ${actionNodes.map(m => m.modelType + "--" + m.modelDisplayName + "--" + m.methodDisplayName).join(', ')}`);

                // 获取逻辑中的所有执行逻辑节点，包括：节点所使用的模型Id（refObjId）及接口方法Id（refFunId）
                const funcNodes: LogicFuncNode_7_0[] = [];
                const funcData = getAllNodeDataByNodeType<FuncNodeData>('FuncLogicNode', metadata.nodes);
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
                // console.log(`-----funcNodes: ${funcNodes.map(m => m.apiType + "--" + m.modelName + "--" + m.modelClassName).join(', ')}`);

                // 获取逻辑中的所有Sql节点，包括：节点所使用的模型Id（refObjId）及接口方法Id（refFunId）
                const sqlNodes: LogicSqlNode_7_0[] = [];
                const sqlData = getAllNodeDataByNodeType<SqlNodeData>('SqlLogicNode', metadata.nodes);
                sqlData.map(m => {
                    const sqlNode = new LogicSqlNode_7_0();
                    sqlNode.logicId = logic.id;
                    sqlNode.logicCode = logic.code;
                    sqlNode.logicName = logic.name;
                    sqlNode.logicClassName = logic.className;
                    sqlNode.name = m.name;
                    sqlNode.className = util.capFirst(logic.className) + 'Sql';
                    sqlNode.apiType = convertApiType(m.apiType);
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
                            // inputParam.searchRule = '';
                            // inputParam.relatedPropertyName = '';
                            // inputParam.validateRule = '';
                            // inputParam.requestType = '';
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
                            //暂时没有，赋默认值
                            // outputParam.relatedPropertyName = '';
                            // outputParam.returnRule = '';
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
                    connectorAINodes.push(connectorAINode);
                });

                apiDefinition.connectorAINodes = connectorAINodes;
                // console.log(`-----sqlNodes: ${sqlNodes.map(m => m.apiType + "--" + m.className + "--" + m.name + "--" + m.inputParams?.length + "--" + m.outParams?.length).join(', ')}`);
            }

            apiDefinitions.push(apiDefinition);
        }
        api.apiDefinitions = apiDefinitions;
        apis.push(api);
    }

    MD.setValue('apis', apis);
}

//解析入参验证规则注解
function handlerValidateRule(validateRule: string, displayName: string, dataDomainId: string): string {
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
function handlerReturnRule(returnRule: string): string {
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
function inParamConvertV7ToV6(paramV7: LogicInputParam_7_0, models: Model_7_0[], modelColumns: ModelColumn_7_0[]): InputParam_6_0 {
    const result = new InputParam_6_0();
    result.id = paramV7.id;
    result.parentId = paramV7.parentId;
    result.buildIn = paramV7.isBuildIn;
    result.propertyType = paramV7.dataDomainId == 'OBJECT'
        ? 'Object'
        : paramV7.codeFieldType;
    result.propertyName = paramV7.name;
    result.propertyDisplayName = paramV7.displayName;
    result.array = paramV7.isArray !== '0';
    result.notNull = paramV7.isNotNull !== '0';
    result.searchRule = paramV7.searchRule;
    result.validateRule = handlerValidateRule(paramV7.validateRule, paramV7.displayName, paramV7.dataDomainId);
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
function outParamConvertV7ToV6(paramV7: LogicOutputParam_7_0, models: Model_7_0[], modelColumns: ModelColumn_7_0[]): OutParam_6_0 {
    const result = new OutParam_6_0()
    result.id = paramV7.id;
    result.parentId = paramV7.parentId;
    result.propertyType = paramV7.dataDomainId == 'OBJECT'
        ? 'Object'
        : paramV7.codeFieldType;
    result.propertyName = paramV7.name;
    result.propertyDisplayName = paramV7.displayName;
    result.array = paramV7.isArray !== '0';
    result.returnRule = handlerReturnRule(paramV7.returnRule);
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
function inputParamConvertV7ToVLogic(paramV7: LogicInputParam_7_0): LogicInputParamVO {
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
    result.isBuildIn = paramV7.isBuildIn;
    result.logicId = paramV7.logicId;
    result.parentId = paramV7.parentId;
    result.searchRule = paramV7.searchRule;
    result.updateRule = paramV7.updateRule;
    result.validateRule = paramV7.validateRule;
    return result;
}

// 将V7版本的出参转换为逻辑出参
function outputParamConvertV7ToVLogic(paramV7: LogicOutputParam_7_0): LogicOutputParamVO {
    const result = new LogicOutputParamVO()
    result.description = paramV7.description;
    result.entityAttrId = paramV7.entityAttrId;
    result.logicId = paramV7.logicId;
    result.mockRule = paramV7.mockRule;
    result.parentId = paramV7.parentId;
    return result;
}

// 将扁平的出参列表转换为树状的列表
function handlerNestParamV6<T extends ApiParamBase<T>>(parent: T, allNodes: T[], refModelCode: string) {
    const children = allNodes.filter(m => m.parentId === parent.id);
    if (children) {
        children.forEach(m => {
            let refCode = refModelCode;
            if (m.propertyType === 'Object') {
                refCode = _fn.getModelCodeByLogicRefId(m.entityAttrId);
            }
            m.refModelCode = refCode;
            // 设置子属性的ClassType
            m.realTypeName = m.propertyType === 'Object'
                ? parent.realTypeName + util.capFirst(m.propertyName)
                : m.propertyType;
            parent.children.push(m);
            // console.log(`------parent.realTypeName: ${parent.realTypeName}--m.propertyName: ${m.propertyName}`);
            handlerNestParamV6(m, allNodes, refCode);
        });
    }
}

// 将扁平的出参列表转换为树状的列表
function handlerNestParamLogic<T extends LogicParamBase<T>>(parent: T, allNodes: T[]) {
    const children = allNodes.filter(m => m.parentId === parent.id);
    if (children) {
        children.forEach(m => {
            parent.children.push(m);
            handlerNestParamLogic(m, allNodes);
        });
    }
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

/**
 * 转换api类型
 * @param apiType
 */
function convertApiType(apiType: string): string {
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
     * 是否主键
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
    subType: string;//子类型：BACKEND：CUSTOM、MODEL、SWAGGER、REFERENCE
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
    logicId : string;//逻辑id
}

export class ApiOrder_6_0 {
    orderRule: string;//排序规则 ASC DESC
    orderIndex: string;//排序索引
    propertyName: string;//属性名
    relatedPropertyName: string;//DTO主表PO属性名
}
