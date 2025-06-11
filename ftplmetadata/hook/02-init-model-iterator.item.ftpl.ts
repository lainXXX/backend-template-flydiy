import {util} from '@flydiy/sandbox';

import {ModelOption} from "./02-init-model-iterator.ftpl";
import {MainIteratorItemHandler} from "../handler.interface";
import {
    Model_8_0, Model_Config_8_0,
    Model_Config_V2, Model_Field_8_0,
    Model_Field_Type_Mapping_V2,
    Model_Field_V2,
    Model_V2, Model_Index_8_0,
    ModelIndex_V2, Required_Rule_V2, ModelFieldBizTypeEnum, Model_Index_Column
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
        const modelFieldRecord: Record<string, Model_Field_8_0[]> = options.modelFieldRecord;
        const modelMetadata: Model_8_0 = new Model_8_0();
        const modelOrdinaryIndexMetadataList: Model_Index_8_0[] = [];
        const modelUniqueIndexMetadataList: Model_Index_8_0[] = [];
        const modelConfigMetadata: Model_Config_8_0 = new Model_Config_8_0();

        // 模型信息
        modelMetadata.id = model.id;
        modelMetadata.name = model.name;
        modelMetadata.code = model.code;
        modelMetadata.displayName = model.displayName;
        modelMetadata.description = model.description;
        modelMetadata.extendJson = model.extendJson;
        modelMetadata.displayName = model.displayName;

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
                    modelConfigMetadata.fuzzyMatchColumns = modelConfig.fuzzyMatchFieldNames;
                    modelConfigMetadata.extendJson = modelConfig.extendJson;
                    modelConfigMetadata.modelFieldSortRules = modelConfig.modelFieldSortRules;
                    modelMetadata.modelConfig = modelConfigMetadata;
                }
            }
        }

        // 获取当前模型的字段列表
        let currentModelFieldList: Model_Field_8_0[] = modelFieldRecord[model.id];

        modelMetadata.modelFields = currentModelFieldList;

        if (modelIndexList != null && modelIndexList.length > 0 && modelMetadata.modelConfig.enableIndex) {

            for (let modelIndex of modelIndexList) {
                if (modelIndex.modelId == model.id) {
                    const indexMetadata: Model_Index_8_0 = new Model_Index_8_0();
                    indexMetadata.id = modelIndex.id;
                    indexMetadata.modelId = modelIndex.modelId;
                    indexMetadata.name = modelIndex.name;
                    indexMetadata.isUnique = modelIndex.isUnique == "1" ? true : false;
                    const modelIndexColumns = modelIndex.columns;
                    if (modelIndexColumns == undefined || modelIndexColumns.length == 0) {
                        continue;
                    }
                    const indexColumnMetadata: Model_Index_Column[] = [];
                    for (let modelIndexColumn of modelIndexColumns) {

                        const indexFieldList = currentModelFieldList.filter(currentModelField => currentModelField.fieldName === modelIndexColumn.fieldName);

                        if (indexFieldList == undefined || indexFieldList.length == 0) {
                            continue;
                        }
                        const modelIndexColumnMetadata: Model_Index_Column = new Model_Index_Column();
                        modelIndexColumnMetadata.fieldId = indexFieldList[0].id;
                        modelIndexColumnMetadata.columnName = indexFieldList[0].columnName;
                        modelIndexColumnMetadata.fieldName = modelIndexColumn.fieldName;
                        modelIndexColumnMetadata.direction = modelIndexColumn.direction;
                        indexColumnMetadata.push(modelIndexColumnMetadata);
                    }
                    indexMetadata.columns = indexColumnMetadata;
                    if (indexMetadata.isUnique) {
                        modelUniqueIndexMetadataList.push(indexMetadata);
                    } else {
                        modelOrdinaryIndexMetadataList.push(indexMetadata);
                    }
                }
            }
            modelMetadata.modelOrdinaryIndex = modelOrdinaryIndexMetadataList;
            modelMetadata.modelUniqueIndex = modelUniqueIndexMetadataList;
        }

        // 模型关联关系构造
        if (currentModelFieldList != null && currentModelFieldList.length > 0) {
            const parentModelCodeList: string[] = [];
            parentModelCodeList.push(modelMetadata.code)
            this.buildRelation(modelMetadata, parentModelCodeList, currentModelFieldList, modelFieldRecord, modelList, modelIndexList, modelConfigList);
        }
        return {
            "tables": modelMetadata
        }
    }

    /**
     * 构建模型之间的关系
     * @param model 当前模型
     * @param parentModelCode 父模型编码
     * @param currentModelFieldList 当前模型的字段列表
     * @param modelFieldMap 模型字段映射
     * @param modelList 所有模型的列表
     * @param depth 递归深度
     * @param maxDepth 最大递归深度
     */
    private buildRelation(
        model: Model_8_0,
        parentModelCodeList: string[],
        currentModelFieldList: Model_Field_8_0[],
        modelFieldRecord: Record<string, Model_Field_8_0[]>,
        modelList: Model_V2[],
        modelIndexList: ModelIndex_V2[],
        modelConfigList: Model_Config_V2[],
        depth: number = 0,
        maxDepth: number = 4
    ) {
        const children: Model_8_0[] = [];
        for (let currentModelField of currentModelFieldList) {
            if (currentModelField.refModelCode != null && parentModelCodeList.includes(currentModelField.refModelCode)) {
                continue;
            }
            if (depth == 3 && currentModelField.fieldType == ModelFieldBizTypeEnum.RELATION_MS_SLAVE) {
                continue;
            }
            // 检查当前模型字段是否为关系类型
            if (currentModelField.fieldType == ModelFieldBizTypeEnum.RELATION_MS_MASTER
                || currentModelField.fieldType == ModelFieldBizTypeEnum.RELATION_MS_SLAVE
                || currentModelField.fieldType == ModelFieldBizTypeEnum.RELATION_SINGLE_REF) {
                // 根据引用模型编码获取引用模型信息
                const child: Model_8_0 = new Model_8_0();
                const refModelList = modelList.filter(item => item.code == currentModelField.refModelCode);
                if (refModelList && refModelList.length > 0) {
                    const refModel = refModelList[0];
                    // 根据模型字段列表筛选出引用模型的字段
                    if (modelFieldRecord != null) {
                        const refModelFieldList = modelFieldRecord[refModel.id];
                        if (refModelFieldList && refModelFieldList.length > 0) {

                            let refFieldList = [];
                            if (currentModelField.fieldType === ModelFieldBizTypeEnum.RELATION_MS_MASTER) {
                                const refField = new Model_Field_8_0();
                                let realRefFieldList = refModelFieldList.filter(fieldItem => fieldItem.fieldName == currentModelField.refModelFieldName);
                                if (realRefFieldList && realRefFieldList.length > 0) {
                                    refField.refModelFieldName = currentModelField.fieldName;
                                    refField.fieldName = realRefFieldList[0].fieldName;
                                    refField.codeFieldType = realRefFieldList[0].codeFieldType;
                                }

                                refFieldList.push(refField);

                            } else if (currentModelField.fieldType === ModelFieldBizTypeEnum.RELATION_SINGLE_REF) {
                                const refField = new Model_Field_8_0();
                                refField.fieldName = currentModelField.refModelFieldName;
                                refField.refModelFieldName = currentModelField.fieldName;
                                refField.codeFieldType = currentModelField.codeFieldType;
                                refFieldList.push(refField);
                            } else {
                                refFieldList = refModelFieldList.filter(fieldItem => fieldItem.fieldName == currentModelField.refModelFieldName);
                            }

                            // 填充子模型信息
                            child.id = refModel.id;
                            child.code = refModel.code;
                            child.name = refModel.name;
                            child.displayName = refModel.displayName;
                            child.description = refModel.description;
                            child.relationType = currentModelField.fieldType;
                            child.refCount = currentModelField.refCount;
                            child.modelFields = refModelFieldList;
                            child.masterRelationField = currentModelField;
                            if (refFieldList && refFieldList.length > 0) {
                                child.relationField = refFieldList[0];
                            }
                            const modelConfigMetadata: Model_Config_8_0 = new Model_Config_8_0();

                            // 模型配置信息
                            if (modelConfigList != null && modelConfigList.length > 0) {
                                for (let modelConfig of modelConfigList) {
                                    if (modelConfig.modelId == child.id) {
                                        modelConfigMetadata.id = modelConfig.id;
                                        modelConfigMetadata.modelId = modelConfig.modelId;
                                        modelConfigMetadata.enableLogicDelete = modelConfig.enableLogicDelete == "1" ? true : false;
                                        modelConfigMetadata.enableTenant = modelConfig.enableTenant == "1" ? true : false;
                                        modelConfigMetadata.enableOptimisticLock = modelConfig.enableOptimisticLock == "1" ? true : false;
                                        modelConfigMetadata.enableTreeStructure = modelConfig.enableTreeStructure == "1" ? true : false;
                                        modelConfigMetadata.enableIndex = modelConfig.enableIndex == "1" ? true : false;
                                        modelConfigMetadata.enableWorkflow = modelConfig.enableWorkflow == "1" ? true : false;
                                        modelConfigMetadata.fuzzyMatchColumns = modelConfig.fuzzyMatchFieldNames;
                                        modelConfigMetadata.extendJson = modelConfig.extendJson;
                                        modelConfigMetadata.modelFieldSortRules = modelConfig.modelFieldSortRules;
                                        child.modelConfig = modelConfigMetadata;
                                    }
                                }
                            }

                            const modelOrdinaryIndexMetadataList: Model_Index_8_0[] = [];
                            const modelUniqueIndexMetadataList: Model_Index_8_0[] = [];

                            if (modelIndexList != null && modelIndexList.length > 0) {

                                for (let modelIndex of modelIndexList) {
                                    if (modelIndex.modelId == child.id) {
                                        const indexMetadata: Model_Index_8_0 = new Model_Index_8_0();
                                        indexMetadata.id = modelIndex.id;
                                        indexMetadata.modelId = modelIndex.modelId;
                                        indexMetadata.name = modelIndex.name;
                                        indexMetadata.isUnique = modelIndex.isUnique == "1" ? true : false;
                                        const modelIndexColumns = modelIndex.columns;
                                        if (modelIndexColumns == undefined || modelIndexColumns.length == 0) {
                                            continue;
                                        }
                                        const indexColumnMetadata: Model_Index_Column[] = [];
                                        for (let modelIndexColumn of modelIndexColumns) {

                                            const indexFieldList = child.modelFields.filter(currentModelField => currentModelField.fieldName === modelIndexColumn.fieldName);

                                            if (indexFieldList == undefined || indexFieldList.length == 0) {
                                                continue;
                                            }
                                            const modelIndexColumnMetadata: Model_Index_Column = new Model_Index_Column();
                                            modelIndexColumnMetadata.fieldId = indexFieldList[0].id;
                                            modelIndexColumnMetadata.columnName = indexFieldList[0].columnName;
                                            modelIndexColumnMetadata.fieldName = modelIndexColumn.fieldName;
                                            modelIndexColumnMetadata.direction = modelIndexColumn.direction;
                                            indexColumnMetadata.push(modelIndexColumnMetadata);
                                        }
                                        indexMetadata.columns = indexColumnMetadata;
                                        if (indexMetadata.isUnique) {
                                            modelUniqueIndexMetadataList.push(indexMetadata);
                                        } else {
                                            modelOrdinaryIndexMetadataList.push(indexMetadata);
                                        }
                                    }
                                }
                                child.modelOrdinaryIndex = modelOrdinaryIndexMetadataList;
                                child.modelUniqueIndex = modelUniqueIndexMetadataList;
                            }

                            parentModelCodeList.push(child.code);

                            // 递归构建子模型的关系
                            if (depth < maxDepth && child.relationType === ModelFieldBizTypeEnum.RELATION_MS_MASTER) {
                                const childModelFieldList: Model_Field_8_0[] = modelFieldRecord[child.id];
                                if (childModelFieldList && childModelFieldList.length > 0) {
                                    this.buildRelation(child, parentModelCodeList, childModelFieldList, modelFieldRecord, modelList, modelIndexList, modelConfigList, depth + 1, maxDepth);
                                }
                            }
                        }
                    }
                }
                // 将构建的子模型添加到子模型列表中
                children.push(child);
            }
        }
        // 将子模型列表设置到当前模型的子模型属性中
        model.children = children;
    }
}
