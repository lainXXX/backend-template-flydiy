import {MD, dataSource} from '@flydiy/sandbox';
import {Model_7_0, ModelColumn_7_0, ModelIndex_7_0, RequiredRule_7_0} from "../entity/7.0/model-7.0";

/**
 * 通过SQL语句获取数据表模型相关信息
 */
export async function queryModel(): Promise<void> {

    // 项目ID
    const projectId = MD.projectId;

    // 应用ID
    const workId = MD.project[0].work_id;

    /**
     * 获取数据表模型元数据
     */
    const models: Array<Model_7_0> = await dataSource.query(
        "SELECT " +
        "t1.id, " +
        "t1.type, " +
        "t1.code, " +
        "t1.name, " +
        "t1.display_name, " +
        "t1.description, " +
        "t1.tree_names, " +
        "t1.extend_json, " +
        "t2.enable_workflow, " +
        "t2.workflow_code, " +
        "t2.workflow_name, " +
        "t2.enable_tenant, " +
        "t2.tenant_column, " +
        "t2.enable_logic_delete, " +
        "t2.logic_delete_column " +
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

    MD.setValue('models', models);

    /**
     * 获取数据表模型表字段信息
     */
    const modelColumns: Array<ModelColumn_7_0> = await dataSource.query(
        "SELECT " +
        "t0.name, " +
        "t0.id, " +
        "t0.display_name, " +
        "t0.field_name, " +
        "t0.model_id, " +
        "t0.data_domain_id, " +
        "t0.is_primary_key, " +
        "t0.primary_key_policy, " +
        "t0.ui_suggest, " +
        "IF (t0.data_domain_id = 'REF' || t0.data_domain_id = 'MASTER_SLAVE', tmp2.length, t0.length) AS 'length', " +
        "IF (t0.data_domain_id = 'REF' || t0.data_domain_id = 'MASTER_SLAVE', tmp2.number_precision, t0.number_precision) AS 'number_precision', " +
        "IF (t0.data_domain_id = 'SEQ', tmp3.sequence_rule,'') AS 'sequence_rule', " +
        "IF (t0.data_domain_id = 'SEQ', tmp3.status, '0') AS 'sequence_rule_status', " +
        "t0.nullable, " +
        "t0.default_value, " +
        "t0.dict_code, " +
        "t0.ref_model_id, " +
        "t0.ref_model_column_id, " +
        "t0.is_sys_column, " +
        "t0.sort, " +
        "t0.biz_type, " +
        "t0.extend_json, " +
        "IF (t0.data_domain_id = 'REF' || t0.data_domain_id = 'MASTER_SLAVE', tmp2.db_datatype, tmp.db_datatype) AS 'db_datatype', " +
        "IF (t0.data_domain_id = 'REF' || t0.data_domain_id = 'MASTER_SLAVE', tmp2.code_field_type, tmp.code_field_type)  AS 'code_field_type', " +
        "IF (t0.ref_model_column_id = tmp2.id AND t0.ref_model_id = tmp2.model_id AND t0.ref_model_id = t0.model_id ,'1','0') AS 'enableTreeList' " +
        "FROM t_model_column t0 " +
        "LEFT JOIN (" +
        "   SELECT " +
        "   t1.code AS 'data_domain_id', " +
        "   t3.code_field_type, " +
        "   t4.db_datatype " +
        "   FROM t_data_domain t1 " +
        "   LEFT JOIN t_domain_datatype t2 ON t1.datatype_id = t2.code " +
        "   LEFT JOIN t_domain_code_fieldtype_ref t3 ON t1.datatype_id = t3.datatype_id " +
        "   LEFT JOIN t_db_datatype_ref t4 on t1.datatype_id = t4.datatype_id) tmp ON t0.data_domain_id = tmp.data_domain_id " +
        "   LEFT JOIN (" +
        "       SELECT " +
        "       t5.model_id, " +
        "       t5.id, t5.length, " +
        "       t5.number_precision, " +
        "       tmp.db_datatype, " +
        "       tmp.code_field_type " +
        "       FROM t_model_column t5 " +
        "       LEFT JOIN (" +
        "           SELECT " +
        "           t1.code AS 'data_domain_id', " +
        "           t3.code_field_type, " +
        "           t4.db_datatype " +
        "           FROM t_data_domain t1 " +
        "           LEFT JOIN t_domain_datatype t2 ON t1.datatype_id = t2.code " +
        "           LEFT JOIN t_domain_code_fieldtype_ref t3 ON t1.datatype_id = t3.datatype_id " +
        "           LEFT JOIN t_db_datatype_ref t4 ON t1.datatype_id = t4.datatype_id) tmp " +
        "       ON t5.data_domain_id = tmp.data_domain_id) tmp2 " +
        "   ON t0.ref_model_column_id = tmp2.id and t0.ref_model_id = tmp2.model_id " +
        "LEFT JOIN (" +
        "   SELECT " +
        "   t1.column_id, " +
        "   t1.sequence_rule, " +
        "   t1.status " +
        "   FROM t_domain_sequence_rule t1) tmp3 " +
        "ON t0.id = tmp3.column_id " +
        "WHERE " +
        "t0.work_id = ? " +
        "AND t0.project_id = ? " +
        "AND t0.is_deleted = '0' " +
        "ORDER BY " +
        "t0.sort;",
        [
            workId,
            projectId
        ]
    );

    MD.setValue("modelColumns", modelColumns);

    /**
     * 获取索引信息
     */
    const modelIndexs: Array<ModelIndex_7_0> = await dataSource.query(
        "SELECT " +
        "t2.name AS index_name, " +
        "t2.model_id, " +
        "t2.index_type, " +
        "t1.name AS column_name, " +
        "t1.direction " +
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

    MD.setValue("modelIndexs", modelIndexs);

    /**
     * 模型必填规则校验信息
     */
    const requiredRules: Array<RequiredRule_7_0> = await dataSource.query(
        "SELECT " +
        "logical_operator, " +
        "condition_json, " +
        "required_json, " +
        "condition_model_ids, " +
        "required_model_ids " +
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

    MD.setValue("requiredRules", requiredRules);
}