import {util} from '@flydiy/sandbox';
import {Model, Model_Index, Model_Index_Column, ModelField, ModelFieldPath, ModelRule} from "./entity/8.0/mda-8.0";
import {MainHandler} from "../handler.interface";
import {
    Compute_Rule_V2,
    Model_8_0,
    Required_Rule_V2,
    Sequence_Rule_V2,
    Submit_Rule_V2
} from "./entity/8.0/model-8.0";
import {Option_Type_8_0} from "./entity/8.0/option-8.0";

export function register() {
    return new InitMdaComponent();
}

export class InitMdaComponent extends MainHandler {

    in: {
        tables: any,
        projectInfo: any,
        computeRuleList: any,
        submitRuleList: any,
        requiredRuleList: any,
        sequenceRuleList: any,
        optionList: any
    }

    out = {
        mda: undefined,
    };

    init(MD: any) {
        this.in = {
            tables: MD.tables,
            projectInfo: MD.projectInfo,
            computeRuleList: MD.computeRuleList,
            submitRuleList: MD.submitRuleList,
            requiredRuleList: MD.requiredRuleList,
            sequenceRuleList: MD.sequenceRuleList,
            optionList: MD.optionList
        }
    }

    async action() {

        // 基础包名
        let basePackage = this.in.projectInfo.basePackage;
        // 数据库类型
        let databaseType = this.in.projectInfo.databaseType;
        // 实体包名
        let poPackage = this.in.projectInfo.basePackage + ".auto.pojo.po";
        // Dao包名
        let daoPackage = this.in.projectInfo.basePackage + ".auto.dao";
        // 基础Service包名
        let basicsServicePackage = this.in.projectInfo.basePackage + ".auto.service.basics";
        // 模型序列号规则
        let sequenceRuleList: Sequence_Rule_V2[] = this.in.sequenceRuleList;

        let optionList: Array<Option_Type_8_0> = this.in.optionList;

        // 模型+模型字段
        let models: Model[] = [];
        let modelRules: ModelRule[] = [];
        if (this.in.tables) {
            for (let i = 0; i < this.in.tables.length; i++) {
                let table = this.in.tables[i];

                let model: Model = new Model();
                model.modelId = table.id;
                model.modelCode = table.code;
                model.modelName = table.displayName;
                model.tableName = table.name;
                model.enableTreeStructure = table.modelConfig.enableTreeStructure;
                model.enableLogicDelete = table.modelConfig.enableLogicDelete;
                model.modelFieldSortRules = table.modelConfig.modelFieldSortRules;

                let modelFieldPath = new ModelFieldPath();
                let userArray: string[] = [];
                let orgArray: string[] = [];
                let auditorArray: string[] = [];
                this.buildUserArray(userArray, table);
                this.buildOrgArray(orgArray, table);
                this.buildAuditorArray(auditorArray, table)
                modelFieldPath.user = userArray;
                modelFieldPath.org = orgArray;
                modelFieldPath.auditor = auditorArray;
                modelFieldPath.pageListPrefix = "$.data.rows[*].";
                modelFieldPath.listPrefix = "$.data[*].";

                model.modelFieldPath = modelFieldPath;

                let modelFields: ModelField[] = [];

                if (table.modelFields) {
                    for (let i = 0; i < table.modelFields.length; i++) {
                        let field = table.modelFields[i];

                        let modelField: ModelField = new ModelField();
                        modelField.fieldId = field.id;
                        modelField.bizType = field.bizType;
                        modelField.fieldType = field.fieldType;
                        modelField.fieldName = field.fieldName;
                        modelField.columnName = field.columnName;
                        modelField.displayName = field.displayName;
                        modelField.isSys = field.isSys;
                        modelField.length = field.length;
                        modelField.precision = field.precision;
                        modelField.nullable = field.nullable;
                        modelField.precision = field.precision;
                        modelField.defaultValue = field.defaultValue;
                        modelField.modelFieldConfig = field.modelFieldConfig;
                        modelField.refModelCode = field.refModelCode;
                        modelField.refModelFieldName = field.refModelFieldName;
                        modelField.refModelDisplayFieldNames = field.refModelDisplayFieldNames;
                        modelField.codeFieldType = field.codeFieldType;
                        modelField.refCount = field.refCount;
                        modelField.dynamicConfig = field.dynamicConfig;
                        modelField.dataRangeConfig = field.dataRangeConfig;
                        modelField.optionsCode = field.optionsCode;

                        if (field.fieldType === "OPTIONS_SINGLE_CHOICE" || field.fieldType === "OPTIONS_MULTIPLE_CHOICE") {
                            let options: string[] = [];
                            let fieldOptions = optionList.filter(option => field.optionsCode === option.code);
                            if (fieldOptions.length > 0) {
                                fieldOptions.forEach(option => {
                                    if (option.optionDataList && option.optionDataList.length > 0) {
                                        option.optionDataList.forEach(optionData => {
                                            options.push(optionData.name + "_" + optionData.code);
                                        });
                                    }
                                });
                            }
                            modelField.options = options;
                        }
                        modelFields.push(modelField);
                    }

                }
                model.modelFields = modelFields;

                if (table.modelUniqueIndex) {

                    let modelUniqueIndex: Model_Index[] = [];

                   table.modelUniqueIndex.forEach(uniqIndex => {

                       let modelIndex: Model_Index = new Model_Index();
                       modelIndex.name = uniqIndex.name;
                       if (!uniqIndex.columns) {
                           return
                       }
                       let modelIndexColumns: Model_Index_Column[] = [];

                       uniqIndex.columns.forEach(column => {

                           let modelIndexColumn: Model_Index_Column = new Model_Index_Column();
                           modelIndexColumn.fieldName = column.fieldName;
                           modelIndexColumn.columnName = column.columnName;
                           modelIndexColumn.direction = column.direction;

                           modelIndexColumns.push(modelIndexColumn)

                       })
                       modelIndex.columns = modelIndexColumns

                       modelUniqueIndex.push(modelIndex)

                   })

                    model.modelUniqueIndexes = modelUniqueIndex;

                }

                models.push(model);
            }
        }

        // 获取计算规则、提交规则和必填规则列表，若不存在则使用默认值
        const computeRuleList = this.in.computeRuleList || [Compute_Rule_V2];
        const submitRuleList = this.in.submitRuleList || [Submit_Rule_V2];
        const requiredRuleList = this.in.requiredRuleList || [Required_Rule_V2];

        // 检查 models 是否存在且长度大于0
        if (models.length > 0) {
            // 遍历每个模型
            for (let model of models) {
                let modelRule: ModelRule = new ModelRule();

                // 从 computeRuleList 过滤出与当前模型编码匹配的计算规则
                let computedRules = computeRuleList.filter(computeRule => model.modelCode === computeRule.refModelCode);

                // 从 requiredRuleList 过滤出包含当前模型编码的必填规则
                let requiredRules = requiredRuleList.filter(requiredRule =>
                    toArray(requiredRule.refModelCodes).includes(model.modelCode)
                );

                // 从 submitRuleList 过滤出与当前模型编码匹配的提交检查规则
                let submitCheckRules = submitRuleList.filter(submitCheckRule => model.modelCode === submitCheckRule.refModelCode);

                // 设置模型规则的模型代码
                modelRule.modelCode = model.modelCode;
                modelRule.computedRules = computedRules; // 赋值计算规则
                modelRule.requiredRules = requiredRules; // 赋值必填规则
                modelRule.submitCheckRules = submitCheckRules; // 赋值提交检查规则

                // 将组装好的模型规则添加到模型规则列表中
                modelRules.push(modelRule);
            }

        }

        // 序列号规则
        if (sequenceRuleList.length > 0) {
            for (let sequenceRuleV2 of sequenceRuleList) {
                // 将字符串形式的简单规则转换为对象
                sequenceRuleV2.simpleRule = JSON.parse(sequenceRuleV2.simpleRule);
            }
        }

        // 将逗号分隔的字符串转换为数组的辅助函数
        function toArray(str: string): string[] {
            return str ? str.split(',') : [];  // 若字符串存在则分割为数组，否则返回空数组
        }

        this.out.mda = {
            "models": models,
            "basePackage": basePackage,
            "databaseType": databaseType,
            "poPackage": poPackage,
            "daoPackage": daoPackage,
            "basicsServicePackage": basicsServicePackage,
            "modelRules": modelRules,
            "sequenceRules": sequenceRuleList
        };
    }

    /**
     * 构建用户数组
     * 该函数用于遍历表格信息，将涉及到用户的字段添加到用户数组中
     * 根据表格信息、模型字段、关系类型等，决定如何构建用户数组
     *
     * @param userArray 用户数组，用于存储找到的用户相关字段
     * @param tableInfo 表格信息对象，包含模型字段、关系类型等信息
     * @param prefix 字段前缀，用于处理关系字段的前缀，默认为空
     */
    private buildUserArray(userArray: string[], tableInfo: Model_8_0, prefix: string = "", modelCodeList: string[] = []) {
        // 检查是否有模型字段，如果没有则直接返回
        if (tableInfo.modelFields != null && tableInfo.modelFields.length > 0) {
            // 遍历每个模型字段
            for (let modelField of tableInfo.modelFields) {
                // 检查关系类型，并根据关系类型设置字段前缀
                if (modelField.fieldType != undefined && modelField.fieldType != null) {
                    // 自定义业务类型字段处理
                    if (modelField.bizType == "COMMON") {
                        // 单选用户字段，直接添加到用户数组
                        if (modelField.fieldType == "USER_SINGLE_CHOICE") {
                            userArray.push(prefix + modelField.fieldName);
                        } else if (modelField.fieldType == "USER_MULTIPLE_CHOICE") {
                            // 多选用户字段，添加时带上数组标记
                            userArray.push(prefix + modelField.fieldName + "[*]");
                        }
                    }
                }
            }
            modelCodeList.push(tableInfo.code);
        }

        // 递归处理子表格信息
        if (tableInfo.children != null && tableInfo.children.length > 0) {
            for (let child of tableInfo.children) {
                if (modelCodeList.includes(child.code)) {
                    continue;
                }
                let newPrefix = prefix; // 创建新的 prefix 变量
                // 检查关系类型，并根据关系类型设置字段前缀
                if (child.relationType != undefined && child.relationType != null) {
                    // 主关系或单引用关系，在字段前缀后添加"*."
                    if (child.relationType == "RELATION_MS_MASTER" || child.relationType == "RELATION_SINGLE_REF") {
                        newPrefix = newPrefix + "*.";
                    } else if (child.relationType == "RELATION_MS_SLAVE") {
                        // 从关系，根据引用数量设置字段前缀
                        if (child.refCount != undefined && child.refCount != null) {
                            // 单一引用，在字段前缀后添加"*."
                            if (child.refCount == "REF_ONE") {
                                newPrefix = newPrefix + "*.";
                            } else if (child.refCount == "REF_MANY") {
                                // 多引用，在字段前缀后添加"*[*]."
                                newPrefix = newPrefix + "*[*].";
                            }
                        }
                    }
                }
                this.buildUserArray(userArray, child, newPrefix, modelCodeList);
            }
        }
    }

    private buildOrgArray(orgArray: string[], tableInfo: Model_8_0, prefix: string = "", modelCodeList: string[] = []) {
        // 检查是否有模型字段，如果没有则直接返回
        if (tableInfo.modelFields != null && tableInfo.modelFields.length > 0) {
            // 遍历每个模型字段
            for (let modelField of tableInfo.modelFields) {
                // 自定义业务类型字段处理
                // 单选用户字段，直接添加到用户数组
                if (modelField.fieldType == "DEPT_SINGLE_CHOICE") {
                    orgArray.push(prefix + modelField.fieldName);
                } else if (modelField.fieldType == "DEPT_MULTIPLE_CHOICE") {
                    // 多选用户字段，添加时带上数组标记
                    orgArray.push(prefix + modelField.fieldName + "[*]")
                }
            }
            modelCodeList.push(tableInfo.code);
        }

        // 递归处理子表格信息
        if (tableInfo.children != null && tableInfo.children.length > 0) {
            for (let child of tableInfo.children) {
                if (modelCodeList.includes(child.code)) {
                    continue;
                }
                let newPrefix = prefix; // 创建新的 prefix 变量
                // 检查关系类型，并根据关系类型设置字段前缀
                if (child.relationType != undefined && child.relationType != null) {
                    // 主关系或单引用关系，在字段前缀后添加"*."
                    if (child.relationType == "RELATION_MS_MASTER" || child.relationType == "RELATION_SINGLE_REF") {
                        newPrefix = newPrefix + "*."
                    } else if (child.relationType == "RELATION_MS_SLAVE") {
                        // 从关系，根据引用数量设置字段前缀
                        if (child.refCount != undefined && child.refCount != null) {
                            // 单一引用，在字段前缀后添加"*."
                            if (child.refCount == "REF_ONE") {
                                newPrefix = newPrefix + "*."
                            } else if (child.refCount == "REF_MANY") {
                                // 多引用，在字段前缀后添加"*[*]."
                                newPrefix = newPrefix + "*[*]."
                            }
                        }
                    }
                }
                this.buildOrgArray(orgArray, child, newPrefix, modelCodeList)
            }
        }
    }

    private buildAuditorArray(auditorArray: string[], tableInfo: Model_8_0, prefix: string = "", modelCodeList: string[] = []) {
        // 检查是否有模型字段，如果没有则直接返回
        if (tableInfo.modelFields != null && tableInfo.modelFields.length > 0) {
            // 遍历每个模型字段
            for (let modelField of tableInfo.modelFields) {
                // 检查关系类型，并根据关系类型设置字段前缀
                if (modelField.fieldType != undefined && modelField.fieldType != null) {
                    // 自定义业务类型字段处理
                    if (modelField.bizType !== "COMMON") {
                        // 单选用户字段，直接添加到用户数组
                        if (modelField.fieldType == "USER_SINGLE_CHOICE") {
                            auditorArray.push(prefix + modelField.fieldName);
                        } else if (modelField.fieldType == "USER_MULTIPLE_CHOICE") {
                            // 多选用户字段，添加时带上数组标记
                            auditorArray.push(prefix + modelField.fieldName + "[*]")
                        }
                    }
                }
            }
            modelCodeList.push(tableInfo.code);
        }

        // 递归处理子表格信息
        if (tableInfo.children != null && tableInfo.children.length > 0) {
            for (let child of tableInfo.children) {
                if (modelCodeList.includes(child.code)) {
                    continue;
                }
                let newPrefix = prefix; // 创建新的 prefix 变量
                // 检查关系类型，并根据关系类型设置字段前缀
                if (child.relationType != undefined && child.relationType != null) {
                    // 主关系或单引用关系，在字段前缀后添加"*."
                    if (child.relationType == "RELATION_MS_MASTER" || child.relationType == "RELATION_SINGLE_REF") {
                        newPrefix = newPrefix + "*."
                    } else if (child.relationType == "RELATION_MS_SLAVE") {
                        // 从关系，根据引用数量设置字段前缀
                        if (child.refCount != undefined && child.refCount != null) {
                            // 单一引用，在字段前缀后添加"*."
                            if (child.refCount == "REF_ONE") {
                                newPrefix = newPrefix + "*."
                            } else if (child.refCount == "REF_MANY") {
                                // 多引用，在字段前缀后添加"*[*]."
                                newPrefix = newPrefix + "*[*]."
                            }
                        }
                    }
                }
                this.buildAuditorArray(auditorArray, child, newPrefix, modelCodeList)
            }
        }
    }
}
