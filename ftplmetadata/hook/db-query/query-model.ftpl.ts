import {
    Conditions_7_0,
    ExtendJson_7_0,
    ExtendJsonAnnotation_7_0,
    ExtendJsonEncryptionConf_7_0,
    ExtendJsonMapperAnnotation_7_0,
    Model_7_0,
    ModelColumn_7_0,
    ModelIndex_7_0,
    ModelSysColumn_7_0,
    RequiredContents_7_0,
    RequiredRule_7_0,
    RequiredRuleStr_7_0
} from "../entity/7.0/model-7.0";
import {BasicConfig_7_0} from "../entity/7.0/project-7.0";
import {DatabaseMetadataHandler} from "../../handler.interface";

export function register() {
    return new QueryModelFtpl();
}

export class QueryModelFtpl extends DatabaseMetadataHandler {


    in: {
        projectId: string,
        workId: string,
        basicConfigs: BasicConfig_7_0[],
    }

    out = {
        models: undefined,
        modelColumns: undefined,
        modelIndexs: undefined,
        requiredRules: undefined,
        numberOfEncry: undefined,
        modelSysColumns: undefined,

    };

    init(MD: any) {
        this.in = {
            projectId: MD.projectId as string,
            workId: MD.project[0].workId as string,
            basicConfigs: MD.basicConfigs as BasicConfig_7_0[],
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

        const basicConfigs: BasicConfig_7_0[] = this.in.basicConfigs;
        const basicConfigMap: Map<string, string> = new Map();
        for (const basicConfig of basicConfigs) {
            basicConfigMap.set(basicConfig.k, basicConfig.v);
        }

        const databaseType = basicConfigMap.get("databaseType") ? basicConfigMap.get("databaseType").toLowerCase() : 'mysql';

        /**
         * 获取数据表模型元数据
         */
        const models: Array<Model_7_0> = await this.ds.query(
            "SELECT " +
            "t1.id, " +
            "t1.type, " +
            "t1.code, " +
            "t1.name, " +
            "t1.display_name AS displayName, " +
            "t1.description AS description, " +
            "t1.tree_names AS treeNames, " +
            "t1.extend_json AS extendJson, " +
            "t2.enable_workflow AS enableWorkflow, " +
            "t2.workflow_code AS workflowCode, " +
            "t2.workflow_name AS workflowName, " +
            "t2.enable_tenant AS enableTenant, " +
            "t2.tenant_column AS tenantColumn, " +
            "t2.enable_logic_delete AS enableLogicDelete, " +
            "t2.enable_optimistic_lock AS enableOptimisticLock, " +
            "t2.inherit_class AS inheritClass, " +
            "t2.implement_interface AS implementInterface, " +
            "t2.implement_content AS implementContent, " +
            "t2.logic_delete_column AS logicDeleteColumn, " +
            "t2.fuzzy_match_config AS fuzzyMatchConfig " +
            "FROM t_model t1 " +
            "LEFT JOIN t_model_config t2 " +
            "ON t1.id = t2.model_id " +
            "WHERE t1.work_id = ? " +
            "AND t1.project_id = ? " +
            "AND t1.is_deleted = '0' " +
            "AND t1.type = 'MODEL';",
            [
                workId,
                projectId
            ]
        );

        if (models != null && models.length > 0) {
            models.forEach(model => {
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

        this.out.models = models;


        const modelSysColumns: Array<ModelSysColumn_7_0> = await this.ds.query(
            "SELECT id,\n" +
            "       data_domain_id   AS dataDomainId,\n" +
            "       name,\n" +
            "       display_name     AS displayName,\n" +
            "       field_name       AS fieldName,\n" +
            "       biz_type         AS bizType,\n" +
            "       is_primary_key   AS isPrimaryKey,\n" +
            "       datatype,\n" +
            "       length,\n" +
            "       number_precision AS numberPrecision,\n" +
            "       dict_code        AS dictCode\n" +
            "FROM t_model_sys_column\n" +
            "WHERE work_id = ?\n" +
            "  AND project_id = ?\n" +
            "  AND is_deleted = '0'\n" +
            "ORDER BY sort;", [
                workId,
                projectId
            ]
        );

        this.out.modelSysColumns = modelSysColumns;


        /**
         * 获取数据表模型表字段信息
         */
        const modelColumns: Array<ModelColumn_7_0> = await this.ds.query(
            "SELECT t0.name,\n" +
            "       t0.id,\n" +
            "       t0.display_name                                                                                                AS displayName,\n" +
            "       t0.field_name                                                                                                  AS fieldName,\n" +
            "       t0.model_id                                                                                                    As modelId,\n" +
            "       t0.data_domain_id                                                                                              AS dataDomainId,\n" +
            "       t0.is_primary_key                                                                                              AS isPrimaryKey,\n" +
            "       t0.primary_key_policy                                                                                          AS primaryKeyPolicy,\n" +
            "       t0.ui_suggest                                                                                                  AS uiSuggest,\n" +
            "       IF(t0.data_domain_id = 'REF' || t0.data_domain_id = 'MASTER_SLAVE', tmp2.length,\n" +
            "          t0.length)                                                                                                  AS length,\n" +
            "       IF(t0.data_domain_id = 'REF' || t0.data_domain_id = 'MASTER_SLAVE', tmp2.number_precision,\n" +
            "          t0.number_precision)                                                                                        AS numberPrecision,\n" +
            "       IF(t0.data_domain_id = 'SEQ', tmp3.sequence_rule, '')                                                          AS sequenceRule,\n" +
            "       IF(t0.data_domain_id = 'SEQ', tmp3.status, '0')                                                                AS sequenceRuleStatus,\n" +
            "       t0.nullable                                                                                                    AS nullable,\n" +
            "       t0.default_value                                                                                               AS defaultValue,\n" +
            "       t0.dict_code                                                                                                   AS dictCode,\n" +
            "       t0.ref_model_id                                                                                                AS refModelId,\n" +
            "       t0.ref_model_column_id                                                                                         AS refModelColumnId,\n" +
            "       t0.ref_model_display_ids                                                                                         AS refModelDisplayIds,\n" +
            "       t0.is_sys_column                                                                                               AS isSysColumn,\n" +
            "       t0.sort                                                                                                        AS sort,\n" +
            "       t0.biz_type                                                                                                    AS bizType,\n" +
            "       t0.column_config                                                                                               AS columnConfig,\n" +
            "       t0.dataType                                                                                                    AS dataType,\n" +
            "       t0.extend_json                                                                                                 AS extendJson,\n" +
            "       IF(t0.data_domain_id = 'REF' || t0.data_domain_id = 'MASTER_SLAVE', tmp2.code_field_type,\n" +
            "          tmp.code_field_type)                                                                                        AS 'codeFieldType',\n" +
            "       IF(t0.data_domain_id = 'REF' AND t0.ref_model_column_id = tmp2.id AND t0.ref_model_id = tmp2.model_id AND t0.ref_model_id = t0.model_id, '1',\n" +
            "          '0')                                                                                                        AS 'enableTreeList'\n" +
            "FROM t_model_column t0\n" +
            "         LEFT JOIN (SELECT t1.id AS 'data_domain_id', t3.code_field_type, t4.db_datatype\n" +
            "                    FROM t_data_domain t1\n" +
            "                             LEFT JOIN t_domain_datatype t2 ON t1.datatype_id = t2.code\n" +
            "                             LEFT JOIN t_domain_code_fieldtype_ref t3 ON t1.datatype_id = t3.datatype_id\n" +
            "                             LEFT JOIN t_db_datatype_ref t4 on t1.datatype_id = t4.datatype_id and t4.db_id = '" + `${databaseType}` + "') tmp\n" +
            "                   ON t0.data_domain_id = tmp.data_domain_id\n" +
            "         LEFT JOIN (SELECT t5.model_id, t5.id, t5.length, t5.number_precision, tmp.db_datatype, tmp.code_field_type\n" +
            "                    FROM t_model_column t5\n" +
            "                             LEFT JOIN (SELECT t1.id AS 'data_domain_id', t3.code_field_type, t4.db_datatype\n" +
            "                                        FROM t_data_domain t1\n" +
            "                                                 LEFT JOIN t_domain_datatype t2 ON t1.datatype_id = t2.code\n" +
            "                                                 LEFT JOIN t_domain_code_fieldtype_ref t3 ON t1.datatype_id = t3.datatype_id\n" +
            "                                                 LEFT JOIN t_db_datatype_ref t4 ON t1.datatype_id = t4.datatype_id and t4.db_id = '" + `${databaseType}` + "') tmp\n" +
            "                                       ON t5.data_domain_id = tmp.data_domain_id) tmp2\n" +
            "                   ON t0.ref_model_column_id = tmp2.id and t0.ref_model_id = tmp2.model_id\n" +
            "         LEFT JOIN (SELECT t1.column_id, t1.sequence_rule, t1.status FROM t_domain_sequence_rule t1) tmp3\n" +
            "                   ON t0.id = tmp3.column_id\n" +
            "WHERE t0.work_id = ?\n" +
            "  AND t0.project_id = ?\n" +
            "  AND t0.is_deleted = '0'\n" +
            "ORDER BY t0.sort;",
            [
                workId,
                projectId
            ]
        );

        // 拓展注解对象特殊处理
        if (modelColumns != null && modelColumns.length > 0) {
            modelColumns.forEach(column => {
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

        this.out.modelColumns = modelColumns;


        /**
         * 获取索引信息
         */
        const modelIndexs: Array<ModelIndex_7_0> = await this.ds.query(
            "SELECT " +
            "t2.name AS indexName, " +
            "t2.model_id AS modelId, " +
            "t2.index_type AS indexType, " +
            "t1.name AS columnName, " +
            "t1.direction AS direction " +
            "FROM t_model_index_column t1 " +
            "LEFT JOIN t_model_index_config t2 ON t1.model_index_config_id = t2.id " +
            "WHERE " +
            "t1.work_id = ? " +
            "AND t1.project_id = ? " +
            "AND t1.is_deleted = '0' " +
            "AND t2.is_deleted = '0';",
            [
                workId,
                projectId
            ]
        );

        this.out.modelIndexs = modelIndexs;


        /**
         * 模型必填规则校验信息
         */
        const requiredRules: Array<RequiredRule_7_0> = await this.ds.query(
            "SELECT " +
            "logical_operator AS logicalOperator, " +
            "condition_json AS conditionJson, " +
            "required_json AS requiredJson, " +
            "condition_model_ids AS conditionModelIds, " +
            "required_model_ids AS requiredModelIds " +
            "FROM t_form_rule_required " +
            "WHERE " +
            "work_id = ? " +
            "AND project_id = ? " +
            "AND is_deleted = '0'",
            [
                workId,
                projectId
            ]
        );

        // 需要对模型必填规则做特殊处理
        if (requiredRules.length > 0 && requiredRules != null) {
            requiredRules.forEach(requiredRule => {
                const requiredRuleStr = new RequiredRuleStr_7_0();

                requiredRuleStr.operator = requiredRule.logicalOperator;
                const requiredContentList: Array<RequiredContents_7_0> = new Array<RequiredContents_7_0>();
                if (requiredRule.requiredJson.length > 0 && requiredRule.requiredJson != null) {
                    const requiredContent = new RequiredContents_7_0();
                    const requiredJson = JSON.parse(requiredRule.requiredJson)[0];
                    requiredContent.errorTip = requiredJson.errorTip;
                    models.forEach(model => {
                        if (model.id == requiredJson.modelId) {
                            requiredContent.modelCode = model.code;
                        }
                    })
                    modelColumns.forEach(modelColumn => {
                        if (modelColumn.id == requiredJson.modelColumnId) {
                            requiredContent.modelColumnCode = modelColumn.fieldName;
                        }
                    })
                    requiredContentList.push(requiredContent);
                }
                requiredRuleStr.requiredContents = requiredContentList;

                const conditionList: Array<Conditions_7_0> = new Array<Conditions_7_0>();
                if (requiredRule.conditionJson.length > 0 && requiredRule.conditionJson != null) {
                    const condition = new Conditions_7_0();
                    const conditionJson = JSON.parse(requiredRule.conditionJson)[0];
                    models.forEach(model => {
                        if (model.id == conditionJson.modelId) {
                            condition.modelCode = model.code;
                        }
                    })
                    modelColumns.forEach(modelColumn => {
                        if (modelColumn.id == conditionJson.modelColumnId) {
                            condition.modelColumnCode = modelColumn.fieldName;
                        }
                    })
                    condition.type = conditionJson.type;
                    condition.value = conditionJson.value;
                    conditionList.push(condition);
                }
                requiredRuleStr.conditions = conditionList;

                requiredRule.requiredRuleStr = JSON.stringify(requiredRuleStr).replace(/"/g, '\\"');
            })
        }

        this.out.requiredRules = requiredRules;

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
