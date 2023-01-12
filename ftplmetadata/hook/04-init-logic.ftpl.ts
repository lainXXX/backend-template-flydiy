import {MD, util} from '@flydiy/sandbox';
import {Model_7_0, ModelColumn_7_0} from "./02-init-model.ftpl";
import {
    Api_6_0,
    ApiDefinition_6_0,
    ApiDefinitionBase_6_0,
    ApiParamBase,
    InputParam_6_0, LogicActionNode_7_0, LogicInfo_7_0,
    LogicInputParam_7_0,
    LogicOutputParam_7_0, LogicSqlNode_7_0, LogicSystem_7_0, LogicSystemParam_7_0, LogicVariable_7_0,
    OutParam_6_0, SqlInfo_7_0, SqlParam_7_0
} from './logic/logic-entity';
import {
    ActionNodeData,
    AssignRow,
    LogicGraphicMetadata,
    LogicGraphicNodeData,
    LogicNodeData, SqlNodeData
} from "./logic/logic-graphic";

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

    console.log(`---逻辑入参个数：${logicInputParams?.length}；逻辑出参个数：${logicOutputParams?.length}；变量个数：${logicVariables?.length}；系统方法个数: ${sysFunctions?.length}`);

    const apis: Api_6_0[] = [];
    //根据类名分类
    const map: Map<string, LogicInfo_7_0[]> = new Map();
    for (const logic of logicInfos) {
        if (logic.type === 'LOGIC' && logic.mainType === 'BACKEND') {
            let logicArray = map.get(logic.className);
            if (logicArray == null) {
                logicArray = [];
            }
            logicArray.push(logic);
            map.set(logic.className, logicArray);
        }
    }

    // 处理元数据，生成：逻辑基本信息、出入参信息、逻辑执行服务、逻辑Sql模型数据
    let value: string[] = Array.from(map.keys());
    for (const key of value) {
        const api = new Api_6_0();
        api.className = util.capFirst(key);
        const apiDefinitions: ApiDefinition_6_0[] = [];

        const logicArray: LogicInfo_7_0[] = map.get(key);
        //类型 ENTITY DTO SQL
        api.moduleType = logicArray[0].moduleType;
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

        // 处理：逻辑基本及出入参数据、逻辑执行服务、逻辑Sql模型
        for (let logic of logicArray) {
            const apiDefinition = new ApiDefinition_6_0();
            apiDefinition.exposeApi = logic.isPublic === "1";

            // 入参处理
            const inputParams: InputParam_6_0[] = [];
            const findInputParam = logicInputParams.filter(m => m.logicId === logic.id && m.dataDomainId !== 'REF');
            const inputAllParams = findInputParam.map(m => inParamConvertV7ToV6(m, models, modelColumns));
            // 将扁平的入参列表转换为树状的列表
            inputAllParams.forEach(m => {
                if(m.parentId === root_parentId){
                    handlerNestParamV6(m, inputAllParams);
                    inputParams.push(m);
                }
            });
            apiDefinition.inputParams = inputParams;

            // 出参处理
            const outParams: OutParam_6_0[] = [];
            const findOutputParam = logicOutputParams.filter(m => m.logicId === logic.id && m.dataDomainId !== 'REF');
            const outAllParams = findOutputParam.map(m => outParamConvertV7ToV6(m, models, modelColumns));
            // 将扁平的出参列表转换为树状的列表
            outAllParams.forEach(m => {
                if(m.parentId === root_parentId){
                    handlerNestParamV6(m, outAllParams);
                    outParams.push(m);
                }
            });
            apiDefinition.outParams = outParams;
            console.log(`---${logic.code}--${logic.name}---inputParams: ${inputParams.length}--outParams: ${outParams.length}`);

            //base
            const apiBase = new ApiDefinitionBase_6_0();
            apiBase.apiType = logic.apiType;
            apiBase.className = util.capFirst(logic.className);
            apiBase.httpType = logic.methodType;
            apiBase.url = logic.url;
            apiBase.methodName = logic.code;
            apiBase.methodDisplayName = logic.name;
            apiBase.status = logic.status === '0' ? "UNFINISH" : "FINISH";
            apiBase.relatedClassName = util.capFirst(logic.className);
            // 7.0当前版本没有实现，设置默认值
            apiBase.maxPageSize = 200;
            apiBase.maxRemoveSize = 200;
            apiBase.enableLog = false;
            apiBase.recordInput = false;
            apiBase.recordOutput = false;
            apiDefinition.base = apiBase;

            // 逻辑图形化中的节点数据：actionNodes、sqlNodes
            if (logic.metadata) {
                const metadata = JSON.parse(logic.metadata) as LogicGraphicMetadata;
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
                        actionNode.methodApiType = func.subType;
                        actionNode.methodName = func.name;
                        actionNode.methodDisplayName = func.displayName;
                    }
                    actionNodes.push(actionNode);
                });

                apiDefinition.actionNodes = actionNodes;
                console.log(`-----actionNodes: ${actionNodes.map(m => m.modelType + "--" + m.modelDisplayName + "--" + m.methodDisplayName).join(', ')}`);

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
                    sqlNode.apiType = m.apiType;
                    sqlNode.sqlType = m.sqlType;
                    sqlNode.sqlStatement = m.sqlStatement;
                    sqlNode.sqlParseStatement = m.sqlParseStatement;
                    sqlNode.refType = m.refType ? m.refType : 'Sql';
                    sqlNode.sqlId = m.refObjId;
                    const sqlModel = sqlInfos.find(model => model.id === m.refObjId);
                    if (sqlModel) {
                        //入参
                        const sqlInputParams = sqlParams.filter(m =>m.sqlId === sqlModel.id && m.type === 'INPUT' );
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
                        const sqlOutputParams = sqlParams.filter(m =>m.sqlId === sqlModel.id && m.type === 'OUTPUT' );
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
                console.log(`-----sqlNodes: ${sqlNodes.map(m => m.apiType + "--" + m.className + "--" + m.name + "--" + m.inputParams?.length + "--" + m.outParams?.length).join(', ')}`);
            }

            apiDefinitions.push(apiDefinition);
        }
        api.apiDefinitions = apiDefinitions;
        apis.push(api);
    }

    MD.setValue('apis', apis);
}

// 将V7版本的入参转换为V6
function inParamConvertV7ToV6(paramV7: LogicInputParam_7_0, models: Model_7_0[], modelColumns: ModelColumn_7_0[]): InputParam_6_0{
    const result = new InputParam_6_0();
    result.id = paramV7.id;
    result.parentId = paramV7.parentId;
    result.buildIn = paramV7.isBuildIn;
    result.propertyDisplayName = paramV7.displayName;
    result.searchRule = paramV7.searchRule;
    result.validateRule = paramV7.validateRule;
    result.requestType = paramV7.requestType;
    result.requestSubType = paramV7.requestSubType;
    result.array = paramV7.isArray !== '0';
    result.notNull = paramV7.isNotNull !== '0';
    result.propertyName = paramV7.name;
    if (paramV7.dataDomainId == 'OBJECT') {
        if (paramV7.name == 'slaveDeleteIds') {
            result.relatedPropertyName = '';
        } else {
            const model = models.find(m => m.id === paramV7.entityAttrId);
            result.relatedPropertyName = model?.code;
        }
        result.propertyType = 'Object';
    } else {
        const modelColumn = modelColumns.find(m => m.id === paramV7.entityAttrId);
        result.relatedPropertyName = modelColumn?.fieldName;
        result.propertyType = paramV7.codeFieldType;
    }
    return result;
}

// 将V7版本的出参转换为V6
function outParamConvertV7ToV6(paramV7: LogicOutputParam_7_0, models: Model_7_0[], modelColumns: ModelColumn_7_0[]): OutParam_6_0{
    const result = new OutParam_6_0()
    result.id = paramV7.id;
    result.parentId = paramV7.parentId;
    result.propertyDisplayName = paramV7.displayName;
    result.array = paramV7.isArray !== '0';
    result.propertyName = paramV7.name;
    result.returnRule = paramV7.returnRule;
    if (paramV7.dataDomainId == 'OBJECT') {
        const model = models.find(m => m.id === paramV7.entityAttrId);
        result.relatedPropertyName = model?.code;
        result.propertyType = 'Object';
    } else {
        const modelColumn = modelColumns.find(m => m.id === paramV7.entityAttrId);
        result.relatedPropertyName = modelColumn?.fieldName;
        result.propertyType = paramV7.codeFieldType;
    }

    return result;
}

// 将扁平的出参列表转换为树状的列表
function handlerNestParamV6<T>(parent: ApiParamBase<T>, allNodes: ApiParamBase<T>[]){
    const children = allNodes.filter(m => m.parentId === parent.id);
    if(children){
        children.forEach(m => {
            parent.children.push(m);
            handlerNestParamV6(m, allNodes);
        });
    }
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
