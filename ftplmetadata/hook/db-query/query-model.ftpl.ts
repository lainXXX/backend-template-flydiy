import {BasicConfig} from "../entity/project";
import {DatabaseMetadataHandler} from "../../handler.interface";
import {
    Compute_Rule_V2,
    Model_Config_V2,
    Model_Field_Type_Mapping_V2,
    Model_Field_V2,
    Model_V2,
    ModelIndex_V2, Required_Rule_V2, Sequence_Rule_V2, Submit_Rule_V2
} from "../entity/8.0/model-8.0";
import {
    ExtendJson_7_0,
    ExtendJsonAnnotation_7_0, ExtendJsonEncryptionConf_7_0,
    ExtendJsonMapperAnnotation_7_0,
    Model_7_0, ModelColumn_7_0
} from "../entity/7.0/model-7.0";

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
        newModels: undefined,
        modelList: undefined,
        modelConfigList: undefined,
        newModelColumns: undefined,
        modelFieldList: undefined,
        sysModelFieldList: undefined,
        modelIndexList: undefined,
        requiredRuleList: undefined,
        computeRuleList: undefined,
        submitRuleList: undefined,
        sequenceRuleList: undefined,
        numberOfEncry: 0,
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

        this.out.modelList = modelList;

        /**
         * (新版模型)获取数据表模型元数据
         */
        const newModels: Array<Model_7_0> = await this.ds.query(
            "SELECT  \n" +
            "\tt1.id,  \n" +
            "\tt1.type,  \n" +
            "\tt1.code,  \n" +
            "\tt1.name,  \n" +
            "\tt1.display_name AS displayName,  \n" +
            "\tt1.description AS description,  \n" +
            "\tt1.tree_names AS treeNames,  \n" +
            "\tt1.extend_json AS extendJson,  \n" +
            "\tt2.enable_workflow AS enableWorkflow,  \n" +
            "\tt2.enable_tenant AS enableTenant,    \n" +
            "\tt2.enable_logic_delete AS enableLogicDelete,  \n" +
            "\tt2.enable_optimistic_lock AS enableOptimisticLock\n" +
            "FROM t2_model t1  \n" +
            "\tLEFT JOIN t2_model_config t2  \n" +
            "\tON t1.id = t2.model_id  \n" +
            "WHERE t1.work_id = ?  \n" +
            "\tAND t1.project_id = ?\n" +
            "\tAND t1.is_deleted = '0'  \n" +
            "\tAND t1.type = 'MODEL';",
            [
                workId,
                projectId
            ]
        );

        if (newModels != null && newModels.length > 0) {
            newModels.forEach(model => {
                const extendJson = new ExtendJson_7_0();
                if (model.extendJson != null && model.extendJson != undefined) {
                    if (model.extendJson.fill != undefined) {
                        extendJson.fill = model.extendJson.fill;
                    }
                    const extendJsonAnnotation70 = new ExtendJsonAnnotation_7_0();
                    if (model.extendJson.annotation != null && model.extendJson.annotation != undefined) {
                        extendJsonAnnotation70.name = model.extendJson.annotation.name;
                        extendJsonAnnotation70.type = model.extendJson.annotation.type;
                    }
                    //Mapper注解添加
                    const extendJsonMapperAnnotation70 = new ExtendJsonMapperAnnotation_7_0();
                    if (model.extendJson.mapperAnnotation != null && model.extendJson.mapperAnnotation != undefined) {
                        extendJsonMapperAnnotation70.name = model.extendJson.mapperAnnotation.name;
                        extendJsonMapperAnnotation70.type = model.extendJson.mapperAnnotation.type;
                    }
                    extendJson.mapperAnnotation = extendJsonMapperAnnotation70;
                    extendJson.annotation = extendJsonAnnotation70;
                    extendJson.skipControllers = model.extendJson.skipControllers;
                    extendJson.omitBasicController = model.extendJson.omitBasicController;
                    extendJson.enableAuditLog = model.extendJson.enableAuditLog;
                    extendJson.enableSharding = model.extendJson.enableSharding;
                }
                model.extendJson = extendJson;
            })
        }

        this.out.newModels = newModels;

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
            "t1.fuzzy_match_field_names AS fuzzyMatchFieldNames, " +
            "t1.model_field_sort_rules AS modelFieldSortRules, " +
            "t1.extend_json AS extendJson " +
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
            "t1.field_name AS fieldName, " +
            "t1.field_type AS fieldType, " +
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
            "t1.model_field_config AS modelFieldConfig, " +
            "t1.ref_work_id AS refWorkId, " +
            "t1.ref_project_id AS refProjectId, " +
            "t1.ref_model_code AS refModelCode, " +
            "t1.ref_model_field_name AS refModelFieldName, " +
            "t1.dynamic_config AS dynamicConfig, " +
            "t1.data_range_config AS dataRangeConfig, " +
            "t1.extend_json AS extendJson, " +
            "t1.sort AS sort, " +
            "t2.code_field_type AS codeFieldType " +
            "FROM t2_model_field t1 " +
            "LEFT JOIN t2_model_field_type_mapping t2 ON t2.field_type = t1.field_type AND (t2.data_type = t1.data_type OR t2.data_type is null) " +
            "WHERE t1.is_sys = '1' " +
            "AND t2.db_type = ? " +
            "AND t1.is_deleted = '0' " +
            "ORDER BY t1.sort ASC",
            [
                databaseType
            ]
        );

        this.out.sysModelFieldList = sysModelFieldList;

        /**
         * 获取数据表模型表字段信息
         */
        const modelFieldList: Array<Model_Field_V2> = await this.ds.query(
            "SELECT " +
            "t1.id, " +
            "t1.model_id AS modelId, " +
            "t1.column_name AS columnName, " +
            "t1.field_name AS fieldName, " +
            "t1.field_type AS fieldType, " +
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
            "t1.options_code AS optionsCode, " +
            "t1.model_field_config AS modelFieldConfig, " +
            "t1.code_config AS codeConfig, " +
            "t1.ref_work_id AS refWorkId, " +
            "t1.ref_project_id AS refProjectId, " +
            "t1.ref_model_code AS refModelCode, " +
            "t1.ref_model_field_name AS refModelFieldName, " +
            "t1.ref_model_display_field_names AS refModelDisplayFieldNames, " +
            "t1.ref_count AS refCount, " +
            "t1.dynamic_config AS dynamicConfig, " +
            "t1.data_range_config AS dataRangeConfig, " +
            "t1.extend_json AS extendJson, " +
            "t1.sort AS sort " +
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

        this.out.modelFieldList = modelFieldList;

        /**
         * (新版模型)获取数据表模型表字段信息
         */
        const newModelColumns: Array<ModelColumn_7_0> = await this.ds.query(
            "select \n" +
            "\tid, \n" +
            "\tmodel_id as modelId, \n" +
            "\tfield_name as fieldName, \n" +
            "\tcolumn_name as name, \n" +
            "\tdisplay_name as displayName, \n" +
            "\tfield_type as dataDomainId, \n" +
            "\tnullable as nullable, \n" +
            "\tCASE biz_type WHEN 'AUDIT_ORG_BY' THEN 'ORG_BY' WHEN 'AUDIT_OWNED_BY' THEN 'OWNED_BY' ELSE biz_type END as bizType, \n" +
            "\tis_primary_key as isPrimaryKey, \n" +
            "\tis_sys as isSysColumn, \n" +
            "\tsort \n" +
            "from t2_model_field \n" +
            "WHERE work_id = ?  \n" +
            "\tAND project_id = ? \n" +
            "\tAND is_deleted = '0' \n" +
            "\tAND model_id is not null \n" +
            "ORDER BY sort;",
            [
                workId,
                projectId
            ]
        );

        // 拓展注解对象特殊处理
        if (newModelColumns != null && newModelColumns.length > 0) {
            newModelColumns.forEach(column => {
                const extendJson = new ExtendJson_7_0();
                if (column.extendJson != null && column.extendJson != undefined) {
                    if (column.extendJson.fill != undefined) {
                        extendJson.fill = column.extendJson.fill;
                    }
                    const extendJsonAnnotation70 = new ExtendJsonAnnotation_7_0();
                    if (column.extendJson.annotation != null && column.extendJson.annotation != undefined) {
                        extendJsonAnnotation70.name = column.extendJson.annotation.name;
                        extendJsonAnnotation70.type = column.extendJson.annotation.type;
                    }
                    // 加密信息赋值
                    const extendJsonEncryptionConf70 = new ExtendJsonEncryptionConf_7_0();
                    if (column.extendJson.encryptionConf != null && column.extendJson.encryptionConf != undefined) {
                        extendJsonEncryptionConf70.value = column.extendJson.encryptionConf.value;
                        extendJsonEncryptionConf70.type = column.extendJson.encryptionConf.type;
                        extendJsonEncryptionConf70.showType = column.extendJson.encryptionConf.showType;
                    }
                    extendJson.encryptionConf = extendJsonEncryptionConf70;
                    extendJson.annotation = extendJsonAnnotation70;
                }
                column.extendJson = extendJson;
            })
        }

        this.out.newModelColumns = newModelColumns;

        /**
         * 获取索引信息
         */
        const modelIndexList: Array<ModelIndex_V2> = await this.ds.query(
            "SELECT " +
            "t1.id AS id, " +
            "t1.name AS name, " +
            "t1.model_id AS modelId, " +
            "t1.is_unique AS isUnique, " +
            "t1.model_index_fields AS columns " +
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
        const requiredRuleList: Array<Required_Rule_V2> = await this.ds.query(
            "SELECT " +
            "t1.id AS id, " +
            "t1.ref_model_ids AS refModelIds, " +
            "t1.ref_model_codes AS refModelCodes, " +
            "t1.ref_model_field_ids AS refModelFieldIds, " +
            "t1.ref_model_field_names AS refModelFieldNames, " +
            "t1.logic_operator AS logicOperator, " +
            "t1.condition_expression AS conditionExpression, " +
            "t1.action_expression AS actionExpression " +
            "FROM t2_model_required_rule t1 " +
            "WHERE " +
            "work_id = ? " +
            "AND project_id = ? " +
            "AND is_deleted = '0'",
            [
                workId,
                projectId
            ]
        );

        this.out.requiredRuleList = requiredRuleList;

        /**
         * 模型计算规则校验信息
         */
        const computeRuleList: Array<Compute_Rule_V2> = await this.ds.query(
            "SELECT " +
            "t1.id AS id, " +
            "t1.ref_model_id AS refModelId, " +
            "t1.ref_model_code AS refModelCode, " +
            "t1.ref_model_field_id AS refModelFieldId, " +
            "t1.ref_model_field_name AS refModelFieldName, " +
            "t1.formula AS formula, " +
            "t1.formula_show AS formulaShow, " +
            "t1.extend_json AS extendJson " +
            "FROM t2_model_compute_rule t1 " +
            "WHERE " +
            "work_id = ? " +
            "AND project_id = ? " +
            "AND is_deleted = '0'",
            [
                workId,
                projectId
            ]
        );
        this.out.computeRuleList = computeRuleList;

        const submitRuleList: Array<Submit_Rule_V2> = await this.ds.query(
            "SELECT " +
            "t1.id AS id, " +
            "t1.ref_model_id AS refModelId, " +
            "t1.ref_model_code AS refModelCode, " +
            "t1.ref_model_field_id AS refModelFieldId, " +
            "t1.ref_model_field_name AS refModelFieldName, " +
            // "t1.verity_type AS verityType, " +
            // "t1.verity_error_tip AS verityErrorTip, " +
            // "t1.script_content AS scriptContent, " +
            // "t1.rule_type AS ruleType, " +
            "t1.rule_json AS ruleJson, " +
            // "t1.max_value_type AS maxValueType, " +
            // "t1.max_value AS maxValue, " +
            // "t1.min_value_type AS minValueType, " +
            // "t1.min_value AS minValue, " +
            "t1.extend_json AS extendJson " +
            "FROM t2_model_submit_check_rule t1 " +
            "WHERE " +
            "work_id = ? " +
            "AND project_id = ? " +
            "AND is_deleted = '0'",
            [
                workId,
                projectId
            ]
        );
        this.out.submitRuleList = submitRuleList;

        /**
         * 模型序列号规则信息
         */
        const sequenceRuleList: Array<Sequence_Rule_V2> = await this.ds.query(
            "SELECT " +
            "t1.id AS id, " +
            "t1.model_id AS modelId, " +
            "t1.field_id AS fieldId, " +
            "t1.rule_type AS ruleType, " +
            "t1.simple_rule AS simpleRule, " +
            "t1.sequence_rule AS sequenceRule, " +
            "t1.rule_demo AS ruleDemo, " +
            "t1.description AS description, " +
            "t1.status AS status, " +
            "t1.extend_json AS extendJson " +
            "FROM t2_model_sequence_rule t1 " +
            "WHERE " +
            "work_id = ? " +
            "AND project_id = ? " +
            "and sequence_rule is not null and sequence_rule != '' ",
            [
                workId,
                projectId
            ]
        );
        this.out.sequenceRuleList = sequenceRuleList;

        /**
         * 数据加密信息
         */
        const count: number = await this.ds.query(
            "select count(*) total from t_key_configuration where project_id = ?",
            [
                projectId
            ]
        );

        this.out.numberOfEncry = count;
    }
}
