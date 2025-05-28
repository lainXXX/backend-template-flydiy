import {
    ColumnConfig_6_0,
    ColumnConfigTranslate_6_0,
    Field_6_0,
    RelationShip_6_0,
    TableInfo_6_0
} from "../../hook/entity/6.0/model-6.0";
import {util} from "@flydiy/sandbox";
import {ApiDefinition_6_0, InputParam_6_0, OutParam_6_0} from "../../hook/entity/6.0/logic-6.0";
import {Model_8_0, Model_Field_8_0, ModelFieldConfig} from "../../hook/entity/8.0/model-8.0";

/**
 * 公共函数
 */
export class FN {


    /**
     * 检查模型是否存在枚举字段
     * @param table
     */
    static checkTableExistsEnum = function (table: any) {
        for (let fd of table.fields) {
            if (fd.propertyType == 'Enum') {
                return true;
            }
        }
        return false;
    };

    /**
     * 检查模型是否存在枚举字段
     * @param table
     */
    static checkTableExistsEnum_V8 = function (table: any) {
        for (let fd of table.modelFields) {
            if (fd.fieldType == 'OPTIONS_SINGLE_CHOICE') {
                return true;
            }
        }
        return false;
    };


    /**
     * 子类去重
     * @param children
     */
    static distinct = (children: RelationShip_6_0[]) => {
        const relationShip = children.filter((item, index, self) =>
                index === self.findIndex(obj => (
                    obj.relationType === item.relationType && obj.slaveClassName === item.slaveClassName
                ))
        );
        return relationShip;
    };

    /**
     * VO对象子类去重
     * @param children
     */
    static distinctVO = (children: RelationShip_6_0[]) => {
        const relationShip = children.filter((item, index, self) =>
                index === self.findIndex(obj => (
                    obj.slaveClassName === item.slaveClassName
                ))
        );
        return relationShip;
    };

    /**
     * Form对象子类去重
     * @param children
     */
    static distinctForm = (children: RelationShip_6_0[]) => {
        const relationShip = children.filter((item, index, self) =>
                index === self.findIndex(obj => (
                    obj.slaveClassName === item.slaveClassName && obj.relationType != 'OBJ'
                ))
        );
        return relationShip;
    };


    /**
     * 根据Api接口类型及变量编码， 获取到入参对象实际定义的类型（声明类型-ClassName）
     *  1. 查询类型的命名规则：className + code + 'Query'
     *  2. 新增/更新类型的命名规则为：className + code + 'Form'
     * @param apiType Api接口类型（LogicApiType：SEARCH、FINDONE、CREATE、UPDATE）及模型Id
     * @param logicClassName 逻辑类名
     * @param logicCode 逻辑编码
     * @param subParamName 如果有上一级的递归对象，需要传入子对象属性名，用来生成：mainVar.setXXX所用；
     * @return string Api接口方法的出入列表
     */
    static getInputObjectRealType = (apiType: string, logicClassName: string, logicCode: string, subParamName: string) => {
        logicClassName = util.capFirst(logicClassName);
        logicCode = util.capFirst(logicCode);
        switch (apiType) {
            // 新增、保存
            case 'CREATE'://原有类型：SAVE
            case 'UPDATE':
            case 'SAVE_OR_UPDATE':
            case 'BATCH_CREATE':
            case 'BATCH_UPDATE':
            case 'UPDATE_OPTIMIZE':
            case 'START_WORK_FLOW':
            case 'START_MASTER_WORK_FLOW':
            case 'WORK_FLOW_APPROVAL':
            case 'NEW_IMPORT':
            case 'IMPORT':
            case 'PROCESS_START':
            case 'PROCESS_TASK_HANDLE':
                if (subParamName) {
                    return logicClassName + logicCode + util.capFirst(subParamName) + 'LogicForm';
                }
                return logicClassName + logicCode + 'LogicForm';
            // 查询
            case 'SEARCH':
            case 'FINDALL':
            case 'COUNT_SEARCH':
            case 'DELETE_BY_PARAM':
            case 'FINDONE_BY_PARAM':
            case 'EXPORT':
            case 'DOWNLOAD_TEMPLATE':
            case 'ADVANCE_SEARCH': // 高级分页列表查询，advanceSearch
            case 'ADVANCE_FINDALL': // 高级不分页查询，advanceFindall
            case 'ADVANCE_COUNT_SEARCH': // 高级根据条件查询数量，advanceCountSearch
            case 'ADVANCE_FINDONE_BY_PARAM': // 高级单条记录查询，advanceFindoneByParam
                if (subParamName) {
                    return logicClassName + logicCode + util.capFirst(subParamName) + 'LogicQuery';
                }
                return logicClassName + logicCode + 'LogicQuery';
            default:
                if (subParamName) {
                    return logicClassName + logicCode + util.capFirst(subParamName) + 'LogicVO';
                }
                return logicClassName + logicCode + 'LogicQuery';
        }
    };

    /**
     * 根据Api接口类型， 判断是否为Form对象
     *  普通查询类型返回：query；
     *  普通新增/更新类型返回：update
     *  高级查询类型返回：advance_query
     * @param apiType Api接口类型（LogicApiType：SEARCH、FINDONE、CREATE、UPDATE）及模型Id
     * @return boolean Api接口方法的出入列表
     */
    static isInputObjectForm = (apiType: string) => {
        switch (apiType) {
            // 新增、保存
            case 'CREATE'://原有类型：SAVE
            case 'SAVE':
            case 'UPDATE':
            case 'SAVE_OR_UPDATE':
            case 'BATCH_CREATE':
            case 'BATCH_UPDATE':
            case 'UPDATE_OPTIMIZE':
            case 'START_WORK_FLOW':
            case 'START_MASTER_WORK_FLOW':
            case 'WORK_FLOW_APPROVAL':
            case 'NEW_IMPORT' :
            case 'IMPORT':
            case 'PROCESS_START':
            case 'PROCESS_TASK_HANDLE':
                return 'update';
            case 'ADVANCE_SEARCH':
            case 'ADVANCE_FINDONE_BY_PARAM':
            case 'ADVANCE_FINDALL':
            case 'ADVANCE_COUNT_SEARCH':
            case 'ADVANCE_EXPORT':
                return 'advance_query';
            default:
                return 'query';
        }
    };

    /**
     * 根据Api接口类型， 判断出参是否为对象
     * @param apiType Api接口类型（LogicApiType：SEARCH、FINDONE、CREATE、UPDATE）及模型Id
     * @return boolean Api接口方法的出入列表
     */
    static isOutputObject = (apiType: string) => {
        switch (apiType) {
            // 新增、保存
            case 'CREATE'://原有类型：SAVE
            case 'SAVE':
            case 'UPDATE':
            case 'SAVE_OR_UPDATE':
            case 'BATCH_CREATE':
            case 'BATCH_UPDATE':
            case 'UPDATE_OPTIMIZE':
            case 'START_WORK_FLOW':
            case 'START_MASTER_WORK_FLOW':
            case 'WORK_FLOW_APPROVAL':
            case 'NEW_IMPORT' :
            case 'IMPORT':
            case 'PROCESS_TASK_HANDLE':
                return false;
            default:
                return true;
        }
    };

    /**
     * 获取到出参对象实际定义的类型（声明类型-ClassName）：className + code + 'VO'
     * @param apiType Api接口类型（LogicApiType：SEARCH、FINDONE、CREATE、UPDATE）及模型Id
     * @param logicClassName 逻辑类名
     * @param logicCode 逻辑编码
     * @param subParamName 如果有上一级的递归对象，需要传入子对象属性名，用来生成：mainVar.setXXX所用；
     * @return string 出参对象的类型
     */
    static getOutputObjectRealType = (apiType: string, logicClassName: string, logicCode: string, subParamName: string) => {
        logicClassName = util.capFirst(logicClassName);
        logicCode = util.capFirst(logicCode);
        if (subParamName) {
            return logicClassName + logicCode + util.capFirst(subParamName) + 'LogicVO';
        }
        return logicClassName + logicCode + 'LogicVO';
    };

    /**
     * 获取去除包装类的出参参数列表
     * @param apiDefinition
     */
    static getUnPackageOutputParams = (apiDefinition: ApiDefinition_6_0) => {
        // 自定义逻辑需要判断是否启用Wrapper，如果未启用，无需去除包装类
        // if (apiDefinition.base.subType === 'CUSTOM' && !apiDefinition.base.isWrapper) {
        //     const objectParam = apiDefinition.outParams.find(m => m.propertyType === 'Object');
        //     return objectParam.children;
        // }
        if (apiDefinition.base.subType === 'MODEL' && (apiDefinition.base.apiType === 'PROCESS_STATUS' || apiDefinition.base.apiType === 'PROCESS_PERMS')) {
            const outParam = apiDefinition.outParams.filter(m => m.propertyType === 'Object')[0].children.filter(m => m.propertyName !== 'currentTask' && m.propertyName !== 'initiatorNode' && m.propertyName !== 'designatedNode');
            return outParam;
        }

        if (apiDefinition && apiDefinition.base.subType !== 'CONNECTOR' && (apiDefinition.base.apiType === 'SEARCH' || apiDefinition.base.apiType === 'ADVANCE_SEARCH' || apiDefinition.base.apiType === 'FUZZY_SEARCH')) {
            //处理出参
            const outParam = apiDefinition.outParams.filter(m => m.propertyType === 'Object')[0].children.find(m => m.propertyName === 'rows' && m.propertyType === 'Object');
            if (outParam) {
                return outParam.children
            } else {
                let outParams = apiDefinition.outParams.filter(m => m.propertyType === 'Object')[0].children
                return outParams;
            }

        } else if (apiDefinition) {
            //处理出参
            const outParam = apiDefinition.outParams.filter(m => m.propertyType === 'Object')[0]
            if (outParam.children.length > 0 && outParam.propertyType === 'Object') {
                return outParam.children
            }
        }
        return [];
    };

    /**
     * 获取去除包装类的入参参数列表
     * @param apiDefinition
     */
    static getUnPackageInputParams = (apiDefinition: ApiDefinition_6_0) => {
        // 自定义逻辑需要判断是否启用Wrapper，如果未启用，无需去除包装类
        if ((apiDefinition.base.subType === 'CUSTOM' && !apiDefinition.base.isWrapper) || apiDefinition.base.subType === 'CONNECTOR') {
            const objectParam = apiDefinition.inputParams.find(m => m.propertyType === 'Object');
            return objectParam.children;
        }
        if (apiDefinition.base.subType === 'MODEL' && (apiDefinition.base.apiType === 'PROCESS_TASK_HANDLE' || apiDefinition.base.apiType === 'PROCESS_PERMS')) {
            const inputParam = apiDefinition.inputParams.filter(m => m.propertyType === 'Object')[0].children.filter(m => m.propertyName !== '__TASKHANDLEPARAMETER__' && m.propertyName !== '__PROCESSPERMSPARAMETER__' && m.propertyName !== '__PROCESSSTARTPARAMETER__');
            return inputParam;
        }

        if (apiDefinition && (apiDefinition.base.apiType === 'SEARCH' || apiDefinition.base.apiType === 'ADVANCE_SEARCH')) {
            //处理入参
            const inputParam = apiDefinition.inputParams.find(m => m.propertyType === 'Object');
            return inputParam.children
        } else if (apiDefinition.base.subType === 'MODEL' && apiDefinition.base.apiType === 'NEW_IMPORT') {
            const inputParam = apiDefinition.inputParams.find(m => m.propertyType === 'Object');
            return inputParam.children
        } else if (apiDefinition) {
            //处理入参
            return apiDefinition.inputParams[0].children;
        } else {
            return [];
        }
    };

    /**
     * 根据Api接口类型及变量编码， 获取到入参对象实际定义的类型（声明类型-ClassName）
     *  1. 查询类型的命名规则：className + code + 'Query'
     *  2. 新增/更新类型的命名规则为：className + code + 'Form'
     * @param apiType Api接口类型（LogicApiType：SEARCH、FINDONE、CREATE、UPDATE）及模型Id
     * @param logicClassName 逻辑类名
     * @param logicCode 逻辑编码
     * @param subParamName 如果有上一级的递归对象，需要传入子对象属性名，用来生成：mainVar.setXXX所用；
     * @return string Api接口方法的出入列表
     */
    static getModelInputObjectRealType = (apiType: string, logicClassName: string, logicCode: string, subParamName?: string) => {
        logicClassName = util.capFirst(logicClassName);
        logicCode = util.capFirst(logicCode);
        switch (apiType) {
            // 新增、保存
            case 'CREATE'://原有类型：SAVE
            case 'UPDATE':
            case 'SAVE_OR_UPDATE':
            case 'BATCH_CREATE':
            case 'BATCH_UPDATE':
            case 'UPDATE_OPTIMIZE':
            case 'START_WORK_FLOW':
            case 'NEW_IMPORT' :
            case 'IMPORT':
                if (subParamName) {
                    return logicClassName + logicCode + util.capFirst(subParamName) + 'Form';
                }
                return logicClassName + logicCode + 'Form';
            // 查询
            case 'SEARCH':
            case 'FINDALL':
            case 'COUNT_SEARCH':
            case 'DELETE_BY_PARAM':
            case 'FINDONE_BY_PARAM':
            case 'EXPORT':
            case 'DOWNLOAD_TEMPLATE':
                if (subParamName) {
                    return logicClassName + logicCode + util.capFirst(subParamName) + 'Query';
                }
                return logicClassName + logicCode + 'Query';
            case 'ADVANCE_SEARCH': // 高级分页列表查询，advanceSearch
            case 'ADVANCE_FINDALL': // 高级不分页查询，advanceFindall
            case 'ADVANCE_COUNT_SEARCH': // 高级根据条件查询数量，advanceCountSearch
            case 'ADVANCE_FINDONE_BY_PARAM': // 高级单条记录查询，advanceFindoneByParam
            case 'ADVANCE_EXPORT': // 高级导出，advanceExport
                if (subParamName) {
                    return logicClassName + logicCode + util.capFirst(subParamName) + 'Criteria';
                }
                return logicClassName + logicCode + 'Criteria';
            default:
                if (subParamName) {
                    return logicClassName + logicCode + util.capFirst(subParamName) + 'Query';
                }
                return logicClassName + logicCode + 'Query';
        }
    };

    /**
     * 获取到出参对象实际定义的类型（声明类型-ClassName）：className + code + 'VO'
     * @param apiType Api接口类型（LogicApiType：SEARCH、FINDONE、CREATE、UPDATE）及模型Id
     * @param logicClassName 逻辑类名
     * @param logicCode 逻辑编码
     * @param subParamName 如果有上一级的递归对象，需要传入子对象属性名，用来生成：mainVar.setXXX所用；
     * @return string 出参对象的类型
     */
    static getModelOutputObjectRealType = (apiType: string, logicClassName: string, logicCode: string, subParamName?: string) => {
        logicClassName = util.capFirst(logicClassName);
        logicCode = util.capFirst(logicCode);
        switch (apiType) {
            // 新增、保存
            case 'FINDONE'://原有类型：FIND_BY_ID
            case 'BATCH_FINDONE':
            case 'SEARCH':
            case 'FINDONE_BY_PARAM':
            case 'FINDALL':
            case 'EXPORT':
            case 'DOWNLOAD_TEMPLATE':
            case 'ADVANCE_SEARCH': // 高级分页列表查询，advanceSearch
            case 'ADVANCE_FINDALL': // 高级不分页查询，advanceFindall
            case 'ADVANCE_COUNT_SEARCH': // 高级根据条件查询数量，advanceCountSearch
            case 'ADVANCE_FINDONE_BY_PARAM':// 高级单条记录查询，advanceFindoneByParam
            case 'ADVANCE_EXPORT': // 高级导出，advanceExport
                if (subParamName) {
                    return logicClassName + logicCode + util.capFirst(subParamName) + 'VO';
                }
                return logicClassName + logicCode + 'VO';
            default:
                if (subParamName) {
                    return logicClassName + logicCode + util.capFirst(subParamName) + 'VO';
                }
                return logicClassName + logicCode + 'VO';
        }
    };


    /**
     * 连接器入参处理
     */
    static handleConnectorInputParams = (inputParams: InputParam_6_0[]) => {

        for (const inputParam of inputParams) {
            inputParam.propertyType = "String";
            // if (inputParam.propertyType === 'TEXT') {
            //     inputParam.propertyType = "String";
            // }
        }
        let inputParamresult = '';
        for (const inputParam of inputParams) {
            inputParamresult = inputParamresult + inputParam.propertyType + " " + inputParam.propertyName + ",";
        }
        inputParamresult = inputParamresult.substring(0, inputParamresult.length - 1);

        return inputParamresult;
    };

    /**
     * 获取Column注解
     * @param field
     */
    static getColumn = (projectInfo, field: Model_Field_8_0) => {
        let databaseSplitChar = FN.getDatabaseSplitChar(projectInfo.databaseType);
        let columnDefinition = '@Column(name = ' + '"' + databaseSplitChar + field.columnName + databaseSplitChar + '"';

        // 页面没配置则默认为true
        if (field.isSys && field.nullable != undefined && field.nullable != null) {
            columnDefinition = columnDefinition + ', nullable = ' + field.nullable;
        }

        if (field.length != undefined && field.length != null) {
            if (field.codeFieldType === 'Integer' || field.codeFieldType === 'Long' || field.codeFieldType === 'BigDecimal') {
                columnDefinition = columnDefinition + ', precision = ' + field.length;
            } else if(field.columnName === "parent_id") {
                columnDefinition = columnDefinition + ', length = 32';
            } else {
                columnDefinition = columnDefinition + ', length = ' + field.length;
            }
        }

        if (field.precision != undefined && field.precision != null) {
            columnDefinition = columnDefinition + ', scale = ' + field.precision;
        }

        if (field.fieldType == 'DATETIME' && (projectInfo.databaseType == 'MYSQL' || projectInfo.databaseType == 'TI')) {
            columnDefinition = columnDefinition + ', columnDefinition = "datetime"';
        }
        if (projectInfo.databaseType == 'POSTGRESQL') {
            if (field.fieldType == 'OBJECT') {
                columnDefinition = columnDefinition + ', columnDefinition = "jsonb"';
            }
        } else {
            if (field.fieldType == 'OBJECT') {
                columnDefinition = columnDefinition + ', columnDefinition = "json"';
            }
        }

        if (field.dataType == 'DECIMAL' && (projectInfo.databaseType == 'MYSQL' || projectInfo.databaseType == 'TI')) {
            if (field.length == undefined || field.length == null || field.precision == undefined || field.precision == null) {
                //防止有脏数据
                columnDefinition = columnDefinition + ', columnDefinition = "decimal(24,6)"';
            } else {
                columnDefinition = columnDefinition + ', columnDefinition = "decimal(' + field.length + ',' + field.precision + ')"';
            }
        }

        columnDefinition = columnDefinition + ')';

        return columnDefinition;
    };

    /**
     * 获取逻辑删除字段
     * @param field
     */
    static getLogicField = (fieldList: Field_6_0[]) => {
        for (let field of fieldList) {
            if (field.logic) {
                return field;
            }
        }
    };

    /**
     * 获取逻辑删除字段
     * @param field
     */
    static getLogicField_V8 = (fieldList: Model_Field_8_0[]) => {
        for (let field of fieldList) {
            if (field.bizType === 'DELETED') {
                return field;
            }
        }
    };

    /**
     * 获取树结构字段
     * @param field
     */
    static getTreeField = (fieldList: Field_6_0[]) => {
        for (let field of fieldList) {
            if (field.enableTreeList === '1') {
                return field;
            }
        }
    };

    /**
     * 获取树结构字段
     * @param field
     */
    static getTreeField_V_8 = (fieldList: Model_Field_8_0[]) => {
        for (let field of fieldList) {
            if (field.fieldType == 'TREE') {
                return field;
            }
        }
        return null;
    };

    /**
     * 根据对象集合转成json集合
     */
    static getVarRawName = (varRawName) => {
        if (!varRawName) {
            return '';
        }
        while (varRawName.indexOf('__k__') !== -1) {
            const str = varRawName.indexOf('__k__');
            varRawName = varRawName.substring(0, str) + varRawName.substring(str + 10, varRawName.length);
        }
        return varRawName;
    };

    static getSelectCountSql = (sqlParseStatement: string) => {

        // 将输入字符串和目标字符串都转换为大写进行匹配
        const upCaseStatement = sqlParseStatement.toUpperCase();
        const selectIndex = upCaseStatement.indexOf('SELECT');
        const whereIndex = upCaseStatement.indexOf('WHERE 1=1');

        if (selectIndex !== -1 && whereIndex !== -1) {

            const beforeSelect = sqlParseStatement.substring(0, selectIndex);
            const fromIndex = sqlParseStatement.lastIndexOf('FROM', whereIndex);

            if (fromIndex !== -1) {

                const afterFrom = sqlParseStatement.substring(fromIndex, whereIndex);
                return `${beforeSelect}SELECT COUNT(*) ${afterFrom}${sqlParseStatement.substring(whereIndex)}`;

            }
        }

        return sqlParseStatement;

    };


    //######### api相关方法


    /**
     * 判断逻辑是否有入参
     */
    static isHaveInputParams = (apis: any[], logicId: string) => {
        for (const api of apis) {
            for (const apiDefinition of api.apiDefinitions) {
                if (apiDefinition.base.logicId === logicId) {
                    return apiDefinition.inputParams.length;
                }
            }
        }
        return false
    };

    /**
     * 判断逻辑是否有出参
     */
    static isHaveOutputParams = (apis: any[], logicId: string) => {
        for (const api of apis) {
            for (const apiDefinition of api.apiDefinitions) {
                if (apiDefinition.base.logicId === logicId) {
                    return apiDefinition.outParams.length;
                }
            }
        }
        return false
    };


    //######### 模型相关方法

    /**
     * 通过逻辑获取对应的模型code(标识符)
     * referenceId 引用模型id
     */
    static getModelCodeByLogicRefId = (models: any[], referenceId: string) => {
        if (referenceId == undefined) {
            return null;
        }
        for (const table of models) {
            if (table.id === referenceId) {
                return table.code;
            }
        }
        return null;
    };


    //######### table相关方法

    /**
     * 根据类名和属性名获取字段信息
     * @param tables
     * @param className
     */
    static getFieldList = (tables: any[], className: string) => {
        for (const table of tables) {
            if (table.table.className === className) {
                return table.fields;
            }
        }
        return null;
    };

    /**
     * 根据类名和属性名获取字段信息（V8）
     * @param tables
     * @param className
     */
    static getFieldList_V8 = (tables: any[], className: string) => {
        for (const table of tables) {
            if (table.code === className) {
                return table.modelFields;
            }
        }
        return null;
    };

    /**
     * 根据类名获取表信息
     * @param tables
     * @param className
     */
    static getTable = (tables: any[], className: any) => {
        for (const table of tables) {
            if (table.table.className === className) {
                return table;
            }
        }
        return null;
    };

    /**
     * 根据类名获取表信息（V8）
     * @param tables
     * @param className
     */
    static getTable_V8 = (tables: Model_8_0[], className: any) => {
        for (const table of tables) {
            if (table.code === className) {
                return table;
            }
        }
        return null;
    };

    /**
     * 根据类名和属性名获取字段信息
     * @param tables
     * @param tableId
     * @param fieldId
     */
    static getFieldById = (tables: any[], tableId: any, fieldId: any) => {
        for (const table of tables) {
            if (table.table.id === tableId) {
                for (const field of table.fields) {
                    if (field.id === fieldId) {
                        return field;
                    }
                }
            }
        }
        return null;
    };

    /**
     * 根据模型编码和属性名获取字段信息
     * @param tables
     * @param tableCode
     * @param fieldName
     */
    static getFieldByTableCodeFieldName = (tables: any[], tableCode: any, fieldName: any) => {
        for (const table of tables) {
            if (table.code === tableCode) {
                for (const field of table.modelFields) {
                    if (field.fieldName === fieldName) {
                        return field;
                    }
                }
            }
        }
        return null;
    };

    /**
     * 根据类名和属性名获取字段信息（V8）
     * @param tables
     * @param tableId
     * @param fieldId
     */
    static getFieldById_V8 = (tables: Model_8_0[], tableId: any, fieldId: any) => {
        for (const table of tables) {
            if (table.id === tableId) {
                for (const field of table.modelFields) {
                    if (field.id === fieldId) {
                        return field;
                    }
                }
            }
        }
        return null;
    };

    /**
     * 根据类名和属性名获取字段信息
     * @param tables
     * @param modelCode
     * @param fieldId
     */
    static getFieldByModelCodeAndId = (tables: any[], modelCode: any, fieldId: any) => {
        for (const table of tables) {
            if (table.table.className === modelCode) {
                for (const field of table.fields) {
                    if (field.id === fieldId) {
                        return field;
                    }
                }
            }
        }
        return null;
    };

    /**
     * 根据类名和属性名获取字段信息
     * @param tables
     * @param modelCode
     * @param fieldId
     */
    static getFieldByModelCodeAndId_V8 = (tables: any[], modelCode: any, fieldId: any) => {
        for (const table of tables) {
            if (table.code === modelCode) {
                for (const field of table.modelFields) {
                    if (field.id === fieldId) {
                        return field;
                    }
                }
            }
        }
        return null;
    };

    /**
     * 获取PO对象包含的翻译字段， 返回的数据会过滤掉关联模型中不存在的字段
     *
     * @param tables
     * @param className 当前PO类名
     */
    private static getTranslateFieldsPO = (tables: any[], className: String) => {
        const table: TableInfo_6_0 = FN.getTable(tables, className);
        if (!table) {
            return null;
        }

        // 查询PO中所有的翻译字段
        const translateFields: Field_6_0[] = table.fields.filter((t, idx, sf) => {
            if (t.columnConfig && t.columnConfig.translate) {
                // 过滤掉关联模型中已经被删除的字段
                const translateConfig: ColumnConfigTranslate_6_0 = t.columnConfig.translate;

                // 检查关联模型 字段 && 显示字段是否存在
                let field = FN.getFieldById(tables, translateConfig.refModel, translateConfig.refColumn);
                let showField = FN.getFieldById(tables, translateConfig.refModel, translateConfig.refColumnShow);
                if (field && showField) {
                    return true;
                }
            }
            return false
        });
        return translateFields;
    };

    /**
     * 获取VO对象包含的翻译字段， 返回的数据会过滤掉关联模型中不存在的字段
     *
     * @param outParams VO字段数组
     * @param className 当前PO类名
     */
    static getTranslateFieldsVO = (tables: any[], outParams: OutParam_6_0[], className: String) => {
        const translateFields: Field_6_0[] = FN.getTranslateFieldsPO(tables, className);
        if (!translateFields || translateFields.length == 0) {
            return new Map();
        }

        const result: Map<string, ColumnConfigTranslate_6_0> = new Map();

        // 过滤出PO & VO中有的翻译字段
        for (const outParam of outParams) {
            for (const translateField of translateFields) {
                if (translateField.propertyName === outParam.relatedPropertyName) {
                    result.set(outParam.propertyName, translateField.columnConfig.translate);
                }
            }
        }

        return result;
    };

    /**
     * 校验翻译字段
     *
     * @param outParams VO字段数组
     * @param className 当前PO类名
     */
    static checkTranslateField = (tables: any[], columnConfig: ColumnConfig_6_0) => {

        // 查询PO中所有的翻译字段
        if (columnConfig
            && columnConfig.translate
            && columnConfig.translate.modelColumn
            && columnConfig.translate.refModel
            && columnConfig.translate.refColumn
            && columnConfig.translate.refColumnShow) {
            // 过滤掉关联模型中已经被删除的字段
            const translateConfig: ColumnConfigTranslate_6_0 = columnConfig.translate;

            // 检查关联模型 字段 && 显示字段是否存在
            let field = FN.getFieldById(tables, translateConfig.refModel, translateConfig.refColumn);
            let showField = FN.getFieldById(tables, translateConfig.refModel, translateConfig.refColumnShow);
            if (field && showField) {
                return true;
            }
        }
        return false
    };

    /**
     * 校验翻译字段（V8）
     *
     * @param outParams VO字段数组
     * @param className 当前PO类名
     */
    static checkTranslateField_V8 = (tables: Model_8_0[], columnConfig: ModelFieldConfig) => {

        // 查询PO中所有的翻译字段
        if (columnConfig
            && columnConfig.translate
            && columnConfig.translate.modelColumn
            && columnConfig.translate.refModel
            && columnConfig.translate.refColumn
            && columnConfig.translate.refColumnShow) {
            // 过滤掉关联模型中已经被删除的字段
            const translateConfig: ColumnConfigTranslate_6_0 = columnConfig.translate;

            // 检查关联模型 字段 && 显示字段是否存在
            let field = FN.getFieldById(tables, translateConfig.refModel, translateConfig.refColumn);
            let showField = FN.getFieldById(tables, translateConfig.refModel, translateConfig.refColumnShow);
            if (field && showField) {
                return true;
            }
        }
        return false
    };

    /**
     * 获取主键（V8）
     * @param modelList
     * @param modelCode
     */
    static getPrimaryKey_V8 = (modelList: Model_8_0[], modelCode: string) => {
        for (const model of modelList) {
            if (model.code === modelCode) {
                for (let modelField of model.modelFields) {
                    if (modelField.isPrimaryKey) {
                        return modelField;
                    }
                }
            }
        }
        return null;
    };

    /**
     * 根据类名获取主键Key
     * @param tables
     * @param className
     */
    static getPrimaryKey = (tables: any[], className: any) => {
        for (const item of tables) {
            if (item.table.className === className) {
                for (const field of item.fields) {
                    if (field.primaryKey) {
                        return field;
                    }
                }
            }
        }
        return null;
    };

    /**
     * 根据类名获取主键策略
     * @param tables
     * @param className
     */
    static getPrimaryKeyGenerationType = (tables: any[], className: any) => {
        for (const item of tables) {
            if (item.table.className === className) {
                for (const field of item.fields) {
                    if (field.primaryKey) {
                        return field.primaryKeyGenerationType;
                    }
                }
            }
        }
        return null;
    };

    /**
     * 根据类名获取主键策略
     * @param tables
     * @param className
     */
    static getPrimaryKeyGenerationType_V8 = (tables: Model_8_0[], className: any) => {
        for (const item of tables) {
            if (item.code === className) {
                for (const field of item.modelFields) {
                    if (field.isPrimaryKey) {
                        return field.primaryKeyPolicy;
                    }
                }
            }
        }
        return null;
    };

    /**
     * 根据类名和属性名获取字段信息
     * @param tables
     * @param className
     * @param propertyName
     */
    static getField = (tables: any[], className: any, propertyName: any) => {
        for (const table of tables) {
            if (table.table.className === className) {
                for (const field of table.fields) {
                    if (field.propertyName === propertyName) {
                        return field;
                    }
                }
            }
        }
        return null;
    };

    /**
     * 根据类名和属性名获取字段信息（V8）
     * @param tables
     * @param className
     * @param propertyName
     */
    static getField_V8 = (tables: Model_8_0[], className: any, propertyName: any) => {
        for (const table of tables) {
            if (table.code === className) {
                for (const field of table.modelFields) {
                    if (field.fieldName === propertyName) {
                        return field;
                    }
                }
            }
        }
        return null;
    };

    /**
     * 根据模型Id获取表信息
     * @param tables
     * @param id
     */
    static getTableById = (tables: any[], id: any) => {
        for (const table of tables) {
            if (table.table.id === id) {
                return table;
            }
        }
        return null;
    };

    /**
     * 根据模型编码获取表信息
     * @param tables
     * @param id
     */
    static getTableByCode = (tables: any[], code: any) => {
        for (const table of tables) {
            if (table.code === code) {
                return table;
            }
        }
        return null;
    };


    /**
     * 根据模型Id获取表信息（V8）
     * @param tables
     * @param id
     */
    static getTableById_V8 = (tables: Model_8_0[], id: any) => {
        for (const table of tables) {
            if (table.id === id) {
                return table;
            }
        }
        return null;
    };

    /**
     * 根据数据库类型，获取数据库分隔符
     *      PostgreSQL、DM、Oracle 的查询时使用双引号："
     *      MySQL、TiDB 时默认使用反引号：`
     * @param databaseType
     * @return 数据库分隔符
     */
    static getDatabaseSplitChar = (databaseType: any) => {
        let dbType = util.toLowerCase(databaseType);
        if (dbType === 'mysql' || dbType === 'tidb') {
            return '`';
        } else {
            return '\\\"';
        }
    };
}
