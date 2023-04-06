import {MD, dataSource} from "@flydiy/sandbox";
import {SqlInfo_7_0, SqlParam_7_0} from "../entity/7.0/sql-7.0";

/**
 * 通过SQL语句获取SQL组件相关信息
 */
export async function querySql(): Promise<void> {

    // 项目ID
    const projectId = MD.projectId;

    // 应用ID
    const workId = MD.project[0].work_id;

    /**
     * SQL组件信息
     */
    const sqlInfos: Array<SqlInfo_7_0> = await dataSource.query(
        "SELECT " +
        "lsql.id, " +
        "lsql.logic_id, " +
        "lsql.name, " +
        "lsql.api_type, " +
        "lsql.sql_type, " +
        "lsql.sql_statement, " +
        "lsql.sql_parse_statement, " +
        "logic.class_name " +
        "FROM t_logic_graphic_sql lsql " +
        "JOIN t_logic logic ON lsql.logic_id = logic.id " +
        "WHERE " +
        "lsql.work_id = ? " +
        "AND lsql.project_id = ? " +
        "AND lsql.is_deleted = '0' " +
        "AND lsql.is_use='1' " +
        "AND logic.is_deleted = '0'",
        [
            workId,
            projectId
        ]
    );

    MD.setValue("sqlInfos", sqlInfos);

    /**
     * SQL组件出入参信息
     */
    const sqlParams: Array<SqlParam_7_0> = await dataSource.query(
        "SELECT " +
        "t0.id, " +
        "t0.parent_id, " +
        "t0.sql_id,type, " +
        "t0.name, " +
        "t0.display_name, " +
        "t0.is_array, " +
        "t0.data_domain_id, " +
        "t0.is_deleted, " +
        "tmp.db_datatype, " +
        "tmp.code_field_type " +
        "FROM t_logic_graphic_sql_param t0 " +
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
        "t0.is_deleted = '0' " +
        "AND t0.sql_id in (" +
        "   SELECT " +
        "   id " +
        "   FROM t_logic_graphic_sql t5 " +
        "   WHERE " +
        "   t5.work_id = ? " +
        "   AND t5.project_id = ? " +
        "   AND t5.is_deleted = '0')",
        [
            workId,
            projectId
        ]
    );

    MD.setValue("sqlParams", sqlParams);
}