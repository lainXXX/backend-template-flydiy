import {MD, util} from '@flydiy/sandbox';
import {Model_7_0, ModelColumn_7_0} from "./02-init-model.ftpl";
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
            const logic = findWorkFlow(logicArray);
            if (logic) {
                const model = findModel(models, logic.referenceId)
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

            //入参
            const inputParams: InputParam_6_0[] = [];
            const findInputParam = findInputParams(logicInputParams, logic.id);
            for (const logicInputParam of findNameInputParams(findInputParam)) {
                if (logicInputParam.dataDomainId == 'REF') continue;
                const inputParam = new InputParam_6_0()
                if (logicInputParam.dataDomainId == 'OBJECT') {
                    if (logicInputParam.name == 'slaveDeleteIds') {
                        inputParam.relatedPropertyName = '';
                    } else {
                        const model = findModel(models, logicInputParam.entityAttrId)
                        inputParam.relatedPropertyName = model.code;
                    }
                    inputParam.propertyType = 'Object';
                } else {
                    const modelColumn = findModuleColumn(modelColumns, logicInputParam.entityAttrId);
                    inputParam.relatedPropertyName = modelColumn.fieldName;
                    inputParam.propertyType = logicInputParam.codeFieldType;
                }
                inputParam.buildIn = logicInputParam.isBuildIn;
                inputParam.propertyDisplayName = logicInputParam.displayName;
                inputParam.searchRule = logicInputParam.searchRule;
                inputParam.validateRule = logicInputParam.validateRule;
                inputParam.requestType = logicInputParam.requestType;
                inputParam.array = logicInputParam.isArray !== '0';
                inputParam.notNull = logicInputParam.isNotNull !== '0';
                inputParam.propertyName = logicInputParam.name;
                const childrenInputParams: InputParam_6_0[] = [];
                if (logicInputParam.dataDomainId == 'OBJECT') {
                    inputParam.propertyType = 'Object';
                    for (const children of findChildrenInputParams(findInputParam, logicInputParam.id)) {
                        if (children.dataDomainId == 'REF') continue;
                        const childrenInputParam = new InputParam_6_0()
                        if (logicInputParam.name == 'slaveDeleteIds') {
                            childrenInputParam.relatedPropertyName = '';
                        } else {
                            const column = findModuleColumn(modelColumns, children.entityAttrId);
                            childrenInputParam.relatedPropertyName = column.fieldName;
                        }
                        childrenInputParam.buildIn = children.isBuildIn;
                        childrenInputParam.propertyDisplayName = children.displayName;
                        childrenInputParam.searchRule = children.searchRule;
                        childrenInputParam.validateRule = children.validateRule;
                        childrenInputParam.requestType = children.requestType;
                        childrenInputParam.array = children.isArray !== '0';
                        childrenInputParam.notNull = children.isNotNull !== '0';
                        childrenInputParam.propertyName = children.name;
                        childrenInputParam.propertyType = children.codeFieldType;
                        childrenInputParams.push(childrenInputParam);
                    }
                }
                inputParam.children = childrenInputParams;
                inputParams.push(inputParam);
            }
            apiDefinition.inputParams = inputParams;

            //出参
            const outParams: OutParam_6_0[] = [];
            const findOutputParam = findOutputParams(logicOutputParams, logic.id);
            for (const logicOutputParam of findNameOutputParams(findOutputParam, logic.apiType)) {
                if (logicOutputParam.dataDomainId == 'REF') continue;
                const outputParam = new OutParam_6_0()
                if (logicOutputParam.dataDomainId == 'OBJECT') {
                    const model = findModel(models, logicOutputParam.entityAttrId)
                    outputParam.relatedPropertyName = model.code;
                    outputParam.propertyType = 'Object';
                } else {
                    const modelColumn = findModuleColumn(modelColumns, logicOutputParam.entityAttrId);
                    outputParam.relatedPropertyName = modelColumn.fieldName;
                    outputParam.propertyType = logicOutputParam.codeFieldType;
                }
                outputParam.propertyDisplayName = logicOutputParam.displayName;
                outputParam.array = logicOutputParam.isArray !== '0';
                outputParam.propertyName = logicOutputParam.name;
                outputParam.returnRule = logicOutputParam.returnRule;
                const childrenOutputParams: OutParam_6_0[] = [];
                if (logicOutputParam.dataDomainId === 'OBJECT') {
                    outputParam.propertyType = 'Object';
                    for (const children of findChildrenOutputParams(findOutputParam, logicOutputParam.id)) {
                        if (children.dataDomainId == 'REF') continue;
                        const childrenOutputParam = new OutParam_6_0()
                        childrenOutputParam.propertyDisplayName = children.displayName;
                        const modelColumn = findModuleColumn(modelColumns, children.entityAttrId);
                        childrenOutputParam.relatedPropertyName = modelColumn.fieldName;
                        childrenOutputParam.array = children.isArray !== '0';
                        childrenOutputParam.propertyName = children.name;
                        childrenOutputParam.propertyType = children.codeFieldType;
                        childrenOutputParam.returnRule = children.returnRule;
                        childrenOutputParams.push(childrenOutputParam);
                    }
                }
                outputParam.children = childrenOutputParams;
                outParams.push(outputParam);
            }
            apiDefinition.outParams = outParams;
            console.log(`---${logic.name}--inputParams: ${inputParams.length}--outParams: ${outParams.length}`);

            //base
            const apiBase = new ApiDefinitionBase_6_0();
            apiBase.apiType = convertApiType(logic.apiType);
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
                        const sqlInputParams = getSqlInputParams(sqlParams, sqlModel.id);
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
                        const sqlOutputParams = getSqlOutputParams(sqlParams, sqlModel.id)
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

    // 备注：已经移除，调整至逻辑Sql模型数据中：sql
    // for (const sqlInfo of sqlInfos){
    //   if (sqlInfo.apiType == 'SEARCH' || sqlInfo.apiType == 'FIND_BY_ID' || sqlInfo.apiType == 'FINDALL'){
    //     const logicInfo = getLogicInfo(logicInfos,sqlInfo.logicId);
    //     const api = new Api_6_0();
    //     api.moduleType = 'SQL';
    //     api.className = util.capFirst(logicInfo.className) + 'Sql';
    //
    //     const apiDefinitions: ApiDefinition_6_0[] = [];
    //     const apiDefinition = new ApiDefinition_6_0();
    //     apiDefinition.exposeApi = logicInfo.isPublic === "1" ? true: false;
    //
    //     //入参
    //     const sqlInputParams = getSqlInputParams(sqlParams,sqlInfo.id);
    //     const inputParams: InputParam_6_0[] = [];
    //     for (const logicInputParam of sqlInputParams) {
    //       const inputParam = new InputParam_6_0()
    //       inputParam.propertyDisplayName = logicInputParam.displayName;
    //       inputParam.array = logicInputParam.isArray === '0' ? false : true;
    //       inputParam.propertyName = logicInputParam.name;
    //       inputParam.propertyType = logicInputParam.codeFieldType;
    //       //暂时没有，赋默认值
    //       inputParam.buildIn = false;
    //       // inputParam.searchRule = '';
    //       // inputParam.relatedPropertyName = '';
    //       // inputParam.validateRule = '';
    //       // inputParam.requestType = '';
    //       inputParam.notNull = false;
    //       inputParam.children = [];
    //       inputParams.push(inputParam);
    //     }
    //     apiDefinition.inputParams = inputParams;
    //
    //     //出参
    //     const sqlOutputParams = getSqlOutputParams(sqlParams,sqlInfo.id)
    //     const outParams: OutParam_6_0[] = [];
    //     for (const logicOutputParam of sqlOutputParams) {
    //       const outputParam = new OutParam_6_0()
    //       outputParam.propertyDisplayName = logicOutputParam.displayName;
    //       outputParam.array = logicOutputParam.isArray === '0' ? false : true;
    //       outputParam.propertyName = logicOutputParam.name;
    //       outputParam.propertyType = logicOutputParam.codeFieldType;
    //       //暂时没有，赋默认值
    //       // outputParam.relatedPropertyName = '';
    //       // outputParam.returnRule = '';
    //       outputParam.children = [];
    //       outParams.push(outputParam);
    //     }
    //     apiDefinition.outParams = outParams;
    //
    //     //sqlDetail
    //     const sqlDetail = new SqlDetail_6_0();
    //     sqlDetail.sqlType = 'SQL';
    //     sqlDetail.sqlStatemen = sqlInfo.sqlStatement;
    //     sqlDetail.sqlParseStatement = sqlInfo.sqlParseStatement;
    //     apiDefinition.sqlDetail = sqlDetail;
    //
    //     //base
    //     const apiBase = new ApiDefinitionBase_6_0();
    //     apiBase.apiType = convertApiType(sqlInfo.apiType);
    //     apiBase.className = util.capFirst(logicInfo.className) + 'Sql';
    //     apiBase.httpType = logicInfo.methodType;
    //     apiBase.url = logicInfo.url;
    //     apiBase.methodName = sqlInfo.name;
    //     apiBase.methodDisplayName = logicInfo.name;
    //     apiBase.status = logicInfo.status === '0' ? "UNFINISH": "FINISH";
    //
    //     // 7.0当前版本没有实现，设置默认值
    //     apiBase.maxPageSize = 200;
    //     apiBase.maxRemoveSize = 200;
    //     apiBase.enableLog = false;
    //     apiBase.recordInput = false;
    //     apiBase.recordOutput = false;
    //     apiDefinition.base = apiBase;
    //
    //     apiDefinitions.push(apiDefinition);
    //     api.apiDefinitions = apiDefinitions;
    //     // 备注：已经移除，调整至逻辑中的Sql组件中：sql
    //     apis.push(api);
    //   }
    // }

    MD.setValue('apis', apis);
}

/**
 * 根据logicId获取逻辑
 * @param logicInfos
 */
function findWorkFlow(logicInfos: LogicInfo_7_0[]): LogicInfo_7_0 {
    for (const logicInfo of logicInfos) {
        if (logicInfo.apiType === 'START_WORK_FLOW') {
            return logicInfo;
        }
    }
    return null;
}

/**
 * 根据referenceId查询模型信息
 * @param models
 * @param referenceId
 */
function findModel(models: Model_7_0[], referenceId: string): Model_7_0 {
    for (const model of models) {
        if (model.id === referenceId) {
            return model;
        }
    }
    return null;
}

/**
 * 根据logicId查询入参
 * @param inputParams
 * @param logicId
 */
function findInputParams(inputParams: LogicInputParam_7_0[], logicId: string): LogicInputParam_7_0[] {
    const logicInputParams: LogicInputParam_7_0[] = [];
    for (const inputParam of inputParams) {
        if (inputParam.logicId === logicId) {
            logicInputParams.push(inputParam);
        }
    }
    return logicInputParams;
}

/**
 * 根据logicId查询出参
 * @param outputParams
 * @param logicId
 */
function findOutputParams(outputParams: LogicOutputParam_7_0[], logicId: string): LogicOutputParam_7_0[] {
    const logicOutputParams: LogicOutputParam_7_0[] = [];
    for (const outputParam of outputParams) {
        if (outputParam.logicId === logicId) {
            logicOutputParams.push(outputParam);
        }
    }
    return logicOutputParams;
}

/**
 * 处理logic入参
 * @param inputParams
 */
function findNameInputParams(inputParams: LogicInputParam_7_0[]): LogicInputParam_7_0[] {
    const logicInputParams: LogicInputParam_7_0[] = [];
    for (const inputParam of inputParams) {
        if (inputParam.dataDomainId === 'OBJECT' && inputParam.parentId == '00000000000000000000000000000000') {
            for (const input of inputParams) {
                if (inputParam.id === input.parentId) {
                    logicInputParams.push(input);
                }
            }
        }
    }
    return logicInputParams;
}

/**
 * 处理logic出参
 * @param outputParams
 * @param apiType
 */
function findNameOutputParams(outputParams: LogicOutputParam_7_0[], apiType: string): LogicOutputParam_7_0[] {
    const logicOnputParams: LogicOutputParam_7_0[] = [];
    if (apiType == 'SEARCH') {
        for (const outputParam of outputParams) {
            if (outputParam.dataDomainId === 'OBJECT' && outputParam.parentId == '00000000000000000000000000000000') {
                for (const findChildrenOutputParam of findChildrenOutputParams(outputParams, outputParam.id)) {
                    if (findChildrenOutputParam.dataDomainId === 'OBJECT') {
                        return findChildrenOutputParams(outputParams, findChildrenOutputParam.id);
                    }
                }
            }
        }
    } else {
        for (const outputParam of outputParams) {
            if (outputParam.dataDomainId === 'OBJECT' && outputParam.parentId == '00000000000000000000000000000000') {
                return findChildrenOutputParams(outputParams, outputParam.id);
            }
        }
    }

    return logicOnputParams;
}

/**
 * 根据parentId查询入参children
 * @param inputParams
 * @param parentId
 */
function findChildrenInputParams(inputParams: LogicInputParam_7_0[], parentId: string): LogicInputParam_7_0[] {
    const logicInputParams: LogicInputParam_7_0[] = [];
    for (const inputParam of inputParams) {
        if (inputParam.parentId === parentId) {
            logicInputParams.push(inputParam);
        }
    }
    return logicInputParams;
}

/**
 * 根据parentId查询出参children
 * @param outputParams
 * @param parentId
 */
function findChildrenOutputParams(outputParams: LogicOutputParam_7_0[], parentId: string): LogicOutputParam_7_0[] {
    const logicOutputParams: LogicOutputParam_7_0[] = [];
    for (const outputParam of outputParams) {
        if (outputParam.parentId === parentId) {
            logicOutputParams.push(outputParam);
        }
    }
    return logicOutputParams;
}

/**
 * 根据entityAttrId查询实体字段
 * @param modelColumns
 * @param entityAttrId
 */
function findModuleColumn(modelColumns: ModelColumn_7_0[], entityAttrId: string): ModelColumn_7_0 {
    for (const modelColumn of modelColumns) {
        if (modelColumn.id === entityAttrId) {
            return modelColumn;
        }
    }
    return null;
}

/**
 * 根据logicId获取逻辑
 * @param logicInfos
 * @param logicId
 */
function getLogicInfo(logicInfos: LogicInfo_7_0[], logicId: string): LogicInfo_7_0 {
    for (const logicInfo of logicInfos) {
        if (logicInfo.id === logicId) {
            return logicInfo;
        }
    }
    return null;
}

/**
 * 获取sql入参
 * @param sqlParams
 * @param sqlId
 */
function getSqlInputParams(sqlParams: SqlParam_7_0[], sqlId: string): SqlParam_7_0[] {
    const sqlParamArray: SqlParam_7_0[] = [];
    for (const sqlParam of sqlParams) {
        if (sqlParam.sqlId === sqlId && sqlParam.type === 'INPUT') {
            sqlParamArray.push(sqlParam);
        }
    }
    return sqlParamArray;
}

/**
 * 获取sql出参
 * @param sqlParams
 * @param sqlId
 */
function getSqlOutputParams(sqlParams: SqlParam_7_0[], sqlId: string): SqlParam_7_0[] {
    const sqlParamArray: SqlParam_7_0[] = [];
    for (const sqlParam of sqlParams) {
        if (sqlParam.sqlId === sqlId && sqlParam.type === 'OUTPUT') {
            sqlParamArray.push(sqlParam);
        }
    }
    return sqlParamArray;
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
    apiOrders: ApiOrder_6_0[];
    inputParams: InputParam_6_0[];
    outParams: OutParam_6_0[];
    sqlDetail: SqlDetail_6_0;
    actionNodes: LogicActionNode_7_0[];
    sqlNodes: LogicSqlNode_7_0[];
    base: ApiDefinitionBase_6_0;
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

export class InputParam_6_0 {
    buildIn: boolean;//是否内置参数true false
    propertyDisplayName: string;//入参显示名
    searchRule: string;//查询规则
    relatedPropertyName: string;//DTO主表PO属性名
    validateRule: string;//验证规则
    requestType: string;//请求类型 BODY QUERY
    array: boolean;//是否数组true false
    children: InputParam_6_0[];//子级
    notNull: boolean;//true false
    propertyName: string;//属性名
    propertyType: string;//java类型
}

export class OutParam_6_0 {
    propertyDisplayName: string;//出参显示名
    relatedPropertyName: string;//DTO主表PO属性名
    array: boolean;//是否数组true false
    children: OutParam_6_0[];//子级节点
    propertyName: string;//属性名
    propertyType: string;//属性Java数据类型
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
