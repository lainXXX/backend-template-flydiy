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
import {queryProject} from "./db-query/query-project";
import {queryModel} from "./db-query/query-model";
import {queryLogic} from "./db-query/query-logic";
import {querySql} from "./db-query/query-sql";
import {Model_7_0, ModelColumn_7_0} from "./entity/7.0/model-7.0";

export async function preHandle(): Promise<void> {

    await queryProject();
    await queryModel();
    await queryLogic();
    await querySql();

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
            // console.log(`---${logic.code}--${logic.name}---inputParams: ${inputParams.length}--outParams: ${outParams.length}`);

            // 逻辑图形化中的节点数据：actionNodes、sqlNodes
            if (logic.metadata) {
                const metadata = JSON.parse(logic.metadata) as LogicGraphicMetadata;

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
 * 参数基类
 */
// export class LogicParamBase<T> {
//     id!: string;// Id
//     name!: string;// 名称
//     displayName!: string;// 显示名称
//     dataDomainId!: string;// 数据域Id
//     isArray: string = '';// 是否主键
//     remark: string = '';// 描述
//     sort: number = 0;// 排序
//     parentId?: string;
//     children: LogicParamBase<T>[] = [];
// }

/**
 * 逻辑基础信息
 */
// export class LogicInfo_7_0 {
//     id: string; //逻辑ID
//     type: string;//类型：GROUP、LOGIC
//     mainType: string;//主类型：FRONTEND、BACKEND
//     subType: string;//子类型：BACKEND：CUSTOM、MODEL、SWAGGER、REFERENCE
//     apiType: string;//api类型：SEARCH、FINDONE、CREATE、UPDATE 等
//     name: string;//名称
//     code: string;//编码
//     className: string;//JAVA类名
//     status: string;//状态（0：未完成；1：完成）
//     isPublic: string;//是否公开
//     isWrapper: string;//是否启用包装类
//     methodType: string;//方法类型（POST、GET、PUT、DELETE）
//     url: string;//接口地址
//     referenceId: string;//引用模型Id
//     moduleType: string;//逻辑的模型类型 ENTITY SQL DTO
//     description: string;//逻辑描述
//
//     /**
//      * 逻辑图形数据
//      */
//     metadata: string;
//     sourceCode: string;
// }
//
//
// /**
//  * 逻辑入参
//  */
// export class LogicInputParam_7_0 extends LogicParamBase<LogicInputParam_7_0> {
//     /**
//      * 逻辑Id
//      */
//     logicId: string;
//     /**
//      * 父Id
//      */
//     parentId: string;
//     /**
//      * 请求类型(BODY、QUERY、HEADER)
//      */
//     requestType: string;
//     /**
//      * 请求类型 BODY：JSON、FORM； QUERY：QUERY_STRING、PATH
//      */
//     requestSubType: string;
//     /**
//      * 验证规则
//      */
//     validateRule: string;
//     /**
//      * 是否必填
//      */
//     isNotNull: string;
//     /**
//      * 实体属性字段弹窗Id
//      */
//     entityAttrId: string;
//     /**
//      * 是否内置（0:否 1:是）
//      */
//     isBuildIn: boolean;
//     /**
//      * 固定值
//      */
//     defaultValue: string;
//     /**
//      * 查询规则
//      */
//     searchRule: string;
//     /**
//      * 更新规则
//      */
//     updateRule: string;
//     /**
//      * 代码属性类型
//      */
//     codeFieldType: string;
//     /**
//      * 描述
//      */
//     description: string;
// }
//
// /**
//  * 逻辑出参
//  */
// export class LogicOutputParam_7_0 extends LogicParamBase<LogicInputParam_7_0> {
//     /**
//      * 验证规则
//      */
//     logicId: string;//逻辑Id
//     /**
//      * 验证规则
//      */
//     parentId: string;//父Id
//     /**
//      * 验证规则
//      */
//     returnRule: string;//返回值规则
//     /**
//      * 验证规则
//      */
//     entityAttrId: string;//实体属性字段弹窗Id
//     /**
//      * 验证规则
//      */
//     codeFieldType: string;// 代码属性类型
//     /**
//      * 验证规则
//      */
//     mockRule: string;// mock规则
//     /**
//      * 验证规则
//      */
//     description: string;// 描述
// }
//
// /**
//  * 逻辑变量
//  */
// export class LogicVariable_7_0 extends LogicParamBase<LogicVariable_7_0> {
//     /**
//      * 逻辑Id
//      */
//     logicId?: string;
//     /**
//      * 父Id
//      */
//     parentId: string;
//     /**
//      * 引用参数类型：INPUT、OUTPUT
//      */
//     refParamType?: string;
//     /**
//      * 引用对象类型：MODEL、SQL
//      */
//     refObjectType?: string;
//     /**
//      * 引用对象Id
//      */
//     refObjectId?: string;
//     /**
//      * 流程节点id
//      */
//     nodeId?: string;
//     /**
//      * 备用：作用域（变量的影响范围）
//      */
//     nodeScope?: string;
// }
//
// /**
//  * 逻辑执行服务节点数据
//  */
// export class LogicActionNode_7_0 {
//     logicId: string;
//     logicCode: string;
//     logicName: string;
//     logicClassName: string;
//     refType: string; // 引用方法类型（LogicActionRefType：Logic--逻辑、Model--模型逻辑、System--系统逻辑）
//
//     // 执行服务的数据模型（根据modelType区分是数据表模型还是主从模型）
//     modelId: string; // 引用模型Id
//     modelType: string;  // 引用对象类型（ENTITY、DTO）默认为ENTITY，如果选择的模型包含引用对象--DTO
//     modelCode: string; // 引用模型编码
//     modelName: string; // 引用模型名称
//     modelDisplayName: string; // 引用模型名称
//
//     // 执行服务的方法名称
//     methodId: string; // 引用方法Id
//     methodApiType: string; // 引用方法Api类型：SEARCH、FIND_BY_ID
//     methodName: string; // 引用方法名称
//     methodDisplayName: string; // 引用方法名称
//     returnVarId: string;
// }
//
// /**
//  * 逻辑执行逻辑节点数据
//  */
// export class LogicFuncNode_7_0 {
//     logicId: string;
//     logicCode: string;
//     logicName: string;
//     logicClassName: string;
//     refType: string; // 引用方法类型（LogicActionRefType：Logic--逻辑、Model--模型逻辑、System--系统逻辑）
//
//     // 执行服务的数据模型（根据modelType区分是数据表模型还是主从模型）
//     modelId: string; // 引用逻辑Id
//     modelType: string;  // 引用逻辑类型（ENTITY、DTO）默认为ENTITY，如果选择的模型包含引用对象--DTO
//     modelCode: string; // 引用逻辑编码
//     modelName: string; // 引用逻辑名称
//     modelClassName: string; // 引用逻辑名称
//
//     // 执行服务的方法名称
//     apiType: string;//api类型：SEARCH、FINDONE、CREATE、UPDATE 等
// }
//
// /**
//  * 逻辑Sql节点数据
//  */
// export class LogicSqlNode_7_0 {
//     logicId: string;
//     logicCode: string;
//     logicName: string;
//     logicClassName: string;
//     refType: string; // 'Model' | 'Logic' | 'System' | 'Sql'
//     // sql模型
//     sqlId: string; // 点击解析Sql后返回的Sql组件Id
//     name: string; // Sql编码，默认为SqlModel+6位随机数
//     className: string;  // Sq类名
//     apiType: string; // 接口类型：分页查询--SEARCH、不分页查询--FINDALL、根据Id查询--FIND_BY_ID
//     sqlType: string; // 'COMMON' | 'ADVANCED'
//     sqlStatement: string; // 需要解析的sql语句
//     sqlParseStatement: string; // 解析之后返回的sql语句
//     inputParams: InputParam_6_0[];
//     outParams: OutParam_6_0[];
// }
//
// /**
//  * 连接器AI节点数据
//  */
// export class ConnectorAINode_7_0 {
//     logicId: string;
//     logicCode: string;
//     logicName: string;
//     logicClassName: string;
//     refType: string; // 'Model' | 'Logic' | 'System' | 'Sql'
//     // 连接器
//     connectorId: string; // 点击解析Sql后返回的Sql组件Id
//     name: string; // Sql编码，默认为SqlModel+6位随机数
//     className: string;  // Sq类名
//     displayName: string; //方法显示名称
//     requestType: string; //请求类型
//     inputParams: InputParam_6_0[];
//     outParams: OutParam_6_0[];
// }
//
// /**
//  * 逻辑Sql模型
//  */
// export class SqlInfo_7_0 {
//     id: string; //sqlID
//     logicId: string;//逻辑Id
//     name: string;//sql编码
//     apiType: string;//sql的api类型：SEARCH、FIND_BY_ID、FINDALL
//     sqlType: string;//SQL语法类型（COMMON、ADVANCED）
//     sqlStatement: string;//原始的SQL语句
//     sqlParseStatement: string;//解析后的sql语句
//     nodeId: string;//nodeId
// }
//
// /**
//  * 逻辑Sql模型出入参
//  */
// export class SqlParam_7_0 extends LogicParamBase<SqlParam_7_0> {
//     sqlId: string;//sqlId
//     parentId: string;//父Id
//     type: string;//参数类型（入参：INPUT；出参：OUTPUT）
//
//     codeFieldType: string;// 代码属性类型
// }
//
// /**
//  * 系统函数模型
//  */
// export class LogicSystem_7_0 {
//     id!: string; // 逻辑Id
//     logicType: string = 'BACKEND';
//     type: string = 'UTILS';
//     subType: string = 'STRING';
//     name: string = '';
//     displayName: string = '';
//     path: string = '';
//     description: string = '';
//     inputParams: LogicSystemParam_7_0[] = [];
//     outputParams: LogicSystemParam_7_0[] = [];
// }
//
// /**
//  * 系统函数模型出入参数
//  */
// export class LogicSystemParam_7_0 extends LogicParamBase<LogicSystemParam_7_0> {
//     systemId!: string;
//     type: string = 'INPUT';
// }
//
// /**
//  * API分类，用来生成Controller的类名
//  */
// export class Api_6_0 {
//     moduleType: string; //API类型 ENTITY SQL DTO
//     className: string;//Java类名
//     logicEnable: boolean;//是否开启逻辑删除
//     workTenantId: string;//工作流租户ID
//     workName: string;//工作流名称
//     workKey: string;//工作流key
//     apiDefinitions: ApiDefinition_6_0[];
// }
//
// /**
//  * API接口方法，用来生成Controller的下的每个方法
//  */
// export class ApiDefinition_6_0 {
//     exposeApi: boolean;//是否暴露Controller true/false
//     base: ApiDefinitionBase_6_0;
//     inputParams: InputParam_6_0[];
//     outParams: OutParam_6_0[];
//     actionNodes: LogicActionNode_7_0[];
//     funcNodes: LogicFuncNode_7_0[];
//     sqlNodes: LogicSqlNode_7_0[];
//     apiOrders: ApiOrder_6_0[]; // v7.0舍弃
//     connectorAINodes: ConnectorAINode_7_0[];
// }
//
// /**
//  * 参数基类
//  */
// export class ApiParamBase<T> {
//     id!: string;// Id
//     parentId: string;
//
//     /**
//      * 逻辑编码
//      */
//     className!: string;
//     /**
//      * java类型
//      */
//     propertyType: string;
//     /**
//      * 属性名
//      */
//     propertyName: string;
//     /**
//      * 入参显示名
//      */
//     propertyDisplayName: string;
//     /**
//      * DTO主表PO属性名
//      */
//     relatedPropertyName: string;
//     /**
//      * 实际生成的对象类型名称
//      */
//     realTypeName: string;
//     /**
//      * 是否数组
//      */
//     array: boolean;
//
//     entityAttrId: string;
//     refModelCode: string;
//     children: T[] = [];
// }
//
// /**
//  * API入参
//  */
// export class InputParam_6_0 extends ApiParamBase<InputParam_6_0> {
//     /**
//      * 请求类型 BODY QUERY
//      */
//     requestType: string;
//     /**
//      * 请求类型 BODY：JSON、FORM； QUERY：QUERY_STRING、PATH
//      */
//     requestSubType: string;
//     /**
//      * 是否可空
//      */
//     notNull: boolean;
//     /**
//      * 是否内置参数
//      */
//     buildIn: boolean;
//     /**
//      * 查询规则
//      */
//     searchRule: string;
//     /**
//      * 验证规则
//      */
//     validateRule: string;
//
//     /**
//      * 引用模型code(标识符)
//      */
//     refModelCode: string;
//
//     /**
//      * 引用模型字段id
//      */
//     entityAttrId: string;
// }
//
// /**
//  * API出参
//  */
// export class OutParam_6_0 extends ApiParamBase<OutParam_6_0> {
//     /**
//      * 返回规则
//      */
//     returnRule: string;
// }
//
// /**
//  * API基本信息
//  */
// export class ApiDefinitionBase_6_0 {
//     apiType: string;//API类型
//     mainType: string;//主类型：FRONTEND、BACKEND
//     subType: string;//子类型：BACKEND：CUSTOM、MODEL、SWAGGER、REFERENCE
//     status: string;//API完成状态 FINISH UNFINISH
//     url: string;//接口地址
//     httpType: string;//Http请求方式
//     methodName: string;//接口编码
//     methodDisplayName: string;//接口名称
//     className: string;//类名
//     isWrapper: boolean;//是否启用包装类
//     relatedClassName: string;//关联的类名
//     permission: string;//权限控制(authorization:授权访问,登录访问:login,免登录:guest)（只有高级查询会用到，这期不做设置默认值，授权）
//     maxPageSize: number;//分页大小（这期不做，设置默认值200）
//     maxRemoveSize: number;//最大删除数量（这期不做，设置默认值200）
//     enableLog: boolean;//是否启用日志记录（这期不做，设置默认值false）
//     recordInput: boolean;//是否记录入参（这期不做）
//     recordOutput: boolean;//是否记录出参（这期不做）
//     sourceCode: string;
//     refModelCode: string;//引用模型code
// }
//
// export class ApiOrder_6_0 {
//     orderRule: string;//排序规则 ASC DESC
//     orderIndex: string;//排序索引
//     propertyName: string;//属性名
//     relatedPropertyName: string;//DTO主表PO属性名
// }


// export class LogicBaseVO {
//     id!: string; // ID
//     code!: string;// 编码
//     name!: string;// 名称
//     parentId!: string; // 上级ID
//     description: string = '';
// }
//
// export class LogicGroupVO extends LogicBaseVO {
//     namePath!: string; // 名字路径
// }
//
// /**
//  * 逻辑详情
//  */
// export class LogicVO {
//     /**
//      * 默认的树结构根节点Id
//      */
//     public static ROOT_ID = '00000000000000000000000000000000';
//     /**
//      * 默认的Object数据类型
//      */
//     public static DATATYPE_OBJECT = {
//         id: 'OBJECT',
//         code: 'OBJECT',
//         displayName: '对象',
//         datatypeId: '-1',
//         isSys: 'true',
//         length: 0,
//         numberPrecision: 0,
//         codeFieldType: 'OBJECT',
//     } as DataDomainVO;
//
//     id!: string; // ID
//     parentId!: string;
//     type: LogicType = 'GROUP';// 分组类型（LogicType：GROUP、LOGIC）
//     apiType: string = 'NONE' // API类型（LogicApiType：SEARCH、FINDONE、CREATE、UPDATE）
//     mainType: LogicMainType = 'BACKEND';// 主类型（LogicMainType：FRONTEND：前端、BACKEND：后端）
//     subType: LogicSubType = 'CUSTOM';// 主类型的子类型：（LogicSubType：BACKEND--CUSTOM、MODEL、SWAGGER、REFERENCE）
//     code!: string; // 编码
//     name!: string;// 名称
//     status: boolean = false; // 状态（0：未完成；1：完成）
//     isPublic: boolean = false; // 是否公开
//     methodType: MethodType = 'POST'; // 请求类型（POST、GET、PUT、DELETE）
//     url: string = ''; // 请求地址
//     description: string = '';// 描述
//     sort: number = 0;// 排序
//     isPublish: boolean = false; // 是否发布
//     isBackend: boolean = false; // 是否后端代理
//     isWrapper: boolean = false; // 是否添加包装类
//     wrapperId?: string; // 添加包装类Id
//     // logicPackageRule?: PackageRule;
//     logicGroup?: LogicGroupVO;// 数据-分组信息
//     inputParams: LogicInputParamVO[] = []; // 数据-入参列表
//     outputParams: LogicOutputParamVO[] = []; // 数据-出参列表
//     variables: LogicVariableVO[] = []; // 数据-变量列表
// }
//
// /**
//  * 入参参数
//  */
// export class LogicInputParamVO extends LogicParamBase<LogicInputParamVO> {
//     // 以下参数，当逻辑设置：isPublic=1
//     key?: string;
//     requestType: string = 'BODY';// RequestType = 'BODY'
//     requestSubtype: string = 'JSON';// RequestSubType = 'JSON'
//     isNotNull: boolean = false;// 是否必填
//     description?: string;
//     entityAttrId?: string;
//     isBuildIn?: boolean;
//     logicId?: string;
//     parentId?: string;
//     searchRule?: string;
//     updateRule?: string;
//     validateRule?: string;
//     children: LogicInputParamVO[] = [];
// }
//
// /**
//  * 出参参数
//  */
// export class LogicOutputParamVO extends LogicParamBase<LogicOutputParamVO> {
//     // 以下参数，当逻辑设置：isPublic=1
//     description?: string;
//     entityAttrId?: string;
//     logicId?: string;
//     mockRule?: string;
//     parentId?: string;
//     children: LogicOutputParamVO[] = [];
// }
//
// /**
//  * 变量参数
//  */
// export class LogicVariableVO extends LogicParamBase<LogicVariableVO> {
//     logicId?: string; // 逻辑Id
//     refParamType?: string; // 引用参数类型：INPUT、OUTPUT、VARIABLE
//     refObjectType?: string; // 引用对象类型：ENTITY、DTO、SQL、EACH
//     refObjectId?: string; // 引用对象Id
//     nodeId?: string; // 流程节点id
//     nodeScope?: string; // 备用：作用域（变量的影响范围）
// }
//
// /**
//  * Sql模型
//  */
// export class LogicSqlVO {
//     id!: string; // 逻辑Id
//     nodeId!: string;
//     logicId!: string;
//     name: string = '';
//     sqlType: string = 'COMMON';
//     sqlStatement: string = '';
//     sqlParseStatement: string = '';
//     inputParams: LogicSqlParamVO[] = [];
//     outputParams: LogicSqlParamVO[] = [];
// }
//
// /**
//  * Sql模型出入参数
//  */
// export class LogicSqlParamVO extends LogicParamBase<LogicSqlParamVO> {
//     sqlId!: string;
//     type: string = 'INPUT';
//     /**
//      * 子对象
//      */
//     children: LogicSqlParamVO[] = [];
// }
//
// /**
//  * Sql模型
//  */
// export class LogicSystemVO {
//     id!: string; // 逻辑Id
//     logicType: LogicMainType = 'BACKEND';
//     type: string = 'UTILS';
//     subType: string = 'STRING';
//     name: string = '';
//     displayName: string = '';
//     path: string = '';
//     description: string = '';
//     inputParams: LogicSystemParamVO[] = [];
//     outputParams: LogicSystemParamVO[] = [];
// }
//
// /**
//  * Sql模型出入参数
//  */
// export class LogicSystemParamVO extends LogicParamBase<LogicSystemParamVO> {
//     systemId!: string;
//     type: LogicParamType = 'INPUT';
//     refObjectType?: string; // 引用对象类型：ENTITY、DTO
//     refObjectId?: string; // 引用对象Id
// }
//
// /**
//  * 数据模型
//  */
// export class DataModelVO extends LogicParamBase<DataModelVO> {
//     /**
//      * 子对象
//      */
//     children: DataModelVO[] = [];
// }
//
//
//
// // 规定了自定义相等比较函数的类型
// export type IEqualsFunction<T> = (a: T, b: T) => boolean;
//
// /**
//  * @description: 默认的相等比较函数，三等比较
//  * @param {T} a
//  * @param {T} b
//  * @return {boolean} 返回a、b是否相等
//  */
// export function defaultEquals<T>(a: T, b: T): boolean {
//     return a === b;
// }
//
// export class LinkedNode<T> {
//     constructor(public data: T, public next?: LinkedNode<T>) {
//     }
// }
//
// export class DoublyLinkedNode<T> extends LinkedNode<T> {
//     constructor(
//         public data: T,
//         public next?: DoublyLinkedNode<T>,
//         public prev?: DoublyLinkedNode<T>,
//     ) {
//         super(data, next);
//     }
// }
//
// export class LinkedList<T> {
//     protected count = 0;
//     protected head?: LinkedNode<T>;
//
//     constructor(protected equalsFn: IEqualsFunction<T> = defaultEquals) { }
//
//     /**
//      * @description: 向链表尾部添加一个元素
//      * @param {T} element
//      */
//     public push(element: T): void {
//         const node = new LinkedNode(element);
//         let current: LinkedNode<T>;
//         if (this.head == null) {
//             this.head = node;
//         } else {
//             // 找到最后一个元素，在它之后添加
//             current = this.getNodeAt(this.size() - 1) as LinkedNode<T>;
//             current.next = node;
//         }
//         this.count++;
//     }
//
//     /**
//      * @description: 获取指定索引处的节点
//      * @param {number} index 索引
//      * @return {Node<T>} 返回指定索引处的node
//      */
//     public getNodeAt(index: number): LinkedNode<T> | undefined {
//         if (index >= 0 && index < this.count) {
//             let node: LinkedNode<T> = this.head as LinkedNode<T>;
//
//             for (let i = 0; i < index; i++) {
//                 node = node.next as LinkedNode<T>;
//             }
//             return node;
//         }
//         return undefined;
//     }
//
//     /**
//      * @description: 获取指定索引处的元素
//      * @param {number} index 索引
//      * @return {T} 返回指定索引处的元素
//      */
//     public getElementAt(index: number): T | undefined {
//         return this.getNodeAt(index)?.data;
//     }
//
//     /**
//      * @description: 在指定索引位置处插入元素
//      * @param {T} element 待插入的元素
//      * @param {number} index 插入位置索引
//      * @return {boolean} 返回是否插入成功
//      */
//     public insert(element: T, index: number): boolean {
//         if (index >= 0 && index <= this.count) {
//             const node = new LinkedNode<T>(element);
//             if (index === 0) {
//                 const current = this.head as LinkedNode<T>;
//                 node.next = current;
//                 this.head = node;
//             } else {
//                 const previous = this.getNodeAt(index - 1) as LinkedNode<T>;
//                 node.next = previous.next;
//                 previous.next = node;
//             }
//             this.count++;
//             return true;
//         }
//         return false;
//     }
//
//     /**
//      * @description: 移除指定索引位置处的元素
//      * @param {number} index 索引
//      * @return {T} 返回移除掉的元素
//      */
//     public removeAt(index: number): T | undefined {
//         if (index >= 0 && index < this.count) {
//             let current = this.head as LinkedNode<T>;
//             if (index === 0) {
//                 this.head = current.next;
//             } else {
//                 const previous = this.getNodeAt(index - 1) as LinkedNode<T>;
//                 current = previous.next as LinkedNode<T>;
//                 previous.next = previous.next?.next;
//             }
//             this.count--;
//             return current.data;
//         }
//         return undefined;
//     }
//
//     /**
//      * @description: 移除指定元素
//      * @param {T} element 待移除的元素
//      * @return {T} element 返回移除的元素
//      */
//     public remove(element: T): T | undefined {
//         const index = this.indexOf(element);
//         return this.removeAt(index);
//     }
//
//     /**
//      * @description: 返回指定元素的索引（只返回从前面数第一个相等的）
//      * @param {T} element 元素
//      * @return {number} index 索引
//      */
//     public indexOf(element: T): number {
//         let current = this.head as LinkedNode<T>;
//         for (let i = 0; i < this.count; i++) {
//             if (this.equalsFn(element, current.data)) {
//                 return i;
//             }
//             current = current.next as LinkedNode<T>;
//         }
//         return -1;
//     }
//
//     /**
//      * @description: 返回链表是否为空
//      * @return {boolean}
//      */
//     public isEmpty(): boolean {
//         return this.size() === 0;
//     }
//
//     /**
//      * @description: 返回链表的元素数目
//      * @return {number}
//      */
//     public size(): number {
//         return this.count;
//     }
//
//     /**
//      * @description: 获取链表的第一个节点
//      * @return {Node<T>}
//      */
//     public getHead(): LinkedNode<T> | undefined {
//         return this.head;
//     }
//
//     /**
//      * @description: 清空链表
//      */
//     public clear(): void {
//         this.head = undefined;
//         this.count = 0;
//     }
// }
//
// export class UUIDUtil {
//     /**
//      * 生成UUID
//      * @param len 随机数的长度
//      * @param radix 所包含的大小写字母及数字的个数（总共：62个，包含：10个数据、26个大写字母，26个小写字母）
//      * @return string 随机数
//      */
//     public static uuid(): string {
//         return this.random(32, 62);
//     }
//
//     /**
//      * 生成随机数
//      * @param len 随机数的长度
//      * @param radix 所包含的大小写字母及数字的个数（总共：62个，包含：10个数据、26个大写字母，26个小写字母）
//      * @return string 随机数
//      */
//     public static random(len: number, radix: number): string {
//         const chars = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
//         const uuid = [];
//         let i = 0;
//         radix = radix || chars.length;
//
//         if (len) {
//             // Compact form
//             for (i = 0; i < len; i++) uuid[i] = chars[0 | Math.random() * radix];
//         } else {
//             // rfc4122, version 4 form
//             let r;
//
//             // rfc4122 requires these characters
//             uuid[8] = uuid[13] = uuid[18] = uuid[23] = '-';
//             uuid[14] = '4';
//
//             // Fill in random data.  At i==19 set the high bits of clock sequence as
//             // per rfc4122, sec. 4.1.5
//             for (i = 0; i < 36; i++) {
//                 if (!uuid[i]) {
//                     r = 0 | Math.random() * 16;
//                     uuid[i] = chars[(i === 19) ? (r & 0x3) | 0x8 : r];
//                 }
//             }
//         }
//
//         return uuid.join('');
//     }
// }
//
// export class StringBuilder {
//     private _store: Array<string>;
//
//     constructor();
//     constructor(value: string);
//     constructor(value: number);
//     constructor(value: boolean);
//     constructor(value: string[]);
//     constructor(value: StringBuilder);
//     constructor(value?: string | number | boolean | string[] | StringBuilder) {
//         if (typeof value === 'string') {
//             this._store = [value];
//         } else if (value instanceof Array) {
//             this._store = value;
//         } else if (value instanceof StringBuilder) {
//             this._store = value._store;
//         } else if (value) {
//             this._store = [value.toString()];
//         } else {
//             this._store = [];
//         }
//     }
//
//     get length() {
//         return this._store.length;
//     }
//
//     append(value: string): void;
//     append(value: number): void;
//     append(value: boolean): void;
//     append(value: string[]): void;
//     append(value: StringBuilder): void;
//     append(value: string | number | boolean | string[] | StringBuilder): void {
//         if (typeof value === 'string') {
//             this._store.push(value);
//         } else if (value instanceof Array) {
//             this._store.push(...value);
//         } else if (value instanceof StringBuilder) {
//             this._store.push(...value._store);
//         } else {
//             this._store.push(value.toString());
//         }
//     }
//
//     insert(index: number, value: string): void;
//     insert(index: number, value: number): void;
//     insert(index: number, value: boolean): void;
//     insert(index: number, value: string[]): void;
//     insert(index: number, value: StringBuilder): void;
//     insert(index: number, value: string | number | boolean | string[] | StringBuilder): void {
//         if (typeof value === 'string') {
//             this._store.splice(index, 0, value);
//         } else if (value instanceof Array) {
//             this._store.splice(index, 0, ...value);
//         } else if (value instanceof StringBuilder) {
//             this._store.splice(index, 0, ...value._store);
//         } else {
//             this._store.splice(index, 0, value.toString());
//         }
//     }
//
//     clear() {
//         this._store = [];
//     }
//
//     remove(start: number, length: number) {
//         this._store.splice(start, length);
//     }
//
//     replace(substr: string, replacement: string) {
//         this._store = this._store.map(s => s === substr ? replacement : s);
//     }
//
//     toString() {
//         return this._store.join('');
//     }
//
//     equals(value: StringBuilder) {
//         return this.toString() === value.toString();
//     }
// }
//
//
// /**
//  * 逻辑边(抽象)
//  * any: LogicEdgeData由各个组件控制它的类型
//  * @author 韦志华
//  */
// // eslint-disable-next-line @typescript-eslint/no-explicit-any
// export class LogicEdge<T = { [index: string]: any }> {
//     // 逻辑边类型
//     type!: string;
//     // 逻辑节点数据(保存数据)
//     data: LogicEdgeData<T> = {
//         id: '',
//         label: '',
//     } as LogicEdgeData<T>;
//
//     /**
//      * 转换成数据
//      */
//     toData(): LogicGraphicEdgeData {
//         return {
//             type: this.type,
//             data: this.data,
//         };
//     }
// }
//
// /**
//  * 逻辑节点(抽象)
//  * any: LogicNodeData由各个组件控制它的类型
//  * @author 韦志华
//  */
// // eslint-disable-next-line @typescript-eslint/no-explicit-any
// export abstract class LogicNode<T = { [index: string]: any }> {
//     // 逻辑节点类型
//     type!: string;
//     // 逻辑类型
//     logicType: string = 'BACKEND';
//     // 上一个流程节点
//     preLogicNode?: LogicNode;
//     // 下一个流程节点
//     nextLogicNode?: LogicNode;
//     // 是否子流程终点
//     isSubFlowEnd: boolean = false;
//     // 逻辑节点数据(保存数据)
//     data: LogicNodeData<T> = {
//         id: '',
//         x: 0,
//         y: 0,
//         label: '',
//     } as LogicNodeData<T>;
//
//     /**
//      * 初始化逻辑流程
//      */
//     public initLogicFlow(currentNodeId: string, allData: LogicNodeData<T>[], allNodes: LogicNode[], allEdges: LogicEdge[], subflowEndNodeId: string | undefined): void {
//         // 初始化基本数据
//         // console.log(this.type + '---开始初始化逻辑流程节点：' + this.data.label);
//         const currentData = allData.find(m => m.id === currentNodeId);
//         if (currentData) {
//             this.data = currentData;
//         }
//
//         // 如果节点为子流程的终结点，无需再初始化
//         if (this.isSubFlowEnd) {
//             return;
//         }
//
//         // 获取下一节点
//         const nextNode = this.getNextNode(this.data.id, this.data.label, allNodes, allEdges);
//         if (!nextNode) {
//             this.nextLogicNode = undefined;
//             return;
//         }
//
//         // console.log(this.type + '---初始化条件下一节点：' + nextNode.data.label);
//         // 如果节点为和终结点相同，无需再初始化
//         if (nextNode.data.id === subflowEndNodeId) {
//             return;
//         }
//         // 设置开始节点的下一个节点
//         nextNode.preLogicNode = this;
//         this.nextLogicNode = nextNode;
//         nextNode.initLogicFlow(nextNode.data.id, allData, allNodes, allEdges, subflowEndNodeId);
//     }
//
//     /**
//      * 获取下一节点
//      */
//     protected getNextNode(nodeId: string, nodeLabel: string, allNodes: LogicNode[], allEdges: LogicEdge[]): LogicNode | undefined {
//         // 获取以开始节点为源头的线，设置开始节点的下一个节点
//         const edge = allEdges.find(m => m.data.source === nodeId);
//         if (!edge) {
//             return undefined;
//         }
//         const nextNodeId = edge.data.target;
//         return allNodes.find(m => m.data.id === nextNodeId);
//     }
//
//     /**
//      * 逻辑节点生成代码
//      */
//     abstract generateCode(logicData: LogicGenerateData): Promise<string>;
//
//     /**
//      * 转换成数据
//      */
//     toData(): LogicGraphicNodeData {
//         return {
//             type: this.type,
//             data: this.data,
//         };
//     }
// }
//
//
// export class ActionLogicNode extends LogicNode<ActionNodeData> {
//     /**
//      * 执行动作组件生成代码
//      *    实例代码：
//      *    List<TestVO> logicFindById(String id) {
//      *      TestVO vo = new TestVO();
//      *      TestPO varPO = model.findById(id);
//      *      vo.setId(varPO.getId());
//      *      vo.setName(varPO.getName());
//      *      result vo;
//      *    }
//      */
//     public override async generateCode(logicData: LogicGenerateData): Promise<string> {
//         // 获取模型及接口方法签名、返回值数据，生成调用模型方法的代码
//         const modelDetail = logicData.dataModels.find(m => m.id === this.data.refObjId);
//         const modelMethod = logicData.dataModelMethods.find(m => m.id === this.data.refFunId);
//         if (!modelDetail || !modelMethod) {
//             throw new Error('未设置调用数据模型的接口方法！');
//         }
//
//         // 设置服务节点调用的模型接口类型
//         logicData.apiType = modelMethod.subType;
//
//         let strCode = '';
//         const ownCode = new StringBuilder();
//         strCode = `// ${this.data.label}: 生成的代码-->`;
//         LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
//
//         // 高级查询
//         const isAdvance = LogicGenerateUtil.DEFAULT_ADVANCE.includes(logicData.apiType);
//         let masterVar = '';
//         if (this.data.refObjType === 'DTO') {
//             masterVar = `Master`;
//         }
//         const advancePrefix = LogicManagerUtil.toUpperFirstCase(modelDetail.name) + masterVar + LogicManagerUtil.toUpperFirstCase(modelMethod.name);
//
//         const pageInputParams = [];
//         const pageParamNames = ['inPageIndex', 'inPageSize'];
//         const isPaginatedApi = LogicGenerateUtil.DEFAULT_PAGE_TYPE.includes(logicData.apiType);
//         const isIterator = LogicManagerUtil.isIterable(this.data.rows);
//         if (isIterator) {
//             // 根据入参映射，生成调用方法所需的所有参数的定义及其赋值：VarType varName = assignValue
//             let actionInParams = []; // 所有的入参参数列表
//             const executeParams = []; // 需要赋值的入参参数（对象或对象列表）
//             for (const inputParam of this.data.rows) {
//                 if (!inputParam.varIsArray && !inputParam.varIsObject) {
//                     // 不生成入参映射代码，直接赋值
//                     const assignParam = LogicGenerateUtil.getAssignDetail(this.logicType, inputParam, logicData, undefined, 0);
//                     let assignValue = `${assignParam.assignName}`;
//                     if (assignParam.mainAssignParam) {
//                         const assignVarRawName = LogicGenerateUtil.getVarRawName(assignParam.assignRawName);
//                         assignValue = `${assignParam.mainAssignName}.get${assignVarRawName}()`;
//                     }
//                     if (isPaginatedApi && pageParamNames.includes(assignValue)) {
//                         pageInputParams.push(assignValue);
//                     } else {
//                         if (isAdvance) {
//                             // 对对象、列表、列表对象的赋值处理
//                             const varName = LogicGenerateUtil.getVarNameById(inputParam.varType, inputParam.varFieldId, logicData);
//
//                             actionInParams.push(varName);
//
//                             // 需要赋值的参数
//                             executeParams.push(inputParam);
//                         } else {
//                             actionInParams.push(assignValue);
//                         }
//                     }
//                 } else {
//                     // 对对象、列表、列表对象的赋值处理
//                     let varName = LogicGenerateUtil.getVarNameById(inputParam.varType, inputParam.varFieldId, logicData);
//                     if (inputParam.varIsArray) {
//                         varName = `${varName + LogicGenerateUtil.PARAM_LIST_SUFFIX}`;
//                     }
//                     actionInParams.push(varName);
//
//                     // 需要赋值的参数
//                     executeParams.push(inputParam);
//                 }
//             }
//
//             // 处理分页查询入参参数的包装类：PageQuery pageQuery
//             const pageQueryName = 'varPageQuery';
//             if (pageInputParams.length > 0) {
//                 strCode = `PageQuery ${pageQueryName} = new PageQuery();`;
//                 LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
//                 pageInputParams.forEach(m => {
//                     if (m === 'inPageIndex') {
//                         strCode = (`${pageQueryName}.setPageIndex(${m});`);
//                         LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
//                     } else {
//                         strCode = (`${pageQueryName}.setPageSize(${m});`);
//                         LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
//                     }
//                 });
//             }
//
//             // 入参对象的赋值
//             LogicGenerateUtil.assignNestVarList(this.logicType, ownCode, executeParams, logicData, undefined, 2, advancePrefix);
//
//             // 调用方法
//             let modelServiceName = LogicManagerUtil.toLowerFirstCase(`${modelDetail.name}Service`);
//             const lowerModelCode = LogicManagerUtil.toLowerFirstCase(`${modelDetail.name}`);
//             const upperModelCode = LogicManagerUtil.toUpperFirstCase(`${modelDetail.name}`);
//             if (this.data.refObjType === 'ENTITY') {
//                 modelServiceName = `${lowerModelCode}Service`;
//             } else if (this.data.refObjType === 'DTO') {
//                 modelServiceName = `${lowerModelCode}MasterService`;
//             }
//
//             // 设置查询规则，并使用查询规则特有的Service：ModelNameRuleService.list();
//             const searchRuleMap = this.getSearchRule(logicData);
//             const searchRuleListName = `varRuleQueryList`;
//             const hasSearchRule = LogicGenerateUtil.DEFAULT_SEARCH_RULE.includes(logicData.apiType);
//             if (hasSearchRule && searchRuleMap.size > 0) {
//                 let modelConvertName = `${upperModelCode}Convert`;
//                 const searchRuleMapName = `varSearchRuleMap`;
//                 let ruleQueryList = 'toRuleQueryList';
//                 let returnValue = '';
//                 if (this.data.refObjType === 'ENTITY') {
//                     modelServiceName = `${lowerModelCode}RuleService`;
//                     modelConvertName = `${upperModelCode}Convert`;
//
//                     // 普通查询
//                     const mapDef = `Map<String, String> ${searchRuleMapName} = new HashMap<String, String>();`;
//                     LogicManagerUtil.appendWithSpace(logicData.level, ownCode, mapDef, true);
//                     // const oneMap = searchRuleMap.get(`${upperModelCode}`);
//                     // if (oneMap) {
//                     //     for (const searchRule of oneMap.entries()) {
//                     //         const searchDef = `${searchRuleMapName}.put("${searchRule[0]}", "${searchRule[1]}");`;
//                     //         LogicManagerUtil.appendWithSpace(logicData.level, ownCode, searchDef, true);
//                     //     }
//                     // }
//                     returnValue = `List<${upperModelCode}RuleQuery>`;
//                 } else if (this.data.refObjType === 'DTO') {
//                     modelServiceName = `${lowerModelCode}MasterRuleService`;
//                     modelConvertName = `${upperModelCode}MasterConvert`;
//
//                     ruleQueryList = 'toMasterRuleQuery';
//                     // 主子查询
//                     const mapDef = `Map<String, Map<String, String>> ${searchRuleMapName} = new HashMap<String, Map<String, String>>();`;
//                     LogicManagerUtil.appendWithSpace(logicData.level, ownCode, mapDef, true);
//                     // for (const searchRule of searchRuleMap.keys()) {
//                     //     const createMap = `Map<String, String> ${searchRule} = new HashMap<String, String>();`;
//                     //     LogicManagerUtil.appendWithSpace(logicData.level, ownCode, createMap, true);
//                     //     const map = searchRuleMap.get(`${searchRule}`);
//                     //     if (map) {
//                     //         for (const son of map.entries()) {
//                     //             const searchDef = `${searchRule}.put("${son[0]}", "${son[1]}");`;
//                     //             LogicManagerUtil.appendWithSpace(logicData.level, ownCode, searchDef, true);
//                     //         }
//                     //         const searchDef = `${searchRuleMapName}.put("${searchRule}", ${searchRule});`;
//                     //         LogicManagerUtil.appendWithSpace(logicData.level, ownCode, searchDef, true);
//                     //     }
//                     // }
//                     returnValue = `${upperModelCode}MasterRuleQuery`;
//                 }
//
//                 actionInParams.push(searchRuleMapName);
//                 const searchRuleParams = actionInParams.join(', ');
//                 const convertMethod = `${returnValue} ${searchRuleListName} = ${modelConvertName}.${ruleQueryList}(${searchRuleParams});`;
//                 LogicManagerUtil.appendWithSpace(logicData.level, ownCode, convertMethod, true);
//                 // 查询规则，拼凑
//                 actionInParams = [];
//                 actionInParams.push(searchRuleListName);
//             }
//
//             if (pageInputParams.length > 0) {
//                 actionInParams.push(pageQueryName);
//             }
//             // 调用函数的入参变量，例如：pageIndex, pageSize, query
//             const inputAssignName = actionInParams.join(', ');
//
//             // 根据设置的返回值变量，生成相应的方法调用代码
//             const returnVariable = logicData.variables.find(m => m.id === this.data.returnVarId);
//             if (returnVariable) {
//                 let returnRealType = this.getReturnType('VARIABLE', returnVariable, logicData);
//                 let returnVarName = LogicManagerUtil.getVarNameByParam('VARIABLE', returnVariable);
//                 // 分页查询接口特殊处理：返回值对象的特殊包装类处理：PageData<>，高级查询添加Advance前缀
//                 const isAdvance = LogicGenerateUtil.DEFAULT_ADVANCE.includes(logicData.apiType);
//                 if (isPaginatedApi) {
//                     // 如果为分页查询，为分页的包装类
//                     if (this.data.refObjType === 'ENTITY') {
//                         if (isAdvance) {
//                             returnRealType = `PageData<${returnRealType.replace('AdvancePageList', '')}>`;
//                         } else {
//                             returnRealType = `PageData<${returnRealType.replace('PageList', '')}>`;
//                         }
//                     } else {
//                         returnRealType = `PageData<${returnRealType}>`;
//                     }
//                 }
//                 // 解决根据不分页查询（list、findByIds）后端返回值类型不匹配问题
//                 const isArrayList = LogicGenerateUtil.DEFAULT_RETURN_TYPE.includes(logicData.apiType);
//                 if (isArrayList) {
//                     // 如果为分页查询，为分页的包装类
//                     returnRealType = `List<${returnRealType}>`;
//                     returnVarName = `${returnVarName + LogicGenerateUtil.PARAM_LIST_SUFFIX}`;
//                 }
//                 // 解决根据条件查询数量（listCount、deleteByParam）后端返回值类型不匹配问题
//                 const isLisCount = logicData.apiType === 'COUNT_SEARCH' ||
//                     logicData.apiType === 'DELETE_BY_PARAM' ||
//                     logicData.apiType === 'ADVANCE_COUNT_SEARCH';
//                 if (isLisCount) {
//                     returnRealType = `Long`;
//                 }
//
//                 // 有返回值：List<DepartmentPO> departmentPO = departmentService.pageList(pageIndex, pageSize, query);
//                 strCode = (`${returnRealType} ${returnVarName} = ${modelServiceName}.${modelMethod.name}(${inputAssignName});`);
//                 LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
//             } else {
//                 // 无返回值：departmentService.pageList(pageIndex, pageSize, query);
//                 strCode = (`${modelServiceName}.${modelMethod.name}(${inputAssignName});`);
//                 LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
//             }
//         }
//
//         // 执行下一个节点
//         let nextNodeCode = '';
//         if (this.nextLogicNode) {
//             nextNodeCode = await this.nextLogicNode.generateCode(logicData);
//             LogicManagerUtil.appendWithSpace(0, ownCode, nextNodeCode, false);
//         }
//         return ownCode.toString();
//     }
//
//     /**
//      * 获取返回值类型
//      */
//     private getReturnType<T extends LogicParamBase<T>>(paramType: string, paramBase: T, logicData: LogicGenerateData): string {
//         const isPaginatedApi = LogicGenerateUtil.DEFAULT_PAGE_TYPE.includes(logicData.apiType);
//         const isApprovalFlowApi = logicData.apiType === 'WORK_FLOW_APPROVAL';
//         const domainData = logicData.dataTypes.find(m => m.id === paramBase.dataDomainId);
//         if (domainData && domainData.id !== LogicManagerUtil.DATA_DOMAIN_OBJECT) {
//             return domainData.codeFieldType!;
//         }
//         const logicClassName = LogicManagerUtil.toUpperFirstCase(logicData.className);
//         const logicCode = LogicManagerUtil.toUpperFirstCase(logicData.code);
//         // eslint-disable-next-line no-case-declarations
//         let varSuffix = 'VO';
//         // eslint-disable-next-line no-case-declarations
//         let paramRealType = paramBase as LogicVariableVO;
//         // 处理分页包装类，去除包装类，获取实际的返回对象
//         if (isPaginatedApi && paramRealType.children.length > 0) {
//             const childType = paramRealType.children.find(m => m.dataDomainId === LogicManagerUtil.DATA_DOMAIN_OBJECT);
//             if (childType) {
//                 paramRealType = childType as LogicVariableVO;
//             }
//         }
//         if (paramRealType) {
//             const varParamType = paramRealType.refParamType ? paramRealType.refParamType : 'OUTPUT';
//             const varObjectType = paramRealType.refObjectType ? paramRealType.refObjectType : 'ENTITY';
//             const method = logicData.dataModelMethods.find(m => m.subType === logicData.apiType);
//             const methodCode = method ? LogicManagerUtil.toUpperFirstCase(method.name) : '';
//             varSuffix = LogicManagerUtil.getApiTypeSuffix(varParamType, logicData.apiType, true);
//             if (paramRealType.refObjectType) {
//                 // 处理引用对象为数据模型规则：数据模型--模型Code+后缀；主从模型--模型Code+Master+后缀
//                 const model = logicData.dataModels.find(m => m.id === paramRealType.refObjectId);
//                 const upperModelName = model ? LogicManagerUtil.toUpperFirstCase(model.name) : '';
//                 if (varObjectType === 'ENTITY') {
//                     // 分页查询接口特殊处理：去除出参包装类类型时，不能将Rows的类型包含进去
//                     if (isPaginatedApi && varParamType === 'OUTPUT') {
//                         return `${upperModelName + methodCode + varSuffix}`;
//                     }
//                     // 导入导出接口特殊处理：需要添加方法名称，用来区分类型不同调用对象
//                     // eslint-disable-next-line no-mixed-operators
//                     if (((logicData.apiType === LogicGenerateUtil.DEFAULT_EXPORT_TYPE || logicData.apiType === LogicGenerateUtil.DEFAULT_IMPORT_TYPE) && varParamType === 'INPUT') ||
//                         // eslint-disable-next-line no-mixed-operators
//                         (logicData.apiType === LogicGenerateUtil.DEFAULT_EXPORT_TYPE && varParamType === 'OUTPUT')) {
//                         return `${upperModelName + methodCode + varSuffix}`;
//                     }
//                     return `${upperModelName + varSuffix}`;
//                     // return mainAssign
//                     //   ? `${upperMainAssign + methodCode + upperModelName + varSuffix}`
//                     //   : `${upperModelName + methodCode + varSuffix}`;
//                 } else if (varObjectType === 'DTO') {
//                     // 分页查询接口特殊处理：去除出参包装类类型时，不能将Rows的类型包含进去
//                     if (isPaginatedApi && varParamType === 'OUTPUT') {
//                         return `${upperModelName + LogicGenerateUtil.DEFAULT_DTO_SUFFIX + methodCode + varSuffix}`;
//                     }
//
//                     return `${upperModelName + LogicGenerateUtil.DEFAULT_DTO_SUFFIX + methodCode + varSuffix}`;
//                 }
//
//                 // 处理引用对象为Sql模型规则：数据模型--模型Code+后缀；
//                 const sql = logicData.sqlModels.find(m => m.id === paramRealType.refObjectId);
//                 if (sql) {
//                     return sql.name + varSuffix;
//                 }
//             }
//
//             if (isApprovalFlowApi) {
//                 return 'ApprovalForm';
//             }
//         }
//
//         return logicClassName + logicCode + varSuffix;
//     }
//
//     /**
//      * 获取字段设置的查询规则
//      */
//     private getSearchRule(logicData: LogicGenerateData): Map<string, Map<string, string>> {
//         const varMap = new Map<string, Map<string, string>>();
//         this.getAllTreeNode(this.data.rows, varMap, logicData, '');
//         return varMap;
//     }
//
//     /**
//      * 根据属性Id，递归查找参数下的参数对象
//      * @param params 所有的参数列表
//      * @param result 转换后的Map
//      * @param logicData
//      * @param parentId 当前节点的方法执行的父节点
//      */
//     private getAllTreeNode(params: AssignRow[], result: Map<string, Map<string, string>>, logicData: LogicGenerateData, parentId: string) {
//         const varMap = new Map<string, string>();
//         let k = '';
//         for (const row of params) {
//             const rowDetail: AssignRowDetail = LogicGenerateUtil.getAssignDetail(this.logicType, row, logicData, undefined, 0, undefined);
//             // 是否表达式
//             if (rowDetail.searchRule) {
//                 varMap.set(LogicManagerUtil.toLowerFirstCase(rowDetail.varRawName), rowDetail.searchRule);
//             }
//             // 判断是否有子属性
//             if (row.children && row.children.length > 0) {
//                 const nowVar = rowDetail.varParam as LogicVariableVO;
//                 if (nowVar && nowVar.refObjectId) {
//                     // 有子属下表示是对象，获取当前对象对应的模型ID，当作父节点透传下去
//                     this.getAllTreeNode(row.children, result, logicData, nowVar.refObjectId);
//                 }
//             }
//             if (varMap.size > 0 && k === '') {
//                 k = this.getModelById(parentId, logicData);
//             }
//         }
//         if (varMap.size > 0) {
//             result.set(k, varMap);
//         }
//     }
//
//     /**
//      * 根据ID获取模型数据
//      *
//      * @param id
//      * @param logicData
//      */
//     private getModelById(id: string, logicData: LogicGenerateData): string {
//         const model = logicData.dataModels.find(a => a.id === id);
//         if (model && model.name) {
//             return model.name;
//         }
//         return '';
//     }
// }
//
// export class AssignLogicNode extends LogicNode<AssignLogicNodeData> {
//     /**
//      * 赋值组件生成代码
//      *    实例代码：
//      *    List<String> batchSave(SaveForm form) {
//      *      SavePO po = new SavePO();
//      *      po.setId(form.getId());
//      *      po.setName(form.getName());
//      *      result po;
//      *    }
//      */
//     public override async generateCode(logicData: LogicGenerateData): Promise<string> {
//         let strCode = '';
//         const ownCode = new StringBuilder();
//         strCode = (`// ${this.data.label}: 生成的代码-->`);
//         LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
//
//         const isIterator = LogicManagerUtil.isIterable(this.data.rows);
//         if (isIterator) {
//             LogicGenerateUtil.assignNestVarList(this.logicType, ownCode, this.data.rows, logicData, undefined, 2);
//         }
//
//         // 执行下一节点
//         let nextNodeCode = '';
//         if (this.nextLogicNode) {
//             nextNodeCode = await this.nextLogicNode.generateCode(logicData);
//             LogicManagerUtil.appendWithSpace(0, ownCode, nextNodeCode, false);
//         }
//         return ownCode.toString();
//     }
// }
//
// export class ConditionLogicNode extends LogicNode<ConditionNodeData> {
//     private static TrueLabelName = 'true';
//     private static FalseLabelName = 'false';
//
//     // 条件为true时的开始节点
//     trueStartLogicNode!: LogicNode;
//     // 条件为false时的开始节点
//     falseStartLogicNode!: LogicNode;
//     // 相交交点
//     intersectNode!: LogicNode;
//
//     public override initLogicFlow(currentNodeId: string, allData: LogicNodeData<ConditionNodeData>[], allNodes: LogicNode[], allEdges: LogicEdge[], subflowEndNodeId: string | undefined): void {
//         // 初始化基本数据
//         // console.log(this.type + '---开始---初始化逻辑流程节点：' + this.data.label);
//         const currentData = allData.find(m => m.id === currentNodeId);
//         if (currentData) {
//             this.data = currentData;
//         }
//
//         const trueLogicNode = this.getTrueStartNode(allNodes, allEdges);
//         if (!trueLogicNode) {
//             throw new Error(`找不到条件节点：${this.data.label}为【${ConditionLogicNode.TrueLabelName}】的连线`);
//         }
//         const falseLogicNode = this.getFalseStartNode(allNodes, allEdges);
//         if (!falseLogicNode) {
//             throw new Error(`找不到条件节点：${this.data.label}为【${ConditionLogicNode.TrueLabelName}】的连线`);
//         }
//
//         // 当“true条件分支“和”false的条件分支”的edge连线交汇后的节点，设置为条件节点的下一节点，即为if条件后的方法体；
//         const intersectNode = this.getIntersectNode(trueLogicNode, falseLogicNode, allNodes, allEdges, subflowEndNodeId);
//         if (!intersectNode) {
//             throw new Error(`找不到条件节点：${this.data.label}的为${ConditionLogicNode.TrueLabelName}和${ConditionLogicNode.FalseLabelName}相交节点`);
//         }
//         // console.log(this.type + '---初始化条件true：' + this.data.label);
//         // 将true连线中的所有节点从主流程中移除，并设置到子流程：trueLogicNode
//         // true的子流程
//         if (trueLogicNode.data.id !== intersectNode.data.id) {
//             trueLogicNode.initLogicFlow(trueLogicNode.data.id, allData, allNodes, allEdges, intersectNode.data.id);
//             trueLogicNode.preLogicNode = this;
//             this.trueStartLogicNode = trueLogicNode;
//         }
//
//         // console.log(this.type + '---初始化条件false：' + this.data.label);
//         // 将false连线中的所有节点从主流程中移除，并设置到子流程：falseLogicNode
//         // false的子流程
//         if (falseLogicNode.data.id !== intersectNode.data.id) {
//             falseLogicNode.initLogicFlow(falseLogicNode.data.id, allData, allNodes, allEdges, intersectNode.data.id);
//             falseLogicNode.preLogicNode = this;
//             this.falseStartLogicNode = falseLogicNode;
//         }
//
//         console.log(this.type + '---初始化条件相交节点：' + this.data.label);
//         // 设置条件节点的下一个节点，当相交为循环节点时，无需初始化下一节点
//         if (intersectNode.type !== 'EachLogicNode') {
//             intersectNode.initLogicFlow(intersectNode.data.id, allData, allNodes, allEdges, subflowEndNodeId);
//             intersectNode.preLogicNode = this;
//             this.nextLogicNode = intersectNode;
//         }
//
//         // 设置为相交节点为子流程的终点，备注：子流程结束标识，要先与true/false子流程设置
//         this.isSubFlowEnd = true;
//         this.intersectNode = intersectNode;
//         // console.log(this.type + '---结束--初始化逻辑流程节点：' + this.data.label);
//     }
//
//     // 获取条件组件中连线最终相交的节点
//     private getIntersectNode(trueLogicNode: LogicNode, falseLogicNode: LogicNode, allNodes: LogicNode[], allEdges: LogicEdge[], subflowEndNodeId: string | undefined): LogicNode | undefined {
//         // 获取true流程至结尾的链表数据
//         const trueNodeId = trueLogicNode.data.id;
//         const trueLinkedEdge = new LinkedList<string>();
//         trueLinkedEdge.push(trueNodeId);
//         this.getLinkedNodeId(trueLinkedEdge, trueNodeId, allEdges, subflowEndNodeId);
//
//         // 获取false流程至结尾的链表数据
//         const falseNodeId = falseLogicNode.data.id;
//         const falseLinkedEdge = new LinkedList<string>();
//         falseLinkedEdge.push(falseNodeId);
//         this.getLinkedNodeId(falseLinkedEdge, falseNodeId, allEdges, subflowEndNodeId);
//
//         // 获取相交节点Id
//         const trueHead = trueLinkedEdge.getHead();
//         const falseHead = falseLinkedEdge.getHead();
//         if (!trueHead || !falseHead) {
//             return undefined;
//         }
//         const intersectNodeId = this.getIntersectNodeId(trueHead, falseHead);
//         if (!intersectNodeId) {
//             throw new Error(`找不到条件节点：${this.data.label} 的相交节点`);
//         }
//         const intersectNode = allNodes.find(m => m.data.id === intersectNodeId);
//         if (!intersectNode) {
//             throw new Error(`找不到条件节点：${this.data.label} 的相交节点`);
//         }
//         return intersectNode;
//     }
//
//     private EachBodyLabelName = '循环体';
//     // 设置链表结构
//     private getLinkedNodeId(linkedNodeId: LinkedList<string>, sourceId: string, allEdges: LogicEdge[], subflowEndNodeId: string | undefined) {
//         // 判断链表的下一个节点，需要排除的下一个节点包括：下一个节点为条件的起始节点（sourceId）、循环节点的循环体（label=循环体）
//         const edge = allEdges.find(m => m.data.source === sourceId && m.data.label !== this.EachBodyLabelName);
//         if (edge && edge.data.target) {
//             linkedNodeId.push(edge.data.target);
//             if (subflowEndNodeId && sourceId === subflowEndNodeId) {
//                 return;
//             }
//             this.getLinkedNodeId(linkedNodeId, edge.data.target, allEdges, subflowEndNodeId);
//         }
//     }
//
//     // 两个链表的第一个公共节点
//     private getIntersectNodeId(pHead1: LinkedNode<string> | undefined, pHead2: LinkedNode<string> | undefined): string | undefined {
//         // 双指针算法(后续扩展：有无环)
//         // 两个链表有一个交点，那么a链表开头到节点的距离和b链表开头到节点的距离就是关键
//         // 虽然距离 a 不一定等于 b 但是，a+b== b+a
//         let a = pHead1;
//         let b = pHead2;
//
//         // 找到相同节点就结束
//         while (a?.data !== b?.data) {
//             a = a ? a.next : pHead2;// 走完自己，开始走另一个，这样在长度上就是相同的，逐个走完就行
//             b = b ? b.next : pHead1;
//         }
//         return a?.data;
//     }
//
//     // 获取条件为true的开始节点
//     private getTrueStartNode(allNodes: LogicNode[], allEdges: LogicEdge[]): LogicNode | undefined {
//         const edges = allEdges.filter(m => m.data.source === this.data.id);
//         const trueEdge = edges.find(m => m.data.label === ConditionLogicNode.TrueLabelName);
//         if (!trueEdge) {
//             return undefined;
//         }
//         const trueNodeId = trueEdge.data.target;
//         const trueNode = allNodes.find(m => m.data.id === trueNodeId);
//         if (!trueNode) {
//             return undefined;
//         }
//         return trueNode;
//     }
//
//     // 获取条件为false的开始节点
//     private getFalseStartNode(allNodes: LogicNode[], allEdges: LogicEdge[]): LogicNode | undefined {
//         const edges = allEdges.filter(m => m.data.source === this.data.id);
//         const falseEdge = edges.find(m => m.data.label === ConditionLogicNode.FalseLabelName);
//         if (!falseEdge) {
//             return undefined;
//         }
//         const falseNodeId = falseEdge.data.target;
//         const falseNode = allNodes.find(m => m.data.id === falseNodeId);
//         if (!falseNode) {
//             return undefined;
//         }
//         return falseNode;
//     }
//
//     public override async generateCode(logicData: LogicGenerateData): Promise<string> {
//         // 定义方法的所有变量，以便方法体使用
//         let strCode = '';
//         const ownCode = new StringBuilder();
//         strCode = (`// ${this.data.label}: 生成的代码-->`);
//         LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
//
//         // 获取条件
//         const condition = this.getConditionString(logicData);
//         if (!condition) {
//             throw new Error(`条件节点：${this.data.label}未设置判断值`);
//         }
//
//         // 条件为真时的代码块，如果和相交节点相同，无需生成代码，交由相交节点生成
//         let trueBodyCode = '';
//         logicData.level = logicData.level + 1;
//         if (this.trueStartLogicNode && this.trueStartLogicNode.data.id !== this.intersectNode.data.id) {
//             trueBodyCode = await this.trueStartLogicNode.generateCode(logicData);
//         }
//
//         // 条件为假时的代码块，如果和相交节点相同，无需生成代码，交由相交节点生成
//         let falseBodyCode = '';
//         if (this.falseStartLogicNode && this.falseStartLogicNode.data.id !== this.intersectNode.data.id) {
//             falseBodyCode = await this.falseStartLogicNode.generateCode(logicData);
//         }
//         logicData.level = logicData.level - 1;
//
//         // 条件后的相交节点生成的代码，向上查找是否有相同相交节点，如有，无需再次生成
//         let nextNodeCode = '';
//         const hasSome = this.hasSomePreIntersectNode(this.intersectNode.data.id, this.preLogicNode);
//         // console.log(this.data.label + '---向上查找是否有相同相交节点：' + hasSome);
//         if (this.nextLogicNode && !hasSome) {
//             nextNodeCode = await this.nextLogicNode.generateCode(logicData);
//         }
//
//         if (trueBodyCode !== '' && falseBodyCode !== '' && nextNodeCode !== '') {
//             LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `if (${condition}) {`, true);
//             LogicManagerUtil.appendWithSpace(0, ownCode, `${trueBodyCode}`, false);
//             LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `} else {`, true);
//             LogicManagerUtil.appendWithSpace(0, ownCode, `${falseBodyCode}`, false);
//             LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `}`, true);
//             LogicManagerUtil.appendWithSpace(0, ownCode, `${nextNodeCode}`, true);
//         } else if (trueBodyCode !== '' && falseBodyCode !== '') {
//             LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `if (${condition}) {`, true);
//             LogicManagerUtil.appendWithSpace(0, ownCode, `${trueBodyCode}`, false);
//             LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `} else {`, true);
//             LogicManagerUtil.appendWithSpace(0, ownCode, `${falseBodyCode}`, false);
//             LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `}`, true);
//         } else if (trueBodyCode !== '' && nextNodeCode !== '') {
//             LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `if (${condition}) {`, true);
//             LogicManagerUtil.appendWithSpace(0, ownCode, `${trueBodyCode}`, false);
//             LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `}`, true);
//             LogicManagerUtil.appendWithSpace(0, ownCode, `${nextNodeCode}`, true);
//         } else if (falseBodyCode !== '' && nextNodeCode !== '') {
//             LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `if (!${condition}) {`, true);
//             LogicManagerUtil.appendWithSpace(0, ownCode, `${falseBodyCode}`, false);
//             LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `}`, true);
//             LogicManagerUtil.appendWithSpace(0, ownCode, `${nextNodeCode}`, true);
//         } else if (trueBodyCode !== '') {
//             LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `if (${condition}) {`, true);
//             LogicManagerUtil.appendWithSpace(0, ownCode, `${trueBodyCode}`, false);
//             LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `}`, true);
//         } else if (falseBodyCode !== '') {
//             LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `if (!${condition}) {`, true);
//             LogicManagerUtil.appendWithSpace(0, ownCode, `${falseBodyCode}`, false);
//             LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `}`, true);
//         }
//
//         // LogicGenerateUtil.appendWithSpace(0, ownCode, strCode, false);
//         return ownCode.toString();
//     }
//
//     // 自下而上递归查找节点，判断是否已有的相交节点
//     private hasSomePreIntersectNode(id: string, preNode: LogicNode | undefined): boolean {
//         if (!preNode) {
//             return false;
//         }
//         if (preNode.type === 'ConditionLogicNode') {
//             const conditionNode = preNode as ConditionLogicNode;
//             return conditionNode.intersectNode.data.id === id;
//         }
//
//         return this.hasSomePreIntersectNode(id, preNode.preLogicNode);
//     }
//
//     // 获取条件设置
//     private getConditionString(logicData: LogicGenerateData): string {
//         // 获取条件
//         let condition = '';
//         if (this.data.assignType === 'Static') {
//             condition = this.data.staticValue;
//         } else if (this.data.assignType === 'Dynamic') {
//             const dynamicParam = LogicGenerateUtil.getParamById(this.data.dynamicType, this.data.dynamicFieldId, logicData);
//             if (dynamicParam) {
//                 condition = dynamicParam.name;
//             }
//         } else {
//             condition = this.data.expression;
//         }
//         return condition;
//     }
// }
//
// export class EachLogicNode extends LogicNode<EachNodeData> {
//     private static EachBodyLabelName = '循环体';
//
//     // 条件为true时的开始节点
//     eachStartLogicNode!: LogicNode;
//
//     public override initLogicFlow(currentNodeId: string, allData: LogicNodeData<EachNodeData>[], allNodes: LogicNode[], allEdges: LogicEdge[], subflowEndNodeId: string | undefined): void {
//         // 初始化基本数据
//         console.log(this.type + '---循环---初始化逻辑流程节点：' + this.data.label);
//         const currentData = allData.find(m => m.id === currentNodeId);
//         if (currentData) {
//             this.data = currentData;
//         }
//
//         // 循环节点有两个出口，一个是Each的循环体开始节点，一个是下一节点
//         const edges = allEdges.filter(m => m.data.source === this.data.id);
//         if (edges) {
//             // Each的循环体开始节点
//             const eachBodyEdge = edges.find(m => m.data.label === EachLogicNode.EachBodyLabelName);
//             if (eachBodyEdge) {
//                 const nextNodeId = eachBodyEdge.data.target;
//                 const nextNode = allNodes.find(m => m.data.id === nextNodeId);
//                 if (nextNode) {
//                     // 循环体的子流程，并传入结束节点为：each节点Id
//                     nextNode.initLogicFlow(nextNode.data.id, allData, allNodes, allEdges, eachBodyEdge.data.source);
//                     this.eachStartLogicNode = nextNode;
//                     this.eachStartLogicNode.preLogicNode = this;
//                 }
//             }
//
//             // 下一节点
//             const nextEdge = edges.find(m => m.data.label !== EachLogicNode.EachBodyLabelName);
//             if (nextEdge) {
//                 const nextNodeId = nextEdge.data.target;
//                 const nextNode = allNodes.find(m => m.data.id === nextNodeId);
//                 if (nextNode) {
//                     // 如果节点为和终结点相同，无需再初始化
//                     if (nextNode.data.id === subflowEndNodeId) {
//                         return;
//                     }
//
//                     // 设置开始节点的下一个节点
//                     nextNode.initLogicFlow(nextNode.data.id, allData, allNodes, allEdges, undefined);
//                     nextNode.preLogicNode = this;
//                     this.nextLogicNode = nextNode;
//                 }
//             }
//         }
//     }
//
//     /**
//      * 逻辑节点生成代码
//      */
//     public override async generateCode(logicData: LogicGenerateData): Promise<string> {
//         // 定义方法的所有变量，以便方法体使用
//         let strCode = '';
//         const ownCode = new StringBuilder();
//         strCode = (`// ${this.data.label}: 生成的代码-->`);
//         LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
//
//         let eachVarName = '';
//         let eachVarValue = '';
//         switch (this.data.assignType) {
//             case 'Dynamic':
//                 eachVarName = LogicGenerateUtil.getVarNameById(this.data.dynamicType, this.data.dynamicFieldId, logicData);
//                 break;
//             case 'Static':
//                 eachVarName = this.data.staticValue;
//                 break;
//             case 'Expression':
//                 eachVarName = this.data.expression;
//                 eachVarValue = `${this.data.expression}.get(i)`;
//                 break;
//         }
//
//         if (!eachVarName) {
//             throw new Error(`循环节点：${this.data.label}未设置循环对象`);
//         }
//
//         const itemPath = this.data.refParamPath.split('/');
//         if (itemPath.length < 2 || itemPath.length > 3) {
//             throw new Error(`循环节点：${this.data.label}不支持选中的循环对象的层级，仅支持两级内的列表对象。`);
//         }
//
//         if (this.data.startIndex && this.data.endIndex) {
//             strCode = `for (int i = ${this.data.startIndex}; i < ${this.data.endIndex}; i++) {`;
//         } else if (this.data.startIndex) {
//             strCode = `for (int i = ${this.data.startIndex}; i < ${eachVarName}.size(); i++) {`;
//         } else if (this.data.endIndex) {
//             strCode = `for (int i = 0; i < ${this.data.endIndex}; i++) {`;
//         } else {
//             strCode = `for (int i = 0; i < ${eachVarName}.size(); i++) {`;
//         }
//         LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
//         logicData.level = logicData.level + 1;
//
//         // 使用表达式中的设置，生成循环体使用的当前变量的定义，例如：DepartmentQuery current_item = inInObject.getInObjectList().get(i);
//         const variableId = this.data.refVariableId;
//         const varType = this.getVariableTypeNameByPath(itemPath, logicData);
//         const varName = LogicGenerateUtil.getVarNameById('VARIABLE', variableId, logicData);
//         strCode = `${varType} ${varName} = ${eachVarValue};`;
//         LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
//
//         // 获取Each方法体
//         if (this.eachStartLogicNode) {
//             strCode = await this.eachStartLogicNode.generateCode(logicData);
//             LogicManagerUtil.appendWithSpace(0, ownCode, strCode, true);
//         }
//         logicData.level = logicData.level - 1;
//         LogicManagerUtil.appendWithSpace(logicData.level, ownCode, '}', true);
//
//         // 执行下一节点
//         if (this.nextLogicNode) {
//             strCode = await this.nextLogicNode.generateCode(logicData);
//             LogicManagerUtil.appendWithSpace(0, ownCode, strCode, true);
//         }
//
//         return ownCode.toString();
//     }
//
//     /**
//      * 根据选中循环列表对象的路径（inputRoot/xxxxxxx(主对象Id)/yyyyyy（属性Id））获取变量的类型
//      */
//     private getVariableTypeNameByPath(itemPath: string[], logicData: LogicGenerateData): string {
//         let itemParamId = '';
//         let itemMainParamId = '';
//         if (itemPath.length >= 3) {
//             // 选中为二级列表对象，例如： inInObject.getInObjectList()，路径：inputRoot/xxxxxxx(主对象Id)/yyyyyy（属性Id）
//             itemMainParamId = itemPath[1];
//             itemParamId = itemPath[2];
//         } else if (itemPath.length === 2) {
//             // 选中为一级列表对象，例如：inInObjectList，路径： inputRoot/xxxxxxx(对象Id)
//             itemParamId = itemPath[1];
//         }
//
//         const itemType = itemPath[0] === 'inputRoot'
//             ? 'INPUT'
//             : itemPath[0] === 'outputRoot'
//                 ? 'OUTPUT'
//                 : 'VARIABLE';
//         let mainAssign = '';
//         if (itemMainParamId) {
//             const mainParam = LogicGenerateUtil.getParamById(itemType, itemMainParamId, logicData);
//             if (mainParam) {
//                 mainAssign = LogicGenerateUtil.getParamDataType('BACKEND', itemType, mainParam, logicData, undefined);
//             }
//         }
//         const param = LogicGenerateUtil.getParamById(itemType, itemParamId, logicData);
//         if (param) {
//             return LogicGenerateUtil.getParamDataType('BACKEND', itemType, param, logicData, mainAssign);
//         }
//
//         return '';
//     }
// }
//
// export class EndLogicNode extends LogicNode<EndNodeData> {
//     /**
//      * 逻辑节点生成代码
//      */
//     public override async generateCode(logicData: LogicGenerateData): Promise<string> {
//         // 定义方法的所有变量，以便方法体使用
//         let strCode = '';
//         const ownCode = new StringBuilder();
//         strCode = (`// ${this.data.label}: 生成的代码-->`);
//         LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
//
//         // 获取返回值的变量名称
//         const returnObj = logicData.outputParams.find(m => m.name !== 'message' && m.name !== 'statusCode');
//         if (returnObj) {
//             const resultVarName = LogicGenerateUtil.getVarNameById('OUTPUT', returnObj.id, logicData);
//             if (returnObj.isArray) {
//                 strCode = (`return ${resultVarName + LogicGenerateUtil.PARAM_LIST_SUFFIX};`);
//                 LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, false);
//             } else {
//                 strCode = (`return ${resultVarName};`);
//                 LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, false);
//             }
//         }
//
//         return ownCode.toString();
//     }
// }
//
// export class FuncLogicNode extends LogicNode<FuncNodeData> {
//     /**
//      * 调用逻辑组件生成代码
//      *    实例代码：
//      *    List<TestVO> logicFindById(String id) {
//      *      TestVO vo = new TestVO();
//      *      TestPO varPO = model.findById(id);
//      *      vo.setId(varPO.getId());
//      *      vo.setName(varPO.getName());
//      *      result vo;
//      *    }
//      */
//     public override async generateCode(logicData: LogicGenerateData): Promise<string> {
//         //const getRefLogic = await this.logicManager.getLogic(this.data.refFunId);
//         const getRefLogic = logicData.logics.find(m => m.id === this.data.refFunId);
//         let strCode = '';
//         const ownCode = new StringBuilder();
//         strCode = `// ${this.data.label}: 生成的代码-->`;
//         LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
//         const isIterator = LogicManagerUtil.isIterable(this.data.rows);
//         if (isIterator) {
//             // 根据入参映射，生成调用方法所需的所有参数的定义及其赋值：VarType varName = assignValue
//             const actionInParams = []; // 所有的入参参数列表
//             const executeParams = []; // 需要赋值的入参参数（对象或对象列表）
//             for (const inputParam of this.data.rows) {
//                 if (!inputParam.varIsArray && !inputParam.varIsObject) {
//                     // 不生成入参映射代码，直接赋值
//                     const assignParam = LogicGenerateUtil.getAssignDetail(this.logicType, inputParam, logicData, undefined, 0);
//                     let assignValue = `${assignParam.assignName}`;
//                     if (assignParam.mainAssignParam) {
//                         const assignVarRawName = LogicGenerateUtil.getVarRawName(assignParam.assignRawName);
//                         assignValue = `${assignParam.mainAssignName}.get${assignVarRawName}()`;
//                     }
//                     actionInParams.push(assignValue);
//                 } else {
//                     // 对对象、列表、列表对象的赋值处理
//                     let varName = LogicGenerateUtil.getVarNameById(inputParam.varType, inputParam.varFieldId, logicData);
//                     if (inputParam.varIsArray) {
//                         varName = `${varName + LogicGenerateUtil.PARAM_LIST_SUFFIX}`;
//                     }
//                     actionInParams.push(varName);
//
//                     // 需要赋值的参数
//                     executeParams.push(inputParam);
//                 }
//             }
//             logicData.code = getRefLogic.code;
//             logicData.className = getRefLogic.className;
//             if (getRefLogic.apiType != null) {
//                 logicData.apiType = getRefLogic.apiType;
//             }
//             // 入参对象的赋值
//             LogicGenerateUtil.assignNestVarList(this.logicType, ownCode, executeParams, logicData, undefined, 2, '', undefined);
//             // 调用方法
//             let modelServiceName = LogicManagerUtil.toLowerFirstCase(`${getRefLogic.className}Service`);
//             const upperModelCode = LogicManagerUtil.toLowerFirstCase(`${getRefLogic.className}`);
//             if (this.data.refObjType === 'ENTITY') {
//                 modelServiceName = `${upperModelCode}LogicService`;
//             } else if (this.data.refObjType === 'DTO') {
//                 modelServiceName = `${upperModelCode}MasterService`;
//             }
//             const inputAssignName = actionInParams.join(', ');
//
//             // 根据设置的返回值变量，生成相应的方法调用代码
//             const returnVariable = logicData.variables.find(m => m.id === this.data.returnVarId);
//             if (returnVariable) {
//                 let returnRealType = LogicGenerateUtil.getParamDataType(this.logicType, 'OUTPUT', returnVariable, logicData, undefined);
//                 let returnVarName = LogicGenerateUtil.getVarNameById('VARIABLE', returnVariable.id, logicData);
//                 const isPaginatedApi = LogicGenerateUtil.DEFAULT_PAGE_TYPE.includes(logicData.apiType);
//                 // 高级查询
//                 const isAdvance = LogicGenerateUtil.DEFAULT_ADVANCE.includes(logicData.apiType);
//                 // 分页查询接口特殊处理：返回值对象的特殊包装类处理：PageData<>
//                 if (isPaginatedApi) {
//                     // 如果为分页查询，为分页的包装类
//                     if (this.data.refObjType === 'ENTITY') {
//                         if (isAdvance) {
//                             returnRealType = `PageData<${returnRealType.replace('AdvancePageList', '')}>`;
//                         } else {
//                             returnRealType = `PageData<${returnRealType.replace('PageList', '')}>`;
//                         }
//                     } else {
//                         returnRealType = `PageData<${returnRealType}>`;
//                     }
//                 }
//                 // 解决根据不分页查询（list、findByIds）后端返回值类型不匹配问题
//                 const isArrayList = logicData.apiType === 'FINDALL' || logicData.apiType === 'BATCH_FINDONE' || logicData.apiType === 'BATCH_CREATE' || logicData.apiType === 'EXPORT';
//                 if (isArrayList) {
//                     // 如果为分页查询，为分页的包装类
//                     returnRealType = `List<${returnRealType}>`;
//                     returnVarName = `${returnVarName + LogicGenerateUtil.PARAM_LIST_SUFFIX}`;
//                 }
//                 // 解决根据条件查询数量（listCount、deleteByParam）后端返回值类型不匹配问题
//                 const isLisCount = logicData.apiType === 'COUNT_SEARCH' || logicData.apiType === 'DELETE_BY_PARAM';
//                 if (isLisCount) {
//                     returnRealType = `Long`;
//                 }
//
//                 // 有返回值：List<DepartmentPO> departmentPO = departmentService.pageList(pageIndex, pageSize, query);
//                 strCode = (`${returnRealType} ${returnVarName} = ${modelServiceName}.${getRefLogic.code}(${inputAssignName});`);
//                 LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
//             } else {
//                 // 无返回值：departmentService.pageList(pageIndex, pageSize, query);
//                 strCode = (`${modelServiceName}.${getRefLogic.code}(${inputAssignName});`);
//                 LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
//             }
//         }
//
//         // 执行下一个节点
//         let nextNodeCode = '';
//         if (this.nextLogicNode) {
//             nextNodeCode = await this.nextLogicNode.generateCode(logicData);
//             LogicManagerUtil.appendWithSpace(0, ownCode, nextNodeCode, false);
//         }
//         return ownCode.toString();
//     }
// }
//
// export class SqlLogicNode extends LogicNode<SqlNodeData> {
//     /**
//      * 逻辑节点生成代码
//      */
//     public override async generateCode(logicData: LogicGenerateData): Promise<string> {
//         // 定义方法的所有变量，以便方法体使用
//         let strCode = '';
//         const ownCode = new StringBuilder();
//         strCode = (`// ${this.data.label}: 生成的代码-->`);
//         LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
//
//         // 入参变量的定义
//         const upperClassName = LogicManagerUtil.toUpperFirstCase(logicData.className);
//         const varObjectType = upperClassName + LogicManagerUtil.toUpperFirstCase(this.data.name);
//         const varName = LogicManagerUtil.toLowerFirstCase(this.data.name);
//         const serviceName = LogicManagerUtil.toLowerFirstCase(`${upperClassName}SqlMapper`);
//         const inUpperParamType = `${varObjectType}Query`;
//         const inLowerParamName = `${varName}SqlQuery`;
//         strCode = (`${inUpperParamType} ${inLowerParamName} = new ${inUpperParamType}();`);
//         LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
//
//         // 入参处理
//         const isInIterator = LogicManagerUtil.isIterable(this.data.inputParams);
//         if (isInIterator) {
//             // 入参映射：xxxQuery.setYYY(expression);
//             for (const inputParam of this.data.inputParams) {
//                 const sqlParam = LogicGenerateUtil.getParamById<LogicSqlParamVO>(inputParam.varType, inputParam.varFieldId, logicData);
//                 const varFieldName = sqlParam?.name;
//                 const upperVarName = varFieldName ? LogicManagerUtil.toUpperFirstCase(varFieldName) : '';
//                 const assignValue = LogicGenerateUtil.getAssignValue(inputParam, logicData);
//                 strCode = (`${inLowerParamName}.set${upperVarName}(${assignValue});`);
//                 LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
//             }
//         }
//
//         // 出参处理
//         let returnRealType = '';
//         const isOutIterator = LogicManagerUtil.isIterable(this.data.outputParams);
//         if (isOutIterator) {
//             if (logicData.apiType === 'SEARCH') {
//                 // 如果为分页查询，为分页的包装类
//                 returnRealType = LogicManagerUtil.toUpperFirstCase(`PageData<${varObjectType}PageListDO>`);
//             } else if (logicData.apiType === 'FINDONE_BY_PARAM') {
//                 // 如果为单条查询，为列表类型
//                 returnRealType = LogicManagerUtil.toUpperFirstCase(`${varObjectType}DO`);
//             } else {
//                 returnRealType = LogicManagerUtil.toUpperFirstCase(`List<${varObjectType}DO>`);
//             }
//         }
//
//         // 调用SqlMapper的方法：XxxSqlDO xxxSqlDO = logicCodeMapper.xxx(xxxSqlQuery); 其中xxx为Sql模型编码
//         strCode = (`${returnRealType} ${varName}SqlDO = ${serviceName}.${varName}(${inLowerParamName});`);
//         LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
//
//         let nextNodeCode = '';
//         if (this.nextLogicNode) {
//             nextNodeCode = await this.nextLogicNode.generateCode(logicData);
//             LogicManagerUtil.appendWithSpace(0, ownCode, nextNodeCode, false);
//         }
//         return ownCode.toString();
//     }
// }
//
// export class StartLogicNode extends LogicNode<StartNodeData> {
//     /**
//      * 逻辑节点生成代码
//      */
//     public override async generateCode(logicData: LogicGenerateData): Promise<string> {
//         // 定义方法的所有变量，以便方法体使用
//         let strCode = '';
//         const ownCode = new StringBuilder();
//         strCode = (`// ${this.data.label}: 生成的代码-->`);
//         LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
//         // 生成所有的中间变量定义
//         // logicData.variables.forEach(m => {
//         //   const varCode = LogicGenerateUtil.getLogicParamDefinition(this.logicType, 'VARIABLE', m, logicData);
//         //   ownCode.append(`// 变量定义：${m.displayName}` + LogicGenerateUtil.BREAK_LINE);
//         //   ownCode.append(varCode + LogicGenerateUtil.BREAK_LINE);
//         // });
//
//         // 生成所有的出参定义（只生成基础类型）
//         const outParams = logicData.outputParams;
//         outParams.forEach(outParam => {
//             const varCode = this.getOutputParamDefinition(this.logicType, 'OUTPUT', outParam, logicData);
//             LogicManagerUtil.appendWithSpace(logicData.level, ownCode, varCode, true);
//         });
//
//         let nextNodeCode = '';
//         if (this.nextLogicNode) {
//             nextNodeCode = await this.nextLogicNode.generateCode(logicData);
//             LogicManagerUtil.appendWithSpace(0, ownCode, nextNodeCode, false);
//         }
//         return ownCode.toString();
//     }
//
//     /**
//      * 根据前后端的不同，生成对象定义数据
//      * 1.  如果传入主对象：variableVO
//      *    生成规则：mainVar.setXXX(mainAssign.getYYY())，XXX表示变量子对象的属性、YYY表示赋值子对象的属性
//      * 2.  如果不传入主对象：logicData
//      *    生成规则：mainVar = mainAssign
//      * @param logicType  逻辑类型：BACKEND、FRONTEND
//      * @param paramType  变量类型：INPUT、OUTPUT、VARIABLE
//      * @param param 参数对象
//      * @param logicData 逻辑定义数据，包括：出入参、变量、Sql模型等数据
//      */
//     getOutputParamDefinition(logicType: string, paramType: string, param: LogicOutputParamVO, logicData: LogicGenerateData): string {
//         let varCode = '';
//         // const param = LogicGenerateUtil.getParamById(paramType, paramId, logicData);
//         if (!param) {
//             return '';
//         }
//         // const varName = LogicGenerateUtil.getVarNameById(paramType, paramId, logicData);
//         const varName = LogicManagerUtil.getVarNameByParam(paramType, param);
//         let varRealType = LogicGenerateUtil.getParamDataType(logicType, paramType, param, logicData, undefined);
//         if (param.isArray && param.dataDomainId === LogicManagerUtil.DATA_DOMAIN_OBJECT) {
//             varCode = `List<${varRealType}> ${varName}es = new ArrayList<>();`;
//         } else if (param.isArray) {
//             varCode = `List<${varRealType}> ${varName}es = new ArrayList<>();`;
//         } else if (param.dataDomainId === LogicManagerUtil.DATA_DOMAIN_OBJECT) {
//             // 分页查询接口特殊处理：返回值对象的特殊包装类处理：PageData<>
//             const isPaginatedApi = LogicGenerateUtil.DEFAULT_PAGE_TYPE.includes(logicData.apiType);
//             if (isPaginatedApi && paramType === 'OUTPUT') {
//                 // 如果为分页查询，为分页的包装类
//                 varRealType = `PageData<${varRealType}>`;
//             }
//             varCode = `${varRealType} ${varName} = new ${varRealType}();`;
//         } else {
//             varCode = `${varRealType} ${varName} = null;`;
//         }
//         return varCode;
//     }
// }
//
//
// /**
//  * 生成代码所需的数据
//  */
// export class LogicGenerateData {
//     code!: string;
//     name!: string;
//     className!: string;
//     mainType?: string; // 数据-逻辑类型：LogicMainType：FRONTEND：前端、BACKEND：后端
//     subType?: string; // 数据-逻辑类型：LogicSubType：CUSTOM: 自定义逻辑、MODEL: 模型导入、SWAGGER: Swagger导入、Reference：引用逻辑
//     apiType: string = 'NONE'; // 数据-api类型：LogicApiType：SEARCH、FINDONE、CREATE、UPDATE
//     level: number = 2; // 代码缩进层级
//     logics: LogicGetByIdVO[] = [];
//     inputParams: LogicInputParamVO[] = []; // 数据-入参列表
//     outputParams: LogicOutputParamVO[] = []; // 数据-出参列表
//     variables: LogicVariableVO[] = []; // 数据-变量列表
//     sqlModels: LogicSqlVO[] = []; // 数据-Sql模型列表
//     dataTypes!: DataDomainListVO[]; // 数据-数据类型列表
//     sysFunctions!: LogicSystemVO[]; // 数据-系统函数列表
//     dataModels!: DataModelVO[]; // 数据-数据模型列表
//     dataModelMethods!: LogicSystemVO[]; // 数据-数据模型列表
// }
//
// export class LogicGenerateUtil {
//     /**
//      *  列表对象默认的后缀：xxx + ‘es’
//      */
//     public static PARAM_LIST_SUFFIX = 'es';
//     /**
//      * 默认的缩进字符串倍数
//      */
//     public static DEFAULT_TIMES_SPACE = 2;
//
//     /**
//      * 分页查询接口的模型类型：SEARCH
//      */
//     public static DEFAULT_PAGE_TYPE = ['SEARCH', 'ADVANCE_SEARCH'];
//
//     /**
//      *  高级查询
//      */
//     public static DEFAULT_ADVANCE = ['ADVANCE_SEARCH', 'ADVANCE_FINDONE_BY_PARAM', 'ADVANCE_FINDALL', 'ADVANCE_COUNT_SEARCH'];
//     /**
//      *  使用查询规则的Api类型
//      */
//     public static DEFAULT_SEARCH_RULE = ['SEARCH', 'FINDALL', 'FINDONE_BY_PARAM', 'COUNT_SEARCH'];
//     /**
//      *  使用查询规则的Api类型
//      */
//     public static DEFAULT_RETURN_TYPE = ['FINDALL', 'ADVANCE_FINDALL', 'BATCH_FINDONE', 'BATCH_CREATE', 'EXPORT'];
//
//     public static ADVANCE = 'Advance';
//
//     public static DEFAULT_EXPORT_TYPE = 'EXPORT';
//     public static DEFAULT_IMPORT_TYPE = 'IMPORT';
//     /**
//      * 分页查询接口的默认方法后缀名称：pagelistMetood
//      */
//     public static DEFAULT_PAGE_METHOD = 'pagelistMetood';
//     /**
//      * DTO对象的后缀：Master
//      */
//     public static DEFAULT_DTO_SUFFIX = 'Master';
//
//     /**
//      * 需要排除的字段类型：引用关系-REF、选项列表(多选)、选项列表(单选)
//      */
//     public static DATA_DOMAIN_EXCEPTS = ['SELECT MULTIPLE', 'SELECT_SINGLE'];
//
//     /**
//      * 针对列表对象进行赋值时，当前循环对象变量名的前缀：current_，避免与出入参、其他变量重复
//      */
//     public static DEFAULT_EACH_PARAM_PREFIX = 'current_';
//
//     /**
//      根据参数类型及变量引用对象Id，获取参数的定义
//      @param paramType 参数类型：INPUT、OUTPUT、VARIABLE、SQL、MODEL
//      @param paramId 参数Id
//      @param logicData 逻辑定义数据，包括：出入参、变量、Sql模型等数据
//      @return LogicParamBase 参数的定义
//      */
//     public static getParamById<T extends LogicParamBase<T>>(paramType: string, paramId: string, logicData: LogicGenerateData): T | undefined {
//         const varMap = new Map();
//         switch (paramType) {
//             case 'INPUT':
//                 this.getAllTreeNode(logicData.inputParams, varMap);
//                 break;
//             case 'OUTPUT':
//                 this.getAllTreeNode(logicData.outputParams, varMap);
//                 break;
//             case 'VARIABLE':
//                 this.getAllTreeNode(logicData.variables, varMap);
//                 break;
//             case 'MODEL':
//                 this.getAllTreeNode(logicData.dataModels, varMap);
//                 break;
//             case 'SQL':
//                 for (const sqlModel of logicData.sqlModels) {
//                     sqlModel.inputParams.forEach(m => varMap.set(m.id, m));
//                     sqlModel.outputParams.forEach(m => varMap.set(m.id, m));
//                 }
//                 break;
//         }
//         return varMap.get(paramId);
//     }
//
//     /**
//      * 根据属性Id，递归查找参数下的参数对象
//      * @param params 所有的参数列表
//      * @param result 转换后的Map
//      */
//     private static getAllTreeNode<T extends LogicParamBase<T>>(params: T[], result: Map<string, T>) {
//         for (const param of params) {
//             result.set(param.id, param);
//             if (param.children && param.children.length > 0) {
//                 this.getAllTreeNode(param.children, result);
//             }
//         }
//     }
//
//     /**
//      * 获取参数的数据类型
//      * @param logicType  逻辑类型：BACKEND、FRONTEND
//      * @param paramType  变量类型：INPUT、OUTPUT、VARIABLE
//      * @param paramBase 参数对象
//      * @param logicData 逻辑定义数据，包括：出入参、变量、Sql模型等数据
//      * @param mainAssign 上一级的递归对象，用例生成：mainVar.setXXX所用；
//      */
//     public static getParamDataType<T extends LogicParamBase<T>>(logicType: string, paramType: string, paramBase: T, logicData: LogicGenerateData, mainAssign: string | undefined): string {
//         if (logicType === 'BACKEND') {
//             const isPaginatedApi = this.DEFAULT_PAGE_TYPE.includes(logicData.apiType);
//             const isApprovalFlowApi = logicData.apiType === 'WORK_FLOW_APPROVAL';
//             const domainData = logicData.dataTypes.find(m => m.id === paramBase.dataDomainId);
//             if (domainData) {
//                 if (domainData.id === LogicManagerUtil.DATA_DOMAIN_OBJECT) {
//                     const logicClassName = LogicManagerUtil.toUpperFirstCase(logicData.className);
//                     const logicCode = LogicManagerUtil.toUpperFirstCase(logicData.code);
//                     const subParamName = mainAssign ? LogicManagerUtil.toUpperFirstCase(paramBase.name) : '';
//                     const upperMainAssign = mainAssign ? LogicManagerUtil.toUpperFirstCase(mainAssign) : '';
//                     switch (paramType) {
//                         case 'INPUT':
//                             // eslint-disable-next-line no-case-declarations
//                             const inSuffix = LogicManagerUtil.getApiTypeSuffix(paramType, logicData.apiType, false);
//                             // eslint-disable-next-line no-case-declarations
//                             return mainAssign
//                                 ? `${logicClassName + logicCode + inSuffix}.${logicClassName + logicCode + subParamName + inSuffix}`
//                                 : `${logicClassName + logicCode + subParamName + inSuffix}`;
//                         case 'OUTPUT':
//                             // eslint-disable-next-line no-case-declarations
//                             const outSuffix = LogicManagerUtil.getApiTypeSuffix(paramType, logicData.apiType, false);
//                             paramBase.name = this.getVarRawName(paramBase.name);
//                             // 分页查询接口特殊处理：去除出参包装类类型时，不能将Rows的类型包含进去
//                             if (isPaginatedApi) {
//                                 const main = logicClassName + logicCode + outSuffix;
//                                 const submain = logicClassName + logicCode + upperMainAssign + subParamName + outSuffix;
//                                 return (mainAssign === 'data' && subParamName === 'Rows') || (paramBase.name === 'data') ||
//                                 main === submain
//                                     ? `${logicClassName + logicCode + outSuffix}`
//                                     : `${logicClassName + logicCode + outSuffix}.${logicClassName + logicCode + upperMainAssign + subParamName + outSuffix}`;
//                             }
//
//                             return mainAssign
//                                 ? `${logicClassName + logicCode + outSuffix}.${logicClassName + logicCode + subParamName + outSuffix}`
//                                 : `${logicClassName + logicCode + subParamName + outSuffix}`;
//                         case 'VARIABLE':
//                             // eslint-disable-next-line no-case-declarations
//                             let varSuffix = 'VO';
//                             // eslint-disable-next-line no-case-declarations
//                             const paramRealType = paramBase as LogicVariableVO;
//                             // 处理分页包装类，去除包装类，获取实际的返回对象
//                             if (isPaginatedApi && paramRealType.children.length > 0) {
//                                 const childType = paramRealType.children.find(m => m.dataDomainId === LogicManagerUtil.DATA_DOMAIN_OBJECT);
//                                 if (childType) {
//                                     // paramRealType = childType as LogicVariableVO;
//                                 }
//                             }
//                             if (paramRealType) {
//                                 const varParamType = paramRealType.refParamType ? paramRealType.refParamType : 'OUTPUT';
//                                 const varObjectType = paramRealType.refObjectType ? paramRealType.refObjectType : 'ENTITY';
//                                 const method = logicData.dataModelMethods.find(m => m.subType === logicData.apiType);
//                                 const methodCode = method ? LogicManagerUtil.toUpperFirstCase(method.name) : '';
//                                 varSuffix = LogicManagerUtil.getApiTypeSuffix(varParamType, logicData.apiType, true);
//                                 if (paramRealType.refObjectType) {
//                                     // 处理引用对象为数据模型规则：数据模型--模型Code+后缀；主从模型--模型Code+Master+后缀
//                                     const model = logicData.dataModels.find(m => m.id === paramRealType.refObjectId);
//                                     const upperModelName = model ? LogicManagerUtil.toUpperFirstCase(model.name) : '';
//                                     if (varObjectType === 'ENTITY') {
//                                         // 分页查询接口特殊处理：去除出参包装类类型时，不能将Rows的类型包含进去
//                                         if (isPaginatedApi && varParamType === 'OUTPUT') {
//                                             return mainAssign === this.DEFAULT_PAGE_METHOD || upperMainAssign === upperModelName + varSuffix
//                                                 ? `${upperModelName + varSuffix}`
//                                                 : `${upperMainAssign + upperModelName + varSuffix}`;
//                                             // return mainAssign === this.DEFAULT_PAGE_METHOD
//                                             //   ? `${upperModelName + methodCode + varSuffix}`
//                                             //   : `${upperMainAssign + methodCode + upperModelName + varSuffix}`;
//                                         }
//                                         // 导入导出接口特殊处理：需要添加方法名称，用来区分类型不同调用对象
//                                         // eslint-disable-next-line no-mixed-operators
//                                         if (((logicData.apiType === this.DEFAULT_EXPORT_TYPE || logicData.apiType === this.DEFAULT_IMPORT_TYPE) && varParamType === 'INPUT') ||
//                                             // eslint-disable-next-line no-mixed-operators
//                                             (logicData.apiType === this.DEFAULT_EXPORT_TYPE && varParamType === 'OUTPUT')) {
//                                             return mainAssign
//                                                 ? `${upperMainAssign + methodCode + upperModelName + varSuffix}`
//                                                 : `${upperModelName + methodCode + varSuffix}`;
//                                         }
//                                         return mainAssign
//                                             ? `${upperMainAssign + upperModelName + varSuffix}`
//                                             : `${upperModelName + varSuffix}`;
//                                         // return mainAssign
//                                         //   ? `${upperMainAssign + methodCode + upperModelName + varSuffix}`
//                                         //   : `${upperModelName + methodCode + varSuffix}`;
//                                     } else if (varObjectType === 'DTO') {
//                                         // 分页查询接口特殊处理：去除出参包装类类型时，不能将Rows的类型包含进去
//                                         if (isPaginatedApi && varParamType === 'OUTPUT') {
//                                             if (mainAssign) {
//                                                 return mainAssign === this.DEFAULT_PAGE_METHOD
//                                                     ? `${upperModelName + this.DEFAULT_DTO_SUFFIX + methodCode + varSuffix}`
//                                                     : `${upperMainAssign + this.DEFAULT_DTO_SUFFIX + methodCode + varSuffix}.${upperMainAssign + this.DEFAULT_DTO_SUFFIX + methodCode + upperModelName + varSuffix}`;
//                                             } else {
//                                                 return `${upperModelName + this.DEFAULT_DTO_SUFFIX + methodCode + varSuffix}`;
//                                             }
//                                         }
//
//                                         return mainAssign
//                                             ? `${upperMainAssign + this.DEFAULT_DTO_SUFFIX + methodCode + varSuffix}.${upperMainAssign + this.DEFAULT_DTO_SUFFIX + methodCode + upperModelName + varSuffix}`
//                                             : `${upperModelName + this.DEFAULT_DTO_SUFFIX + methodCode + varSuffix}`;
//                                     }
//
//                                     // 处理引用对象为Sql模型规则：数据模型--模型Code+后缀；
//                                     const sql = logicData.sqlModels.find(m => m.id === paramRealType.refObjectId);
//                                     if (sql) {
//                                         return sql.name + varSuffix;
//                                     }
//                                 }
//
//                                 if (isApprovalFlowApi) {
//                                     return 'ApprovalForm';
//                                 }
//                             }
//                             return logicClassName + logicCode + varSuffix;
//                         default:
//                             return logicClassName + logicCode;
//                     }
//                 }
//                 return domainData.codeFieldType!;
//             }
//         }
//         return ``;
//     }
//
//     /**
//      * 根据赋值对象的设置，获取赋值对象定义的名称
//      * @param assignData 节点配置的赋值数据
//      * @param logicData 逻辑定义数据，包括：出入参、变量、Sql模型等数据
//      * @return string 赋值对象定义的名称
//      */
//     public static getAssignValue(assignData: AssignRow, logicData: LogicGenerateData): string {
//         switch (assignData.assignType) {
//             case 'Dynamic':
//                 return this.getVarNameById(assignData.dynamicType, assignData.dynamicFieldId, logicData);
//             case 'Static':
//                 return `"${assignData.staticValue}"`;
//             case 'Expression':
//                 return assignData.expression;
//             default:
//                 return ``;
//         }
//     }
//
//     /**
//      * 根据变量对象的设置及变量引用对象Id，获取变量定义的名称（带前缀：in、out、var、sql、mdl）
//      * @param paramType 变量类型：INPUT、OUTPUT、VARIABLE、SQL、MODEL
//      * @param varId 变量Id
//      * @param logicData 逻辑定义数据，包括：出入参、变量、Sql模型等数据
//      * @return string 赋值对象定义的名称
//      */
//     public static getVarNameById(paramType: string, varId: string, logicData: LogicGenerateData): string {
//         switch (paramType) {
//             case 'INPUT':
//                 // eslint-disable-next-line no-case-declarations
//                 const inParam = this.getParamById<LogicInputParamVO>(paramType, varId, logicData);
//                 if (inParam) {
//                     return LogicManagerUtil.PARAM_INPUT_PREFIX + LogicManagerUtil.toUpperFirstCase(inParam.name);
//                     // return inParam.isArray
//                     //   ? LogicManagerUtil.PARAM_INPUT_PREFIX + LogicManagerUtil.toUpperFirstCase(inParam.name) + this.PARAM_LIST_SUFFIX
//                     //   : LogicManagerUtil.PARAM_INPUT_PREFIX + LogicManagerUtil.toUpperFirstCase(inParam.name);
//                 }
//                 break;
//             case 'OUTPUT':
//                 // eslint-disable-next-line no-case-declarations
//                 const outParam = this.getParamById<LogicOutputParamVO>(paramType, varId, logicData);
//                 if (outParam) {
//                     return LogicManagerUtil.PARAM_OUTPUT_PREFIX + LogicManagerUtil.toUpperFirstCase(outParam.name);
//                     // return outParam.isArray
//                     //   ? LogicManagerUtil.PARAM_OUTPUT_PREFIX + LogicManagerUtil.toUpperFirstCase(outParam.name) + this.PARAM_LIST_SUFFIX
//                     //   : LogicManagerUtil.PARAM_OUTPUT_PREFIX + LogicManagerUtil.toUpperFirstCase(outParam.name);
//                 }
//                 break;
//             case 'VARIABLE':
//                 // eslint-disable-next-line no-case-declarations
//                 const varParam = this.getParamById<LogicVariableVO>(paramType, varId, logicData);
//                 if (varParam) {
//                     // 防止重复varOut
//                     if (varParam.name.startsWith(LogicManagerUtil.PARAM_VARIABLE_PREFIX + 'Out')) {
//                         return varParam.name;
//                     }
//
//                     const varParamName = varParam.refParamType === 'INPUT'
//                         ? LogicManagerUtil.PARAM_VARIABLE_PREFIX + 'In' + LogicManagerUtil.toUpperFirstCase(varParam.name)
//                         : LogicManagerUtil.PARAM_VARIABLE_PREFIX + 'Out' + LogicManagerUtil.toUpperFirstCase(varParam.name);
//
//                     return varParamName;
//                     // return varParam.isArray
//                     //   ? varParamName + this.PARAM_LIST_SUFFIX
//                     //   : varParamName;
//                 }
//                 break;
//             case 'SQL':
//                 // eslint-disable-next-line no-case-declarations
//                 const sqlParam = this.getParamById<LogicSqlParamVO>(paramType, varId, logicData);
//                 if (sqlParam) {
//                     return LogicManagerUtil.PARAM_SQL_PREFIX + LogicManagerUtil.toUpperFirstCase(sqlParam.name);
//                     // return sqlParam.isArray
//                     //   ? LogicManagerUtil.PARAM_SQL_PREFIX + LogicManagerUtil.toUpperFirstCase(sqlParam.name) + this.PARAM_LIST_SUFFIX
//                     //   : LogicManagerUtil.PARAM_SQL_PREFIX + LogicManagerUtil.toUpperFirstCase(sqlParam.name);
//                 }
//                 break;
//             case 'MODEL':// eslint-disable-next-line no-case-declarations
//                 const modelParam = this.getParamById<DataModelVO>(paramType, varId, logicData);
//                 if (modelParam) {
//                     return LogicManagerUtil.PARAM_MODEL_PREFIX + LogicManagerUtil.toUpperFirstCase(modelParam.name);
//                     // return modelParam.isArray
//                     //   ? LogicManagerUtil.PARAM_MODEL_PREFIX + LogicManagerUtil.toUpperFirstCase(modelParam.name) + this.PARAM_LIST_SUFFIX
//                     //   : LogicManagerUtil.PARAM_MODEL_PREFIX + LogicManagerUtil.toUpperFirstCase(modelParam.name);
//                 }
//                 break;
//         }
//         return ``;
//     }
//
//     /**
//      * 根据变量对象的设置及变量引用对象Id，获取变量定义的名称（不带前缀：in、out、var、sql、mdl）
//      * @param paramType 变量类型：INPUT、OUTPUT、VARIABLE、SQL、MODEL
//      * @param varId 变量Id
//      * @param logicData 逻辑定义数据，包括：出入参、变量、Sql模型等数据
//      * @return string 赋值对象定义的名称
//      */
//     private static getRawVarNameById(paramType: string, varId: string, logicData: LogicGenerateData): string {
//         const param = this.getParamById(paramType, varId, logicData);
//         switch (paramType) {
//             case 'INPUT':
//                 if (param) {
//                     return LogicManagerUtil.toUpperFirstCase(param.name);
//                 }
//                 break;
//             case 'OUTPUT':
//                 if (param) {
//                     return LogicManagerUtil.toUpperFirstCase(param.name);
//                 }
//                 break;
//             case 'VARIABLE':
//                 if (param) {
//                     return LogicManagerUtil.toUpperFirstCase(param.name);
//                 }
//                 break;
//             case 'SQL':
//                 if (param) {
//                     return LogicManagerUtil.toUpperFirstCase(param.name);
//                 }
//                 break;
//             case 'MODEL':
//                 if (param) {
//                     return LogicManagerUtil.toUpperFirstCase(param.name);
//                 }
//                 break;
//         }
//         return ``;
//     }
//
//     /**
//      * 根据前后端的不同，通过递归方法给赋值列表对象（rows）赋值，包括其子属性及子对象的属性赋值
//      * 1.  如果传入主对象：mainAssign
//      *    生成规则：mainVar.setXXX(mainAssign.getYYY())，XXX表示变量子对象的属性、YYY表示赋值子对象的属性
//      * 2.  如果不传入主对象：mainAssign
//      *    生成规则：mainVar = mainAssign
//      * @param logicType  逻辑类型：BACKEND、FRONTEND
//      * @param ownCode  生成代码的存放地方
//      * @param rows  树形的赋值列表，递归生成赋值代码
//      * @param logicData 逻辑定义数据，包括：出入参、变量、Sql模型等数据
//      * @param mainAssign 上一级的递归对象，用例生成：mainVar.setXXX所用；
//      * @param nTimesSpace N倍首行缩进
//      */
//     public static assignNestVarList(logicType: string, ownCode: StringBuilder, rows: AssignRow[], logicData: LogicGenerateData, mainAssign: AssignRow | undefined, nTimesSpace: number, advancePrefix?: string, getRefLogic?: LogicGetByIdVO): void {
//         for (const row of rows) {
//             const varIsObject = row.varIsObject;
//             const varIsArray = row.varIsArray;
//             const rowDetail: AssignRowDetail = this.getAssignDetail(logicType, row, logicData, mainAssign, nTimesSpace, getRefLogic);
//             const assignIsArray = rowDetail.assignParam ? rowDetail.assignParam.isArray : false;
//             const assignIsObject = rowDetail.assignParam ? rowDetail.assignParam.dataDomainId === LogicManagerUtil.DATA_DOMAIN_OBJECT : false;
//             if (!rowDetail.varParam) {
//                 continue;
//             }
//             // 如果变量为数组，需要对数组进行赋值
//             if (varIsArray && varIsObject) { // List<SaveForm> items 的赋值
//                 if (row.children) {
//                     // 两种情况：
//                     //  1. 将List对象赋值给List对象，需要循环赋值列表对象后，拼凑出每个赋值对象后add至列表变量
//                     //  2. 将对象赋值给List对象，拼凑出每个对象而后add至列表变量
//                     if (assignIsArray) {
//                         this.assignListObjectToListObject(logicType, ownCode, rowDetail, logicData, mainAssign, nTimesSpace);
//                     } else {
//                         this.assignObjectToListObject(logicType, ownCode, rowDetail, logicData, mainAssign, nTimesSpace);
//                     }
//                 }
//             } else if (varIsArray) { /*  List<String> strItems 的赋值 */
//                 this.assignListToList(logicType, ownCode, rowDetail, logicData, mainAssign, nTimesSpace);
//             } else if (varIsObject) { /*  SaveForm formItem 的赋值 */
//                 this.assignObjectToObject(logicType, ownCode, rowDetail, logicData, mainAssign, nTimesSpace);
//             } else { /*  String Item 的赋值 */
//                 // TODO: 需要处理超过三层的多层对象的结构
//                 const code = this.getDiffLogicTypeCode(logicType, rowDetail, mainAssign, nTimesSpace, advancePrefix);
//                 if (code !== '') {
//                     LogicManagerUtil.appendWithSpace(logicData.level, ownCode, code, true);
//                 }
//             }
//         }
//     }
//
//     /**
//      * 特殊处理带5位随机数变量名的情况，
//      *  例如：随机变量名（name_randxx），当有主对象时，需要将后缀的随机参数去除以便生成：mainParamVarName.getName()，
//      *            否则为错误的：mainParamVarName.getName_randxx()
//      * @param varRawName 上一级的递归对象，用例生成：mainVar.setXXX所用；
//      * @param result N倍首行缩进
//      */
//     public static getVarRawName(varRawName: string): string {
//         if (!varRawName) {
//             return '';
//         }
//         const test = varRawName.substring(varRawName.length - 6, varRawName.length);
//         if (test && test.startsWith('_')) {
//             varRawName = varRawName.substring(0, varRawName.length - 6);
//         }
//         return varRawName;
//     }
//
//     /**
//      * 根据前后端的不同，获取变量赋值对象的详情
//      * @param logicType  逻辑类型：BACKEND、FRONTEND
//      * @param row  树形的赋值列表，递归生成赋值代码
//      * @param logicData 逻辑定义数据，包括：出入参、变量、Sql模型等数据
//      * @param mainAssign 上一级的递归对象，用例生成：mainVar.setXXX所用；
//      * @param nTimesSpace N倍首行缩进
//      */
//     public static getAssignDetail(logicType: string, row: AssignRow, logicData: LogicGenerateData, mainAssign: AssignRow | undefined, nTimesSpace: number, getRefLogic?: LogicGetByIdVO): AssignRowDetail {
//         const isPaginatedApi = this.DEFAULT_PAGE_TYPE.includes(logicData.apiType);
//         let mainVarParam = mainAssign ? this.getParamById(mainAssign.varType, mainAssign.varFieldId, logicData) : undefined;
//         let mainVarName = mainAssign ? this.getVarNameById(mainAssign.varType, mainAssign.varFieldId, logicData) : '';
//         let mainVarRawName = mainAssign ? this.getRawVarNameById(mainAssign.varType, mainAssign.varFieldId, logicData) : '';
//         // 对象的属性值变量是，varPath(variableRoot/xxx/yyy)，需要重新解析主对象xxx
//         if (!mainAssign && row.varPath && row.varPath.split('/').length === 3) {
//             const varPaths = row.varPath.split('/');
//             mainVarParam = this.getParamById(row.varType, varPaths[1], logicData);
//             mainVarName = this.getVarNameById(row.varType, varPaths[1], logicData);
//             mainVarRawName = this.getRawVarNameById(row.varType, varPaths[1], logicData);
//         }
//
//         const varIsObject = row.varIsObject;
//         const varIsArray = row.varIsArray;
//         const varPath = row.varPath;
//         const searchRule = row.searchRule;
//         const varParam = this.getParamById(row.varType, row.varFieldId, logicData);
//         const varIsInputOrOutput = (row.varType === 'INPUT' || row.varType === 'OUTPUT') && !mainAssign;
//         const varName = this.getVarNameById(row.varType, row.varFieldId, logicData);
//         let varRawName = this.getRawVarNameById(row.varType, row.varFieldId, logicData);
//         varRawName = this.getVarRawName(varRawName);
//         let varRealType = '';
//         if (getRefLogic) {
//             varRealType = varParam ? this.getParamDataType(logicType, 'INPUT', varParam, logicData, mainVarParam?.name) : '';
//         } else {
//             varRealType = varParam ? this.getParamDataType(logicType, row.varType, varParam, logicData, mainVarParam?.name) : '';
//         }
//         let mainAssignParam = mainAssign ? this.getParamById(mainAssign.dynamicType, mainAssign.dynamicFieldId, logicData) : undefined;
//         let mainAssignName = mainAssign ? this.getVarNameById(mainAssign.dynamicType, mainAssign.dynamicFieldId, logicData) : '';
//         let mainAssignRawName = mainAssign ? this.getRawVarNameById(mainAssign.dynamicType, mainAssign.dynamicFieldId, logicData) : '';
//         // 对象的属性值赋值是，dynamicPath(variableRoot/xxx/yyy)，需要重新解析主对象xxx
//         if (!mainAssignParam && row.dynamicPath && row.dynamicPath.split('/').length === 3) {
//             const assignPaths = row.dynamicPath.split('/');
//             mainAssignParam = this.getParamById(row.dynamicType, assignPaths[1], logicData);
//             mainAssignName = this.getVarNameById(row.dynamicType, assignPaths[1], logicData);
//             mainAssignRawName = this.getRawVarNameById(row.dynamicType, assignPaths[1], logicData);
//         }
//
//         const assignParam = this.getParamById(row.dynamicType, row.dynamicFieldId, logicData);
//         const assignIsArray = assignParam ? assignParam.isArray : false;
//         const assignIsObject = assignParam ? assignParam.dataDomainId === LogicManagerUtil.DATA_DOMAIN_OBJECT : false;
//         const assignName = this.getVarNameById(row.dynamicType, row.dynamicFieldId, logicData);
//         const assignRawName = this.getRawVarNameById(row.dynamicType, row.dynamicFieldId, logicData);
//         const assignRealType = assignParam ? this.getParamDataType(logicType, row.dynamicType, assignParam, logicData, mainAssignParam?.name) : '';
//         const assignValue = this.getAssignValue(row, logicData);
//         const thisNTimesSpace = nTimesSpace === 0 ? this.DEFAULT_TIMES_SPACE : this.DEFAULT_TIMES_SPACE + nTimesSpace;
//         const child: AssignRowDetail[] = [];
//         if (LogicManagerUtil.isIterable(row.children)) {
//             row.children.forEach(m => {
//                 child.push(this.getAssignDetail(logicType, m, logicData, row, thisNTimesSpace));
//             });
//         }
//         return {
//             isPaginatedApi: isPaginatedApi,
//
//             mainVarParam: mainVarParam,
//             mainVarName: mainVarName,
//             mainVarRawName: mainVarRawName,
//
//             varFieldId: row.varFieldId,
//             varType: row.varType,
//             varIsObject: varIsObject,
//             varIsArray: varIsArray,
//             varIsInputOrOutput: varIsInputOrOutput,
//             varName: varName,
//             varRawName: varRawName,
//             varRealType: varRealType,
//             varParam: varParam,
//             varPath: varPath,
//             searchRule: searchRule,
//
//             assignType: row.assignType,
//             staticValue: row.staticValue,
//             dynamicType: row.dynamicType,
//             dynamicFieldId: row.dynamicFieldId,
//             dynamicPath: row.dynamicPath,
//             expression: row.expression,
//
//             mainAssignParam: mainAssignParam,
//             mainAssignName: mainAssignName,
//             mainAssignRawName: mainAssignRawName,
//
//             assignName: assignName,
//             assignRawName: assignRawName,
//             assignParam: assignParam,
//             assignRealType: assignRealType,
//             assignValue: assignValue,
//             assignIsObject: assignIsObject,
//             assignIsArray: assignIsArray,
//             thisNTimesSpace: thisNTimesSpace,
//
//             children: child,
//             parentAssignName: row.parentAssignName,
//         };
//     }
//
//     /**
//      * 将List对象赋值给List对象，需要循环赋值列表对象后，拼凑出每个赋值对象后add至列表变量
//      *  示例如下：
//      *    List<Department> varDepartments = new ArrayList<>();
//      *    for(DepartmentQuery userId in root.getUserIds()) {
//      *      DepartmentQuery varDepartment = new  DepartmentQuery();
//      *      varDepartment.setId(userId.getId());
//      *      varDepartment.setXXX(userId.getXXX());
//      *      varDepartments.add(varDepartment);
//      *    }
//      *    varUser.setDepartments(varDepartments);
//      */
//     private static assignListObjectToListObject(logicType: string, ownCode: StringBuilder, row: AssignRowDetail, logicData: LogicGenerateData, mainAssign: AssignRow | undefined, nTimesSpace: number) {
//         // 1.1 赋值的列表对象的预定义：List<Department> varDepartments = new ArrayList<>();
//         // 如果变量为出入参时，无需声明
//         if (!row.varIsInputOrOutput) {
//             LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `List<${row.varRealType}> ${row.varName}es = new ArrayList<>();`, true);
//         }
//         // 1.2 列表对象的赋值过程：for(DepartmentQuery userId in root.getUserIds())
//         if (mainAssign) {
//             const mainAssignName = row.mainAssignName;
//             const upperAssignName = LogicManagerUtil.toUpperFirstCase(row.assignRawName);
//             let mainEachVar = `${mainAssignName}.get${upperAssignName}()`;
//             const isPaginatedApi = row.isPaginatedApi;
//             // 分页查询接口特殊处理：分页出参包装类固定字段名称为：Rows
//             if (isPaginatedApi && row.mainAssignParam && row.mainAssignParam.name === this.DEFAULT_PAGE_METHOD) {
//                 mainEachVar = `${mainAssignName}.getRows()`;
//             }
//             LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `for (${row.assignRealType} ${row.assignName} : ${mainEachVar}) {`, true);
//             logicData.level = logicData.level + 1;
//         } else {
//             LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `for (${row.assignRealType} ${row.assignName} : ${row.assignName + this.PARAM_LIST_SUFFIX}) {`, true);
//             logicData.level = logicData.level + 1;
//         }
//
//         // 1.3 单个对象的预定义：DepartmentQuery varDepartment = new  DepartmentQuery();
//         LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `${row.varRealType} ${row.varName} = new ${row.varRealType}();`, true);
//         // 单个对象的赋值：varDepartment.setId(userId.getId());
//         this.assignNestVarList(logicType, ownCode, row.children, logicData, row, nTimesSpace + row.thisNTimesSpace - 1);
//         // 单个对象添加至列表对象：varDepartments.add(varDepartment);
//         LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `${row.varName + this.PARAM_LIST_SUFFIX}.add(${row.varName});`, true);
//         logicData.level = logicData.level - 1;
//         LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `}`, true);
//
//         // 1.4 列表对象的赋值：varUser.setDepartments(varDepartments);
//         if (mainAssign) {
//             const mainVarName = row.mainVarName;
//             const upperVarName = LogicManagerUtil.toUpperFirstCase(row.varRawName);
//             LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `${mainVarName}.set${upperVarName}(${row.varName + this.PARAM_LIST_SUFFIX});`, true);
//         }
//     }
//
//     /**
//      * 将对象赋值给List对象，拼凑出每个对象而后add至列表变量
//      *  示例如下：
//      *      DepartmentQuery varDepartment = new  DepartmentQuery();
//      *      varDepartment.setId(userId.getId());
//      *      varDepartment.setXXX(userId.getXXX());
//      *      varDepartments.add(varDepartment);
//      */
//     private static assignObjectToListObject(logicType: string, ownCode: StringBuilder, row: AssignRowDetail, logicData: LogicGenerateData, mainAssign: AssignRow | undefined, nTimesSpace: number) {
//         // 2.1 单个对象的预定义：DepartmentQuery varDepartment = new  DepartmentQuery();
//         LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `${row.varRealType} ${row.varName} = new ${row.varRealType}();`, true);
//         // 单个对象的赋值：varDepartment.setId(userId.getId());
//         this.assignNestVarList(logicType, ownCode, row.children, logicData, row, nTimesSpace);
//         if (row.mainVarParam) {
//             // 变量对象有主对象时，先通过主对象获取子对象后将赋值添加至列表对象: varDepartment.getUsers().add(varUser);
//             const mainVarName = row.mainVarName;
//             const upperVarName = LogicManagerUtil.toUpperFirstCase(row.varRawName);
//             LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `${mainVarName}.get${upperVarName}().add(${row.varName});`, true);
//         } else {
//             // 变量对象没有主对象时，直接将赋值添加至列表对象：varDepartments.add(varDepartment);
//             LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `${row.varName + this.PARAM_LIST_SUFFIX}.add(${row.varName});`, true);
//             // 2.2 列表对象的赋值：varUser.setDepartments(varDepartments);
//             if (mainAssign) {
//                 const mainVarName = row.mainVarName;
//                 const upperVarName = LogicManagerUtil.toUpperFirstCase(row.varRawName);
//                 LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `${mainVarName}.set${upperVarName}(${row.varName + this.PARAM_LIST_SUFFIX});`, true);
//             }
//         }
//     }
//
//     /**
//      * 将List对象赋值给List对象，需要循环赋值列表对象后，拼凑出每个赋值对象后add至列表变量
//      *  示例如下：
//      *    List<String> varUserIds = new ArrayList<>();
//      *    for(String userId in root.getUserIds())
//      *      varUserIds.add(userId);
//      *    }
//      *    varUser.setUserIds(varUserIds);
//      */
//     private static assignListToList(logicType: string, ownCode: StringBuilder, row: AssignRowDetail, logicData: LogicGenerateData, mainAssign: AssignRow | undefined, nTimesSpace: number) {
//         // each中循环参数的属性名称添加前缀：current_
//         const currentAssignName = this.DEFAULT_EACH_PARAM_PREFIX + row.assignName;
//         // 赋值的列表对象的预定义：List<String> varUserIds = new ArrayList<>();
//         // 如果变量为出入参时，无需声明
//         if (!row.varIsInputOrOutput) {
//             LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `List<${row.varRealType}> ${row.varName + this.PARAM_LIST_SUFFIX} = new ArrayList<>();`, true);
//         }
//         // 列表对象的赋值过程：
//         if (mainAssign) {
//             // 如果有主对象：for(String userId in root.getUserIds())
//             const mainAssignName = row.mainAssignName;
//             const upperAssignName = LogicManagerUtil.toUpperFirstCase(row.assignRawName);
//             const mainEachVar = `${mainAssignName}.get${upperAssignName}()`;
//             LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `for (${row.assignRealType} ${currentAssignName} : ${mainEachVar}) {`, true);
//             logicData.level = logicData.level + 1;
//         } else {
//             // 如果没有主对象：for(String userId in userIds)
//             LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `for (${row.assignRealType} ${currentAssignName} : ${row.assignName + this.PARAM_LIST_SUFFIX}) {`, true);
//             logicData.level = logicData.level + 1;
//         }
//         // 单个对象添加至列表对象：varUserIds.add(userId);
//         LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `${row.varName + this.PARAM_LIST_SUFFIX}.add(${currentAssignName});`, true);
//         logicData.level = logicData.level - 1;
//         LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `}`, true);
//         // 列表对象的赋值：varUser.setUserIds(varUserIds);
//         if (mainAssign) {
//             const mainVarName = row.mainVarName;
//             const upperVarName = LogicManagerUtil.toUpperFirstCase(row.varRawName);
//             if (row.mainVarParam?.isArray) {
//                 LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `${mainVarName}.set${upperVarName}(${row.varName + this.PARAM_LIST_SUFFIX});`, true);
//             } else {
//                 LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `${mainVarName}.set${upperVarName}(${row.varName + this.PARAM_LIST_SUFFIX});`, true);
//             }
//         }
//     }
//
//     /**
//      * 将对象赋值给对象
//      *  示例如下：
//      *      DepartmentQuery varDepartment = new  DepartmentQuery();
//      *      varDepartment.setId(userId.getId());
//      *      varDepartment.setXXX(userId.getXXX());
//      *      varDepartments.add(varDepartment);
//      */
//     private static assignObjectToObject(logicType: string, ownCode: StringBuilder, row: AssignRowDetail, logicData: LogicGenerateData, mainAssign: AssignRow | undefined, nTimesSpace: number) {
//         // 如果赋值对象不为空，且没有配置子属性，直接进行赋值，否则针对子属性赋值
//         if (row.children.length === 0) {
//             const code = this.getDiffLogicTypeCode(logicType, row, mainAssign, nTimesSpace);
//             if (code !== '') {
//                 LogicManagerUtil.appendWithSpace(logicData.level, ownCode, code, true);
//             }
//         } else {
//             // 生成入参定义
//             const varCode = this.getLogicParamDefinition(logicType, row);
//             LogicManagerUtil.appendWithSpace(logicData.level, ownCode, varCode, true);
//             // 变量赋值为空的话，无需进行赋值
//             // if (!assignValue) {
//             //   continue;
//             // }
//             if (mainAssign) {
//                 row.parentAssignName = row.mainAssignName;
//             }
//             this.assignNestVarList(logicType, ownCode, row.children, logicData, row, nTimesSpace);
//             if (mainAssign) {
//                 const mainVarName = row.mainVarName;
//                 const upperVarName = LogicManagerUtil.toUpperFirstCase(row.varRawName);
//                 LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `${mainVarName}.set${upperVarName}(${row.varName});`, true);
//             }
//         }
//     }
//
//     /**
//      * 根据赋值设置数据及传入主对象数据，生成对象属性赋值的代码
//      * 1.  如果传入主对象：mainAssign
//      *    生成规则：
//      *    1.1 赋值对象不为空：mainVar.setXXX(mainAssign.getYYY())，XXX表示变量子对象的属性、YYY表示赋值子对象的属性
//      *    1.2 赋值对象为空：mainVar.setXXX(YYY))，XXX表示变量子对象的属性、YYY表示赋值的值
//      * 2.  如果不传入主对象：mainAssign
//      *    生成规则：mainVar = mainAssign
//      */
//     private static getDiffLogicTypeCode(logicType: string, assignData: AssignRowDetail, mainAssign: AssignRow | undefined, nTimesSpace: number, advancePrefix?: string): string {
//         const hasNTimesSpace = nTimesSpace && nTimesSpace > 0;
//         const varName = assignData.varName;
//         const assignValue = assignData.assignValue;
//         const assignMainParam = assignData.mainAssignParam;
//         if (logicType === 'BACKEND') { // 后端Java：生成逻辑代码
//             const upperVarName = LogicManagerUtil.toUpperFirstCase(assignData.varRawName);
//             const upperAssignName = this.getVarRawName(LogicManagerUtil.toUpperFirstCase(assignData.assignRawName));
//             // 如果有主对象，需要对主对象的属性进行赋值：mainVar.setXXX(mainAssign.getYYY())
//             if (mainAssign) {
//                 const mainVarRawName = assignData.mainVarRawName;
//                 const mainVarName = assignData.mainVarName;
//                 switch (assignData.assignType) {
//                     case 'Dynamic':
//                         // eslint-disable-next-line no-case-declarations
//                         const mainAssignRawName = LogicManagerUtil.toUpperFirstCase(assignData.mainAssignRawName);
//                         // eslint-disable-next-line no-case-declarations
//                         let mainAssignName = assignData.mainAssignName;
//                         if (mainAssign.parentAssignName) {
//                             mainAssignName = `${mainAssign.parentAssignName}.get${mainAssignRawName}()`;
//                         }
//                         // console.log(`${mainAssign.varFieldId}-${mainVarName}.set${assignData.varFieldId}-${upperVarName}(${mainAssign.dynamicFieldId}-${mainAssignName}.get${upperAssignName}());`);
//                         // 判断赋值对象的是否存在主对象，存在使用生成规则：mainVar.setXXX(mainAssign.getYYY())，不存在则使用规则：mainVar.setXXX(assignValue)
//                         if (mainAssignName) {
//                             if (!upperAssignName) {
//                                 return '';
//                             }
//                             return `${mainVarName}.set${upperVarName}(${mainAssignName}.get${upperAssignName}());`;
//                         } else {
//                             if (!assignValue) {
//                                 return '';
//                             }
//                             return `${mainVarName}.set${upperVarName}(${assignValue});`;
//                         }
//                     case 'Static':
//                     case 'Expression':
//                         if (!assignValue) {
//                             return '';
//                         }
//                         return `${mainVarName}.set${upperVarName}(${assignValue});`;
//                 }
//             }
//             // 如果没有主对象，直接进行属性赋值
//             if (varName !== '' && assignValue !== '') {
//                 // 高级查询
//                 if (assignData.assignRawName === this.ADVANCE) {
//                     const className = advancePrefix + 'Criteria';
//
//                     return `${className} ${varName} = cn.hutool.json.JSONUtil.toBean(${assignValue}, ${className}.class);`;
//                 }
//
//                 // 赋值对象有主对象，赋值示例：mainParamName.getXXX();
//                 if (assignMainParam) {
//                     const assignVarRawName = this.getVarRawName(assignData.assignRawName);
//                     const mainAssignValue = `${assignData.mainAssignName}.get${assignVarRawName}()`;
//                     return `${varName} = ${mainAssignValue};`;
//                 }
//
//                 return `${varName} = ${assignValue};`;
//             } else {
//                 return ``;
//             }
//         } else { // 前端JavaScript：生成逻辑代码
//             const lowerVarName = LogicManagerUtil.toLowerFirstCase(varName);
//             const lowerAssignName = LogicManagerUtil.toLowerFirstCase(varName);
//             // 如果有主对象，需要对主对象的属性进行赋值：mainVar.xXX = mainAssign.yYY
//             if (mainAssign) {
//                 const mainVarName = assignData.mainVarName;
//                 switch (assignData.assignType) {
//                     case 'Dynamic':
//                         // eslint-disable-next-line no-case-declarations
//                         const mainAssignName = assignData.mainAssignName;
//                         return `${mainVarName}.${lowerVarName} = ${mainAssignName}.${lowerAssignName};`;
//                     case 'Static':
//                     case 'Expression':
//                         return `${mainVarName}.${lowerVarName} = ${assignValue};`;
//                 }
//             }
//             // 如果没有主对象，直接进行属性赋值
//             if (varName !== '' && assignValue !== '') {
//                 return `${varName} = ${assignValue};`;
//             } else {
//                 return ``;
//             }
//         }
//     }
//
//     /**
//      * 根据前后端的不同，生成对象定义数据
//      * 1.  如果传入主对象：variableVO
//      *    生成规则：mainVar.setXXX(mainAssign.getYYY())，XXX表示变量子对象的属性、YYY表示赋值子对象的属性
//      * 2.  如果不传入主对象：logicData
//      *    生成规则：mainVar = mainAssign
//      * @param logicType  逻辑类型：BACKEND、FRONTEND
//      * @param row  赋值详细对象
//      */
//     private static getLogicParamDefinition(logicType: string, row: AssignRowDetail): string {
//         let varCode = '';
//         const param = row.varParam;
//         if (!param) {
//             return '';
//         }
//         const varName = row.varName;
//         // TODO: 去除分页对象后，导致子对象类名不正确的问题
//         let varRealType = row.varRealType;
//         if (logicType === 'BACKEND') { // 后端Java：生成逻辑代码
//             const varIsInputOrOutput = row.varIsInputOrOutput;
//             // 如果变量为出入参时，无需声明
//             if (!varIsInputOrOutput) {
//                 if (param.isArray && param.dataDomainId === LogicManagerUtil.DATA_DOMAIN_OBJECT) {
//                     varCode = `List<${varRealType}> ${varName}es = new ArrayList<>();`;
//                 } else if (param.isArray) {
//                     varCode = `List<${varRealType}> ${varName}es = new ArrayList<>();`;
//                 } else if (param.dataDomainId === LogicManagerUtil.DATA_DOMAIN_OBJECT) {
//                     // 分页查询接口特殊处理：返回值对象的特殊包装类处理：PageData<>
//                     const isPaginatedApi = row.isPaginatedApi;
//                     if (isPaginatedApi && row.varType === 'OUTPUT') {
//                         // 如果为分页查询，为分页的包装类
//                         varRealType = `PageData<${varRealType}>`;
//                     }
//                     varCode = `${varRealType} ${varName} = new ${varRealType}();`;
//                 } else {
//                     varCode = `${varRealType} ${varName} = null;`;
//                 }
//             }
//         } else { // 前端JavaScript：生成逻辑代码
//             if (param.isArray) {
//                 varCode = `let ${varName} = new Array();`;
//             } else if (param.dataDomainId === LogicManagerUtil.DATA_DOMAIN_OBJECT) {
//                 varCode = `let ${varName} = new ${varRealType}();`;
//             } else {
//                 varCode = `let ${varName} = null;`;
//             }
//         }
//         return varCode;
//     }
// }
//
// export class LogicManagerUtil {
//     public static PARAM_INPUT_PREFIX = 'in';
//     public static PARAM_OUTPUT_PREFIX = 'out';
//     public static PARAM_VARIABLE_PREFIX = 'var';
//     public static PARAM_SQL_PREFIX = 'sql';
//     public static PARAM_MODEL_PREFIX = 'mdl';
//     public static PARAM_SQL_INPUT_PREFIX = 'sqlIn';
//     public static PARAM_SQL_OUTPUT_PREFIX = 'sqlOut';
//     /**
//      * 换行字符串
//      */
//     public static BREAK_LINE = '\r\n';
//     /**
//      * 缩进字符串
//      */
//     public static SPACE_CHAR = '  ';
//     /**
//      * 字段类型：String
//      */
//     public static DATA_DOMAIN_STRING = 'TEXT';
//     /**
//      * 字段类型：Boolean
//      */
//     public static DATA_DOMAIN_BOOL = 'BOOL';
//     /**
//      * 字段类型：Int
//      */
//     public static DATA_DOMAIN_INT = 'INT';
//     /**
//      * 字段类型：Long
//      */
//     public static DATA_DOMAIN_LONG = 'LONG';
//     /**
//      * 字段类型：Decimal
//      */
//     public static DATA_DOMAIN_DECIMAL = 'DECIMAL';
//     /**
//      * 字段类型：DateTime
//      */
//     public static DATA_DOMAIN_DATETIME = 'DATETIME';
//     /**
//      * 字段类型：Object
//      */
//     public static DATA_DOMAIN_OBJECT = 'OBJECT';
//     /**
//      * 默认的分页页面参数：pageIndex
//      */
//     public static DEFAULT_PAGE_PARAMS_PAGE_INDEX = {
//         id: UUIDUtil.uuid(), // Id
//         name: 'pageIndex', // 名称
//         displayName: '分页页码', // 显示名称
//         dataDomainId: this.DATA_DOMAIN_BOOL, // 数据域Id
//         isArray: false, // 是否数组
//         remark: '分页页码', // 描述
//         sort: 1, // 排序
//         systemId: '',
//         type: 'INPUT' as LogicParamType,
//     } as LogicSystemParamVO;
//
//     /**
//      * 默认的分页页面参数：pageSize
//      */
//     public static DEFAULT_PAGE_PARAMS_PAGE_SIZE = {
//         id: UUIDUtil.uuid(), // Id
//         name: 'pageSize', // 名称
//         displayName: '分页大小', // 显示名称
//         dataDomainId: this.DATA_DOMAIN_BOOL, // 数据域Id
//         isArray: false, // 是否数组
//         remark: '分页大小', // 描述
//         sort: 1, // 排序
//         systemId: '',
//         type: 'INPUT' as LogicParamType,
//     } as LogicSystemParamVO;
//
//     /**
//      * 默认的分页页面参数：total
//      */
//     public static DEFAULT_PAGE_PARAMS_PAGE_TOTAL = {
//         id: UUIDUtil.uuid(), // Id
//         name: 'total', // 名称
//         displayName: '总记录数', // 显示名称
//         dataDomainId: this.DATA_DOMAIN_BOOL, // 数据域Id
//         isArray: false, // 是否数组
//         remark: '总记录数', // 描述
//         sort: 1, // 排序
//         systemId: '',
//         type: 'OUTPUT' as LogicParamType,
//     } as LogicSystemParamVO;
//
//     /**
//      * 默认的返回结果-是否成功：data
//      */
//     public static DEFAULT_DATA_PARAMS_SUCCESS = {
//         id: UUIDUtil.uuid(), // Id
//         name: 'data', // 名称
//         displayName: '返回结果-是否成功', // 显示名称
//         dataDomainId: this.DATA_DOMAIN_BOOL, // 数据域Id
//         isArray: false, // 是否数组
//         remark: '返回结果-是否成功', // 描述
//         sort: 1, // 排序
//         systemId: '',
//         type: 'OUTPUT' as LogicParamType,
//     } as LogicSystemParamVO;
//
//     /**
//      * 默认的返回结果-是否成功：data
//      */
//     public static DEFAULT_DATA_PARAMS_COUNT = {
//         id: UUIDUtil.uuid(), // Id
//         name: 'data', // 名称
//         displayName: '查询到的数量', // 显示名称
//         dataDomainId: this.DATA_DOMAIN_LONG, // 数据域Id
//         isArray: false, // 是否数组
//         remark: '查询到的数量', // 描述
//         sort: 1, // 排序
//         systemId: '',
//         type: 'OUTPUT' as LogicParamType,
//     } as LogicSystemParamVO;
//
//     /**
//      * 根据type创建LogicNode
//      * general为保存的数据
//      */
//     public static createNode(type: string, data: LogicNodeData): LogicNode {
//         let control: LogicNode;
//         switch (type) {
//             case 'StartLogicNode':
//                 control = new StartLogicNode();
//                 break;
//             case 'ActionLogicNode':
//                 control = new ActionLogicNode();
//                 break;
//             case 'AssignLogicNode':
//                 control = new AssignLogicNode();
//                 break;
//             case 'FuncLogicNode':
//                 control = new FuncLogicNode();
//                 break;
//             case 'ConditionLogicNode':
//                 control = new ConditionLogicNode();
//                 break;
//             case 'EachLogicNode':
//                 control = new EachLogicNode();
//                 break;
//             case 'SqlLogicNode':
//                 control = new SqlLogicNode();
//                 break;
//             default:
//                 control = new EndLogicNode();
//                 break;
//         }
//         control.type = type;
//         if (data) {
//             Object.assign(control.data, data);
//         }
//         return control;
//     }
//
//     /**
//      * 根据type创建LogicNode
//      * general为保存的数据
//      */
//     public static createEdge(type: string, data?: LogicEdgeData): LogicEdge {
//         let control: LogicEdge;
//         switch (type) {
//             case 'LogicEdge':
//                 control = new LogicEdge();
//                 break;
//             case 'ConditionFalseLogicEdge':
//                 control = new LogicEdge();
//                 control.data.label = 'false';
//                 break;
//             case 'ConditionTrueLogicEdge':
//                 control = new LogicEdge();
//                 control.data.label = 'true';
//                 break;
//             case 'FuncLogicNode':
//                 control = new LogicEdge();
//                 control.data.label = '循环体';
//                 break;
//             default:
//                 control = new LogicEdge();
//                 break;
//         }
//         control.type = type;
//         if (data) {
//             Object.assign(control.data, data);
//         }
//         return control;
//     }
//
//     public static isIterable(obj: object): boolean {
//         if (obj === null || obj === undefined) {
//             return false;
//         }
//
//         return typeof obj[Symbol.iterator] === 'function';
//     }
//
//     /**
//      * 根据变量类型及Api接口类型， 获取到参数对象定义的后缀
//      *  1. 查询类型的命名规则：varName + 'Query'
//      *  2. 新增/更新类型的命名规则为：varName + 'Form'
//      *  3. 返回对象的命名规则为：varName + 'VO'
//      * @param paramType 变量类型：INPUT、OUTPUT
//      * @param apiType Api接口类型（LogicApiType：SEARCH、FINDONE、CREATE、UPDATE）及模型Id
//      * @param isModel 是否模型
//      * @return string Api接口方法的出入列表
//      */
//     public static getApiTypeSuffix(paramType: string, apiType: string, isModel: boolean) {
//         if (paramType === 'INPUT') {
//             switch (apiType) {
//                 // 新增、保存
//                 case 'SAVE': // 代码模板类型：CREATE
//                 case 'UPDATE':
//                 case 'SAVE_OR_UPDATE':
//                 case 'BATCH_CREATE':
//                 case 'BATCH_UPDATE':
//                 case 'UPDATE_OPTIMIZE':
//                 case 'START_WORK_FLOW':
//                 case 'START_MASTER_WORK_FLOW':
//                 case 'WORK_FLOW_APPROVAL':
//                 case 'IMPORT':
//                     return isModel ? 'Form' : 'LogicForm';
//                 // 查询
//                 case 'SEARCH':
//                 case 'FINDALL':
//                 case 'COUNT_SEARCH':
//                 case 'DELETE_BY_PARAM':
//                 case 'FINDONE_BY_PARAM':
//                 case 'EXPORT':
//                 case 'DOWNLOAD_TEMPLATE':
//                 case 'ADVANCE_SEARCH': // 高级分页列表查询，advanceSearch
//                 case 'ADVANCE_FINDALL': // 高级不分页查询，advanceFindall
//                 case 'ADVANCE_COUNT_SEARCH': // 高级根据条件查询数量，advanceCountSearch
//                 case 'ADVANCE_FINDONE_BY_PARAM': // 高级单条记录查询，advanceFindoneByParam
//                     return isModel ? 'Query' : 'LogicQuery';
//                 default:
//                     return isModel ? 'Query' : 'LogicQuery';
//             }
//         } else if (paramType === 'OUTPUT') {
//             switch (apiType) {
//                 // 返回对象
//                 case 'FIND_BY_ID':// 代码模板类型：FINDONE
//                 case 'BATCH_FINDONE':
//                 case 'SEARCH':
//                 case 'FINDONE_BY_PARAM':
//                 case 'FINDALL':
//                 case 'EXPORT':
//                 case 'DOWNLOAD_TEMPLATE':
//                 case 'ADVANCE_SEARCH': // 高级分页列表查询，advanceSearch
//                 case 'ADVANCE_FINDALL': // 高级不分页查询，advanceFindall
//                 case 'ADVANCE_COUNT_SEARCH': // 高级根据条件查询数量，advanceCountSearch
//                 case 'ADVANCE_FINDONE_BY_PARAM': // 高级单条记录查询，advanceFindoneByParam
//                     return isModel ? 'VO' : 'LogicVO';
//                 default:
//                     return isModel ? 'VO' : 'LogicVO';
//             }
//         }
//         return '';
//     }
//
//     /**
//      * 根据变量对象的设置及变量引用对象，获取变量定义的名称（带前缀：in、out、var、sql、mdl）
//      * @param paramType 变量类型：INPUT、OUTPUT、VARIABLE、SQL、MODEL
//      * @param param 参数
//      * @return string 赋值对象定义的名称
//      */
//     public static getVarNameByParam<T extends LogicParamBase<T>>(paramType: string, param: T): string {
//         switch (paramType) {
//             case 'INPUT':
//                 if (param) {
//                     return this.PARAM_INPUT_PREFIX + this.toUpperFirstCase(param.name);
//                 }
//                 break;
//             case 'OUTPUT':
//                 if (param) {
//                     return this.PARAM_OUTPUT_PREFIX + this.toUpperFirstCase(param.name);
//                 }
//                 break;
//             case 'VARIABLE':
//                 if (param) {
//                     // 防止重复varOut
//                     if (param.name.startsWith(this.PARAM_VARIABLE_PREFIX + 'Out')) {
//                         return param.name;
//                     }
//                     // 需要获取子类的refParamType数据做判断
//                     const variable = param as LogicVariableVO;
//                     const varParamName = variable.refParamType === 'INPUT'
//                         ? this.PARAM_VARIABLE_PREFIX + 'In' + this.toUpperFirstCase(param.name)
//                         : this.PARAM_VARIABLE_PREFIX + 'Out' + this.toUpperFirstCase(param.name);
//
//                     return varParamName;
//                 }
//                 break;
//             case 'SQL':
//                 if (param) {
//                     return this.PARAM_SQL_PREFIX + this.toUpperFirstCase(param.name);
//                 }
//                 break;
//             case 'MODEL':
//                 if (param) {
//                     return this.PARAM_MODEL_PREFIX + this.toUpperFirstCase(param.name);
//                 }
//                 break;
//         }
//         return ``;
//     }
//
//     /**
//      * 根据Api接口类型及数据模型对象，获取方法的出入参列表
//      * @param apiType Api接口类型（LogicApiType：SEARCH、FINDONE、CREATE、UPDATE）及模型Id
//      * @param model 数据模型对象
//      * @return LogicSystemParamVO[] Api接口方法的出入列表
//      */
//     public static getModelAllParams(apiType: string | undefined, model: ModelDetailsGetByIdVO): LogicSystemParamVO[] {
//         const idColumn = model.modelColumns.find(m => m.isPrimaryKey === '1');
//         if (!idColumn) {
//             return [];
//         }
//         const result = [];
//         // 入参处理
//         switch (apiType) {
//             // 入参为：Id
//             case 'FIND_BY_ID': // 根据id查询，findById
//             case 'DELETE_BY_ID': // 根据id删除，deleteById
//                 result.push({
//                     id: UUIDUtil.uuid(), // Id
//                     name: idColumn.fieldName, // 名称
//                     displayName: idColumn.displayName, // 显示名称
//                     dataDomainId: idColumn.dataDomainId, // 数据域Id
//                     isArray: false, // 是否数组
//                     remark: idColumn.name, // 描述
//                     sort: 1, // 排序
//                     systemId: model.id,
//                     type: 'INPUT' as LogicParamType,
//                     refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO
//                     refObjectId: model.id,
//                 } as LogicSystemParamVO);
//                 break;
//             // 入参为：List<String> ids
//             case 'BATCH_FINDONE': // 根据IDS查询，findByIds
//             case 'BATCH_DELETE': // 根据IDS删除，deleteByIds
//                 result.push({
//                     id: UUIDUtil.uuid(), // Id
//                     name: idColumn.fieldName, // 名称
//                     displayName: idColumn.displayName, // 显示名称
//                     dataDomainId: idColumn.dataDomainId, // 数据域Id
//                     isArray: true, // 是否数组
//                     remark: idColumn.name, // 描述
//                     sort: 1, // 排序
//                     systemId: model.id,
//                     type: 'INPUT' as LogicParamType,
//                     refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
//                     refObjectId: model.id,
//                 } as LogicSystemParamVO);
//                 break;
//             // 入参为单个对象：ModelEntity
//             case 'SAVE': // 单条新增，save
//             case 'UPDATE': // 单条更新，update
//             case 'SAVE_OR_UPDATE': // 单条新增或更新，saveOrUpdate
//             case 'DELETE_BY_PARAM': // 根据条件删除，deleteByParam
//             case 'FINDONE_BY_PARAM': // 单条记录查询，listOne
//             case 'COUNT_SEARCH': // 根据条件查询数量，listCount
//             case 'FINDALL': // 不分页查询，list
//             case 'EXPORT': // 导出，export
//             case 'IMPORT': // 导入，import
//             case 'ADVANCE_SEARCH': // 高级分页列表查询，advanceSearch
//             case 'ADVANCE_FINDALL': // 高级不分页查询，advanceFindall
//             case 'ADVANCE_COUNT_SEARCH': // 高级根据条件查询数量，advanceCountSearch
//             case 'ADVANCE_FINDONE_BY_PARAM': // 高级单条记录查询，advanceFindoneByParam
//                 // eslint-disable-next-line no-case-declarations
//                 const modelObj = {
//                     id: UUIDUtil.uuid(), // Id
//                     name: model.code, // 名称
//                     displayName: model.displayName, // 显示名称
//                     dataDomainId: LogicVO.DATATYPE_OBJECT.id, // 数据域Id
//                     isArray: false, // 是否数组
//                     remark: model.name, // 描述
//                     sort: 1, // 排序
//                     systemId: '',
//                     type: 'INPUT' as LogicParamType,
//                     refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
//                     refObjectId: model.id,
//                     children: [] as LogicSystemParamVO[],
//                 };
//                 model.modelColumns.forEach(column => {
//                     modelObj.children.push({
//                         id: UUIDUtil.uuid(), // Id
//                         name: column.fieldName, // 名称
//                         displayName: column.displayName, // 显示名称
//                         dataDomainId: column.dataDomainId, // 数据域Id
//                         isArray: false, // 是否数组
//                         remark: column.name, // 描述
//                         sort: 1, // 排序
//                         systemId: model.id,
//                         type: 'INPUT' as LogicParamType,
//                         refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
//                         refObjectId: column.id,
//                     } as LogicSystemParamVO);
//                 });
//                 result.push(modelObj);
//                 break;
//             // 入参为列表对象：List<ModelEntity>
//             case 'BATCH_CREATE': // 批量新增，saveBatch
//             case 'BATCH_UPDATE': // 批量更新，updateBatch
//                 // eslint-disable-next-line no-case-declarations
//                 const modelObjList = {
//                     id: UUIDUtil.uuid(), // Id
//                     name: model.code, // 名称
//                     displayName: model.displayName, // 显示名称
//                     dataDomainId: LogicVO.DATATYPE_OBJECT.id, // 数据域Id
//                     isArray: true, // 是否数组
//                     remark: model.name, // 描述
//                     sort: 1, // 排序
//                     systemId: '',
//                     type: 'INPUT' as LogicParamType,
//                     refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
//                     refObjectId: model.id,
//                     children: [] as LogicSystemParamVO[],
//                 };
//                 model.modelColumns.forEach(column => {
//                     modelObjList.children.push({
//                         id: UUIDUtil.uuid(), // Id
//                         name: column.fieldName, // 名称
//                         displayName: column.displayName, // 显示名称
//                         dataDomainId: column.dataDomainId, // 数据域Id
//                         isArray: false, // 是否数组
//                         remark: column.name, // 描述
//                         sort: 1, // 排序
//                         systemId: model.id,
//                         type: 'INPUT' as LogicParamType,
//                         refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
//                         refObjectId: column.id,
//                     } as LogicSystemParamVO);
//                 });
//                 result.push(modelObjList);
//                 break;
//             // 分页查询
//             case 'SEARCH':
//                 result.push(this.DEFAULT_PAGE_PARAMS_PAGE_INDEX);
//                 result.push(this.DEFAULT_PAGE_PARAMS_PAGE_SIZE);
//                 // eslint-disable-next-line no-case-declarations
//                 const queryObj = {
//                     id: UUIDUtil.uuid(), // Id
//                     name: model.code, // 名称
//                     displayName: model.displayName, // 显示名称
//                     dataDomainId: LogicVO.DATATYPE_OBJECT.id, // 数据域Id
//                     isArray: false, // 是否数组
//                     remark: model.name, // 描述
//                     sort: 1, // 排序
//                     systemId: '',
//                     type: 'INPUT' as LogicParamType,
//                     refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
//                     refObjectId: model.id,
//                     children: [] as LogicSystemParamVO[],
//                 };
//                 model.modelColumns.forEach(column => {
//                     queryObj.children.push({
//                         id: UUIDUtil.uuid(), // Id
//                         name: column.fieldName, // 名称
//                         displayName: column.displayName, // 显示名称
//                         dataDomainId: column.dataDomainId, // 数据域Id
//                         isArray: false, // 是否数组
//                         remark: column.name, // 描述
//                         sort: 1, // 排序
//                         systemId: model.id,
//                         type: 'INPUT' as LogicParamType,
//                         refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
//                         refObjectId: column.id,
//                     } as LogicSystemParamVO);
//                 });
//                 result.push(queryObj);
//                 break;
//             default:
//                 break;
//         }
//
//         // 出参处理
//         switch (apiType) {
//             // 出参为单个对象：Id
//             case 'SAVE': // 单条新增，save
//                 result.push({
//                     id: UUIDUtil.uuid(), // Id
//                     name: idColumn.fieldName, // 名称
//                     displayName: idColumn.displayName, // 显示名称
//                     dataDomainId: idColumn.dataDomainId, // 数据域Id
//                     isArray: false, // 是否数组
//                     remark: idColumn.name, // 描述
//                     sort: 1, // 排序
//                     systemId: model.id,
//                     type: 'OUTPUT' as LogicParamType,
//                     refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
//                     refObjectId: model.id,
//                 } as LogicSystemParamVO);
//                 break;
//             // 出参为单个对象：List<String> ids
//             case 'BATCH_CREATE': // 批量新增，saveBatch
//                 result.push({
//                     id: UUIDUtil.uuid(), // Id
//                     name: idColumn.fieldName, // 名称
//                     displayName: idColumn.displayName, // 显示名称
//                     dataDomainId: 'LONG', // 数据域Id
//                     isArray: true, // 是否数组
//                     remark: idColumn.name, // 描述
//                     sort: 1, // 排序
//                     systemId: model.id,
//                     type: 'OUTPUT' as LogicParamType,
//                     refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
//                     refObjectId: model.id,
//                 } as LogicSystemParamVO);
//                 break;
//             // 出参为单个对象：BOOL
//             case 'UPDATE': // 单条更新，update
//             case 'DELETE_BY_ID': // 根据id删除，deleteById
//             case 'DELETE_BY_PARAM': // 根据条件删除，deleteByParam
//             case 'SAVE_OR_UPDATE': // 单条新增或更新，saveOrUpdate
//             case 'BATCH_DELETE': // 根据IDS删除，deleteByIds
//             case 'BATCH_UPDATE': // 批量更新，updateBatch
//             case 'IMPORT': // 导入，import
//                 result.push(this.DEFAULT_DATA_PARAMS_SUCCESS);
//                 break;
//             // 出参为单个对象：LONG
//             case 'COUNT_SEARCH': // 根据条件查询数量，listCount
//             case 'ADVANCE_COUNT_SEARCH': // 高级根据条件查询数量，advanceCountSearch
//                 result.push(this.DEFAULT_DATA_PARAMS_COUNT);
//                 break;
//             // 出参为单个对象：ModelEntity
//             case 'FIND_BY_ID': // 根据id查询，findById
//             case 'FINDONE_BY_PARAM': // 单条记录查询，listOne
//             case 'ADVANCE_FINDONE_BY_PARAM': // 高级单条记录查询，advanceFindoneByParam
//                 // eslint-disable-next-line no-case-declarations
//                 const modelObj = {
//                     id: UUIDUtil.uuid(), // Id
//                     name: model.code, // 名称
//                     displayName: model.displayName, // 显示名称
//                     dataDomainId: LogicVO.DATATYPE_OBJECT.id, // 数据域Id
//                     isArray: false, // 是否数组
//                     remark: model.name, // 描述
//                     sort: 1, // 排序
//                     systemId: '',
//                     type: 'OUTPUT' as LogicParamType,
//                     refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
//                     refObjectId: model.id,
//                     children: [] as LogicSystemParamVO[],
//                 };
//                 model.modelColumns.forEach(column => {
//                     modelObj.children.push({
//                         id: UUIDUtil.uuid(), // Id
//                         name: column.fieldName, // 名称
//                         displayName: column.displayName, // 显示名称
//                         dataDomainId: column.dataDomainId, // 数据域Id
//                         isArray: false, // 是否数组
//                         remark: column.name, // 描述
//                         sort: 1, // 排序
//                         systemId: model.id,
//                         type: 'OUTPUT' as LogicParamType,
//                         refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
//                         refObjectId: column.id,
//                     } as LogicSystemParamVO);
//                 });
//                 result.push(modelObj);
//                 break;
//             // 出参为列表对象：List<ModelEntity>
//             case 'BATCH_FINDONE': // 根据IDS查询，findByIds
//             case 'FINDALL': // 不分页查询，list
//             case 'ADVANCE_SEARCH': // 高级分页列表查询，advanceSearch
//             case 'ADVANCE_FINDALL': // 高级不分页查询，advanceFindall
//                 // eslint-disable-next-line no-case-declarations
//                 const modelObjList = {
//                     id: UUIDUtil.uuid(), // Id
//                     name: model.code, // 名称
//                     displayName: model.displayName, // 显示名称
//                     dataDomainId: LogicVO.DATATYPE_OBJECT.id, // 数据域Id
//                     isArray: true, // 是否数组
//                     remark: model.name, // 描述
//                     sort: 1, // 排序
//                     systemId: '',
//                     type: 'OUTPUT' as LogicParamType,
//                     refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
//                     refObjectId: model.id,
//                     children: [] as LogicSystemParamVO[],
//                 };
//                 model.modelColumns.forEach(column => {
//                     modelObjList.children.push({
//                         id: UUIDUtil.uuid(), // Id
//                         name: column.fieldName, // 名称
//                         displayName: column.displayName, // 显示名称
//                         dataDomainId: column.dataDomainId, // 数据域Id
//                         isArray: false, // 是否数组
//                         remark: column.name, // 描述
//                         sort: 1, // 排序
//                         systemId: model.id,
//                         type: 'OUTPUT' as LogicParamType,
//                         refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
//                         refObjectId: column.id,
//                     } as LogicSystemParamVO);
//                 });
//                 result.push(modelObjList);
//                 break;
//             // 分页查询
//             case 'SEARCH':
//                 // eslint-disable-next-line no-case-declarations
//                 const pageObj = {
//                     id: UUIDUtil.uuid(), // Id
//                     name: model.code, // 名称
//                     displayName: model.displayName, // 显示名称
//                     dataDomainId: LogicVO.DATATYPE_OBJECT.id, // 数据域Id
//                     isArray: false, // 是否数组
//                     remark: model.name, // 描述
//                     sort: 1, // 排序
//                     systemId: '',
//                     type: 'OUTPUT' as LogicParamType,
//                     refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
//                     refObjectId: model.id,
//                     children: [] as LogicSystemParamVO[],
//                 };
//                 pageObj.children.push(this.DEFAULT_PAGE_PARAMS_PAGE_TOTAL);
//                 // eslint-disable-next-line no-case-declarations
//                 const rows = {
//                     id: UUIDUtil.uuid(), // Id
//                     name: 'rows', // 名称
//                     displayName: model.displayName, // 显示名称
//                     dataDomainId: LogicVO.DATATYPE_OBJECT.id, // 数据域Id
//                     isArray: true, // 是否数组
//                     remark: model.displayName, // 描述
//                     sort: 1, // 排序
//                     systemId: '',
//                     type: 'OUTPUT' as LogicParamType,
//                     refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
//                     refObjectId: model.id,
//                     children: [] as LogicSystemParamVO[],
//                 };
//                 model.modelColumns.forEach(column => {
//                     rows.children.push({
//                         id: UUIDUtil.uuid(), // Id
//                         name: column.fieldName, // 名称
//                         displayName: column.displayName, // 显示名称
//                         dataDomainId: column.dataDomainId, // 数据域Id
//                         isArray: false, // 是否数组
//                         remark: column.name, // 描述
//                         sort: 1, // 排序
//                         systemId: model.id,
//                         type: 'OUTPUT' as LogicParamType,
//                         refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
//                         refObjectId: column.id,
//                     } as LogicSystemParamVO);
//                 });
//                 pageObj.children.push(rows);
//                 result.push(pageObj);
//                 break;
//             default:
//                 break;
//         }
//
//         return result as LogicSystemParamVO[];
//     }
//
//     /**
//      * 获取生成代码所需数据
//      */
//     public static getLogicGenerateData(logic: LogicGetByIdVO, sysFunctions: LogicSystemVO[],
//                                        dataModels: DataModelVO[], dataModelMethods: LogicSystemVO[], fieldTypes: DataDomainListVO[]): LogicGenerateData {
//         const generateData = new LogicGenerateData();
//         generateData.code = logic.code;
//         generateData.name = logic.name;
//         generateData.className = logic.className;
//         generateData.mainType = logic.mainType;
//         generateData.subType = logic.subType;
//         generateData.apiType = logic.apiType ? logic.apiType : 'NONE';
//         generateData.dataTypes = fieldTypes;
//         generateData.sysFunctions = sysFunctions;
//         generateData.dataModels = dataModels;
//         generateData.dataModelMethods = dataModelMethods;
//         generateData.inputParams = logic.inputParams;
//         generateData.outputParams = logic.outputParams.filter(m => m.name !== 'message' && m.name !== 'statusCode'); // 去除包装类的字段
//         generateData.variables = logic.variables.filter(m => m.name !== 'message' && m.name !== 'statusCode');
//         generateData.sqlModels = logic.sqlModels;
//         generateData.level = 2;
//         return generateData;
//     }
//
//     /**
//      * 生成代码
//      */
//     public static async generateCodeByData(startNodeId: string, allNodes: LogicNode[], allEdges: LogicEdge[],
//                                            logic: LogicGetByIdVO, sysFunctions: LogicSystemVO[], dataModels: DataModelVO[],
//                                            dataModelMethods: LogicSystemVO[], fieldTypes: DataDomainListVO[]): Promise<string> {
//         const generateData = this.getLogicGenerateData(logic, sysFunctions, dataModels, dataModelMethods, fieldTypes);
//         const allNodeData = allNodes.map(m => m.data);
//         // 主流程
//         // 设置主流程的数据
//         const logicStartNode: StartLogicNode = new StartLogicNode();
//         logicStartNode.initLogicFlow(startNodeId, allNodeData, allNodes, allEdges, undefined);
//         // 生成代码
//         return await logicStartNode.generateCode(generateData);
//     }
//
//     /**
//      * 首字母大写
//      */
//     public static toUpperFirstCase(str: string): string {
//         if (!str) {
//             return str;
//         }
//         return str.slice(0, 1).toUpperCase() + str.slice(1);
//     }
//
//     /**
//      * 首字母小写
//      */
//     public static toLowerFirstCase(str: string): string {
//         if (!str) {
//             return str;
//         }
//         return str.slice(0, 1).toLowerCase() + str.slice(1);
//     }
//
//     /**
//      * 字符串添加N倍的空格字符串
//      * @param nTimesSpace N倍首行缩进
//      * @param ownCode 存储结果的StringBuilder对象
//      * @param appendString 需要附加的字符串
//      * @param hasBreakLine 是否需要附加的换行符
//      */
//     public static appendWithSpace(nTimesSpace: number | undefined, ownCode: StringBuilder, appendString: string, hasBreakLine: boolean): void {
//         if (!nTimesSpace) {
//             nTimesSpace = 0;
//         }
//         nTimesSpace = nTimesSpace * 2;
//         if (appendString) {
//             const hasNTimesSpace = nTimesSpace && nTimesSpace > 0;
//             const breakLineString = hasBreakLine ? this.BREAK_LINE : '';
//             if (hasNTimesSpace) {
//                 ownCode.append(this.SPACE_CHAR.repeat(nTimesSpace) + appendString + breakLineString);
//             } else {
//                 ownCode.append(appendString + breakLineString);
//             }
//         }
//     }
// }
