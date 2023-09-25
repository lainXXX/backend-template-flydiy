import {fs, path, MD, env, ejs, _alias, _fn, util} from '@flydiy/sandbox';
import {
    ColumnConfig_6_0,
    ColumnConfigTranslate_6_0,
    Field_6_0,
    RelationShip_6_0,
    TableInfo_6_0
} from "./entity/6.0/model-6.0";
import {ApiDefinition_6_0, InputParam_6_0, OutParam_6_0} from "./entity/6.0/logic-6.0";
import {ModelColumn_7_0} from "./entity/7.0/model-7.0";

export async function preHandle(): Promise<void> {

    const projectType: string = MD.projectInfo.projectType;
    const basePackage: string = MD.projectInfo.basePackage;
    const databaseType: string = MD.projectInfo.databaseType;
    const packageType: string = MD.projectInfo.packageType;
    const moduleName: string = MD.projectInfo.moduleName;
    const versionName: string = MD.projectInfo.baseDependence.name;
    const components: any[] = MD.projectInfo.components;

    if (MD.debug == true) {
        await fs.addAlias('debug', 'true');
    }

    //----------------- 定义全局变量 ----------------
    await fs.addAlias('jar', packageType);
    await fs.addAlias('projectCode', moduleName);
    if (projectType == 'gradle') {
        await fs.addAlias('gradle', 'true');
    } else {
        await fs.addAlias('maven', 'true');
    }
    if (packageType == 'jar' && projectType == 'maven') {
        await fs.addAlias('jar', 'true');
    }

    if (versionName == 'server-gcommon-admin') {
        if (databaseType == 'ORACLE') {
            await fs.addAlias('oracle', 'true');
        } else if (databaseType == 'MYSQL') {
            await fs.addAlias('mysql', 'true');
        } else if (databaseType == 'SQLSERVER') {
            await fs.addAlias('sqlserver', 'true');
        }
    }

    await fs.addAlias('basePackage', basePackage.replace(/[.]/g, '/'));

    //----------------- 定义全局方法 ----------------

    // 根据类名获取表信息
    fs.addFn('getTable', function (className) {
        for (const table of MD.tables) {
            if (table.table.className === className) {
                return table;
            }
        }
        return null;
    });

    // 根据模型Id获取表信息
    fs.addFn('getTableById', function (id) {
        for (const table of MD.tables) {
            if (table.table.id === id) {
                return table;
            }
        }
        return null;
    });

    // 检查模型是否存在枚举字段
    fs.addFn('checkTableExistsEnum', function (table) {
        for (let fd of table.fields) {
            if (fd.propertyType == 'Enum') {
                return true;
            }
        }
        return false;
    });

    // 根据类名获取API信息
    fs.addFn('getApi', function (className) {
        for (const api of MD.apis) {
            if (api.base.className === className) {
                return api;
            }
        }
        return null;
    });

    // 根据主实体类名获取主从表信息
    fs.addFn('getTableRelation', function (masterClassName) {
        for (const tableRelation of MD.tableRelations) {
            if (tableRelation.base.masterClassName === masterClassName) {
                return tableRelation;
            }
        }
        return null;
    });

    // 根据类名和属性名获取字段信息
    fs.addFn('getField', function (className, propertyName) {
        for (const table of MD.tables) {
            if (table.table.className === className) {
                for (const field of table.fields) {
                    if (field.propertyName === propertyName) {
                        return field;
                    }
                }
            }
        }
        return null;
    });

    // 根据类名和ID获取字段信息
    fs.addFn('getFieldByPropertyId', function (className, propertyId) {
        for (const table of MD.tables) {
            if (table.table.className === className) {
                for (const field of table.fields) {
                    if (field.id === propertyId) {
                        return field;
                    }
                }
            }
        }
        return null;
    });

    // 根据类名和属性名获取字段信息
    fs.addFn('getFieldById', function (tableId, fieldId) {
        for (const table of MD.tables) {
            if (table.table.id === tableId) {
                for (const field of table.fields) {
                    if (field.id === fieldId) {
                        return field;
                    }
                }
            }
        }
        return null;
    });

    // 根据类名和bizType获取字段信息
    fs.addFn('getBizField', function (className, bizType) {
        for (const table of MD.tables) {
            if (table.table.className === className) {
                for (const field of table.fields) {
                    if (field.bizType === bizType) {
                        return field;
                    }
                }
            }
        }
        return null;
    });

    // 根据主从表模型类名获取主从表信息
    fs.addFn('getTableRelation', function (className) {
        for (const tableRelation of MD.tableRelations) {
            if (tableRelation.base.className === className) {
                return tableRelation;
            }
        }
        return null;
    });

    // 根据类名获取主从表关系
    fs.addFn('getTableRelationType', function (masterClassName, masterPropertyName, slavePropertyName) {
        for (const tableRelation of MD.tableRelations) {
            if (tableRelation.base.masterClassName === masterClassName) {
                for (const child of tableRelation.children) {
                    if (child.masterPropertyName == masterPropertyName && child.slavePropertyName == slavePropertyName) {
                        return child.relationType;
                    }
                }
            }
        }
        return null;
    });
    // 根据主从表模型类名获取主从表子表信息
    fs.addFn('getChildren', function (className) {
        for (const tableRelation of MD.tableRelations) {
            if (tableRelation.base.className === className) {
                return tableRelation.children;
            }
        }
        return null;
    });

    // 根据子表的Java属性名获取主从表子表信息
    fs.addFn('getChild', function (className, relationName) {
        for (const tableRelation of MD.tableRelations) {
            if (tableRelation.base.className == className) {
                for (const child of tableRelation.children) {
                    if (child.relationName == relationName) {
                        return child;
                    }
                }
            }
        }
        return null;
    });

    fs.addFn('getPrimaryKeyByEntityAttrId', function (entityAttrId: string) {
        for (const item of MD.tables) {
            for (const field of item.fields) {
                if (field.id === entityAttrId) {
                    if (field.primaryKey && field.propertyType === 'Long' && field.primaryKeyGenerationType === 'SNOWFLAKE')
                    return true;
                }
            }

        }
        return false;
    });

    // 根据类名获取主键Key
    fs.addFn('getPrimaryKey', function (className) {
        for (const item of MD.tables) {
            if (item.table.className === className) {
                for (const field of item.fields) {
                    if (field.primaryKey) {
                        return field;
                    }
                }
            }
        }
        return null;
    });

    // 根据类名获取审计字段
    fs.addFn('getAuditFields', function (className) {
        let auditFields: string[] = [];
        for (const item of MD.tables) {
            if (item.table.className === className) {
                for (const field of item.fields) {
                    if (field.dataDomainId === 'USER_ID') {
                        auditFields.push('"' + field.columnDisplayName + '"')
                    }
                }
            }
        }
        return auditFields;
    });

    // 判断属性是否主键Key
    fs.addFn('isPrimaryKey', function (className, propertyName) {
        for (const item of MD.tables) {
            if (item.table.className === className) {
                for (const field of item.fields) {
                    if (field.primaryKey && field.propertyName == propertyName) {
                        return true;
                    }
                }
            }
        }
        return false;
    });

    // 是否管理后台模版
    fs.addFn('isAdminTemplate', function () {
        return MD.projectInfo.baseDependence.name == 'server-gcommon-admin';
    });

    // 是否依赖组件
    fs.addFn('isDependenceComponent', function (componentName) {
        if (components == null || components.length <= 0) {
            return false;
        }
        for (const component of components) {
            if (component.name == componentName) {
                return true;
            }
        }
        return false;
    });

    // 子类去重
    fs.addFn('distinct', function (children: RelationShip_6_0[]) {
        const relationShip = children.filter((item, index, self) =>
                index === self.findIndex(obj => (
                    obj.relationType === item.relationType && obj.slaveClassName === item.slaveClassName
                ))
        );
        return relationShip;
    });

    // VO对象子类去重
    fs.addFn('distinctVO', function (children: RelationShip_6_0[]) {
        const relationShip = children.filter((item, index, self) =>
                index === self.findIndex(obj => (
                    obj.slaveClassName === item.slaveClassName
                ))
        );
        return relationShip;
    });

    // Form对象子类去重
    fs.addFn('distinctForm', function (children: RelationShip_6_0[]) {
        const relationShip = children.filter((item, index, self) =>
                index === self.findIndex(obj => (
                    obj.slaveClassName === item.slaveClassName && obj.relationType != 'OBJ'
                ))
        );
        return relationShip;
    });

    /**
     * 获取PO对象包含的翻译字段， 返回的数据会过滤掉关联模型中不存在的字段
     *
     * @param outParams VO字段数组
     * @param className 当前PO类名
     */
    fs.addFn('getTranslateFieldsPO', function (className: String) {
        const table: TableInfo_6_0 = _fn.getTable(className);
        if (!table) {
            return null;
        }

        // 查询PO中所有的翻译字段
        const translateFields: Field_6_0[] = table.fields.filter((t, idx, sf) => {
            if (t.columnConfig && t.columnConfig.translate) {
                // 过滤掉关联模型中已经被删除的字段
                const translateConfig: ColumnConfigTranslate_6_0 = t.columnConfig.translate;

                // 检查关联模型 字段 && 显示字段是否存在
                let field = _fn.getFieldById(translateConfig.refModel, translateConfig.refColumn);
                let showField = _fn.getFieldById(translateConfig.refModel, translateConfig.refColumnShow);
                if (field && showField) {
                    return true;
                }
            }
            return false
        });
        return translateFields;
    });

    /**
     * 校验翻译字段
     *
     * @param outParams VO字段数组
     * @param className 当前PO类名
     */
    fs.addFn('checkTranslateField', function (columnConfig: ColumnConfig_6_0) {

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
            let field = _fn.getFieldById(translateConfig.refModel, translateConfig.refColumn);
            let showField = _fn.getFieldById(translateConfig.refModel, translateConfig.refColumnShow);
            if (field && showField) {
                return true;
            }
        }
        return false
    });


    /**
     * 获取VO对象包含的翻译字段， 返回的数据会过滤掉关联模型中不存在的字段
     *
     * @param outParams VO字段数组
     * @param className 当前PO类名
     */
    fs.addFn('getTranslateFieldsVO', function (outParams: OutParam_6_0[], className: String) {
        const translateFields: Field_6_0[] = _fn.getTranslateFieldsPO(className);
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
    });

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
    fs.addFn('getInputObjectRealType', function (apiType: string, logicClassName: string, logicCode: string, subParamName: string) {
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
            case 'IMPORT':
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
    });

    /**
     * 根据Api接口类型， 判断是否为Form对象
     *  普通查询类型返回：query；
     *  普通新增/更新类型返回：update
     *  高级查询类型返回：advance_query
     * @param apiType Api接口类型（LogicApiType：SEARCH、FINDONE、CREATE、UPDATE）及模型Id
     * @return boolean Api接口方法的出入列表
     */
    fs.addFn('isInputObjectForm', function (apiType: string) {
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
            case 'IMPORT':
                return 'update';
            case 'ADVANCE_SEARCH':
            case 'ADVANCE_FINDONE_BY_PARAM':
            case 'ADVANCE_FINDALL':
            case 'ADVANCE_COUNT_SEARCH':
                return 'advance_query';
            default:
                return 'query';
        }
    });

    /**
     * 获取到出参对象实际定义的类型（声明类型-ClassName）：className + code + 'VO'
     * @param apiType Api接口类型（LogicApiType：SEARCH、FINDONE、CREATE、UPDATE）及模型Id
     * @param logicClassName 逻辑类名
     * @param logicCode 逻辑编码
     * @param subParamName 如果有上一级的递归对象，需要传入子对象属性名，用来生成：mainVar.setXXX所用；
     * @return string 出参对象的类型
     */
    fs.addFn('getOutputObjectRealType', function (apiType: string, logicClassName: string, logicCode: string, subParamName: string) {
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
            case 'ADVANCE_FINDONE_BY_PARAM': // 高级单条记录查询，advanceFindoneByParam
                if (subParamName) {
                    return logicClassName + logicCode + util.capFirst(subParamName) + 'LogicVO';
                }
                return logicClassName + logicCode + 'LogicVO';
            default:
                if (subParamName) {
                    return logicClassName + logicCode + util.capFirst(subParamName) + 'LogicVO';
                }
                return logicClassName + logicCode + 'LogicVO';
        }
    });

    // 获取去除包装类的出参参数列表
    fs.addFn('getUnPackageOutputParams', function (apiDefinition: ApiDefinition_6_0) {
        // 自定义逻辑需要判断是否启用Wrapper，如果未启用，无需去除包装类
        if (apiDefinition.base.subType === 'CUSTOM' && !apiDefinition.base.isWrapper) {
            const objectParam = apiDefinition.outParams.find(m => m.propertyType === 'Object');
            return objectParam.children;
        }

        if (apiDefinition && apiDefinition.base.subType !== 'CONNECTOR' &&(apiDefinition.base.apiType === 'SEARCH' || apiDefinition.base.apiType === 'ADVANCE_SEARCH' || apiDefinition.base.apiType === 'FUZZY_SEARCH')) {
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
    });

    // 获取去除包装类的入参参数列表
    fs.addFn('getUnPackageInputParams', function (apiDefinition: ApiDefinition_6_0) {
        // 自定义逻辑需要判断是否启用Wrapper，如果未启用，无需去除包装类
        if (apiDefinition.base.subType === 'CUSTOM' && !apiDefinition.base.isWrapper) {
            const objectParam = apiDefinition.inputParams.find(m => m.propertyType === 'Object');
            return objectParam.children;
        }

        if (apiDefinition && (apiDefinition.base.apiType === 'SEARCH' || apiDefinition.base.apiType === 'ADVANCE_SEARCH')) {
            //处理入参
            const inputParam = apiDefinition.inputParams.find(m => m.propertyType === 'Object');
            return inputParam.children
        } else if (apiDefinition) {
            //处理入参
            return apiDefinition.inputParams[0].children;
        } else {
            return [];
        }
    });

    /**
     * 根据变量类型及Api接口类型， 获取到参数对象定义的后缀
     *  1. 查询类型的命名规则：varName + 'Query'
     *  2. 新增/更新类型的命名规则为：varName + 'Form'
     *  3. 返回对象的命名规则为：varName + 'VO'
     * @param paramType 变量类型：INPUT、OUTPUT
     * @param apiType Api接口类型（LogicApiType：SEARCH、FINDONE、CREATE、UPDATE）及模型Id
     * @param isModel 是否模型
     * @return string Api接口方法的出入列表
     */
    fs.addFn('getApiTypeSuffix', function (paramType: string, apiType: string, isModel: boolean) {
        if (paramType === 'INPUT') {
            switch (apiType) {
                // 新增、保存
                case 'CREATE': // 代码模板类型：SAVE
                case 'UPDATE':
                case 'SAVE_OR_UPDATE':
                case 'BATCH_CREATE':
                case 'BATCH_UPDATE':
                case 'UPDATE_OPTIMIZE':
                case 'START_WORK_FLOW':
                case 'START_MASTER_WORK_FLOW':
                case 'WORK_FLOW_APPROVAL':
                case 'IMPORT':
                    return isModel ? 'Form' : 'LogicForm';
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
                    return isModel ? 'Query' : 'LogicQuery';
                default:
                    return isModel ? 'Query' : 'LogicQuery';
            }
        } else if (paramType === 'OUTPUT') {
            switch (apiType) {
                // 返回对象
                case 'FINDONE':// 代码模板类型：FIND_BY_ID
                case 'BATCH_FINDONE':
                case 'SEARCH':
                case 'FINDONE_BY_PARAM':
                case 'FINDALL':
                case 'EXPORT':
                case 'DOWNLOAD_TEMPLATE':
                case 'ADVANCE_SEARCH': // 高级分页列表查询，advanceSearch
                case 'ADVANCE_FINDALL': // 高级不分页查询，advanceFindall
                case 'ADVANCE_COUNT_SEARCH': // 高级根据条件查询数量，advanceCountSearch
                case 'ADVANCE_FINDONE_BY_PARAM': // 高级单条记录查询，advanceFindoneByParam
                    return 'LogicVO';
                default:
                    return isModel ? 'VO' : 'LogicVO';
            }
        }
        return '';
    });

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
    fs.addFn('getModelInputObjectRealType', function (apiType: string, logicClassName: string, logicCode: string, subParamName: string) {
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
    });

    /**
     * 获取到出参对象实际定义的类型（声明类型-ClassName）：className + code + 'VO'
     * @param apiType Api接口类型（LogicApiType：SEARCH、FINDONE、CREATE、UPDATE）及模型Id
     * @param logicClassName 逻辑类名
     * @param logicCode 逻辑编码
     * @param subParamName 如果有上一级的递归对象，需要传入子对象属性名，用来生成：mainVar.setXXX所用；
     * @return string 出参对象的类型
     */
    fs.addFn('getModelOutputObjectRealType', function (apiType: string, logicClassName: string, logicCode: string, subParamName: string) {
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
            case 'ADVANCE_FINDONE_BY_PARAM': // 高级单条记录查询，advanceFindoneByParam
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
    });


    /**
     * 通过逻辑获取对应的模型code(标识符)
     * referenceId 引用模型id
     */
    fs.addFn('getModelCodeByLogicRefId', function (referenceId: string) {
        if (referenceId == undefined) {
            return null;
        }
        for (const table of MD.models) {
            if (table.id === referenceId) {
                return table.code;
            }
        }
        return null;
    });

    // 根据类名和属性名获取字段信息
    /**
     * 通过逻辑关联模型字段id获取模型字段
     * attrId 模型字段id
     */
    fs.addFn('getFieldNameByAttrId', function (attrId: string) {
        if (attrId == undefined) {
            return null;
        }
        for (const column of MD.modelColumns) {
            if (column.id === attrId) {
                return column.fieldName;
            }
        }
        return null;
    });

    /**
     * 判断逻辑是否有入参
     */
    fs.addFn('isHaveInputParams', function (logicId: string) {
        for (const api of MD.apis) {
            for (const apiDefinition of api.apiDefinitions) {
                if (apiDefinition.base.logicId === logicId) {
                    return apiDefinition.inputParams.length;
                }
            }
        }
        return false
    });

    /**
     * 判断逻辑是否有出参
     */
    fs.addFn('isHaveOutputParams', function (logicId: string) {
        for (const api of MD.apis) {
            for (const apiDefinition of api.apiDefinitions) {
                if (apiDefinition.base.logicId === logicId) {
                    return apiDefinition.outParams.length;
                }
            }
        }
        return false
    });

    /**
     * 连接器出参处理
     */
    fs.addFn('handleConnectorOutputParams', function (outParams: OutParam_6_0[]) {
        for (const outParam of outParams) {
            if (outParam.propertyType === 'TEXT') {
                outParam.propertyType = "String";
                return "String";
            }
        }

    });


    /**
     * 连接器入参处理
     */
    fs.addFn('handleConnectorInputParams', function (inputParams: InputParam_6_0[]) {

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
    });

    /**
     * 获取Column注解
     * @param field
     */
    fs.addFn('getColumn', function (field: Field_6_0) {

        let columnDefinition = '@Column(name =' + '"' + field.columnName + '"';

        columnDefinition = columnDefinition + ', nullable = true';

        if (field.dataMaxLength != undefined && field.dataMaxLength != null) {
            columnDefinition = columnDefinition + ', length = ' + field.dataMaxLength;
        }

        if (field.dataPrecision != undefined && field.dataPrecision != null) {
            columnDefinition = columnDefinition + ', scale = ' + field.dataPrecision;
        }

        if (field.columnType == 'DATETIME' && MD.projectInfo.databaseType == 'MYSQL') {
            columnDefinition = columnDefinition + ', columnDefinition = "datetime"';
        }

        columnDefinition = columnDefinition + ')';

        return columnDefinition;
    })

    /**
     * 获取逻辑删除字段
     * @param field
     */
    fs.addFn('getLogicField', function (fieldList: Field_6_0[]) {
        for (let field of fieldList) {
            if (field.logic) {
                return field;
            }
        }
    })

    /**
     * 获取树结构字段
     * @param field
     */
    fs.addFn('getTreeField', function (fieldList: Field_6_0[]) {
        for (let field of fieldList) {
            if (field.enableTreeList === '1') {
                return field;
            }
        }
    })

    // 根据类名和属性名获取字段信息
    fs.addFn('getFieldList', function (className) {
        for (const table of MD.tables) {
            if (table.table.className === className) {
                return table.fields;
            }
        }
        return null;
    })

    /**
     * 根据对象集合转成json集合
     */
    fs.addFn('getJsonList', function (list: any[]) {
        let jsonList = [];
        for (let item of list) {
            jsonList.push(JSON.stringify(item));
        }
        return jsonList;
    });

    /**
     * 根据对象集合转成json集合
     */
    fs.addFn('getVarRawName', function (varRawName) {
        if (!varRawName) {
            return '';
        }
        while (varRawName.indexOf('__k__') !== -1) {
            const str = varRawName.indexOf('__k__');
            varRawName = varRawName.substring(0, str) + varRawName.substring(str + 10, varRawName.length);
        }
        return varRawName;
    });

    fs.addFn('getSelectCountSql', function (sqlParseStatement: string) {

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

    })
}

export async function postHandle(): Promise<void> {
    // console.info('postHandle.metadata--->', alias);
}
