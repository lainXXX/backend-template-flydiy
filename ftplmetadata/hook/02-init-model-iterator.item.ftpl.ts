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
        let currentModelFieldList: Model_Field_V2[] = [];

        if (modelFieldList != null && modelFieldList.length > 0) {
            currentModelFieldList = modelFieldList.filter(m => m.modelId == model.id)
        }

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
                const fieldMetadata = this.buildField(sysModelField);
                fieldMetadataList.push(fieldMetadata);
            }
        }

        // 模型字段信息
        if (currentModelFieldList != null && currentModelFieldList.length > 0) {
            for (let modelField of currentModelFieldList) {
                if (modelField.modelId == model.id) {
                    const fieldMetadata = this.buildField(modelField);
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

        debugger
        // 模型关联关系构造
        if (currentModelFieldList != null && currentModelFieldList.length > 0) {
            this.buildRelation(modelMetadata, currentModelFieldList, modelFieldList, modelList);
        }

        return {
            "tables": modelMetadata
        }
    }

    /**
     * 构建字段
     * @param modelField 模型字段对象，包含字段的元数据信息
     * @private 表示该方法是私有的，只能在类内部访问
     */
    private buildField(modelField: Model_Field_V2): Model_Field_8_0 {
        // 创建一个新的Model_Field_8_0对象，并将其属性设置为与Model_Field_V2对象相同的值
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

        // 返回构建好的字段元数据对象
        return fieldMetadata;
    }

    /**
     * 构建模型之间的关系
     * @param model 当前模型
     * @param currentModelFieldList 当前模型的字段列表
     * @param modelFieldList 所有模型的字段列表
     * @param modelList 所有模型的列表
     */
    private buildRelation(model: Model_8_0, currentModelFieldList: Model_Field_V2[], modelFieldList: Model_Field_V2[], modelList: Model_V2[]){
        const children: Model_8_0[] = [];
        for (let currentModelField of currentModelFieldList) {
            // 检查当前模型字段是否为关系类型
            if (currentModelField.fieldType == ModelFieldBizTypeEnum.RELATION_MS_MASTER
                || currentModelField.fieldType == ModelFieldBizTypeEnum.RELATION_MS_SLAVE
                || currentModelField.fieldType == ModelFieldBizTypeEnum.RELATION_SINGLE_REF) {
                // 根据引用模型编码获取引用模型信息
                const child: Model_8_0 = new Model_8_0();
                const refModelList = modelList.filter(model => model.code == currentModelField.refModelCode);
                if (refModelList && refModelList.length > 0) {
                    const refModel = refModelList[0];
                    // 根据模型字段列表筛选出引用模型的字段
                    if (modelFieldList != null && modelFieldList.length > 0) {
                        const refModelFieldList = modelFieldList
                            .filter(field => field.fieldName == currentModelField.refModelFieldName && field.modelId == refModel.id);
                        if (refModelFieldList && refModelFieldList.length > 0) {
                            const refModelField = refModelFieldList[0];
                            // 填充子模型信息
                            child.id = refModel.id;
                            child.code = refModel.code;
                            child.name = refModel.name;
                            child.displayName = refModel.displayName;
                            child.description = refModel.description;
                            child.relationType = currentModelField.fieldType;
                            // 构建引用模型字段信息
                            const relationField: Model_Field_8_0 = this.buildField(refModelField);
                            child.relationField = relationField;
                            // 递归构建子模型的关系
                            const childModelFieldList: Model_Field_V2[] = modelFieldList.filter(field => field.modelId == child.id);
                            if (childModelFieldList && childModelFieldList.length > 0) {
                                this.buildRelation(child, childModelFieldList, modelFieldList, modelList);
                            }
                        }
                    }
                }
                // 将构建的子模型添加到子模型列表中
                children.push(child);
                // 将子模型列表设置到当前模型的子模型属性中
                model.children = children;
            }
        }
    }
}