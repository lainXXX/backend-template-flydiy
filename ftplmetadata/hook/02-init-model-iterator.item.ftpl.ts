import {util} from '@flydiy/sandbox';

import {ModelOption} from "./02-init-model-iterator.ftpl";
import {MainIteratorItemHandler} from "../handler.interface";
import {
    ColumnConfigEnum, ColumnConfigEnumValue,
    ColumnConfigTranslate,
    EnumConfig,
    Model_8_0, Model_Config_8_0,
    Model_Config_V2, Model_Field_8_0,
    Model_Field_Type_Mapping_V2,
    Model_Field_V2,
    Model_V2, Model_Index_8_0,
    ModelIndex_V2, Required_Rule_V2, ModelFieldBizTypeEnum
} from "./entity/8.0/model-8.0";
import {BasicConfig} from "./entity/project";

export function register() {
    return new InitModelIteratorItem();
}

export class InitModelIteratorItem extends MainIteratorItemHandler<Model_V2, any, ModelOption> {

    async action(model: Model_V2, ext: any, options: ModelOption) {

        const modelFieldTypeMappingList: Model_Field_Type_Mapping_V2[] = options.modelFieldTypeMappingList;
        const modelList: Model_V2[] = options.modelList;
        const modelConfigList: Model_Config_V2[] = options.modelConfigList;
        const modelFieldList: Model_Field_V2[] = options.modelFieldList;
        const modelIndexList: ModelIndex_V2[] = options.modelIndexList;
        const requiredRuleList: Required_Rule_V2[] = options.requiredRuleList;
        const templateCode = options.project.templateCode;
        const basicConfigs: BasicConfig[] = options.basicConfigs;
        const sysModelFieldList: Model_Field_V2[] = options.sysModelFieldList;

        const modelMetadata: Model_8_0 = new Model_8_0();
        const modelIndexMetadataList: Model_Index_8_0[] = [];
        const modelConfigMetadata: Model_Config_8_0 = new Model_Config_8_0();
        const fieldMetadataList: Model_Field_8_0[] = [];
        const children: Model_8_0[] = [];

        // 获取当前模型的字段列表
        const currentModelFieldList: Model_Field_V2[] = modelFieldList.filter(m => m.modelId == model.id)

        // 模型信息
        modelMetadata.id = model.id;
        modelMetadata.name = model.name;
        modelMetadata.code = model.code;
        modelMetadata.description = model.description;
        modelMetadata.extendJson = model.extendJson;

        // 模型配置信息
        if (modelConfigList != null && modelConfigList.length > 0) {
            for (let modelConfig of modelConfigList) {
                if (modelConfig.modelId == model.id) {
                    modelConfigMetadata.id = modelConfig.id;
                    modelConfigMetadata.modelId = modelConfig.modelId;
                    modelConfigMetadata.enableLogicDelete = modelConfig.enableLogicDelete == "1" ? true : false;
                    modelConfigMetadata.enableTenant = modelConfig.enableTenant == "1" ? true : false;
                    modelConfigMetadata.enableOptimisticLock = modelConfig.enableOptimisticLock == "1" ? true : false;
                    modelConfigMetadata.enableTreeStructure = modelConfig.enableTreeStructure == "1" ? true : false;
                    modelConfigMetadata.enableIndex = modelConfig.enableIndex == "1" ? true : false;
                    modelConfigMetadata.enableWorkflow = modelConfig.enableWorkflow == "1" ? true : false;
                    modelConfigMetadata.fuzzyMatchColumns = modelConfig.fuzzyMatchColumns;
                    modelConfigMetadata.extendJson = modelConfig.extendJson;
                    modelMetadata.modelConfig = modelConfigMetadata;
                }
            }
        }

        if (sysModelFieldList != null && sysModelFieldList.length > 0) {
            for (let sysModelField of sysModelFieldList) {
                const fieldMetadata: Model_Field_8_0 = new Model_Field_8_0();
                fieldMetadata.id = sysModelField.id;
                fieldMetadata.modelId = sysModelField.modelId;
                fieldMetadata.columnName = sysModelField.columnName;
                fieldMetadata.fieldName = sysModelField.fieldName;
                fieldMetadata.displayName = sysModelField.displayName;
                fieldMetadata.length = sysModelField.length;
                fieldMetadata.fieldType = sysModelField.fieldType;
                fieldMetadata.codeFieldType = sysModelField.codeFieldType;
                fieldMetadata.bizType = sysModelField.bizType;
                fieldMetadata.dataType = sysModelField.dataType;
                fieldMetadata.length = sysModelField.length;
                fieldMetadata.precision = sysModelField.precision;
                fieldMetadata.nullable = sysModelField.nullable == "1" ? true : false;
                fieldMetadata.defaultValue = sysModelField.defaultValue;
                fieldMetadata.isPrimaryKey = sysModelField.isPrimaryKey == "1" ? true : false;
                fieldMetadata.primaryKeyPolicy = sysModelField.primaryKeyPolicy;
                fieldMetadata.isSys = sysModelField.isSys == "1" ? true : false;
                fieldMetadata.dictCode = sysModelField.dictCode;
                fieldMetadata.refWorkId = sysModelField.refWorkId;
                fieldMetadata.refProjectId = sysModelField.refProjectId;
                fieldMetadata.refModelCode = sysModelField.refModelCode;
                fieldMetadata.refModelFieldName = sysModelField.refModelFieldName;
                fieldMetadata.extendJson = sysModelField.extendJson;
                fieldMetadata.sort = sysModelField.sort;
                fieldMetadataList.push(fieldMetadata);
            }
        }

        // 模型字段信息
        if (currentModelFieldList != null && currentModelFieldList.length > 0) {
            for (let modelField of currentModelFieldList) {
                if (modelField.modelId == model.id) {
                    const fieldMetadata: Model_Field_8_0 = new Model_Field_8_0();
                    fieldMetadata.id = modelField.id;
                    fieldMetadata.modelId = modelField.modelId;
                    fieldMetadata.columnName = modelField.columnName;
                    fieldMetadata.fieldName = modelField.fieldName;
                    fieldMetadata.displayName = modelField.displayName;
                    fieldMetadata.length = modelField.length;
                    fieldMetadata.fieldType = modelField.fieldType;
                    fieldMetadata.codeFieldType = modelField.codeFieldType;
                    fieldMetadata.bizType = modelField.bizType;
                    fieldMetadata.dataType = modelField.dataType;
                    fieldMetadata.length = modelField.length;
                    fieldMetadata.precision = modelField.precision;
                    fieldMetadata.nullable = modelField.nullable == "1" ? true : false;
                    fieldMetadata.defaultValue = modelField.defaultValue;
                    fieldMetadata.isPrimaryKey = modelField.isPrimaryKey == "1" ? true : false;
                    fieldMetadata.primaryKeyPolicy = modelField.primaryKeyPolicy;
                    fieldMetadata.isSys = modelField.isSys == "1" ? true : false;
                    fieldMetadata.dictCode = modelField.dictCode;
                    fieldMetadata.refWorkId = modelField.refWorkId;
                    fieldMetadata.refProjectId = modelField.refProjectId;
                    fieldMetadata.refModelCode = modelField.refModelCode;
                    fieldMetadata.refModelFieldName = modelField.refModelFieldName;
                    fieldMetadata.extendJson = modelField.extendJson;
                    fieldMetadata.sort = modelField.sort;

                    // 字段翻译
                    const enumConfigMetadata: EnumConfig = new EnumConfig();
                    const columnConfigTranslate: ColumnConfigTranslate = new ColumnConfigTranslate();
                    const columnConfig = modelField.enumConfig;
                    if (columnConfig && columnConfig.translate && columnConfig.translate) {
                        const translateConfig = columnConfig.translate;
                        if (translateConfig.modelColumn && translateConfig.refModel && translateConfig.refColumn && translateConfig.refColumnShow) {
                            columnConfigTranslate.modelColumn = translateConfig.modelColumn;
                            columnConfigTranslate.refModel = translateConfig.refModel;
                            columnConfigTranslate.refColumn = translateConfig.refColumn;
                            columnConfigTranslate.refColumnShow = translateConfig.refColumnShow;
                            enumConfigMetadata.translate = columnConfigTranslate;
                        }
                    }

                    // 枚举
                    if (columnConfig && columnConfig.enum && columnConfig.enum.code) {
                        const columnConfigEnum: ColumnConfigEnum = new ColumnConfigEnum();
                        const enumValues: ColumnConfigEnumValue[] = [];
                        const enumConfig = columnConfig.enum;
                        columnConfigEnum.code = enumConfig.code;
                        columnConfigEnum.desc = enumConfig.desc;
                        columnConfigEnum.name = enumConfig.name;
                        columnConfigEnum.type = enumConfig.type ? enumConfig.type : 'String'
                        for (let eConfig of enumConfig.values) {
                            let columnConfigEnumValue: ColumnConfigEnumValue = new ColumnConfigEnumValue();
                            columnConfigEnumValue.value = eConfig.value;
                            columnConfigEnumValue.desc = eConfig.desc;
                            enumValues.push(columnConfigEnumValue);
                        }
                        columnConfigEnum.values = enumValues;
                        enumConfigMetadata.enum = columnConfigEnum;

                        // 设置该枚举字段对应的数据类型
                        fieldMetadata.enumType = columnConfigEnum.type
                    }
                    fieldMetadata.enumConfig = enumConfigMetadata;

                    fieldMetadataList.push(fieldMetadata);
                }
            }
        }

        // 排序
        fieldMetadataList.sort((a, b) => a.sort - b.sort);

        modelMetadata.modelFields = fieldMetadataList;

        if (modelIndexList != null && modelIndexList.length > 0) {

            for (let modelIndex of modelIndexList) {
                if (modelIndex.modelId == model.id) {
                    const indexMetadata: Model_Index_8_0 = new Model_Index_8_0();
                    indexMetadata.id = modelIndex.id;
                    indexMetadata.modelId = modelIndex.modelId;
                    indexMetadata.name = modelIndex.name;
                    indexMetadata.columns = modelIndex.columns;
                    indexMetadata.unique = modelIndex.unique == "1" ? true : false;
                    modelIndexMetadataList.push(indexMetadata);
                }
            }
            modelMetadata.modelIndex = modelIndexMetadataList;
        }

        // // 模型管理信息
        // for (let currentModelField of currentModelFieldList) {
        //     processFieldMetadata(currentModelField, modelMetadata, children, modelList, modelFieldList);
        // }

        return {
            "tables": modelMetadata
        }

        // function processFieldMetadata(modelField: Model_Field_V2, modelMetadata: Model_8_0, children: Model_8_0[], modelList: Model_V2[], modelFieldList: Model_Field_V2[], index: number = 0): void {
        //
        //     if (modelField.fieldType === ModelFieldBizTypeEnum.RELATION_MS_MASTER
        //         || modelField.fieldType === ModelFieldBizTypeEnum.RELATION_MS_SLAVE
        //         || modelField.fieldType === ModelFieldBizTypeEnum.RELATION_SINGLE_REF) {
        //
        //         const childModelMetadata: Model_8_0 = new Model_8_0();
        //         const relationField: Model_Field_8_0 = new Model_Field_8_0();
        //         childModelMetadata.relationType = modelField.fieldType;
        //
        //         // 获取关联模型
        //         for (let model of modelList) {
        //             if (model.code === modelField.refModelCode) {
        //                 childModelMetadata.id = model.id;
        //                 childModelMetadata.code = model.code;
        //                 childModelMetadata.name = model.name;
        //                 childModelMetadata.displayName = model.displayName;
        //                 childModelMetadata.description = model.description;
        //             }
        //
        //             // 获取关联字段
        //             for (let refField of modelFieldList) {
        //                 if (modelField.refModelFieldName === refField.fieldName) {
        //                     relationField.id = refField.id;
        //                     relationField.modelId = refField.modelId;
        //                     relationField.columnName = refField.columnName;
        //                     relationField.fieldName = refField.fieldName;
        //                     relationField.displayName = refField.displayName;
        //                     relationField.fieldType = refField.fieldType;
        //                     relationField.codeFieldType = refField.codeFieldType;
        //                     relationField.bizType = refField.bizType;
        //                     relationField.refModelFieldName = refField.refModelFieldName;
        //                     childModelMetadata.relationField = relationField;
        //                 }
        //
        //                 if (refField.bizType === ModelFieldBizTypeEnum.RELATION_MS_MASTER
        //                     || refField.bizType === ModelFieldBizTypeEnum.RELATION_MS_SLAVE
        //                     || refField.bizType === ModelFieldBizTypeEnum.RELATION_SINGLE_REF) {
        //                     const refChildren: Model_8_0[] = [];
        //                     processFieldMetadata(refField, childModelMetadata, refChildren, modelList, modelFieldList, index + 1);
        //                 }
        //
        //                 children.push(childModelMetadata);
        //             }
        //         }
        //     }
        //     modelMetadata.children = children;
        // }
    }
}