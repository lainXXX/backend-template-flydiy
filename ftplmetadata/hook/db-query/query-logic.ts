import {MD, dataSource} from "@flydiy/sandbox";
import {
    LogicInfo_7_0,
    LogicInputParam_7_0,
    LogicOutputParam_7_0,
    LogicVariable_7_0,
    LogicSystem_7_0,
    LogicSystemParam_7_0
} from "../entity/7.0/logic-7.0"
/**
 * 通过SQL语句获取逻辑相关信息
 */
export async function queryLogic(): Promise<void> {

    // 项目ID
    const projectId = MD.projectId;

    // 应用ID
    const workId = MD.project[0].work_id;

    /**
     * 获取逻辑信息
     */
    const logicInfos = await dataSource.query(
        "SELECT " +
        "t0.id, " +
        "t0.type, " +
        "t0.main_type, " +
        "t0.sub_type, " +
        "t0.api_type, " +
        "t0.name, " +
        "t0.code, " +
        "t0.class_name, " +
        "t0.status, " +
        "t0.is_public, " +
        "t0.is_wrapper, " +
        "t0.method_type, " +
        "t0.url, " +
        "t0.reference_id, " +
        "t0.module_type, " +
        "t0.parent_id, " +
        "t1.metadata, " +
        "t1.source_code " +
        "FROM t_logic t0 " +
        "LEFT JOIN t_logic_graphic t1 ON t0.id=t1.logic_id " +
        "WHERE " +
        "t0.work_id = ? " +
        "AND t0.project_id = ? " +
        "AND t0.is_deleted = '0' " +
        "AND type='LOGIC' " +
        "AND t0.status='1'",
        [
            workId,
            projectId
        ]
    );

    MD.setValue("logicInfos", logicInfos);

    /**
     * 获取逻辑入参信息
     */
    const logicInputParams = dataSource.query(
        "SELECT " +
        "t0.id, " +
        "t0.logic_id, " +
        "t0.parent_id, " +
        "t0.name, " +
        "t0.display_name, " +
        "t0.is_array, " +
        "t0.request_type, " +
        "t0.request_subtype, " +
        "t0.validate_rule, " +
        "t0.is_not_null, " +
        "t0.entity_attr_id, " +
        "t0.is_build_in, " +
        "t0.default_value, " +
        "t0.search_rule, " +
        "t0.update_rule, " +
        "t0.data_domain_id, " +
        "tmp.db_datatype, " +
        "tmp.code_field_type " +
        "FROM t_logic_input_param t0 " +
        "LEFT JOIN (" +
        "   SELECT " +
        "   t1.code AS 'data_domain_id', " +
        "   t3.code_field_type, " +
        "   t4.db_datatype" +
        "   FROM t_data_domain t1 " +
        "   LEFT JOIN t_domain_datatype t2 ON t1.datatype_id = t2.code " +
        "   LEFT JOIN t_domain_code_fieldtype_ref t3 ON t1.datatype_id = t3.datatype_id " +
        "   LEFT JOIN t_db_datatype_ref t4 ON t1.datatype_id = t4.datatype_id) tmp " +
        "ON t0.data_domain_id = tmp.data_domain_id " +
        "WHERE " +
        "work_id = ? " +
        "AND project_id = ? " +
        "AND  is_deleted = '0'",
        [
            workId,
            projectId
        ]
    );

    MD.setValue("logicInputParams", logicInputParams);

    /**
     * 逻辑出参信息
     */
    const logicOutputParams = dataSource.query(
        "SELECT " +
        "t0.id, " +
        "t0.logic_id, " +
        "t0.parent_id, " +
        "t0.name, " +
        "t0.display_name, " +
        "t0.is_array, " +
        "t0.return_rule, " +
        "t0.entity_attr_id, " +
        "t0.data_domain_id, " +
        "tmp.db_datatype, " +
        "tmp.code_field_type " +
        "FROM t_logic_output_param t0 " +
        "LEFT JOIN (" +
        "   SELECT " +
        "   t1.code AS 'data_domain_id', " +
        "   t3.code_field_type, " +
        "   t4.db_datatype " +
        "   FROM t_data_domain t1 " +
        "   LEFT JOIN t_domain_datatype t2 ON t1.datatype_id = t2.code " +
        "   LEFT JOIN t_domain_code_fieldtype_ref t3 ON t1.datatype_id = t3.datatype_id " +
        "   LEFT JOIN t_db_datatype_ref t4 ON t1.datatype_id = t4.datatype_id) tmp " +
        "ON t0.data_domain_id = tmp.data_domain_id " +
        "WHERE " +
        "work_id = ? " +
        "AND project_id = ? " +
        "AND is_deleted = '0'",
        [
            workId,
            projectId
        ]
    );

    MD.setValue("logicOutputParams", logicOutputParams);

    /**
     * 逻辑变量信息
     */
    const logicVariables = dataSource.query(
        "SELECT " +
        "t0.id, " +
        "t0.logic_id, " +
        "t0.parent_id, " +
        "t0.name, " +
        "t0.display_name, " +
        "t0.is_array, " +
        "t0.description, " +
        "t0.sort, " +
        "t0.ref_param_type, " +
        "t0.ref_object_type, " +
        "t0.ref_object_id, " +
        "t0.node_id, " +
        "t0.data_domain_id, " +
        "tmp.db_datatype, " +
        "tmp.code_field_type " +
        "FROM t_logic_variable t0 " +
        "LEFT JOIN (" +
        "   SELECT " +
        "   t1.code as 'data_domain_id', " +
        "   t3.code_field_type, " +
        "   t4.db_datatype " +
        "   FROM t_data_domain t1 " +
        "   LEFT JOIN t_domain_datatype t2 ON t1.datatype_id = t2.code " +
        "   LEFT JOIN t_domain_code_fieldtype_ref t3 ON t1.datatype_id = t3.datatype_id " +
        "   LEFT JOIN t_db_datatype_ref t4 ON t1.datatype_id = t4.datatype_id) tmp " +
        "ON t0.data_domain_id = tmp.data_domain_id " +
        "WHERE " +
        "work_id = ? " +
        "AND project_id = ? " +
        "AND  is_deleted = '0'",
        [
            workId,
            projectId
        ]
    );

    MD.setValue("logicVariables", logicVariables);

    /**
     * 系统逻辑信息
     */
    const sysFunctions = dataSource.query(
        "SELECT " +
        "id, " +
        "logic_type, " +
        "type, " +
        "sub_type, " +
        "name, " +
        "display_name, " +
        "path, " +
        "description " +
        "FROM t_logic_system " +
        "WHERE is_deleted = '0'",
        []
    );

    MD.setValue("sysFunctions", sysFunctions);

    /**
     * 系统逻辑出入参信息
     */
    const sysFunctionParams = dataSource.query(
        "SELECT " +
        "t0.id, " +
        "t0.system_id, " +
        "t0.parent_id, " +
        "t0.name, " +
        "t0.display_name, " +
        "t0.is_array, " +
        "t0.description, " +
        "t0.sort, " +
        "t0.data_domain_id, " +
        "tmp.db_datatype, " +
        "tmp.code_field_type " +
        "FROM t_logic_system_param t0 " +
        "LEFT JOIN (" +
        "   SELECT " +
        "   t1.code AS 'data_domain_id', " +
        "   t3.code_field_type, " +
        "   t4.db_datatype " +
        "   FROM t_data_domain t1 " +
        "   LEFT JOIN t_domain_datatype t2 ON t1.datatype_id = t2.code " +
        "   LEFT JOIN t_domain_code_fieldtype_ref t3 ON t1.datatype_id = t3.datatype_id " +
        "   LEFT JOIN t_db_datatype_ref t4 ON t1.datatype_id = t4.datatype_id) tmp " +
        "ON t0.data_domain_id = tmp.data_domain_id "
    );

    MD.setValue("sysFunctionParams", sysFunctionParams);

}