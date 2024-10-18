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

        const basicConfigMap: Map<string, string> = new Map();
        for (const basicConfig of basicConfigs) {
            basicConfigMap.set(basicConfig.k, basicConfig.v);
        }

        // 数据库类型
        const databaseType = basicConfigMap.get("databaseType") ? basicConfigMap.get("databaseType").toLowerCase() : 'mysql';

        const modelMetadata: Model_8_0 = new Model_8_0();
        const modelIndexMetadataList: Model_Index_8_0[] = [];
        const modelConfigMetadata: Model_Config_8_0 = new Model_Config_8_0();
        const fieldMetadataList: Model_Field_8_0[] = [];
        const children: Model_8_0[] = [];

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
                    modelConfigMetadata.enableLogicDelete = modelConfig.enableLogicDelete;
                    modelConfigMetadata.enableTenant = modelConfig.enableTenant;
                    modelConfigMetadata.enableOptimisticLock = modelConfig.enableOptimisticLock;
                    modelConfigMetadata.enableTreeStructure = modelConfig.enableTreeStructure;
                    modelConfigMetadata.enableIndex = modelConfig.enableIndex;
                    modelConfigMetadata.enableWorkflow = modelConfig.enableWorkflow;
                    modelConfigMetadata.fuzzyMatchColumns = modelConfig.fuzzyMatchColumns;
                    modelMetadata.modelConfig = modelConfigMetadata;
                }
            }
        }

        // 模型字段信息
        if (modelFieldList != null && modelFieldList.length > 0) {
            for (let modelField of modelFieldList) {
                if (modelField.modelId == model.id) {
                    const fieldMetadata: Model_Field_8_0 = new Model_Field_8_0();
                    fieldMetadata.id = modelField.id;
                    fieldMetadata.modelId = modelField.modelId;
                    fieldMetadata.columnName = modelField.columnName;
                    fieldMetadata.fieldName = modelField.fieldName;
                    fieldMetadata.displayName = model.displayName;
                    fieldMetadata.length = modelField.length;

                    for (let modelFieldTypeMapping of modelFieldTypeMappingList) {
                        if (modelFieldTypeMapping.fieldType == modelField.fieldType && modelFieldTypeMapping.dbType == databaseType) {
                            fieldMetadata.fieldType = modelFieldTypeMapping.codeFiledType;
                        }
                    }

                    fieldMetadata.bizType = modelField.bizType;
                    fieldMetadata.dataType = modelField.dataType;
                    fieldMetadata.length = modelField.length;
                    fieldMetadata.precision = modelField.precision;
                    fieldMetadata.nullable = modelField.nullable;
                    fieldMetadata.defaultValue = modelField.defaultValue;
                    fieldMetadata.isPrimaryKey = modelField.isPrimaryKey;
                    fieldMetadata.primaryKeyPolicy = modelField.primaryKeyPolicy;
                    fieldMetadata.isSys = modelField.isSys;
                    fieldMetadata.dictCode = modelField.dictCode;
                    fieldMetadata.refWorkId = modelField.refWorkId;
                    fieldMetadata.refProjectId = modelField.refProjectId;
                    fieldMetadata.refModelCode = modelField.refModelCode;
                    fieldMetadata.refModelColumnId = modelField.refModelColumnId;
                    fieldMetadata.extendJson = modelField.extendJson;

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
            modelMetadata.modelFields = fieldMetadataList;
        }

        if (modelIndexList != null && modelIndexList.length > 0) {

            for (let modelIndex of modelIndexList) {
                if (modelIndex.modelId == model.id) {
                    const indexMetadata: Model_Index_8_0 = new Model_Index_8_0();
                    indexMetadata.id = modelIndex.id;
                    indexMetadata.modelId = modelIndex.modelId;
                    indexMetadata.name = modelIndex.name;
                    indexMetadata.columns = modelIndex.columns;
                    indexMetadata.unique = modelIndex.unique;
                    modelIndexMetadataList.push(indexMetadata);
                }
            }
            modelMetadata.modelIndex = modelIndexMetadataList;
        }

        // 模型管理信息
        // processFieldMetadata(fieldMetadataList, modelList, modelFieldList, modelFieldTypeMappingList, databaseType);
        // if (fieldMetadataList != null && fieldMetadataList.length > 0) {
        //     for (let modelField of fieldMetadataList) {
        //         if (modelField.bizType == ModelFieldBizTypeEnum.RELATION_MS_MASTER
        //         || modelField.bizType == ModelFieldBizTypeEnum.RELATION_MS_SLAVE
        //         || modelField.bizType == ModelFieldBizTypeEnum.RELATION_SINGLE_REF) {
        //             const childModelMetadata: Model_8_0 = new Model_8_0();
        //             const relationField: Model_Field_8_0 = new Model_Field_8_0();
        //             childModelMetadata.relationType = modelField.bizType;
        //
        //             for (let model of modelList) {
        //                 if (model.code == modelField.refModelCode) {
        //                     childModelMetadata.id = model.id;
        //                     childModelMetadata.code = model.code;
        //                     childModelMetadata.name = model.name;
        //                     childModelMetadata.displayName = model.displayName;
        //                     childModelMetadata.description = model.description;
        //                 }
        //             }
        //
        //             for (let refField of modelFieldList) {
        //                 if (modelField.id == refField.id) {
        //                     relationField.id = refField.id;
        //                     relationField.modelId = refField.modelId;
        //                     relationField.columnName = refField.columnName;
        //                     relationField.fieldName = refField.fieldName;
        //                     relationField.displayName = refField.displayName;
        //
        //                     for (let modelFieldTypeMapping of modelFieldTypeMappingList) {
        //                         if (modelFieldTypeMapping.fieldType == refField.fieldType && modelFieldTypeMapping.dbType == databaseType) {
        //                             relationField.fieldType = modelFieldTypeMapping.codeFiledType;
        //                         }
        //                     }
        //
        //                     relationField.bizType = refField.bizType;
        //                     relationField.refModelColumnId = refField.refModelColumnId;
        //                     childModelMetadata.relationField = relationField;
        //                 }
        //
        //             }
        //         }
        //     }
        // }

        return {
            "tables": modelMetadata
        }

        // function processFieldMetadata(fieldMetadataList: Model_Field_8_0[], modelList: Model_V2[], modelFieldList: Model_Field_V2[], modelFieldTypeMappingList: Model_Field_Type_Mapping_V2[], databaseType: string, index: number = 0): void {
        //     if (fieldMetadataList == null || fieldMetadataList.length === 0 || index >= fieldMetadataList.length) {
        //         return;
        //     }
        //
        //     const modelField = fieldMetadataList[index];
        //
        //     if (modelField.bizType === ModelFieldBizTypeEnum.RELATION_MS_MASTER
        //         || modelField.bizType === ModelFieldBizTypeEnum.RELATION_MS_SLAVE
        //         || modelField.bizType === ModelFieldBizTypeEnum.RELATION_SINGLE_REF) {
        //
        //         const childModelMetadata: Model_8_0 = new Model_8_0();
        //         const relationField: Model_Field_8_0 = new Model_Field_8_0();
        //         childModelMetadata.relationType = modelField.bizType;
        //
        //         for (let model of modelList) {
        //             if (model.code === modelField.refModelCode) {
        //                 childModelMetadata.id = model.id;
        //                 childModelMetadata.code = model.code;
        //                 childModelMetadata.name = model.name;
        //                 childModelMetadata.displayName = model.displayName;
        //                 childModelMetadata.description = model.description;
        //             }
        //         }
        //
        //         for (let refField of modelFieldList) {
        //             if (modelField.id === refField.id) {
        //                 relationField.id = refField.id;
        //                 relationField.modelId = refField.modelId;
        //                 relationField.columnName = refField.columnName;
        //                 relationField.fieldName = refField.fieldName;
        //                 relationField.displayName = refField.displayName;
        //
        //                 for (let modelFieldTypeMapping of modelFieldTypeMappingList) {
        //                     if (modelFieldTypeMapping.fieldType === refField.fieldType && modelFieldTypeMapping.dbType === databaseType) {
        //                         relationField.fieldType = modelFieldTypeMapping.codeFiledType;
        //                     }
        //                 }
        //
        //                 relationField.bizType = refField.bizType;
        //                 relationField.refModelColumnId = refField.refModelColumnId;
        //                 childModelMetadata.relationField = relationField;
        //             }
        //         }
        //     }
        //
        //     // 递归处理下一个 modelField
        //     processFieldMetadata(fieldMetadataList, modelList, modelFieldList, modelFieldTypeMappingList, databaseType, index + 1);
        // }

    }
}