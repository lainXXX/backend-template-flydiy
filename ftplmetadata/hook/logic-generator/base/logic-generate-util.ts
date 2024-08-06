import {
    DataModelVO,
    LogicInputParamVO,
    LogicOutputParamVO,
    LogicParamBase,
    LogicSqlParamVO,
    LogicVariableVO,
    LogicVO
} from '../logic-vo';
import {LogicGenerateData} from '../logic-node';
import {AssignRow, AssignRowDetail, LogicNodeCallType, LogicGetByIdVO} from '../interface';
import {StringBuilder} from './string-builder';
import {LogicManagerUtil} from '../logic-manager';
import {UUIDUtil} from "./uuid";

export class LogicGenerateUtil {
    /**
     *  列表对象默认的后缀：xxx + ‘es’
     */
    public static PARAM_LIST_SUFFIX = 'es';
    /**
     * 默认的缩进字符串倍数
     */
    public static DEFAULT_TIMES_SPACE = 2;

    /**
     * 分页查询接口的模型类型：SEARCH
     */
    public static DEFAULT_PAGE_TYPE = ['SEARCH', 'ADVANCE_SEARCH', 'FUZZY_SEARCH'];

    /**
     *  高级查询
     */
    public static DEFAULT_ADVANCE = ['ADVANCE_SEARCH', 'ADVANCE_FINDONE_BY_PARAM', 'ADVANCE_FINDALL', 'ADVANCE_COUNT_SEARCH'];

    /**
     *  模糊查询
     */
    public static DEFAULT_FUZZY = ['FUZZY_SEARCH', 'FUZZY_FINDALL'];
    /**
     *  使用查询规则的Api类型
     */
    public static DEFAULT_SEARCH_RULE = ['SEARCH', 'FINDALL', 'FINDONE_BY_PARAM', 'COUNT_SEARCH', 'DELETE_BY_PARAM', 'EXPORT'];
    /**
     *  使用脱敏规则的Api类型
     */
    public static DEFAULT_RETURN_TYPE = ['FINDALL', 'ADVANCE_FINDALL', 'BATCH_FINDONE', 'BATCH_CREATE', 'EXPORT', 'TREE_LIST', 'FUZZY_FINDALL'];

    public static ADVANCE = 'Advance';

    public static DEFAULT_EXPORT_TYPE = 'EXPORT';
    public static DEFAULT_IMPORT_TYPE = 'IMPORT';
    /**
     * 分页查询接口的默认方法后缀名称：pagelistMetood
     */
    public static DEFAULT_PAGE_METHOD = 'pagelistMetood';
    public static DEFAULT_NONE_TYPE = 'NONE';
    /**
     * DTO对象的后缀：Master
     */
    public static DEFAULT_DTO_SUFFIX = 'Master';

    /**
     * 针对列表对象进行赋值时，当前循环对象变量名的前缀：current_，避免与出入参、其他变量重复
     */
    public static DEFAULT_EACH_PARAM_PREFIX = 'current_';
    /**
     * 分页查询的查询默认的变量名称，设置系统变量：
     *    pageIndex：01524d2d394849gggc040a2a3158ko62（变量Id）
     *    pageSize：01524d2d394849gu85gqw6a2a31ap100（变量Id）
     */
    public static DEFAULT_PAGE_QUERY_VAR_NAME = 'varPageQuery';
    public static DEFAULT_SQL_PAGE_QUERY_VAR_NAME = 'varSqlPageQuery';
    public static DEFAULT_PAGE_INDEX_VAR_ID = '01524d2d394849gggc040a2a3158ko62';
    public static DEFAULT_PAGE_SIZE_VAR_ID = '01524d2d394849gu85gqw6a2a31ap100';
    public static DEFAULT_PAGE_OBJECT_ID = '01524d2d394849gggc040a2a3n5r1dq8';
    public static DEFAULT_ROOT_ID = '00000000000000000000000000000000';

    /**
     根据参数类型及变量引用对象Id，获取参数的定义
     @param paramType 参数类型：INPUT、OUTPUT、VARIABLE、SQL、MODEL
     @param paramId 参数Id
     @param logicData 逻辑定义数据，包括：出入参、变量、Sql模型等数据
     @return LogicParamBase 参数的定义
     */
    public static getParamById<T extends LogicParamBase<T>>(paramType: string, paramId: string, logicData: LogicGenerateData): T | undefined {
        const varMap = new Map();
        switch (paramType) {
            case 'INPUT':
                this.getAllTreeNode(logicData.inputParams, varMap);
                break;
            case 'OUTPUT':
                this.getAllTreeNode(logicData.outputParams, varMap);
                break;
            case 'VARIABLE':
                this.getAllTreeNode(logicData.variables, varMap);
                break;
            case 'MODEL':
                this.getAllTreeNode(logicData.dataModels, varMap);
                break;
            case 'SQL':
                for (const sqlModel of logicData.sqlModels) {
                    const sqlModelParam: LogicSqlParamVO = {
                        id: sqlModel.id,
                        parentId: this.DEFAULT_ROOT_ID,
                        name: sqlModel.name,
                        displayName: sqlModel.name,
                        dataDomainId: LogicManagerUtil.DATA_DOMAIN_OBJECT,
                        datatype: 'object',
                        isArray: false,
                        remark: '',
                        sort: 0,
                        sqlId: sqlModel.id,
                        type: 'SQL',
                        children: [],
                    };
                    varMap.set(sqlModel.id, sqlModelParam);
                    sqlModel.inputParams.forEach(m => varMap.set(m.id, m));
                    sqlModel.outputParams.forEach(m => varMap.set(m.id, m));
                }
                break;
            case 'SQL-INPUT':
            case 'SQL-OUTPUT':
                for (const sqlModel of logicData.sqlModels) {
                    const inParamId = LogicManagerUtil.PARAM_SQL_INPUT_PREFIX + '-' + sqlModel.id;
                    const sqlInputParam: LogicSqlParamVO = {
                        id: inParamId,
                        parentId: sqlModel.id,
                        name: LogicManagerUtil.PARAM_SQL_INPUT_PREFIX + '-' + sqlModel.name,
                        displayName: LogicManagerUtil.PARAM_SQL_INPUT_PREFIX + '-' + sqlModel.name,
                        dataDomainId: LogicManagerUtil.DATA_DOMAIN_OBJECT,
                        datatype: 'object',
                        isArray: false,
                        remark: '',
                        sort: 0,
                        sqlId: sqlModel.id,
                        type: 'SQL',
                        children: [],
                    };
                    varMap.set(inParamId, sqlInputParam);
                    const outParamId = LogicManagerUtil.PARAM_SQL_OUTPUT_PREFIX + '-' + sqlModel.id;
                    const sqlOutParam: LogicSqlParamVO = {
                        id: outParamId,
                        parentId: sqlModel.id,
                        name: LogicManagerUtil.PARAM_SQL_OUTPUT_PREFIX + '-' + sqlModel.name,
                        displayName: LogicManagerUtil.PARAM_SQL_OUTPUT_PREFIX + '-' + sqlModel.name,
                        dataDomainId: LogicManagerUtil.DATA_DOMAIN_OBJECT,
                        datatype: 'object',
                        isArray: false,
                        remark: '',
                        sort: 0,
                        sqlId: sqlModel.id,
                        type: 'SQL',
                        children: [],
                    };
                    varMap.set(outParamId, sqlOutParam);
                    sqlModel.inputParams.forEach(m => varMap.set(m.id, m));
                    sqlModel.outputParams.forEach(m => varMap.set(m.id, m));
                }
                break;
        }
        return varMap.get(paramId);
    }

    /**
     * 根据属性Id，递归查找参数下的参数对象
     * @param params 所有的参数列表
     * @param result 转换后的Map
     */
    private static getAllTreeNode<T extends LogicParamBase<T>>(params: T[], result: Map<string, T>) {
        for (const param of params) {
            result.set(param.id, param);
            if (param.children && param.children.length > 0) {
                this.getAllTreeNode(param.children, result);
            }
        }
    }

    /**
     * 获取参数的数据类型
     * @param logicType  逻辑类型：BACKEND、FRONTEND
     * @param paramType  变量类型：INPUT、OUTPUT、VARIABLE
     * @param paramBase 参数对象
     * @param logicData 逻辑定义数据，包括：出入参、变量、Sql模型等数据
     * @param mainAssign 上一级的递归对象，用例生成：mainVar.setXXX所用；
     */
    public static getParamDataType<T extends LogicParamBase<T>>(logicType: string, paramType: string, paramBase: T, logicData: LogicGenerateData, mainAssign: string | undefined): string {
        // 需要获取类型的参数为逻辑节点的将特殊处理
        let logicClassName = logicData.className;
        let logicCode = logicData.code;
        let apiType = logicData.apiType;

        const domainData = logicData.dataTypes.find(m => m.id === paramBase.dataDomainId);
        // 基础类型的处理
        if (domainData && domainData.id !== LogicManagerUtil.DATA_DOMAIN_OBJECT) {
            return domainData.codeFieldType ? domainData.codeFieldType : '';
        }

        const isPaginatedApi = this.DEFAULT_PAGE_TYPE.includes(apiType) && logicData.subType !== 'CONNECTOR';
        // VO和LogicVo的判断
        const isModel = apiType !== this.DEFAULT_NONE_TYPE && logicData.subType !== 'CONNECTOR';
        const variableParam = paramBase as LogicVariableVO;
        const varParamType = variableParam.refParamType ? variableParam.refParamType : 'OUTPUT';
        // 根据节点类型处理对象类型的后缀
        const nodeId = variableParam?.nodeId;
        let varSuffix = LogicManagerUtil.getApiTypeSuffix(varParamType, apiType, isModel);
        if (nodeId) {
            const refLogicData = logicData.logicDataByNodeId.get(nodeId);
            if (refLogicData) {
                logicClassName = refLogicData.className;
                logicCode = refLogicData.code;
                if (refLogicData.apiType) {
                    apiType = refLogicData.apiType;
                }
            }
            // 根据节点类型，处理变量的类型的后缀
            if (nodeId.startsWith('actionLogicNode')) {
                // 检查变量是否来自服务节点
                varSuffix = LogicManagerUtil.getApiTypeSuffix(varParamType, apiType, true);
            } else if (nodeId.startsWith('funcLogicNode')) {
                varSuffix = 'LogicVO';
            } else if (nodeId.startsWith('userLogicNode')) {
                const subParamName = this.getVarRawName(LogicManagerUtil.toUpperFirstCase(variableParam.name));
                return mainAssign
                    ? `${LogicManagerUtil.toUpperFirstCase(mainAssign)}.${subParamName}`
                    : subParamName;
            } else if (nodeId.startsWith('connectorLogicNode')) {
                varSuffix = varSuffix.replace('Logic', '');
            }
        }
        // 对象类型的处理
        if (domainData && domainData.id === LogicManagerUtil.DATA_DOMAIN_OBJECT) {
            logicClassName = LogicManagerUtil.toUpperFirstCase(logicClassName);
            logicCode = LogicManagerUtil.toUpperFirstCase(logicCode);
            let subParamName = mainAssign ? LogicManagerUtil.toUpperFirstCase(paramBase.name) : '';
            subParamName = this.getVarRawName(subParamName);
            let upperMainAssign = mainAssign ? LogicManagerUtil.toUpperFirstCase(mainAssign) : '';
            upperMainAssign = this.getVarRawName(upperMainAssign);
            switch (paramType) {
                case 'INPUT':
                    logicClassName = LogicManagerUtil.toUpperFirstCase(logicData.logicPrefixClassName!) + logicClassName;
                    // eslint-disable-next-line no-case-declarations
                    const inSuffix = LogicManagerUtil.getApiTypeSuffix(paramType, apiType, false);
                    // eslint-disable-next-line no-case-declarations
                    if (mainAssign) {
                        // 支持三级
                        if (variableParam.parentId) {
                            const mainParam = this.getParamById('INPUT', variableParam.parentId, logicData);
                            const mainmainParam = mainParam as LogicInputParamVO;
                            if (mainmainParam && mainmainParam.parentId !== this.DEFAULT_ROOT_ID) {
                                // 当有第三级时追加第二层
                                if (mainParam?.name) {
                                    let twoName = LogicManagerUtil.toUpperFirstCase(mainParam?.name);
                                    twoName = this.getVarRawName(twoName);
                                    return `${logicClassName + logicCode + inSuffix}.${logicClassName + logicCode + twoName + inSuffix}.${logicClassName + logicCode + twoName + subParamName + inSuffix}`;
                                }
                            }
                        }
                        return `${logicClassName + logicCode + inSuffix}.${logicClassName + logicCode + subParamName + inSuffix}`;
                    } else {
                        return `${logicClassName + logicCode + subParamName + inSuffix}`;
                    }
                case 'OUTPUT':
                    logicClassName = LogicManagerUtil.toUpperFirstCase(logicData.logicPrefixClassName!) + logicClassName;
                    // eslint-disable-next-line no-case-declarations
                    const outSuffix = LogicManagerUtil.getApiTypeSuffix(paramType, apiType, false);
                    // paramBase.name = this.getVarRawName(paramBase.name); //?????
                    // 分页查询接口特殊处理：去除出参包装类类型时，不能将Rows的类型包含进去
                    if (isPaginatedApi) {
                        const paramRawName = this.getVarRawName(paramBase.name);
                        const main = logicClassName + logicCode + outSuffix;
                        const submain = logicClassName + logicCode + upperMainAssign + subParamName + outSuffix;
                        return (mainAssign === 'data' && subParamName === 'Rows') || (paramRawName === 'data') ||
                        main === submain
                            ? `${logicClassName + logicCode + outSuffix}`
                            : `${logicClassName + logicCode + outSuffix}.${logicClassName + logicCode + upperMainAssign + subParamName + outSuffix}`;
                    }

                    if (mainAssign) {
                        // 支持三级
                        if (variableParam.parentId) {
                            const mainParam = this.getParamById('OUTPUT', variableParam.parentId, logicData);
                            const mainmainParam = mainParam as LogicOutputParamVO;
                            if (mainmainParam && mainmainParam.parentId !== this.DEFAULT_ROOT_ID) {
                                // 当有第三级时追加第二层
                                if (mainParam?.name) {
                                    let twoName = LogicManagerUtil.toUpperFirstCase(mainParam?.name);
                                    twoName = this.getVarRawName(twoName);
                                    return `${logicClassName + logicCode + outSuffix}.${logicClassName + logicCode + twoName + outSuffix}.${logicClassName + logicCode + twoName + subParamName + outSuffix}`;
                                }
                            }
                        }
                    }

                    return mainAssign
                        ? `${logicClassName + logicCode + outSuffix}.${logicClassName + logicCode + subParamName + outSuffix}`
                        : `${logicClassName + logicCode + subParamName + outSuffix}`;
                case 'VARIABLE': {
                    if (isModel) {
                        logicClassName = LogicManagerUtil.toUpperFirstCase(logicData.basicPrefixClassName!) + logicClassName;
                    }
                    let paramRealType = paramBase as LogicVariableVO;
                    // 自定义变量生成为数据模型的VO的规则
                    const isCustomVariable = paramRealType.isCustom;
                    // 处理分页包装类，去除包装类，获取实际的返回对象
                    if (isPaginatedApi && paramRealType.children.length > 0) {
                        const childType = paramRealType.children.find(m => m.dataDomainId === LogicManagerUtil.DATA_DOMAIN_OBJECT);
                        // 定义分页查询主对象(带有pagesize和pageindex的对象)是没有refObjectType会导致下面数据异常
                        if (childType && !paramRealType.refObjectType) {
                            paramRealType = childType as LogicVariableVO;
                        }
                    }
                    if (paramRealType) {
                        const varObjectType = paramRealType.refObjectType ? paramRealType.refObjectType : '';
                        switch (varObjectType) {
                            case 'ENTITY': {
                                // 当变量引用的对象为数据模型时，需要重新设置类名后缀
                                varSuffix = LogicManagerUtil.getApiTypeSuffix(varParamType, apiType, true);
                                const method = logicData.dataModelMethods.find(m => m.subType === apiType);
                                const methodCode = method ? LogicManagerUtil.toUpperFirstCase(method.name) : '';
                                // 处理引用对象为数据模型规则：数据模型--模型Code+后缀；主从模型--模型Code+Master+后缀
                                const model = logicData.dataModels.find(m => m.id === paramRealType.refObjectId);
                                const upperModelName = model ? LogicManagerUtil.toUpperFirstCase(model.name) : '';
                                const varPrefix = LogicManagerUtil.toUpperFirstCase(logicData.basicPrefixClassName!);
                                // 自定义变量生成固定的类名
                                if (isCustomVariable === '1') {
                                    return `${varPrefix}${upperModelName}VO`;
                                }
                                // 分页查询接口特殊处理：去除出参包装类类型时，不能将Rows的类型包含进去
                                if (isPaginatedApi && varParamType === 'OUTPUT') {
                                    return mainAssign === this.DEFAULT_PAGE_METHOD || upperMainAssign === upperModelName + varSuffix
                                        ? `${varPrefix + upperModelName + varSuffix}`
                                        : `${varPrefix + upperMainAssign + upperModelName + varSuffix}`;
                                }
                                // 导入导出接口特殊处理：需要添加方法名称，用来区分类型不同调用对象
                                // eslint-disable-next-line no-mixed-operators
                                if ((apiType === this.DEFAULT_EXPORT_TYPE || apiType === this.DEFAULT_IMPORT_TYPE) && varParamType === 'INPUT') {
                                    return mainAssign
                                        ? `${varPrefix + upperMainAssign + methodCode + upperModelName + varSuffix}`
                                        : `${varPrefix + upperModelName + methodCode + varSuffix}`;
                                }
                                // && 分页查询接口特殊处理：去除出参包装类类型时，不能将Rows的类型包含进去(防止重复类名出现)
                                return mainAssign && upperMainAssign !== upperModelName + varSuffix
                                    ? `${varPrefix + upperMainAssign + upperModelName + varSuffix}`
                                    : `${varPrefix + upperModelName + varSuffix}`;
                            }
                            case 'DTO': {
                                // 当变量引用的对象为数据模型时，需要重新设置类名后缀
                                varSuffix = LogicManagerUtil.getApiTypeSuffix(varParamType, apiType, true);
                                const method = logicData.dataModelMethods.find(m => m.subType === apiType);
                                const methodCode = method ? LogicManagerUtil.toUpperFirstCase(method.name) : '';
                                // 处理引用对象为数据模型规则：数据模型--模型Code+后缀；主从模型--模型Code+Master+后缀
                                const model = logicData.dataModels.find(m => m.id === paramRealType.refObjectId);
                                const upperModelName = model ? LogicManagerUtil.toUpperFirstCase(model.name) : '';
                                const varPrefix = LogicManagerUtil.toUpperFirstCase(logicData.basicPrefixClassName!);
                                // 自定义变量生成固定的类名
                                if (isCustomVariable === '1') {
                                    return `${varPrefix}${upperModelName}MasterListVO`;
                                }
                                // 分页查询接口特殊处理：去除出参包装类类型时，不能将Rows的类型包含进去
                                if (isPaginatedApi && varParamType === 'OUTPUT') {
                                    if (mainAssign) {
                                        return mainAssign === this.DEFAULT_PAGE_METHOD
                                            ? `${varPrefix + upperModelName + this.DEFAULT_DTO_SUFFIX + methodCode + varSuffix}`
                                            : `${varPrefix + upperMainAssign + this.DEFAULT_DTO_SUFFIX + methodCode + varSuffix}.${varPrefix + upperMainAssign + this.DEFAULT_DTO_SUFFIX + methodCode + upperModelName + varSuffix}`;
                                    } else {
                                        return `${varPrefix + upperModelName + this.DEFAULT_DTO_SUFFIX + methodCode + varSuffix}`;
                                    }
                                }

                                return mainAssign
                                    ? `${varPrefix + upperMainAssign + this.DEFAULT_DTO_SUFFIX + methodCode + varSuffix}.${varPrefix + upperMainAssign + this.DEFAULT_DTO_SUFFIX + methodCode + upperModelName + varSuffix}`
                                    : `${varPrefix + upperModelName + this.DEFAULT_DTO_SUFFIX + methodCode + varSuffix}`;
                            }
                            case 'CONNECTOR': {
                                const method = logicData.connectorNodeMethodName;
                                const methodCode = method ? LogicManagerUtil.toUpperFirstCase(method) : '';
                                // 连接器变量在右边只能是使用出参赋值 按照output来定义  VO
                                const inSuffix = LogicManagerUtil.getApiTypeSuffix('OUTPUT', apiType, true);
                                if (mainAssign) {
                                    // 支持三级
                                    if (variableParam.parentId) {
                                        const mainParam = this.getParamById('VARIABLE', variableParam.parentId, logicData);
                                        const mainMainParam = mainParam as LogicInputParamVO;
                                        if (mainMainParam && mainMainParam.parentId !== this.DEFAULT_ROOT_ID) {
                                            // 当有第三级时追加第二层
                                            if (mainParam?.name) {
                                                let twoName = LogicManagerUtil.toUpperFirstCase(mainParam?.name);
                                                twoName = this.getVarRawName(twoName);
                                                return `Connector${methodCode + inSuffix}.Connector${methodCode + twoName + inSuffix}.Connector${methodCode + twoName + subParamName + inSuffix}`;
                                            }
                                        }
                                    }
                                    return `Connector${methodCode + inSuffix}.Connector${methodCode + subParamName + inSuffix}`;
                                } else {
                                    return `Connector${methodCode + subParamName + inSuffix}`;
                                }
                            }
                            case 'LOGIC': {
                                // 当逻辑调用连接器逻辑时，以连接器的方式生成实际类名
                                if (logicData.isConnectorLogic) {
                                    const method = logicData.connectorNodeMethodName;
                                    const methodCode = method ? LogicManagerUtil.toUpperFirstCase(method) : '';
                                    // 连接器变量在右边只能是使用出参赋值 按照output来定义  VO
                                    const inSuffix = LogicManagerUtil.getApiTypeSuffix('OUTPUT', apiType, false);
                                    if (mainAssign) {
                                        // 支持三级
                                        if (variableParam.parentId) {
                                            const mainParam = this.getParamById('VARIABLE', variableParam.parentId, logicData);
                                            const mainMainParam = mainParam as LogicInputParamVO;
                                            if (mainMainParam && mainMainParam.parentId !== this.DEFAULT_ROOT_ID) {
                                                // 当有第三级时追加第二层
                                                if (mainParam?.name) {
                                                    let twoName = LogicManagerUtil.toUpperFirstCase(mainParam?.name);
                                                    twoName = this.getVarRawName(twoName);
                                                    return `Connector${methodCode + inSuffix}.Connector${methodCode + twoName + inSuffix}.Connector${methodCode + twoName + subParamName + inSuffix}`;
                                                }
                                            }
                                        }
                                        return `Connector${methodCode + inSuffix}.Connector${methodCode + subParamName + inSuffix}`;
                                    } else {
                                        return `Connector${methodCode + subParamName + inSuffix}`;
                                    }
                                }
                                return mainAssign
                                    ? `${logicClassName + logicCode + varSuffix}.${logicClassName + logicCode + subParamName + varSuffix}`
                                    : `${logicClassName + logicCode + subParamName + varSuffix}`;
                            }
                            case 'SQL': {
                                // 处理引用对象为Sql模型规则：数据模型--模型Code+后缀；
                                const sql = logicData.sqlModels.find(m => m.id === paramRealType.refObjectId);
                                if (sql) {
                                    const varPrefix = LogicManagerUtil.toUpperFirstCase(logicData.logicPrefixClassName!);
                                    return varPrefix + sql.name + varSuffix;
                                }
                                return `${logicClassName + logicCode + varSuffix}`;
                            }
                        }

                        // 特殊Api的处理方式
                        if (apiType === 'WORK_FLOW_APPROVAL') {
                            return 'ApprovalForm';
                        }
                    }

                    return mainAssign
                        ? `${mainAssign}.${logicClassName + logicCode + subParamName + varSuffix}`
                        : `${logicClassName + logicCode + subParamName + varSuffix}`;
                }
                case 'SQL': {
                    logicClassName = LogicManagerUtil.toUpperFirstCase(logicData.logicPrefixClassName!) + logicClassName;
                    const sqlSuffix = LogicManagerUtil.getApiTypeSuffix(paramType, apiType, false);
                    return mainAssign
                        ? `${logicClassName + logicCode + sqlSuffix}.${logicClassName + logicCode + subParamName + sqlSuffix}`
                        : `${logicClassName + logicCode + subParamName + sqlSuffix}`;
                }
                default:
                    return logicClassName + logicCode;
            }
        }
        // 特殊Api的处理方式
        if (apiType === 'START_WORK_FLOW') {
            // 启动流程特殊处理
            return 'ResponseInfo<Object>';
        }
        return ``;
    }

    /**
     * 根据赋值对象的设置，获取赋值对象定义的名称
     * @param assignData 节点配置的赋值数据
     * @param logicData 逻辑定义数据，包括：出入参、变量、Sql模型等数据
     * @return string 赋值对象定义的名称
     */
    public static getAssignValue(assignData: AssignRow, logicData: LogicGenerateData): string {
        switch (assignData.assignType) {
            case 'Dynamic':
                return this.getVarNameById(assignData.dynamicType, assignData.dynamicFieldId, logicData);
            case 'Static':
                // eslint-disable-next-line no-case-declarations
                const staticValue = assignData.staticValue;
                if (LogicManagerUtil.isBoolean(staticValue) ||
                    LogicManagerUtil.isInteger(staticValue) ||
                    LogicManagerUtil.isFloat(staticValue) ||
                    LogicManagerUtil.isLong(staticValue)) {
                    return `${staticValue}`;
                }

                if (staticValue.startsWith('"') && staticValue.endsWith('"')) {
                    return `${staticValue}`;
                }

                return `"${staticValue}"`;
            case 'Expression':
                return assignData.expression;
            default:
                return ``;
        }
    }

    /**
     * 根据变量对象的设置及变量引用对象Id，获取变量定义的名称（带前缀：in、out、var、sql、mdl）
     * @param paramType 变量类型：INPUT、OUTPUT、VARIABLE、SQL、MODEL
     * @param varId 变量Id
     * @param logicData 逻辑定义数据，包括：出入参、变量、Sql模型等数据
     * @return string 赋值对象定义的名称
     */
    public static getVarNameById(paramType: string, varId: string, logicData: LogicGenerateData): string {
        switch (paramType) {
            case 'INPUT':
                // eslint-disable-next-line no-case-declarations
                const inParam = this.getParamById<LogicInputParamVO>(paramType, varId, logicData);
                if (inParam) {
                    return LogicManagerUtil.PARAM_INPUT_PREFIX + LogicManagerUtil.toUpperFirstCase(inParam.name);
                    // return inParam.isArray
                    //   ? LogicManagerUtil.PARAM_INPUT_PREFIX + LogicManagerUtil.toUpperFirstCase(inParam.name) + this.PARAM_LIST_SUFFIX
                    //   : LogicManagerUtil.PARAM_INPUT_PREFIX + LogicManagerUtil.toUpperFirstCase(inParam.name);
                }
                break;
            case 'OUTPUT':
                // eslint-disable-next-line no-case-declarations
                const outParam = this.getParamById<LogicOutputParamVO>(paramType, varId, logicData);
                if (outParam) {
                    return LogicManagerUtil.PARAM_OUTPUT_PREFIX + LogicManagerUtil.toUpperFirstCase(outParam.name);
                    // return outParam.isArray
                    //   ? LogicManagerUtil.PARAM_OUTPUT_PREFIX + LogicManagerUtil.toUpperFirstCase(outParam.name) + this.PARAM_LIST_SUFFIX
                    //   : LogicManagerUtil.PARAM_OUTPUT_PREFIX + LogicManagerUtil.toUpperFirstCase(outParam.name);
                }
                break;
            case 'VARIABLE':
                // eslint-disable-next-line no-case-declarations
                const varParam = this.getParamById<LogicVariableVO>(paramType, varId, logicData);
                if (varParam) {
                    // 防止重复varOut
                    if (varParam.name.startsWith(LogicManagerUtil.PARAM_VARIABLE_PREFIX + 'Out')) {
                        return varParam.name;
                    }

                    const varParamName = varParam.refParamType === 'INPUT'
                        ? LogicManagerUtil.PARAM_VARIABLE_PREFIX + 'In' + LogicManagerUtil.toUpperFirstCase(varParam.name)
                        : LogicManagerUtil.PARAM_VARIABLE_PREFIX + 'Out' + LogicManagerUtil.toUpperFirstCase(varParam.name);

                    return varParamName;
                    // return varParam.isArray
                    //   ? varParamName + this.PARAM_LIST_SUFFIX
                    //   : varParamName;
                }
                break;
            case 'SQL':
                // eslint-disable-next-line no-case-declarations
                const sqlParam = this.getParamById<LogicSqlParamVO>(paramType, varId, logicData);
                if (sqlParam) {
                    return LogicManagerUtil.PARAM_SQL_PREFIX + LogicManagerUtil.toUpperFirstCase(sqlParam.name);
                    // return sqlParam.isArray
                    //   ? LogicManagerUtil.PARAM_SQL_PREFIX + LogicManagerUtil.toUpperFirstCase(sqlParam.name) + this.PARAM_LIST_SUFFIX
                    //   : LogicManagerUtil.PARAM_SQL_PREFIX + LogicManagerUtil.toUpperFirstCase(sqlParam.name);
                }
                break;
            case 'MODEL':// eslint-disable-next-line no-case-declarations
                const modelParam = this.getParamById<DataModelVO>(paramType, varId, logicData);
                if (modelParam) {
                    return LogicManagerUtil.PARAM_MODEL_PREFIX + LogicManagerUtil.toUpperFirstCase(modelParam.name);
                    // return modelParam.isArray
                    //   ? LogicManagerUtil.PARAM_MODEL_PREFIX + LogicManagerUtil.toUpperFirstCase(modelParam.name) + this.PARAM_LIST_SUFFIX
                    //   : LogicManagerUtil.PARAM_MODEL_PREFIX + LogicManagerUtil.toUpperFirstCase(modelParam.name);
                }
                break;
        }
        return ``;
    }

    /**
     * 根据变量对象的设置及变量引用对象Id，获取变量定义的名称（不带前缀：in、out、var、sql、mdl）
     * @param paramType 变量类型：INPUT、OUTPUT、VARIABLE、SQL、MODEL
     * @param varId 变量Id
     * @param logicData 逻辑定义数据，包括：出入参、变量、Sql模型等数据
     * @return string 赋值对象定义的名称
     */
    private static getRawVarNameById(paramType: string, varId: string, logicData: LogicGenerateData): string {
        const param = this.getParamById(paramType, varId, logicData);
        switch (paramType) {
            case 'INPUT':
                if (param) {
                    return LogicManagerUtil.toUpperFirstCase(param.name);
                }
                break;
            case 'OUTPUT':
                if (param) {
                    return LogicManagerUtil.toUpperFirstCase(param.name);
                }
                break;
            case 'VARIABLE':
                if (param) {
                    return LogicManagerUtil.toUpperFirstCase(param.name);
                }
                break;
            case 'SQL':
                if (param) {
                    return LogicManagerUtil.toUpperFirstCase(param.name);
                }
                break;
            case 'MODEL':
                if (param) {
                    return LogicManagerUtil.toUpperFirstCase(param.name);
                }
                break;
        }
        return ``;
    }

    /**
     * 根据前后端的不同，通过递归方法给赋值列表对象（rows）赋值，包括其子属性及子对象的属性赋值
     * 1.  如果传入主对象：mainAssign
     *    生成规则：mainVar.setXXX(mainAssign.getYYY())，XXX表示变量子对象的属性、YYY表示赋值子对象的属性
     * 2.  如果不传入主对象：mainAssign
     *    生成规则：mainVar = mainAssign
     * @param logicType  逻辑类型：BACKEND、FRONTEND
     * @param ownCode  生成代码的存放地方
     * @param rows  树形的赋值列表，递归生成赋值代码
     * @param logicData 逻辑定义数据，包括：出入参、变量、Sql模型等数据
     * @param mainAssign 上一级的递归对象，用例生成：mainVar.setXXX所用；
     * @param nTimesSpace N倍首行缩进
     * @param advancePrefix 高级查询的前缀
     * @param callType 调用节点类型：'FUNC' | 'USER' | 'CONNECTOR' | 'ASSIGN' | 'OTHER'
     * @param level 嵌套层次
     */
    public static assignNestVarList(logicType: string, ownCode: StringBuilder, rows: AssignRow[], logicData: LogicGenerateData, mainAssign: AssignRow | undefined,
                                    nTimesSpace: number, advancePrefix?: string, callType?: LogicNodeCallType, level?: number): void {
        for (const row of rows) {
            const varIsObject = row.varIsObject;
            const varIsArray = row.varIsArray;
            // let rowDetail: AssignRowDetail = row as AssignRowDetail;
            // 获取转换后的某个字段是否有数据  标识是否需要查详情
            // if (!rowDetail.varRawName) {
            //   rowDetail = this.getAssignDetail(logicType, row, logicData, mainAssign, nTimesSpace, callType);
            // }
            const rowDetail: AssignRowDetail = this.getAssignDetail(logicType, row, logicData, mainAssign, nTimesSpace, callType);
            const assignIsArray = rowDetail.assignParam ? rowDetail.assignParam.isArray : false;
            const assignIsObject = rowDetail.assignParam ? rowDetail.assignParam.dataDomainId === LogicManagerUtil.DATA_DOMAIN_OBJECT : false;
            // 没有入参参数，不用进行赋值操作
            if (!rowDetail.varParam) {
                continue;
            }

            // 审批流程特殊处理
            if (rowDetail.assignRawName === 'CountersignList' && logicData.apiType === 'WORK_FLOW_APPROVAL') {
                // inFlowData
                const mainAssignName = rowDetail.mainAssignName;
                // CountersignList
                const assignRawName = this.getVarRawName(LogicManagerUtil.toUpperFirstCase(rowDetail.assignRawName));
                // varInFlowData
                const mainVarName = rowDetail.mainVarName;
                // CountersignList
                const varRawName = LogicManagerUtil.toUpperFirstCase(rowDetail.varRawName);
                // 局部变量名称
                const name = 'countersignListJsonString';
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `if (CollUtil.isNotEmpty(${mainAssignName}.get${assignRawName}())) {`, true);
                LogicManagerUtil.appendWithSpace(logicData.level + 1, ownCode, `String ${name} = JSON.toJSONString(${mainAssignName}.get${assignRawName}());`, true);
                LogicManagerUtil.appendWithSpace(logicData.level + 1, ownCode, `${mainVarName}.set${varRawName}(JSON.parseArray(${name}, ProcessOperationVO.Countersign.class));`, true);
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `}`, true);
                continue;
            }

            // 启动流程特殊处理
            if (rowDetail.assignRawName === 'FlowInsertData' && logicData.apiType === 'START_WORK_FLOW') {
                // 添加参数
                // 模板做了特殊处理实际不会显示这个参数，这个参数类型为Map<String, String>;
                const selectAssignees = 'SelectAssignees';
                const code = `${rowDetail.mainVarName}.set${selectAssignees}(${rowDetail.mainAssignName}.get${selectAssignees}());`;
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, code, true);
            }

            // 如果为三层以上的对象，不做赋值操作   ----  默认为Object  直接做赋值
            if (row.varIsObject && (level !== undefined && level >= 3)) {
                const code = this.getDiffLogicTypeCode(logicType, logicData, rowDetail, mainAssign, nTimesSpace, advancePrefix);
                if (code !== '') {
                    LogicManagerUtil.appendWithSpace(logicData.level, ownCode, code, true);
                }
                continue;
            }

            // 如果变量为数组，需要对数组进行赋值
            if (varIsArray && varIsObject) { // List<SaveForm> items 的赋值
                if (row.children && row.children.length > 0) {
                    // 两种情况：
                    //  1. 将List对象赋值给List对象，需要循环赋值列表对象后，拼凑出每个赋值对象后add至列表变量
                    //  2. 将对象赋值给List对象，拼凑出每个对象而后add至列表变量 1
                    if (assignIsArray) {
                        this.assignListObjectToListObject(logicType, ownCode, rowDetail, logicData, mainAssign, nTimesSpace, advancePrefix, callType, level);
                    } else {
                        this.assignObjectToListObject(logicType, ownCode, rowDetail, logicData, mainAssign, nTimesSpace, advancePrefix, callType, level);
                    }
                } else {
                    if (rowDetail.mainVarParam) {
                        const code = this.getDiffLogicTypeCode(logicType, logicData, rowDetail, mainAssign, nTimesSpace, advancePrefix);
                        if (code !== '') {
                            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, code, true);
                        }
                    } else {
                        let name = rowDetail.varName;
                        name = varIsArray ? name + this.PARAM_LIST_SUFFIX : name;
                        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `Object ${name} = new Object();`, true);
                    }
                }
            } else if (varIsObject) { /*  SaveForm formItem 的赋值 */
                this.assignObjectToObject(logicType, ownCode, rowDetail, logicData, mainAssign, nTimesSpace, advancePrefix, callType, level);
                // } else if (varIsArray) { /*  基础类型数组 的赋值 */
                //         this.assignToList(logicType, ownCode, rowDetail, logicData, mainAssign, nTimesSpace, advancePrefix, callType, level);
            } else { /*  String Item 的赋值 */
                // TODO: 需要处理超过三层的多层对象的结构
                const code = this.getDiffLogicTypeCode(logicType, logicData, rowDetail, mainAssign, nTimesSpace, advancePrefix);
                if (code !== '') {
                    LogicManagerUtil.appendWithSpace(logicData.level, ownCode, code, true);
                }
            }
        }
    }

    /**
     * 特殊处理带10位随机数变量名的情况，
     *  例如：随机变量名（name__k__randxx），当有主对象时，需要将后缀的随机参数去除以便生成：mainParamVarName.getName()，
     *            否则为错误的：mainParamVarName.getName__k__randxx()
     * @param varRawName 上一级的递归对象，用例生成：mainVar.setXXX所用；
     */
    public static getVarRawName(varRawName: string): string {
        if (!varRawName) {
            return '';
        }
        while (varRawName.indexOf(LogicManagerUtil.VARIABLE_SEPARATOR) !== -1) {
            const str = varRawName.indexOf(LogicManagerUtil.VARIABLE_SEPARATOR);
            varRawName = varRawName.substring(0, str) + varRawName.substring(str + 10, varRawName.length);
        }
        // 兼容老版本（v7.7.1）以（_xxxxx）结尾的情况
        /* test = varRawName.substring(varRawName.length - 6, varRawName.length);
        if (test && test.startsWith('_')) {
          return varRawName.substring(0, varRawName.length - 6);
        } */

        return varRawName;
    }

    /**
     * 根据前后端的不同，获取变量赋值对象的详情
     * @param logicType  逻辑类型：BACKEND、FRONTEND
     * @param row  树形的赋值列表，递归生成赋值代码
     * @param logicData 逻辑定义数据，包括：出入参、变量、Sql模型等数据
     * @param mainAssign 上一级的递归对象，用例生成：mainVar.setXXX所用；
     * @param nTimesSpace N倍首行缩进
     * @param callType 调用类型：FUNC、USER
     */
    public static getAssignDetail(logicType: string, row: AssignRow, logicData: LogicGenerateData, mainAssign: AssignRow | undefined,
                                  nTimesSpace: number, callType?: LogicNodeCallType): AssignRowDetail {
        const isPaginatedApi = this.DEFAULT_PAGE_TYPE.includes(logicData.apiType);
        let mainVarParam = mainAssign ? this.getParamById(mainAssign.varType, mainAssign.varFieldId, logicData) : undefined;
        let mainVarName = mainAssign ? this.getVarNameById(mainAssign.varType, mainAssign.varFieldId, logicData) : '';
        let mainVarRawName = mainAssign ? this.getRawVarNameById(mainAssign.varType, mainAssign.varFieldId, logicData) : '';
        // 对象的属性值变量是，varPath(variableRoot/xxx/yyy)，需要重新解析主对象xxx
        if (!mainAssign && row.varPath && row.varPath.split('/').length === 3) {
            const varPaths = row.varPath.split('/');
            mainVarParam = this.getParamById(row.varType, varPaths[1], logicData);
            mainVarName = this.getVarNameById(row.varType, varPaths[1], logicData);
            mainVarRawName = this.getRawVarNameById(row.varType, varPaths[1], logicData);
        }
        mainVarRawName = this.getVarRawName(mainVarRawName);

        const varIsObject = row.varIsObject;
        const varIsArray = row.varIsArray;
        const varPath = row.varPath;
        const searchRule = row.searchRule;
        const varParam = this.getParamById(row.varType, row.varFieldId, logicData);
        const isEachVariable = row.varPath ? row.varPath.startsWith('variableRoot/eachLogicNode') : false;
        const varExistParamDefinition = (row.varType === 'INPUT' || row.varType === 'OUTPUT' || isEachVariable) && !mainAssign;
        const varName = this.getVarNameById(row.varType, row.varFieldId, logicData);
        let varRawName = this.getRawVarNameById(row.varType, row.varFieldId, logicData);
        varRawName = this.getVarRawName(varRawName);
        let varRealType = '';
        if (callType === 'FUNC') {
            if (logicData.connectorNodeMethodName) {
                // varRealType = varParam ? this.getParamDataType(logicType, row.varType, varParam, logicData, mainVarParam?.name) : '';
                // varRealType = varParam ? this.getParamDataType(logicType, 'INPUT', varParam, logicData, mainVarParam?.name) : '';
                // varRealType = varRealType.replace(/LogicQuery/g, 'Query');
                let varSuffix = 'LogicForm';
                const varData: LogicVariableVO = varParam as LogicVariableVO;
                if (logicData.connectorApiType && varData.refParamType) {
                    varSuffix = LogicManagerUtil.getApiTypeSuffix(varData.refParamType, logicData.connectorApiType, false);
                }
                let attributeSuffix = null;
                varRealType = `Connector${logicData.connectorNodeMethodName}${varSuffix}`;
                if (mainVarParam) {
                    attributeSuffix = this.connectorAttributeSuffix(mainVarParam.id, varRawName, logicData);
                    let suffix = '';
                    attributeSuffix.split('-').forEach(name => {
                        name = LogicManagerUtil.toUpperFirstCase(name);
                        name = this.getVarRawName(name);
                        varRealType = varRealType + `.Connector${logicData.connectorNodeMethodName}${suffix}${name}${varSuffix}`;
                        suffix = suffix + name;
                    });
                }
            } else {
                varRealType = varParam ? this.getParamDataType(logicType, 'INPUT', varParam, logicData, mainVarParam?.name) : '';
            }
        } else if (callType === 'USER') {
            varRealType = varRawName ? LogicManagerUtil.toUpperFirstCase(varRawName) : '';
        } else if (callType === 'CONNECTOR' && varIsObject) {
            // varRealType = varParam ? this.getParamDataType(logicType, row.varType, varParam, logicData, mainVarParam?.name) : '';
            // varRealType = varParam ? this.getParamDataType(logicType, 'INPUT', varParam, logicData, mainVarParam?.name) : '';
            // varRealType = varRealType.replace(/LogicQuery/g, 'Query');
            const varSuffix = 'Query';
            let attributeSuffix = null;
            varRealType = `Connector${logicData.connectorNodeMethodName}${varSuffix}`;
            if (mainVarParam) {
                attributeSuffix = this.connectorAttributeSuffix(mainVarParam.id, varRawName, logicData);
                let suffix = '';
                attributeSuffix.split('-').forEach(name => {
                    name = LogicManagerUtil.toUpperFirstCase(name);
                    name = this.getVarRawName(name);
                    varRealType = varRealType + `.Connector${logicData.connectorNodeMethodName}${suffix}${name}${varSuffix}`;
                    suffix = suffix + name;
                });
            }
        } else {
            varRealType = varParam ? this.getParamDataType(logicType, row.varType, varParam, logicData, mainVarParam?.name) : '';
        }
        let mainAssignParam = mainAssign && mainAssign.dynamicFieldId ? this.getParamById(mainAssign.dynamicType, mainAssign.dynamicFieldId, logicData) : undefined;
        let mainAssignName = mainAssign ? this.getVarNameById(mainAssign.dynamicType, mainAssign.dynamicFieldId, logicData) : '';
        let mainAssignRawName = mainAssign ? this.getRawVarNameById(mainAssign.dynamicType, mainAssign.dynamicFieldId, logicData) : '';
        // 对象的属性值赋值是，dynamicPath(variableRoot/xxx/yyy)，需要重新解析主对象xxx
        if (!mainAssignParam && row.dynamicPath && row.dynamicPath.split('/').length >= 3) {
            const assignPaths = row.dynamicPath.split('/');
            const length = assignPaths.length;
            if (row.dynamicType === 'SQL') {
                // Sql模型下的参数（sqlModelRoot/SqlModelId/SqlParamId） 将Sql对象当父对象
                const sqlModelId = assignPaths[length - 2];
                const sqlModel = logicData.sqlModels.find(s => s.id === sqlModelId);
                if (sqlModel) {
                    const sqlModelVarName = LogicManagerUtil.toLowerFirstCase(sqlModel.name);
                    const inParam = sqlModel.inputParams.filter(m => m.id === row.dynamicFieldId);
                    if (inParam) {
                        mainAssignName = sqlModelVarName + 'SqlQuery';
                        mainAssignRawName = sqlModel.name;
                    }
                    const outParam = sqlModel.outputParams.filter(m => m.id === row.dynamicFieldId);
                    if (outParam) {
                        mainAssignName = sqlModelVarName + 'SqlDO';
                        mainAssignRawName = sqlModel.name;
                    }
                }
            } else {
                // 获取层级的倒数第二级   如root/xxx/yyy  数组长度为3  需要获取下标为1的对象当父对象
                mainAssignParam = this.getParamById(row.dynamicType, assignPaths[length - 2], logicData);
                mainAssignName = this.getVarNameById(row.dynamicType, assignPaths[length - 2], logicData);
                mainAssignRawName = this.getRawVarNameById(row.dynamicType, assignPaths[length - 2], logicData);
            }

            // 导入数据后dynamicFieldId为空时的特殊处理
            if (row.dynamicFieldId === undefined || row.dynamicFieldId === '' || row.dynamicFieldId === null) {
                row.dynamicFieldId = assignPaths[length - 1];
            }
        }
        mainAssignRawName = this.getVarRawName(mainAssignRawName);

        // 处理特殊的入参变量（pageIndex、pageSize）是来自于分页查询的包装类型：varPageQuery
        if (!mainAssignParam && (row.dynamicFieldId === this.DEFAULT_PAGE_INDEX_VAR_ID || row.dynamicFieldId === this.DEFAULT_PAGE_SIZE_VAR_ID)) {
            mainAssignName = this.DEFAULT_PAGE_QUERY_VAR_NAME;
            mainAssignRawName = this.DEFAULT_PAGE_QUERY_VAR_NAME;
        }

        const assignParam = this.getParamById(row.dynamicType, row.dynamicFieldId, logicData);
        const assignIsArray = assignParam ? assignParam.isArray : false;
        const assignIsObject = assignParam ? assignParam.dataDomainId === LogicManagerUtil.DATA_DOMAIN_OBJECT : false;
        const assignName = this.getVarNameById(row.dynamicType, row.dynamicFieldId, logicData);
        let assignRawName = this.getRawVarNameById(row.dynamicType, row.dynamicFieldId, logicData);
        assignRawName = this.getVarRawName(assignRawName);
        // 解决逻辑调用主从表的两层嵌套对象进行赋值后，第二层循环列表对象赋值的类名错误的问题
        const mainAssignRealType = mainAssignParam?.name;
        if (mainAssignParam) {
            const mainType = this.getParamDataType(logicType, row.dynamicType, mainAssignParam, logicData, undefined);
            if (mainType) {
                // mainAssignRealType = mainType;
            }
        }
        const assignRealType = assignParam ? this.getParamDataType(logicType, row.dynamicType, assignParam, logicData, mainAssignRealType) : '';
        const assignValue = this.getAssignValue(row, logicData);
        const thisNTimesSpace = nTimesSpace === 0 ? this.DEFAULT_TIMES_SPACE : this.DEFAULT_TIMES_SPACE + nTimesSpace;
        const child: AssignRowDetail[] = [];
        if (LogicManagerUtil.isIterable(row.children)) {
            row.children.forEach(m => {
                // 某个子属性的父节点不是当前row  做特殊处理
                if (m.dynamicPath && m.dynamicPath.split('/')[1] !== row.dynamicFieldId) {
                    // 只能找到二级目标【1】
                    const copyDyNamicType = row.dynamicType;
                    const copyDynamicFieldId = row.dynamicFieldId;
                    row.dynamicType = '';
                    row.dynamicFieldId = '';
                    child.push(this.getAssignDetail(logicType, m, logicData, row, thisNTimesSpace, callType));
                    row.dynamicType = copyDyNamicType;
                    row.dynamicFieldId = copyDynamicFieldId;
                } else {
                    child.push(this.getAssignDetail(logicType, m, logicData, row, thisNTimesSpace, callType));
                }
            });
        }
        return {
            isPaginatedApi: isPaginatedApi,

            mainVarParam: mainVarParam,
            mainVarName: mainVarName,
            mainVarRawName: mainVarRawName,

            varFieldId: row.varFieldId,
            varType: row.varType,
            varIsObject: varIsObject,
            varIsArray: varIsArray,
            varExistParamDefinition: varExistParamDefinition,
            varName: varName,
            varRawName: varRawName,
            varRealType: varRealType,
            varParam: varParam,
            varPath: varPath,
            searchRule: searchRule,

            assignType: row.assignType,
            staticValue: row.staticValue,
            dynamicType: row.dynamicType,
            dynamicFieldId: row.dynamicFieldId,
            dynamicPath: row.dynamicPath,
            expression: row.expression,

            mainAssignParam: mainAssignParam,
            mainAssignName: mainAssignName,
            mainAssignRawName: mainAssignRawName,

            assignName: assignName,
            assignRawName: assignRawName,
            assignParam: assignParam,
            assignRealType: assignRealType,
            assignValue: assignValue,
            assignIsObject: assignIsObject,
            assignIsArray: assignIsArray,
            thisNTimesSpace: thisNTimesSpace,

            children: child,
            parentAssignName: row.parentAssignName,
        };
    }

    /**
     * 将List对象赋值给List对象，需要循环赋值列表对象后，拼凑出每个赋值对象后add至列表变量
     *  示例如下：
     *    List<Department> varDepartments = new ArrayList<>();
     *    for(DepartmentQuery userId in root.getUserIds()) {
     *      DepartmentQuery varDepartment = new  DepartmentQuery();
     *      varDepartment.setId(userId.getId());
     *      varDepartment.setXXX(userId.getXXX());
     *      varDepartments.add(varDepartment);
     *    }
     *    varUser.setDepartments(varDepartments);
     */
    private static assignListObjectToListObject(logicType: string, ownCode: StringBuilder, row: AssignRowDetail, logicData: LogicGenerateData, mainAssign: AssignRow | undefined,
                                                nTimesSpace: number, advancePrefix?: string, callType?: LogicNodeCallType, level?: number) {
        if (logicData.apiType === 'TREE_LIST') {
            // outDataes = parseBaseOrganizationInfo(varOutBaseOrganizationInfoes);
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `${row.varName}${this.PARAM_LIST_SUFFIX} = parse${row.assignRawName}(${row.assignName}${this.PARAM_LIST_SUFFIX});`, true);
            return;
        }
        // 1.1 赋值的列表对象的预定义：List<Department> varDepartments = new ArrayList<>();
        // 如果变量为出入参时，无需声明
        if (!row.varExistParamDefinition) {
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `List<${row.varRealType}> ${row.varName}es = new ArrayList<>();`, true);
        }
        // 1.2 列表对象的赋值过程：for(DepartmentQuery userId in root.getUserIds())
        if (mainAssign) {
            let mainAssignName = row.mainAssignName;
            const upperAssignName = this.getVarRawName(LogicManagerUtil.toUpperFirstCase(row.assignRawName));
            // 第三层
            if (mainAssign.parentAssignName) {
                mainAssignName = `${mainAssign.parentAssignName}.get${LogicManagerUtil.toUpperFirstCase(row.mainAssignRawName)}()`;
            }
            let mainEachVar = `${mainAssignName}.get${upperAssignName}()`;
            const isPaginatedApi = row.isPaginatedApi;
            // 分页查询接口特殊处理：分页出参包装类固定字段名称为：Rows
            if (isPaginatedApi && row.mainAssignParam && row.mainAssignParam.name === this.DEFAULT_PAGE_METHOD) {
                mainEachVar = `${mainAssignName}.getRows()`;
            }
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `for (${row.assignRealType} ${row.assignName} : ${mainEachVar}) {`, true);
            logicData.level = logicData.level + 1;
        } else {
            const variableParam: LogicVariableVO = row.assignParam as LogicVariableVO;
            const nodeId = variableParam.nodeId ? variableParam.nodeId : '';
            const logicNode = logicData.logicDataByNodeId.get(nodeId);
            if (logicNode && logicNode.apiType && this.DEFAULT_PAGE_TYPE.includes(logicNode.apiType)) {
                // 调用逻辑节点为分页所做的特殊处理
                const mainAssignName = `${row.mainAssignName}.getRows()`;
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `for (${row.assignRealType} ${row.assignName} : ${mainAssignName}) {`, true);
            } else {
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `for (${row.assignRealType} ${row.assignName} : ${row.assignName + this.PARAM_LIST_SUFFIX}) {`, true);
            }
            logicData.level = logicData.level + 1;
        }

        // 1.3 单个对象的预定义：DepartmentQuery varDepartment = new  DepartmentQuery();
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `${row.varRealType} ${row.varName} = new ${row.varRealType}();`, true);
        // 单个对象的赋值：varDepartment.setId(userId.getId());
        this.assignNestVarList(logicType, ownCode, row.children, logicData, row, nTimesSpace + row.thisNTimesSpace - 1, advancePrefix, callType, level !== undefined ? level + 1 : 0);
        // 单个对象添加至列表对象：varDepartments.add(varDepartment);
        if (row.mainVarName === 'outResponse') {
            // 只支持三级
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `${row.mainVarName + '.get' + row.varRawName + '()'}.add(${row.varName});`, true);
        } else {
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `${row.varName + this.PARAM_LIST_SUFFIX}.add(${row.varName});`, true);
        }
        logicData.level = logicData.level - 1;
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `}`, true);

        // 1.4 列表对象的赋值：varUser.setDepartments(varDepartments);
        if (mainAssign) {
            const mainVarName = row.mainVarName;
            const upperVarName = LogicManagerUtil.toUpperFirstCase(row.varRawName);
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `${mainVarName}.set${upperVarName}(${row.varName + this.PARAM_LIST_SUFFIX});`, true);
        }
    }

    private static connectorAttributeSuffix(parentId: string, nowVarRawName: string, logicData: LogicGenerateData): string {
        const mainVarParam = this.getParamById('VARIABLE', parentId, logicData);
        const data = mainVarParam as LogicInputParamVO;
        let returnDate = nowVarRawName;
        if (data.parentId === this.DEFAULT_ROOT_ID) {
            return nowVarRawName;
        }
        returnDate = data.name + '-' + returnDate;
        if (data.parentId) {
            returnDate = this.connectorAttributeSuffix(data.parentId, returnDate, logicData);
        }
        return returnDate;
    }

    /**
     * 将对象赋值给List对象，拼凑出每个对象而后add至列表变量
     *  示例如下：
     *      DepartmentQuery varDepartment = new  DepartmentQuery();
     *      varDepartment.setId(userId.getId());
     *      varDepartment.setXXX(userId.getXXX());
     *      varDepartments.add(varDepartment);
     */
    private static assignObjectToListObject(logicType: string, ownCode: StringBuilder, row: AssignRowDetail, logicData: LogicGenerateData, mainAssign: AssignRow | undefined,
                                            nTimesSpace: number, advancePrefix?: string, callType?: LogicNodeCallType, level?: number) {
        // 2.1 单个对象的预定义：DepartmentQuery varDepartment = new  DepartmentQuery();
        const varParam = this.getParamById(row.varType, row.varFieldId, logicData);
        const varRealType = varParam ? this.getParamDataType(logicType, row.varType, varParam, logicData, row.mainVarRawName) : row.varRealType;
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `${varRealType} ${row.varName} = new ${varRealType}();`, true);
        // 没有赋值参数，不用进行赋值操作
        if (!row.assignParam && row.children.length === 0) {
            return;
        }
        // 单个对象的赋值：varDepartment.setId(userId.getId());
        this.assignNestVarList(logicType, ownCode, row.children, logicData, row, nTimesSpace, advancePrefix, callType, level !== undefined ? level + 1 : 0);
        if (row.mainVarParam) {
            // 变量对象有主对象时，先通过主对象获取子对象后将赋值添加至列表对象: varDepartment.getUsers().add(varUser);
            const mainVarName = row.mainVarName;
            const upperVarName = LogicManagerUtil.toUpperFirstCase(row.varRawName);
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `${mainVarName}.get${upperVarName}().add(${row.varName});`, true);
        } else {
            // 变量对象没有主对象时，直接将赋值添加至列表对象：varDepartments.add(varDepartment);
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `${row.varName + this.PARAM_LIST_SUFFIX}.add(${row.varName});`, true);
            // 2.2 列表对象的赋值：varUser.setDepartments(varDepartments);
            if (mainAssign) {
                const mainVarName = row.mainVarName;
                const upperVarName = LogicManagerUtil.toUpperFirstCase(row.varRawName);
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `${mainVarName}.set${upperVarName}(${row.varName + this.PARAM_LIST_SUFFIX});`, true);
            }
        }
    }

    /**
     * 将List基本类型赋值给List对象，需要循环赋值列表对象后，拼凑出每个赋值对象后add至列表变量
     *  示例如下：
     *    List<String> varUserIds = new ArrayList<>();
     *    for(String userId in root.getUserIds())
     *      varUserIds.add(userId);
     *    }
     *    varUser.setUserIds(varUserIds);
     */
    private static assignListToList(logicType: string, ownCode: StringBuilder, row: AssignRowDetail, logicData: LogicGenerateData, mainAssign: AssignRow | undefined,
                                    nTimesSpace: number, advancePrefix?: string, callType?: LogicNodeCallType, level?: number) {
        // 列表对象的赋值过程：
        if (mainAssign) {
            // 如果有主对象：varUserIds = root.getUserIds();
            const mainAssignName = row.mainAssignName;
            const upperAssignName = LogicManagerUtil.toUpperFirstCase(row.assignRawName);
            const mainEachVar = `${mainAssignName}.get${upperAssignName}()`;
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `List<${row.varRealType}> ${row.varName + this.PARAM_LIST_SUFFIX} = ${mainEachVar};`, true);
        } else {
            // 如果没有主对象：varUserIds = userIds;
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `List<${row.varRealType}> ${row.varName + this.PARAM_LIST_SUFFIX} = ${row.assignName + this.PARAM_LIST_SUFFIX};`, true);
        }

        // 列表对象的赋值：varUser.setUserIds(varUserIds);
        if (mainAssign) {
            const mainVarName = row.mainVarName;
            const upperVarName = LogicManagerUtil.toUpperFirstCase(row.varRawName);
            if (row.mainVarParam?.isArray) {
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `${mainVarName}.set${upperVarName}(${row.varName + this.PARAM_LIST_SUFFIX});`, true);
            } else {
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `${mainVarName}.set${upperVarName}(${row.varName + this.PARAM_LIST_SUFFIX});`, true);
            }
        }
    }

    /**
     * 将基本类型对象赋值给List对象，add至列表变量
     *  示例如下：
     *    List<String> varUserIds = new ArrayList<>();
     *    varUser.add(varUserId);
     */
    private static assignToList(logicType: string, ownCode: StringBuilder, row: AssignRowDetail, logicData: LogicGenerateData, mainAssign: AssignRow | undefined,
                                nTimesSpace: number, advancePrefix?: string, callType?: LogicNodeCallType, level?: number) {
        // 赋值的列表对象的预定义：List<String> varUserIds = new ArrayList<>();
        // 如果变量为出入参时，无需声明
        if (!row.varExistParamDefinition) {
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `List<${row.varRealType}> ${row.varName + this.PARAM_LIST_SUFFIX} = new ArrayList<>();`, true);
        }
        // 列表对象的赋值过程：
        if (row.mainAssignName) {
            // 如果有主对象：varUserIds.add(root.getUserId());
            const mainAssignName = row.mainAssignName;
            const upperAssignName = LogicManagerUtil.toUpperFirstCase(row.assignRawName);
            const mainEachVar = `${mainAssignName}.get${upperAssignName}()`;
            if (row.assignIsArray) {
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `${row.varName + this.PARAM_LIST_SUFFIX}.addAll(${mainEachVar});`, true);
            } else {
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `${row.varName + this.PARAM_LIST_SUFFIX}.add(${mainEachVar});`, true);
            }
        } else {
            // 如果没有主对象
            if (row.assignIsArray) {
                // 列表给列表赋值：varUserIds = userIdes;
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `${row.varName + this.PARAM_LIST_SUFFIX} = ${row.assignName + this.PARAM_LIST_SUFFIX};`, true);
            } else {
                // 基本类型给列表赋值：varUserIds.add(userId);
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `${row.varName + this.PARAM_LIST_SUFFIX}.add(${row.assignName});`, true);
            }
        }

        // 列表对象的赋值：varUser.setUserIds(varUserIds);
        if (row.mainVarName) {
            const mainVarName = row.mainVarName;
            const upperVarName = LogicManagerUtil.toUpperFirstCase(row.varRawName);
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `${mainVarName}.set${upperVarName}(${row.varName + this.PARAM_LIST_SUFFIX});`, true);
        }
    }

    /**
     * 将对象赋值给对象
     *  示例如下：
     *      DepartmentQuery varDepartment = new  DepartmentQuery();
     *      varDepartment.setId(userId.getId());
     *      varDepartment.setXXX(userId.getXXX());
     *      varDepartments.add(varDepartment);
     */
    private static assignObjectToObject(logicType: string, ownCode: StringBuilder, row: AssignRowDetail, logicData: LogicGenerateData, mainAssign: AssignRow | undefined,
                                        nTimesSpace: number, advancePrefix?: string, callType?: LogicNodeCallType, level?: number) {
        // 如果赋值对象不为空，且没有配置子属性，直接进行赋值，否则针对子属性赋值
        if (row.children.length === 0 && row.mainVarParam) {
            // 为空对象 ---》 Object类型 直接赋值   -- 不能是第一层级
            const code = this.getDiffLogicTypeCode(logicType, logicData, row, mainAssign, nTimesSpace);
            if (code !== '') {
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, code, true);
            }
        } else {
            // 生成入参定义，循环变量为自动生成，无需再次进行定义
            const variableParam: LogicVariableVO = row.varParam as LogicVariableVO;
            const nodeId = variableParam.nodeId ? variableParam.nodeId : '';
            if (!nodeId.startsWith('eachLogicNode')) {
                let varCode = this.getLogicParamDefinition(logicType, row);
                // 做特殊处理，无法从根源解决问题    会导致方法签名的入参也受影响
                if (this.DEFAULT_FUZZY.includes(logicData.apiType)) {
                    // 模糊查询特殊处理
                    varCode = varCode.replace(/Query/g, 'FuzzyQuery');
                } else if (logicData.apiType === 'START_WORK_FLOW') {
                    // 启动流程特殊处理
                    varCode = varCode.replace(/Form/g, 'DTO');
                }
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, varCode, true);
            }
            // 没有赋值参数，不用进行赋值操作
            if (!row.assignParam && row.children.length === 0) {
                return;
            }
            // 变量赋值为空的话，无需进行赋值
            // if (!assignValue) {
            //   continue;
            // }
            if (mainAssign) {
                // 设置三层结构的赋值对象
                if (mainAssign.parentAssignName && row.mainAssignName) {
                    row.parentAssignName = `${mainAssign.parentAssignName}.get${row.mainAssignRawName}()`;
                } else {
                    row.parentAssignName = row.mainAssignName;
                }
            }
            if (logicData.apiType === 'START_WORK_FLOW') {
                // 启动流程添加独立属性  特殊处理
                const assignRowDetail = UUIDUtil.deepClone(row.children[0]);
                const raw = assignRowDetail.assignRawName;
                const assign = 'SelectAssignees';
                assignRowDetail.assignRawName = assign;
                assignRowDetail.assignName = assignRowDetail.assignName.replace(raw, assign);
                assignRowDetail.assignValue = assignRowDetail.assignValue.replace(raw, assign);
                assignRowDetail.varName = assignRowDetail.varName.replace(raw, assign);
                assignRowDetail.varRawName = assignRowDetail.varRawName.replace(raw, assign);
                row.children.push(assignRowDetail);
            }
            this.assignNestVarList(logicType, ownCode, row.children, logicData, row, nTimesSpace, advancePrefix, callType, level !== undefined ? level + 1 : 0);
            if (mainAssign) {
                const mainVarName = row.mainVarName;
                const upperVarName = LogicManagerUtil.toUpperFirstCase(row.varRawName);
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `${mainVarName}.set${upperVarName}(${row.varName});`, true);
            }
        }
    }

    /**
     * 获取赋值数据
     */
    public static getAssignLogicTypeCode(assignData: AssignRowDetail): string {
        const varName = assignData.varRawName;
        const assignValue = assignData.assignValue;
        // 如果没有主对象，直接进行属性赋值
        if (varName !== '' && assignValue !== '') {
            // 赋值对象有主对象，赋值示例：mainParamName.getXXX();
            if (assignData.mainAssignName) {
                const assignVarRawName = this.getVarRawName(assignData.assignRawName);
                const mainAssignValue = `${assignData.mainAssignName}.get${assignVarRawName}()`;
                return `${mainAssignValue}`;
            }
            return `${assignValue}`;
        } else {
            return ``;
        }
    }

    /**
     * 根据赋值设置数据及传入主对象数据，生成对象属性赋值的代码
     * 1.  如果传入主对象：mainAssign
     *    生成规则：
     *    1.1 赋值对象不为空：mainVar.setXXX(mainAssign.getYYY())，XXX表示变量子对象的属性、YYY表示赋值子对象的属性
     *    1.2 赋值对象为空：mainVar.setXXX(YYY))，XXX表示变量子对象的属性、YYY表示赋值的值
     * 2.  如果不传入主对象：mainAssign
     *    生成规则：mainVar = mainAssign
     */
    private static getDiffLogicTypeCode(logicType: string, logicData: LogicGenerateData, assignData: AssignRowDetail, mainAssign: AssignRow | undefined, nTimesSpace: number, advancePrefix?: string): string {
        const hasNTimesSpace = nTimesSpace && nTimesSpace > 0;
        const varName = assignData.varName;
        const assignValue = assignData.assignValue;
        const upperVarName = LogicManagerUtil.toUpperFirstCase(assignData.varRawName);
        const upperAssignName = this.getVarRawName(LogicManagerUtil.toUpperFirstCase(assignData.assignRawName));
        // 如果有主对象，需要对主对象的属性进行赋值：mainVar.setXXX(mainAssign.getYYY())
        if (mainAssign) {
            const mainVarRawName = assignData.mainVarRawName;
            const mainVarName = assignData.mainVarName;
            let running = `set${upperVarName}`;
            // 操作代码
            if (assignData.varIsArray && !assignData.assignIsArray) {
                // 单值赋值给集合执行add操作
                running = `get${upperVarName}().add`;
            }
            switch (assignData.assignType) {
                case 'Dynamic':
                    // eslint-disable-next-line no-case-declarations
                    const mainAssignRawName = LogicManagerUtil.toUpperFirstCase(assignData.mainAssignRawName);
                    // eslint-disable-next-line no-case-declarations
                    let mainAssignName = assignData.mainAssignName;
                    if (mainAssign.parentAssignName) {
                        // 只支持三级入参
                        mainAssignName = `${mainAssign.parentAssignName}.get${mainAssignRawName}()`;
                    }
                    // console.log(`${mainAssign.varFieldId}-${mainVarName}.set${assignData.varFieldId}-${upperVarName}(${mainAssign.dynamicFieldId}-${mainAssignName}.get${upperAssignName}());`);
                    // 判断赋值对象的是否存在主对象，存在使用生成规则：mainVar.setXXX(mainAssign.getYYY())，不存在则使用规则：mainVar.setXXX(assignValue)
                    if (mainAssignName) {
                        if (!upperAssignName) {
                            return '';
                        }

                        return `${mainVarName}.${running}(${mainAssignName}.get${upperAssignName}());`;
                    } else {
                        if (!assignValue) {
                            return '';
                        }
                        return `${mainVarName}.${running}(${assignValue});`;
                    }
                case 'Static':
                case 'Expression':
                    if (!assignValue) {
                        return '';
                    }
                    return `${mainVarName}.${running}(${assignValue});`;
            }
        }
        // 如果没有主对象，直接进行属性赋值
        if (varName !== '' && assignValue !== '') {
            // 高级查询
            if (assignData.assignRawName === this.ADVANCE) {
                let className = advancePrefix + 'Criteria';
                if (logicData.basicPrefixClassName) {
                    className = logicData.basicPrefixClassName + className;
                }

                return `${className} ${varName} = cn.hutool.json.JSONUtil.toBean(${assignValue}, ${className}.class);`;
            }

            // 赋值对象有主对象，赋值示例：xxx = mainParamName.getXXX();
            if (assignData.mainAssignName) {
                const assignVarRawName = this.getVarRawName(assignData.assignRawName);
                const mainAssignValue = `${assignData.mainAssignName}.get${assignVarRawName}()`;
                return `${varName} = ${mainAssignValue};`;
            }

            // 赋值对象没有主对象，但是var(左边值)有主对象
            if (assignData.varPath) {
                const split = assignData.varPath.split('/');
                if (split.length > 2) {
                    let baseVarName = '';
                    split.forEach(id => {
                        const param = this.getParamById(assignData.varType, id, logicData);
                        if (param && baseVarName) {
                            // 获取完属性名称在执行
                            let name = LogicManagerUtil.toUpperFirstCase(param.name);
                            if (assignData.varType === 'VARIABLE') {
                                // 剔除变量添加的后缀_随机数
                                // name = name.substring(0, name.indexOf(LogicManagerUtil.VARIABLE_SEPARATOR));
                                name = this.getVarRawName(name);
                            }
                            if (id === split[split.length - 1] && !assignData.varIsArray) {
                                // 最后一个节点   并且不能是数组  数组还是需要....name.get().add(...);结尾
                                baseVarName = baseVarName + '.set' + name;
                            } else {
                                baseVarName = baseVarName + '.get' + name + '()';
                            }
                        }
                        if (param && !baseVarName) {
                            // 获取主属性名    需要先获取属性名称
                            baseVarName = LogicManagerUtil.getVarNameByParam(assignData.varType, param);
                        }
                    });
                    if (assignData.varIsArray && !assignData.assignIsArray) {
                        return `${baseVarName}.add(${assignValue});`;
                    }
                    return `${baseVarName}(${assignValue});`;
                }
            }
            // 基础类型数组直接赋值
            if (assignData.assignIsArray) {
                // 赋值的列表对象的预定义：List<String> varUserIds = new ArrayList<>();
                // 如果变量为出入参时，无需声明
                let varTypeDef = `${varName + this.PARAM_LIST_SUFFIX}`;
                if (!assignData.varExistParamDefinition) {
                    varTypeDef = `List<${assignData.varRealType}> ${assignData.varName + this.PARAM_LIST_SUFFIX}`;
                }
                return `${varTypeDef} = ${assignValue + this.PARAM_LIST_SUFFIX};`;
            }

            if (assignData.varIsArray && !assignData.assignIsArray) {
                return `${varName + this.PARAM_LIST_SUFFIX}.add(${assignValue});`;
            }
            return `${varName} = ${assignValue};`;
        } else {
            return ``;
        }
    }

    /**
     * 根据前后端的不同，生成对象定义数据
     * 1.  如果传入主对象：variableVO
     *    生成规则：mainVar.setXXX(mainAssign.getYYY())，XXX表示变量子对象的属性、YYY表示赋值子对象的属性
     * 2.  如果不传入主对象：logicData
     *    生成规则：mainVar = mainAssign
     * @param logicType  逻辑类型：BACKEND、FRONTEND
     * @param row  赋值详细对象
     */
    private static getLogicParamDefinition(logicType: string, row: AssignRowDetail): string {
        let varCode = '';
        const param = row.varParam;
        if (!param) {
            return '';
        }
        const varName = row.varName;
        // TODO: 去除分页对象后，导致子对象类名不正确的问题
        // let varRealType = row.mainVarRawName
        //   ? `${LogicManagerUtil.toUpperFirstCase(row.mainVarRawName)}.${row.varRealType}`
        //   : row.varRealType;
        let varRealType = row.varRealType;
        if (!row.varExistParamDefinition) {
            if (param.isArray && param.dataDomainId === LogicManagerUtil.DATA_DOMAIN_OBJECT) {
                varCode = `List<${varRealType}> ${varName}es = new ArrayList<>();`;
            } else if (param.isArray) {
                varCode = `List<${varRealType}> ${varName}es = new ArrayList<>();`;
            } else if (param.dataDomainId === LogicManagerUtil.DATA_DOMAIN_OBJECT) {
                // 分页查询接口特殊处理：返回值对象的特殊包装类处理：PageData<>
                const isPaginatedApi = row.isPaginatedApi;
                // 如果为分页出参对象下的子对象，则不需要包装类：PageData<>
                const isNotSlaveObject = !row.mainVarParam;
                if (isPaginatedApi && row.varType === 'OUTPUT' && isNotSlaveObject) {
                    // 如果为分页查询，为分页的包装类
                    varRealType = `PageData<${varRealType}>`;
                }
                varCode = `${varRealType} ${varName} = new ${varRealType}();`;
            } else {
                varCode = `${varRealType} ${varName} = null;`;
            }
        }
        return varCode;
    }
}
