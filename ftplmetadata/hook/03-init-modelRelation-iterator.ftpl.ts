import {
    ColumnConfig_7_0, ColumnConfigEnum_7_0, ColumnConfigEnumValue_7_0, ColumnConfigTranslate_7_0,
    ExtendJson_7_0,
    ExtendJsonAnnotation_7_0, ExtendJsonEncryptionConf_7_0,
    Model_7_0,
    ModelColumn_7_0,
    ModelIndex_7_0
} from "./entity/7.0/model-7.0";
import {Iterator, IteratorItem, MainIteratorHandler} from "../handler.interface";
import {
    Model_Config_V2,
    Model_Field_V2,
    Model_V2,
    ModelFieldBizTypeEnum,
    ModelIndex_V2,
    Sequence_Rule_V2
} from "./entity/8.0/model-8.0";


export function register() {
    return new InitModelRelationIterator();
}

export class InitModelRelationIterator extends MainIteratorHandler<Model_7_0, any, ModelRelationOption> {


    in: {
        modelList: Model_V2[],
        modelFieldList: Model_Field_V2[],
        sysModelFieldList: Model_Field_V2[],
        modelIndexList: ModelIndex_V2[],
        modelConfigList: Model_Config_V2[],
        sequenceRuleList: Sequence_Rule_V2[],
    }

    out = {
        tableRelations: [],
    };

    init(MD: any) {
        this.in = {
            modelList: MD.modelList as Model_V2[],
            modelFieldList: MD.modelFieldList as Model_Field_V2[],
            sysModelFieldList: MD.sysModelFieldList as Model_Field_V2[],
            modelIndexList: (MD.modelIndexList ? MD.modelIndexList : []) as ModelIndex_V2[],
            modelConfigList: MD.modelConfigList as Model_Config_V2[],
            sequenceRuleList: MD.sequenceRuleList as Sequence_Rule_V2[]
        }
    }

    prepare(): Iterator<Model_7_0, any, ModelRelationOption> {

        debugger
        const modelList: Model_V2[] = this.in.modelList;
        const modelFieldList: Model_Field_V2[] = this.in.modelFieldList;
        const sysModelFieldList: Model_Field_V2[] = this.in.sysModelFieldList;
        const modelIndexList: ModelIndex_V2[] = this.in.modelIndexList;
        const modelConfigList: Model_Config_V2[] = this.in.modelConfigList;
        const sequenceRuleList: Sequence_Rule_V2[] = this.in.sequenceRuleList;

        // 将8.0的元数据转换为7.0的元数据
        const model70s :Model_7_0[] = [];
        const modelColumn70s: ModelColumn_7_0[] = [];
        const modelIndex70s: ModelIndex_7_0[] = [];

        // 模型数据
        if (modelList != null && modelList.length > 0) {
            for (let model of modelList) {
                const model70 = new Model_7_0();
                model70.id = model.id;
                model70.name = model.name;
                model70.code = model.code;
                model70.displayName = model.displayName;
                model70.description = model.description;
                if (model.extendJson != null) {
                    const extendJson80 = model.extendJson;
                    const extendJson70 = new ExtendJson_7_0();
                    extendJson70.fill = extendJson80.fill;
                    extendJson70.skipControllers = extendJson80.skipControllers;
                    extendJson70.omitBasicController = extendJson80.omitBasicController;
                    extendJson70.enableAuditLog = extendJson80.enableAuditLog;
                    extendJson70.enableSharding = extendJson80.enableSharding;

                    const annotation80 = extendJson80.annotation;
                    if (annotation80 != null) {
                        const annotation70 = new ExtendJsonAnnotation_7_0();
                        annotation70.name = annotation80.name;
                        annotation70.type = annotation80.type;
                        extendJson70.annotation = annotation70;
                    }

                    const mapperAnnotation80 = extendJson80.mapperAnnotation;
                    if (mapperAnnotation80 != null) {
                        const mapperAnnotation70 = new ExtendJsonAnnotation_7_0();
                        mapperAnnotation70.name = mapperAnnotation80.name;
                        mapperAnnotation70.type = mapperAnnotation80.type;
                        extendJson70.mapperAnnotation = mapperAnnotation70;
                    }

                    const encryptionConf80 = extendJson80.encryptionConf;
                    if (encryptionConf80 != null) {
                        const encryptionConf70 = new ExtendJsonEncryptionConf_7_0();
                        encryptionConf70.showType = encryptionConf80.showType;
                        encryptionConf70.type = encryptionConf80.type;
                        encryptionConf70.value = encryptionConf80.value;
                        extendJson70.encryptionConf = encryptionConf70;
                    }
                    model70.extendJson = extendJson70;
                }

                if (modelConfigList != null && modelConfigList.length > 0) {
                    const modelConfig = modelConfigList.filter(modelConfig => modelConfig.modelId === model.id);
                    if (modelConfig != null && modelConfig.length > 0) {
                        model70.enableWorkflow = modelConfig[0].enableWorkflow;
                        model70.enableTenant = modelConfig[0].enableTenant;
                        model70.enableLogicDelete = modelConfig[0].enableLogicDelete;
                        model70.enableOptimisticLock = modelConfig[0].enableOptimisticLock;
                        model70.fuzzyMatchConfig = modelConfig[0].fuzzyMatchColumns;

                        const modelConfigExtendJson = modelConfig[0].extendJson;
                        if (modelConfigExtendJson != null) {
                            model70.workflowCode = modelConfigExtendJson.workflow_code;
                            model70.workflowName = modelConfigExtendJson.workflow_name;
                            model70.tenantColumn = modelConfigExtendJson.tenant_column;
                            model70.logicDeleteColumn = modelConfigExtendJson.logic_delete_column;
                        }
                    }
                }
                model70s.push(model70);
            }
        }

        // 模型系统字段数据
        if (sysModelFieldList != null && sysModelFieldList.length > 0) {
            for (let sysModelField of sysModelFieldList) {
                const modelColumn70 = new ModelColumn_7_0();
                modelColumn70.id = sysModelField.id;
                modelColumn70.modelId = sysModelField.modelId;
                modelColumn70.name = sysModelField.columnName;
                modelColumn70.displayName = sysModelField.displayName;
                modelColumn70.fieldName = sysModelField.fieldName;
                modelColumn70.isPrimaryKey = sysModelField.isPrimaryKey;
                modelColumn70.primaryKeyPolicy = sysModelField.primaryKeyPolicy;
                modelColumn70.length = sysModelField.length;
                modelColumn70.codeFieldType = sysModelField.codeFieldType;
                modelColumn70.numberPrecision = sysModelField.precision;
                modelColumn70.nullable = sysModelField.nullable;
                modelColumn70.defaultValue = sysModelField.defaultValue;
                modelColumn70.dictCode = sysModelField.dictCode;
                modelColumn70.refModelId = null;
                modelColumn70.refModelColumnId = null;
                modelColumn70.isSysColumn = sysModelField.isSys;
                modelColumn70.sort = sysModelField.sort;
                modelColumn70.dataType = sysModelField.dataType;
                if (sequenceRuleList != null && sequenceRuleList.length > 0) {
                    const sequenceRule = sequenceRuleList.filter(rule => rule.modelColumnId === sysModelField.id);
                    if (sequenceRule != null && sequenceRule.length > 0) {
                        modelColumn70.sequenceRule = sequenceRule[0].sequenceRule;
                        modelColumn70.sequenceRuleStatus = sequenceRule[0].status;
                    }
                }
                if (sysModelField.fieldType == ModelFieldBizTypeEnum.RELATION_MS_SLAVE || sysModelField.fieldType == ModelFieldBizTypeEnum.RELATION_MS_MASTER) {
                    modelColumn70.dataDomainId = 'MASTER_SLAVE';
                } else if (sysModelField.fieldType == ModelFieldBizTypeEnum.RELATION_SINGLE_REF) {
                    modelColumn70.dataDomainId = 'REF';
                } else {
                    modelColumn70.dataDomainId = sysModelField.fieldType;
                }
                const enumConfig = sysModelField.enumConfig;
                if (enumConfig != null) {
                    const columnConfig: ColumnConfig_7_0 = new ColumnConfig_7_0();
                    const translate = enumConfig.translate;
                    if (translate != null) {
                        const translate70 = new ColumnConfigTranslate_7_0();
                        translate70.modelColumn = translate.modelColumn;
                        translate70.refModel = translate.refModel;
                        translate70.refColumn = translate.refColumn;
                        translate70.refColumnShow = translate.refColumnShow;
                        columnConfig.translate = translate70;
                    }
                    const enum80 = enumConfig.enum;
                    if (enum80 != null) {
                        const enum70 = new ColumnConfigEnum_7_0();
                        enum70.code = enum80.code;
                        enum70.name = enum80.name;
                        enum70.desc = enum80.desc;
                        enum70.type = enum80.type;
                        const values = enum80.values
                        if (values != null && values.length > 0) {
                            const value70s: ColumnConfigEnumValue_7_0[] = [];
                            for (let columnEnumValue of values) {
                                const value70: ColumnConfigEnumValue_7_0 = new ColumnConfigEnumValue_7_0();
                                value70.value = columnEnumValue.value;
                                value70.desc = columnEnumValue.desc;
                                value70s.push(value70);
                            }
                            enum70.values = value70s;
                        }
                        columnConfig.enum = enum70;
                    }
                    modelColumn70.columnConfig = columnConfig;
                }
                const extendJson80 = sysModelField.extendJson
                if (extendJson80 != null) {
                    const extendJson70 = new ExtendJson_7_0();
                    extendJson70.fill = extendJson80.fill;
                    extendJson70.skipControllers = extendJson80.skipControllers;
                    extendJson70.omitBasicController = extendJson80.omitBasicController;
                    extendJson70.enableAuditLog = extendJson80.enableAuditLog;
                    extendJson70.enableSharding = extendJson80.enableSharding;

                    const annotation80 = extendJson80.annotation;
                    if (annotation80 != null) {
                        const annotation70 = new ExtendJsonAnnotation_7_0();
                        annotation70.name = annotation80.name;
                        annotation70.type = annotation80.type;
                        extendJson70.annotation = annotation70;
                    }

                    const mapperAnnotation80 = extendJson80.mapperAnnotation;
                    if (mapperAnnotation80 != null) {
                        const mapperAnnotation70 = new ExtendJsonAnnotation_7_0();
                        mapperAnnotation70.name = mapperAnnotation80.name;
                        mapperAnnotation70.type = mapperAnnotation80.type;
                        extendJson70.mapperAnnotation = mapperAnnotation70;
                    }

                    const encryptionConf80 = extendJson80.encryptionConf;
                    if (encryptionConf80 != null) {
                        const encryptionConf70 = new ExtendJsonEncryptionConf_7_0();
                        encryptionConf70.showType = encryptionConf80.showType;
                        encryptionConf70.type = encryptionConf80.type;
                        encryptionConf70.value = encryptionConf80.value;
                        extendJson70.encryptionConf = encryptionConf70;
                    }
                    modelColumn70.extendJson = extendJson70;
                }
                modelColumn70s.push(modelColumn70);
            }

        }

        // 模型自定义字段
        if (modelFieldList != null && modelFieldList.length > 0) {
            for (let modelField of modelFieldList) {
                const modelColumn70 = new ModelColumn_7_0();
                modelColumn70.id = modelField.id;
                modelColumn70.modelId = modelField.modelId;
                modelColumn70.name = modelField.columnName;
                modelColumn70.displayName = modelField.displayName;
                modelColumn70.fieldName = modelField.fieldName;
                modelColumn70.isPrimaryKey = modelField.isPrimaryKey;
                modelColumn70.primaryKeyPolicy = modelField.primaryKeyPolicy;
                modelColumn70.length = modelField.length;
                modelColumn70.codeFieldType = modelField.codeFieldType;
                modelColumn70.numberPrecision = modelField.precision;
                modelColumn70.nullable = modelField.nullable;
                modelColumn70.defaultValue = modelField.defaultValue;
                modelColumn70.dictCode = modelField.dictCode;

                if (modelList != null && modelList.length > 0) {
                    const refModel = modelList.filter(model => model.code == modelField.refModelCode);
                    if (refModel != null && refModel.length > 0) {
                        modelColumn70.refModelId = refModel[0].id;
                    }
                }

                if (modelFieldList != null && modelFieldList.length > 0) {
                    const refModelField = modelFieldList.filter(field => field.fieldName == modelField.refModelFieldName);
                    if (refModelField != null && refModelField.length > 0) {
                        modelColumn70.refModelColumnId = refModelField[0].id;
                    }
                }

                modelColumn70.isSysColumn = modelField.isSys;
                modelColumn70.sort = modelField.sort;
                modelColumn70.dataType = modelField.dataType;
                if (sequenceRuleList != null && sequenceRuleList.length > 0) {
                    const sequenceRule = sequenceRuleList.filter(rule => rule.modelColumnId === modelField.id);
                    if (sequenceRule != null && sequenceRule.length > 0) {
                        modelColumn70.sequenceRule = sequenceRule[0].sequenceRule;
                        modelColumn70.sequenceRuleStatus = sequenceRule[0].status;
                    }
                }
                if (modelField.fieldType == ModelFieldBizTypeEnum.RELATION_MS_SLAVE || modelField.fieldType == ModelFieldBizTypeEnum.RELATION_MS_MASTER) {
                    modelColumn70.dataDomainId = 'MASTER_SLAVE';
                } else if (modelField.fieldType == ModelFieldBizTypeEnum.RELATION_SINGLE_REF) {
                    modelColumn70.dataDomainId = 'REF';
                } else {
                    modelColumn70.dataDomainId = modelField.fieldType;
                }
                const enumConfig = modelField.enumConfig;
                if (enumConfig != null) {
                    const columnConfig: ColumnConfig_7_0 = new ColumnConfig_7_0();
                    const translate = enumConfig.translate;
                    if (translate != null) {
                        const translate70 = new ColumnConfigTranslate_7_0();
                        translate70.modelColumn = translate.modelColumn;
                        translate70.refModel = translate.refModel;
                        translate70.refColumn = translate.refColumn;
                        translate70.refColumnShow = translate.refColumnShow;
                        columnConfig.translate = translate70;
                    }
                    const enum80 = enumConfig.enum;
                    if (enum80 != null) {
                        const enum70 = new ColumnConfigEnum_7_0();
                        enum70.code = enum80.code;
                        enum70.name = enum80.name;
                        enum70.desc = enum80.desc;
                        enum70.type = enum80.type;
                        const values = enum80.values
                        if (values != null && values.length > 0) {
                            const value70s: ColumnConfigEnumValue_7_0[] = [];
                            for (let columnEnumValue of values) {
                                const value70: ColumnConfigEnumValue_7_0 = new ColumnConfigEnumValue_7_0();
                                value70.value = columnEnumValue.value;
                                value70.desc = columnEnumValue.desc;
                                value70s.push(value70);
                            }
                            enum70.values = value70s;
                        }
                        columnConfig.enum = enum70;
                    }
                    modelColumn70.columnConfig = columnConfig;
                }
                const extendJson80 = modelField.extendJson
                if (extendJson80 != null) {
                    const extendJson70 = new ExtendJson_7_0();
                    extendJson70.fill = extendJson80.fill;
                    extendJson70.skipControllers = extendJson80.skipControllers;
                    extendJson70.omitBasicController = extendJson80.omitBasicController;
                    extendJson70.enableAuditLog = extendJson80.enableAuditLog;
                    extendJson70.enableSharding = extendJson80.enableSharding;

                    const annotation80 = extendJson80.annotation;
                    if (annotation80 != null) {
                        const annotation70 = new ExtendJsonAnnotation_7_0();
                        annotation70.name = annotation80.name;
                        annotation70.type = annotation80.type;
                        extendJson70.annotation = annotation70;
                    }

                    const mapperAnnotation80 = extendJson80.mapperAnnotation;
                    if (mapperAnnotation80 != null) {
                        const mapperAnnotation70 = new ExtendJsonAnnotation_7_0();
                        mapperAnnotation70.name = mapperAnnotation80.name;
                        mapperAnnotation70.type = mapperAnnotation80.type;
                        extendJson70.mapperAnnotation = mapperAnnotation70;
                    }

                    const encryptionConf80 = extendJson80.encryptionConf;
                    if (encryptionConf80 != null) {
                        const encryptionConf70 = new ExtendJsonEncryptionConf_7_0();
                        encryptionConf70.showType = encryptionConf80.showType;
                        encryptionConf70.type = encryptionConf80.type;
                        encryptionConf70.value = encryptionConf80.value;
                        extendJson70.encryptionConf = encryptionConf70;
                    }
                    modelColumn70.extendJson = extendJson70;
                }
                modelColumn70s.push(modelColumn70);
            }
        }

        // 模型索引数据
        if (modelIndexList != null && modelIndexList.length > 0) {
            for (let modelIndex of modelIndexList) {
                const columns =modelIndex.columns
                if (columns != null && modelIndex.columns.length > 0) {
                    for (let column of columns) {
                        const modelIndex70: ModelIndex_7_0 = new ModelIndex_7_0();
                        modelIndex70.indexName = modelIndex.name;
                        modelIndex70.modelId = modelIndex.modelId;
                        if (modelIndex.unique == "1") {
                            modelIndex70.indexType = 'unique';
                        } else {
                            modelIndex70.indexType = 'common';
                        }

                        modelIndex70.columnName = column.name;
                        modelIndex70.direction = column.direction;
                        modelIndex70s.push(modelIndex70);
                    }
                }
            }
        }

        const options: ModelRelationOption = {
            models: model70s,
            modelColumns: modelColumn70s,
            modelIndexs: modelIndex70s,
        }

        const itemList = model70s.map((m) => {
            return new IteratorItem(m);
        })

        return new Iterator(itemList, options);
    }
}

export class ModelRelationOption {
    models: Model_7_0[];
    modelColumns: ModelColumn_7_0[];
    modelIndexs: ModelIndex_7_0[];
}
