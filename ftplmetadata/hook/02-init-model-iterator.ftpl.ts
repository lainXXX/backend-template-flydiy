import {Iterator, IteratorItem, MainIteratorHandler} from "../handler.interface";
import {BasicConfig, Project} from "./entity/project";
import {
    ColumnConfigEnum, ColumnConfigEnumValue,
    ColumnConfigTranslate,
    ModelFieldConfig,
    Model_Config_V2, Model_Field_8_0,
    Model_Field_Type_Mapping_V2,
    Model_Field_V2,
    Model_V2,
    ModelIndex_V2, Required_Rule_V2, ColumnConfigFile, ColumnConfigImage, ColumnConfigDatetime
} from "./entity/8.0/model-8.0";
import {util} from "@flydiy/sandbox";


export function register() {
    return new InitModelIterator();
}

export class InitModelIterator extends MainIteratorHandler<Model_V2, any, ModelOption> {


    in: {
        modelFieldTypeMappingList: Model_Field_Type_Mapping_V2[],
        modelList: Model_V2[],
        modelConfigList: Model_Config_V2[],
        modelFieldList: Model_Field_V2[],
        modelIndexList: ModelIndex_V2[],
        requiredRuleList: Required_Rule_V2[],
        project: Project,
        basicConfigs: BasicConfig[],
        sysModelFieldList: Model_Field_V2[]
    }

    out = {
        tables: [],
        fieldSysList: [],
    };

    init(MD: any) {
        this.in = {
            modelFieldTypeMappingList: MD.modelFieldTypeMappingList as Model_Field_Type_Mapping_V2[],
            modelList: MD.modelList as Model_V2[],
            modelConfigList: MD.modelConfigList as Model_Config_V2[],
            modelFieldList: MD.modelFieldList as Model_Field_V2[],
            modelIndexList: MD.modelIndexList as ModelIndex_V2[],
            requiredRuleList: MD.requiredRuleList as Required_Rule_V2[],
            project: MD.project[0] as Project,
            basicConfigs: MD.basicConfigs as BasicConfig[],
            sysModelFieldList: MD.sysModelFieldList as Model_Field_V2[]
        }
    }

    prepare(): Iterator<Model_V2, any, ModelOption> {

        const modelFieldTypeMappingList: Model_Field_Type_Mapping_V2[] = this.in.modelFieldTypeMappingList;
        const modelList: Model_V2[] = this.in.modelList;
        const modelConfigList: Model_Config_V2[] = this.in.modelConfigList;
        const modelFieldList: Model_Field_V2[] = this.in.modelFieldList;
        const modelIndexList: ModelIndex_V2[] = this.in.modelIndexList;
        const requiredRuleList: Required_Rule_V2[] = this.in.requiredRuleList;
        const project: Project = this.in.project;
        const basicConfigs: BasicConfig[] = this.in.basicConfigs;
        const sysModelFieldList: Model_Field_V2[] = this.in.sysModelFieldList;
        const modelFieldRecord: Record<string, Model_Field_8_0[]> = {};


        if (modelList != null && modelList.length > 0) {
            for (let model of modelList) {
                const fieldMetadataList: Model_Field_8_0[] = [];
                // 获取当前模型的字段列表
                let currentModelFieldList: Model_Field_V2[] = [];
                if (modelFieldList != null && modelFieldList.length > 0) {
                    currentModelFieldList = modelFieldList.filter(m => m.modelId == model.id)
                }
                // 模型字段信息
                if (currentModelFieldList != null && currentModelFieldList.length > 0) {
                    for (let modelField of currentModelFieldList) {
                        if (modelField.modelId == model.id) {
                            const fieldMetadata = this.buildField(modelField, model, modelList, modelFieldList);
                            fieldMetadataList.push(fieldMetadata);
                        }
                    }
                }
                // 排序
                fieldMetadataList.sort((a, b) => a.sort - b.sort);
                modelFieldRecord[model.id] = fieldMetadataList;
            }
        }

        const options: ModelOption = {
            modelFieldTypeMappingList: modelFieldTypeMappingList,
            modelList: modelList,
            modelConfigList: modelConfigList,
            modelFieldList: modelFieldList,
            modelIndexList: modelIndexList,
            requiredRuleList: requiredRuleList,
            project: project,
            basicConfigs: basicConfigs,
            sysModelFieldList: sysModelFieldList,
            modelFieldRecord: modelFieldRecord
        }

        const itemList = modelList.map((m) => {
            return new IteratorItem(m);
        })

        return new Iterator(itemList, options);
    }

    /**
     * 构建字段
     * @param modelField 模型字段对象，包含字段的元数据信息
     * @private 表示该方法是私有的，只能在类内部访问
     */
    private buildField(modelField: Model_Field_V2, model: Model_V2, modelList: Model_V2[], modelFieldList: Model_Field_V2[]): Model_Field_8_0 {
        // 创建一个新的Model_Field_8_0对象，并将其属性设置为与Model_Field_V2对象相同的值
        const fieldMetadata: Model_Field_8_0 = new Model_Field_8_0();
        fieldMetadata.id = modelField.id;
        fieldMetadata.modelId = modelField.modelId == null ? model.id : modelField.modelId;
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
        fieldMetadata.refModelDisplayFieldNames = modelField.refModelDisplayFieldNames;
        fieldMetadata.refCount = modelField.refCount;
        fieldMetadata.dynamicConfig = modelField.dynamicConfig;
        fieldMetadata.extendJson = modelField.extendJson;
        fieldMetadata.sort = modelField.sort;

        // 字段翻译
        const modelFieldConfigMetadata: ModelFieldConfig = new ModelFieldConfig();
        const columnConfigTranslate: ColumnConfigTranslate = new ColumnConfigTranslate();
        const columnConfig = modelField.modelFieldConfig;
        if (columnConfig && columnConfig.translate && columnConfig.translate) {
            const translateConfig = columnConfig.translate;
            if (translateConfig.modelColumn && translateConfig.refModel && translateConfig.refColumn && translateConfig.refColumnShow) {
                columnConfigTranslate.modelColumn = translateConfig.modelColumn;
                columnConfigTranslate.refModel = translateConfig.refModel;
                columnConfigTranslate.refColumn = translateConfig.refColumn;
                columnConfigTranslate.refColumnShow = translateConfig.refColumnShow;
                modelFieldConfigMetadata.translate = columnConfigTranslate;
            }
        }

        // 单选枚举，多选枚举
        if (modelField.fieldType === 'ENUM_SINGLE_CHOICE' || modelField.fieldType === 'ENUM_MULTIPLE_CHOICE'
            && columnConfig && columnConfig.enumConfig && columnConfig.enumConfig.code) {
            const columnConfigEnum: ColumnConfigEnum = new ColumnConfigEnum();
            const enumValues: ColumnConfigEnumValue[] = [];
            const enumConfig = columnConfig.enumConfig;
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
            modelFieldConfigMetadata.enumConfig = columnConfigEnum;

            // 设置该枚举字段对应的数据类型
            fieldMetadata.enumType = columnConfigEnum.type
        }

        // 附件
        if (modelField.fieldType === 'FILE_ATTACHMENT' && columnConfig && columnConfig.fileConfig) {
            const columnConfigFile: ColumnConfigFile = new ColumnConfigFile();
            const fileConfig = columnConfig.fileConfig;
            columnConfigFile.fileCount = fileConfig.fileCount;
            columnConfigFile.fileSize = fileConfig.fileSize;
            columnConfigFile.fileExt = fileConfig.fileExt;

            modelFieldConfigMetadata.fileConfig = columnConfigFile;
        }

        // 图片
        if (modelField.fieldType === 'FILE_IMAGE' && columnConfig && columnConfig.imageConfig) {
            const columnConfigImage: ColumnConfigImage = new ColumnConfigImage();
            const imageConfig = columnConfig.imageConfig;
            columnConfigImage.imageCount = imageConfig.imageCount;
            columnConfigImage.imageSize = imageConfig.imageSize;
            columnConfigImage.imageExt = imageConfig.imageExt;

            modelFieldConfigMetadata.imageConfig = columnConfigImage;
        }

        // 日期
        if (modelField.fieldType === 'DATETIME' && modelField.bizType === 'COMMON'
            && columnConfig && columnConfig.datetimeConfig.dateFormat) {
            const columnConfigDatetime: ColumnConfigDatetime = new ColumnConfigDatetime();
            const datetimeConfig = columnConfig.datetimeConfig;
            columnConfigDatetime.dateFormat = datetimeConfig.dateFormat;
            columnConfigDatetime.isTimeStamp = datetimeConfig.isTimeStamp;

            modelFieldConfigMetadata.datetimeConfig = columnConfigDatetime;
        }

        fieldMetadata.modelFieldConfig = modelFieldConfigMetadata;

        const codeFieldType = this.convertCodeFieldType(modelField, model, modelList, modelFieldList);
        fieldMetadata.codeFieldType = codeFieldType;

        // 返回构建好的字段元数据对象
        return fieldMetadata;
    }

    /**
     * 将字段的codeFieldType转换为枚举类型
     * @param field
     * @private
     */
    private convertCodeFieldType(field: Model_Field_V2, model: Model_V2, modelList: Model_V2[], modelFieldList: Model_Field_V2[]): string {
        let codeFieldType = field.codeFieldType;
        if (field.fieldType == "LONG_TEXT" || field.fieldType == "TEXT"
            || field.fieldType == "VERSION" || field.fieldType == "SEQ" || field.fieldType == "DICT_SINGLE_CHOICE") {
            codeFieldType = "String";
        } else if (field.fieldType == 'DATETIME') {
            codeFieldType = "Date";
        } else if (field.fieldType == "BOOL") {
            codeFieldType = "Boolean";
        } else if (field.fieldType == "TAG") {
            codeFieldType = "List<String>";
        } else if (field.fieldType == "NUMBER") {
            if (field.dataType == "INT") {
                codeFieldType = "Integer";
            } else if (field.dataType == "BIGINT") {
                codeFieldType = "Long";
            } else if (field.dataType == "DECIMAL") {
                codeFieldType = "BigDecimal";
            }
        } else if (field.fieldType == 'DICT_MULTIPLE_CHOICE') {
            if (field.dataType == "INT") {
                codeFieldType = "List<Integer>";
            } else if (field.dataType == "VARCHAR") {
                codeFieldType = "List<String>";
            }
        } else if (field.fieldType == "DEPT_MULTIPLE_CHOICE" || field.fieldType == "USER_MULTIPLE_CHOICE") {
            codeFieldType = "List<String>";
        } else if (field.fieldType == "LOCATION_ADDRESS" || field.fieldType == "LOCATION_MAP"
            || field.fieldType == "SIGNATURE" || field.fieldType == "USER_SINGLE_CHOICE"
            || field.fieldType == "DEPT_SINGLE_CHOICE") {
            codeFieldType = "String";
        } else if (field.fieldType == "FILE_ATTACHMENT" || field.fieldType == "FILE_IMAGE") {
            codeFieldType = "List<AttachmentFieldInfo>";
        } else if (field.fieldType == "OBJECT") {
            codeFieldType = "JsonNode";
        } else if (field.fieldType == "ENUM_SINGLE_CHOICE") {
            const modelFieldConfig = field.modelFieldConfig;
            if (modelFieldConfig != null) {
                const columnConfigEnum = modelFieldConfig.enumConfig;
                if (columnConfigEnum != null && columnConfigEnum.code != null) {
                    codeFieldType = util.capFirst(model.code) + util.capFirst(field.fieldName) + "Enum";
                } else {
                    if (field.dataType == "VARCHAR") {
                        codeFieldType = "String";
                    } else if (field.dataType == "INT") {
                        codeFieldType = "Integer";
                    }
                }
            }
        } else if (field.fieldType == "ENUM_MULTIPLE_CHOICE") {
            const modelFieldConfig = field.modelFieldConfig;
            if (modelFieldConfig != null) {
                const columnConfigEnum = modelFieldConfig.enumConfig;
                if (columnConfigEnum != null && columnConfigEnum.code != null) {
                    codeFieldType = "List<" + util.capFirst(model.code) + util.capFirst(field.fieldName) + "Enum>";
                } else {
                    if (field.dataType == "VARCHAR") {
                        codeFieldType = "List<String>";
                    }
                }
            }
        } else if (field.fieldType == "RELATION_MS_SLAVE") {
            // 主从-从为虚拟字段，需要根据refCount去判断是单个对象还是集合
            codeFieldType = util.capFirst(field.refModelCode);
        } else if (field.fieldType == "RELATION_MS_MASTER" || field.fieldType == "RELATION_SINGLE_REF") {
            const refModelList = modelList.filter(model => model.code == field.refModelCode);
            if (refModelList && refModelList.length > 0) {
                const refModel = refModelList[0];
                const refModelFieldList = modelFieldList.filter(modelField => modelField.modelId == refModel.id && modelField.fieldName == field.refModelFieldName);
                if (refModelFieldList && refModelFieldList.length > 0) {
                    const refModelField = refModelFieldList[0];
                    codeFieldType = this.convertCodeFieldType(refModelField, refModel, modelList, modelFieldList);
                }
            }
        } else if (field.fieldType == "TREE") {
            const refModelList = modelList.filter(model => model.code == field.refModelCode);
            if (refModelList && refModelList.length > 0) {
                const refModel = refModelList[0];
                const refModelFieldList = modelFieldList.filter(modelField => modelField.modelId == refModel.id && modelField.fieldName == field.refModelFieldName);
                if (refModelFieldList && refModelFieldList.length > 0) {
                    const refModelField = refModelFieldList[0];
                    codeFieldType = this.convertCodeFieldType(refModelField, refModel, modelList, modelFieldList);
                }
            }
        }
        return codeFieldType;
    }
}

export class ModelOption {
    modelFieldTypeMappingList: Model_Field_Type_Mapping_V2[];
    modelList: Model_V2[];
    modelConfigList: Model_Config_V2[];
    modelFieldList: Model_Field_V2[];
    modelIndexList: ModelIndex_V2[];
    requiredRuleList: Required_Rule_V2[];
    project: Project;
    basicConfigs: BasicConfig[];
    sysModelFieldList: Model_Field_V2[];
    modelFieldRecord: Record<string, Model_Field_8_0[]>;
}
