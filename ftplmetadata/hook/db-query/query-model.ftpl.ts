import {BasicConfig} from "../entity/project";
import {DatabaseMetadataHandler} from "../../handler.interface";
import {
    ExtendJson_8_0, ExtendJsonAnnotation_8_0, ExtendJsonEncryptionConf_8_0, ExtendJsonMapperAnnotation_8_0,
    Model_8_0,
    Model_Config_V2,
    Model_Field_Type_Mapping_V2,
    Model_Field_V2,
    Model_V2,
    ModelIndex_V2, Required_Rule_V2
} from "../entity/8.0/model-8.0";

export function register() {
    return new QueryModelFtpl();
}

export class QueryModelFtpl extends DatabaseMetadataHandler {


    in: {
        projectId: string,
        workId: string,
        basicConfigs: BasicConfig[],
    }

    out = {
        modelFieldTypeMappingList: undefined,
        modelList: undefined,
        modelConfigList: undefined,
        modelFieldList: undefined,
        sysModelFieldList: undefined,
        modelIndexList: undefined,
        requiredRuleList: undefined

    };

    init(MD: any) {
        this.in = {
            projectId: MD.projectId as string,
            workId: MD.project[0].workId as string,
            basicConfigs: MD.basicConfigs as BasicConfig[],
        }
    }


    async action() {
        await this.queryModel()
    }

    /**
     * 通过SQL语句获取数据表模型相关信息
     */
    async queryModel(): Promise<void> {

        // 项目ID
        const projectId = this.in.projectId;

        // 应用ID
        const workId = this.in.workId;

        const basicConfigs: Array<BasicConfig> = this.in.basicConfigs;

        const basicConfigMap: Map<string, string> = new Map();
        for (const basicConfig of basicConfigs) {
            basicConfigMap.set(basicConfig.k, basicConfig.v);
        }

        // 数据库类型
        const databaseType = basicConfigMap.get("databaseType") ? basicConfigMap.get("databaseType").toLowerCase() : 'mysql';

        /**
         * 查询模型字段类型映射信息
         */
        const modelFieldTypeMappingList: Array<Model_Field_Type_Mapping_V2> = await this.ds.query(
            "SELECT " +
            "t1.id AS id, " +
            "t1.field_type AS fieldType, " +
            "t1.code_type AS codeType, " +
            "t1.code_field_type AS codeFieldType, " +
            "t1.db_type AS dbType, " +
            "t1.data_type AS dataType " +
            "FROM t2_model_field_type_mapping t1 " +
            "WHERE t1.is_deleted = '0';"
        );

        this.out.modelFieldTypeMappingList = modelFieldTypeMappingList;

        /**
         * 获取数据表模型元数据
         */
        const modelList: Array<Model_V2> = await this.ds.query(
            "SELECT " +
            "t1.id, " +
            "t1.code, " +
            "t1.name, " +
            "t1.display_name AS displayName, " +
            "t1.description AS description, " +
            "t1.extend_json AS extendJson " +
            "FROM t2_model t1 " +
            "WHERE t1.work_id = ? " +
            "AND t1.project_id = ? " +
            "AND t1.is_deleted = '0' " +
            "AND t1.type = 'MODEL';",
            [
                workId,
                projectId
            ]
        );

        if (modelList != null && modelList.length > 0) {
            modelList.forEach(model => {
                const extendJson = new ExtendJson_8_0();
                if (model.extendJson != null && model.extendJson != undefined) {
                    if (model.extendJson.fill != undefined) {
                        extendJson.fill = model.extendJson.fill;
                    }
                    const extendJsonAnnotation = new ExtendJsonAnnotation_8_0();
                    if (model.extendJson.annotation != null && model.extendJson.annotation != undefined) {
                        extendJsonAnnotation.name = model.extendJson.annotation.name;
                        extendJsonAnnotation.type = model.extendJson.annotation.type;
                    }
                    //Mapper注解添加
                    const extendJsonMapperAnnotation = new ExtendJsonMapperAnnotation_8_0();
                    if (model.extendJson.mapperAnnotation != null && model.extendJson.mapperAnnotation != undefined) {
                        extendJsonMapperAnnotation.name = model.extendJson.mapperAnnotation.name;
                        extendJsonMapperAnnotation.type = model.extendJson.mapperAnnotation.type;
                    }
                    extendJson.mapperAnnotation = extendJsonMapperAnnotation;
                    extendJson.annotation = extendJsonAnnotation;
                    extendJson.skipControllers = model.extendJson.skipControllers;
                    extendJson.omitBasicController = model.extendJson.omitBasicController;
                    extendJson.enableAuditLog = model.extendJson.enableAuditLog;
                    extendJson.enableSharding = model.extendJson.enableSharding;
                }
                model.extendJson = extendJson;
            })
        }

        this.out.modelList = modelList;

        /**
         * 获取数据表模型配置信息
         */
        const modelConfigList: Array<Model_Config_V2> = await this.ds.query(
            "SELECT " +
            "t1.id, " +
            "t1.model_id AS modelId, " +
            "t1.enable_logic_delete AS enableLogicDelete, " +
            "t1.enable_tenant AS enableTenant, " +
            "t1.enable_optimistic_lock AS enableOptimisticLock, " +
            "t1.enable_tree_structure AS enableTreeStructure, " +
            "t1.enable_index AS enableIndex, " +
            "t1.enable_workflow AS enableWorkflow, " +
            "t1.fuzzy_match_columns AS fuzzyMatchColumns " +
            "FROM t2_model_config t1 " +
            "WHERE t1.work_id = ? " +
            "AND t1.project_id = ? " +
            "AND t1.is_deleted = '0'; ",
            [
                workId,
                projectId
            ]
        )

        this.out.modelConfigList = modelConfigList;

        /**
         * 获取数据表模型系统字段信息
         */
        const sysModelFieldList: Array<Model_Field_V2> = await this.ds.query(
            "SELECT " +
            "t1.id, " +
            "t1.model_id AS modelId, " +
            "t1.column_name AS columnName, " +
            "t1.field_name AS filedName, " +
            "t1.field_type AS fileType, " +
            "t1.biz_type AS bizType, " +
            "t1.data_type AS dataType, " +
            "t1.display_name AS displayName, " +
            "t1.length AS length, " +
            "t1.precision AS 'precision', " +
            "t1.nullable AS nullable, " +
            "t1.default_value AS defaultValue, " +
            "t1.is_primary_key AS isPrimaryKey, " +
            "t1.primary_key_policy AS primaryKeyPolicy, " +
            "t1.is_sys AS isSys, " +
            "t1.dict_code AS dictCode, " +
            "t1.enum_config AS enumConfig, " +
            "t1.ref_work_id AS refWorkId, " +
            "t1.ref_project_id AS refProjectId, " +
            "t1.ref_model_code AS refModelCode, " +
            "t1.ref_model_field_name AS refModelFieldName, " +
            "t1.extend_json AS extendJson " +
            "FROM t2_model_field t1 " +
            "WHERE t1.is_sys = '1' " +
            "ORDER BY t1.sort ASC",
            []
        );
        debugger

        if (sysModelFieldList != null && sysModelFieldList.length > 0) {
            sysModelFieldList.forEach(modelField => {
                if (modelFieldTypeMappingList != null && modelFieldTypeMappingList.length > 0) {
                    for (let modelFieldTypeMapping of modelFieldTypeMappingList) {
                        if (modelFieldTypeMapping.fieldType == modelField.fieldType && modelFieldTypeMapping.dbType == databaseType) {
                            modelField.fieldType = modelFieldTypeMapping.codeFiledType;
                        }
                    }
                }
            })
         }

        this.out.sysModelFieldList = sysModelFieldList;

        /**
         * 获取数据表模型表字段信息
         */
        const modelFieldList: Array<Model_Field_V2> = await this.ds.query(
            "SELECT " +
            "t1.id, " +
            "t1.model_id AS modelId, " +
            "t1.column_name AS columnName, " +
            "t1.field_name AS filedName, " +
            "t1.field_type AS fileType, " +
            "t1.biz_type AS bizType, " +
            "t1.data_type AS dataType, " +
            "t1.display_name AS displayName, " +
            "t1.length AS length, " +
            "t1.precision AS 'precision', " +
            "t1.nullable AS nullable, " +
            "t1.default_value AS defaultValue, " +
            "t1.is_primary_key AS isPrimaryKey, " +
            "t1.primary_key_policy AS primaryKeyPolicy, " +
            "t1.is_sys AS isSys, " +
            "t1.dict_code AS dictCode, " +
            "t1.enum_config AS enumConfig, " +
            "t1.ref_work_id AS refWorkId, " +
            "t1.ref_project_id AS refProjectId, " +
            "t1.ref_model_code AS refModelCode, " +
            "t1.ref_model_field_name AS refModelFieldName, " +
            "t1.extend_json AS extendJson " +
            "FROM t2_model_field t1 " +
            "WHERE t1.work_id = ? " +
            "AND t1.project_id = ? " +
            "AND t1.is_deleted = '0' " +
            "ORDER BY t1.sort ASC",
            [
                workId,
                projectId
            ]
        );

        // 拓展注解对象特殊处理
        if (modelFieldList != null && modelFieldList.length > 0) {
            modelFieldList.forEach(column => {
                const extendJson = new ExtendJson_8_0();
                if (column.extendJson != null && column.extendJson != undefined) {
                    if (column.extendJson.fill != undefined) {
                        extendJson.fill = column.extendJson.fill;
                    }
                    const extendJsonAnnotation70 = new ExtendJsonAnnotation_8_0();
                    if (column.extendJson.annotation != null && column.extendJson.annotation != undefined) {
                        extendJsonAnnotation70.name = column.extendJson.annotation.name;
                        extendJsonAnnotation70.type = column.extendJson.annotation.type;
                    }
                    // 加密信息赋值
                    const extendJsonEncryptionConf70 = new ExtendJsonEncryptionConf_8_0();
                    if (column.extendJson.encryptionConf != null && column.extendJson.encryptionConf != undefined) {
                        extendJsonEncryptionConf70.value = column.extendJson.encryptionConf.value;
                        extendJsonEncryptionConf70.type = column.extendJson.encryptionConf.type;
                        extendJsonEncryptionConf70.showType = column.extendJson.encryptionConf.showType;
                    }
                    extendJson.encryptionConf = extendJsonEncryptionConf70;
                    extendJson.annotation = extendJsonAnnotation70;
                }
                column.extendJson = extendJson;

                if (modelFieldTypeMappingList != null && modelFieldTypeMappingList.length > 0) {
                    for (let modelFieldTypeMapping of modelFieldTypeMappingList) {
                        if (modelFieldTypeMapping.fieldType == column.fieldType && modelFieldTypeMapping.dbType == databaseType) {
                            column.fieldType = modelFieldTypeMapping.codeFiledType;
                        }
                    }
                }
            })
        }

        this.out.modelFieldList = modelFieldList;

        /**
         * 获取索引信息
         */
        const modelIndexList: Array<ModelIndex_V2> = await this.ds.query(
            "SELECT " +
            "t1.id AS id, " +
            "t1.name AS name, " +
            "t1.model_id AS modelId, " +
            "t1.unique AS 'unique', " +
            "t1.columns AS columns " +
            "FROM t2_model_index t1 " +
            "WHERE t1.work_id = ? " +
            "AND t1.project_id = ? " +
            "AND t1.is_deleted = '0'; ",
            [
                workId,
                projectId
            ]
        );

        this.out.modelIndexList = modelIndexList;

        /**
         * 模型必填规则校验信息
         */
        // TODO 暂时没有，后续添加
        // const requiredRuleList: Array<Required_Rule_V2> = await this.ds.query(
        //     "SELECT " +
        //     "t1.id AS id, " +
        //     "t1.logical_operator AS logicalOperator, " +
        //     "t1.condition_json AS conditionJson, " +
        //     "t1.required_json AS requiredJson, " +
        //     "t1.condition_model_ids AS conditionModelIds, " +
        //     "t1.required_model_ids AS requiredModelIds " +
        //     "FROM t2_form_rule_required " +
        //     "WHERE " +
        //     "work_id = ? " +
        //     "AND project_id = ? " +
        //     "AND is_deleted = '0'",
        //     [
        //         workId,
        //         projectId
        //     ]
        // );
        //
        // this.out.requiredRuleList = requiredRuleList;

    }
}
