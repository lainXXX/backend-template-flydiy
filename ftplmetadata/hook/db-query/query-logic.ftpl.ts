import {
    LogicInfo_7_0,
    LogicInputParam_7_0,
    LogicOutputParam_7_0,
    LogicSystem_7_0,
    LogicSystemParam_7_0,
    LogicVariable_7_0
} from "../entity/7.0/logic-7.0"
import {BasicConfig_7_0} from "../entity/7.0/project-7.0";
import {DataDomainListVO} from "../logic-generator/interface";
import {DatabaseMetadataHandler} from "../core";

export function register() {
    return new QueryLogicFtpl();
}

export class QueryLogicFtpl extends DatabaseMetadataHandler {


    in : {
        projectId:  string,
        workId:  string,
        basicConfigs: BasicConfig_7_0[],
    }

    out = {
        logicInfos: undefined as Array<LogicInfo_7_0>,
        logicInputParams: undefined,
        logicOutputParams: undefined,
        logicVariables: undefined,
        sysFunctions: undefined,
        sysFunctionParams: undefined,
        dataDomains: undefined
    };

    init(MD: any) {
        this.in = {
            projectId: MD.projectId as string,
            workId: MD.project[0].workId as string,
            basicConfigs: MD.basicConfigs as BasicConfig_7_0[],
        }
    }


    async action() {
        await this.queryLogic()
    }
/**
 * 通过SQL语句获取逻辑相关信息
 */
 async  queryLogic(): Promise<void> {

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
     * 获取逻辑信息
     */
    const logicInfos: Array<LogicInfo_7_0> = await this.ds.query(
        "SELECT " +
        "t0.id, " +
        "t0.type, " +
        "t0.url_prefix AS urlPrefix, " +
        "t0.main_type AS mainType, " +
        "t0.sub_type AS subType, " +
        "t0.api_type AS apiType, " +
        "t0.name, " +
        "t0.code, " +
        "t0.class_name AS className, " +
        "t0.status, " +
        "t0.is_public AS isPublic, " +
        "t0.is_wrapper AS isWrapper, " +
        "t0.method_type AS methodType, " +
        "t0.url, " +
        "t0.reference_id AS referenceId, " +
        "t0.module_type AS moduleType, " +
        "t0.parent_id AS parentId, " +
        "t0.permission, " +
        "t0.service_custom_annotation_method AS serviceCustomAnnotationMethod, " +
        "t0.service_custom_annotation AS serviceCustomAnnotation, " +
        "t0.controller_custom_annotation_method AS controllerCustomAnnotationMethod, " +
        "t0.controller_custom_annotation AS controllerCustomAnnotation, " +
        "t0.enable_log AS enableLog, " +
        "t0.record_input_params AS recordInputParams, " +
        "t0.record_output_params AS recordOutputParams, " +
        "t0.log_level AS logLevel, " +
        "t0.log_description AS logDescription, " +
        "t0.enable_transaction AS enableTransaction, " +
        "t0.cron, " +
        "t0.description, " +
        "t1.metadata, " +
        "t1.source_code AS sourceCode " +
        "FROM t_logic t0 " +
        "LEFT JOIN t_logic_graphic t1 ON t0.id=t1.logic_id " +
        "WHERE " +
        "t0.work_id = ? " +
        "AND t0.project_id = ? " +
        "AND t0.is_deleted = '0' " +
        "AND t0.main_type='BACKEND' " +
        "AND t0.type='LOGIC' " +
        "AND t0.status='1'",
        [
            workId,
            projectId
        ]
    );

    this.out.logicInfos = logicInfos;

    /**
     * 获取逻辑入参信息
     */
    const logicInputParams: Array<LogicInputParam_7_0> = await this.ds.query(
        "SELECT " +
        "t0.id, " +
        "t0.logic_id AS logicId, " +
        "t0.parent_id AS parentId, " +
        "t0.name, " +
        "t0.display_name AS displayName, " +
        "t0.is_array AS isArray, " +
        "t0.request_type AS requestType, " +
        "t0.request_subtype AS requestSubType, " +
        "t0.validate_rule AS validateRule, " +
        "t0.is_not_null AS isNotNull, " +
        "t0.entity_attr_id AS entityAttrId, " +
        "t0.is_build_in AS isBuildIn, " +
        "t0.default_value AS defaultValue, " +
        "t0.search_rule AS searchRule, " +
        "t0.update_rule AS updateRule, " +
        "t0.data_domain_id AS dataDomainId, " +
        "t0.sort AS sort, " +
        "tmp.db_datatype, " +
        "tmp.code_field_type AS codeFieldType " +
        "FROM t_logic_input_param t0 " +
        "LEFT JOIN (" +
        "   SELECT " +
        "   t1.id AS 'data_domain_id', " +
        "   t3.code_field_type, " +
        "   t4.db_datatype" +
        "   FROM t_data_domain t1 " +
        "   LEFT JOIN t_domain_datatype t2 ON t1.datatype_id = t2.code " +
        "   LEFT JOIN t_domain_code_fieldtype_ref t3 ON t1.datatype_id = t3.datatype_id " +
        "   LEFT JOIN t_db_datatype_ref t4 ON t1.datatype_id = t4.datatype_id and t4.db_id = '" + `${databaseType}` + "') tmp " +
        "ON t0.data_domain_id = tmp.data_domain_id " +
        "WHERE " +
        "work_id = ? " +
        "AND project_id = ? " +
        "AND  is_deleted = '0' " +
        "ORDER BY t0.sort ASC",
        [
            workId,
            projectId
        ]
    );

    this.out.logicInputParams = logicInputParams;


    /**
     * 逻辑出参信息
     */
    const logicOutputParams: Array<LogicOutputParam_7_0> = await this.ds.query(
        "SELECT " +
        "t0.id, " +
        "t0.logic_id AS logicId, " +
        "t0.parent_id AS parentId, " +
        "t0.name, " +
        "t0.display_name AS displayName, " +
        "t0.is_array AS isArray, " +
        "t0.return_rule AS returnRule, " +
        "t0.entity_attr_id AS entityAttrId, " +
        "t0.data_domain_id AS dataDomainId, " +
        "t0.sort AS sort, " +
        "tmp.db_datatype, " +
        "tmp.code_field_type AS codeFieldType " +
        "FROM t_logic_output_param t0 " +
        "LEFT JOIN (" +
        "   SELECT " +
        "   t1.id AS 'data_domain_id', " +
        "   t3.code_field_type, " +
        "   t4.db_datatype " +
        "   FROM t_data_domain t1 " +
        "   LEFT JOIN t_domain_datatype t2 ON t1.datatype_id = t2.code " +
        "   LEFT JOIN t_domain_code_fieldtype_ref t3 ON t1.datatype_id = t3.datatype_id " +
        "   LEFT JOIN t_db_datatype_ref t4 ON t1.datatype_id = t4.datatype_id and t4.db_id = '" + `${databaseType}` + "') tmp " +
        "ON t0.data_domain_id = tmp.data_domain_id " +
        "WHERE " +
        "work_id = ? " +
        "AND project_id = ? " +
        "AND is_deleted = '0' " +
        "ORDER BY t0.sort ASC",
        [
            workId,
            projectId
        ]
    );

    this.out.logicOutputParams = logicOutputParams;

    /**
     * 逻辑变量信息
     */
    const logicVariables: Array<LogicVariable_7_0> = await this.ds.query(
        "SELECT " +
        "t0.id, " +
        "t0.work_id AS workId, " +
        "t0.project_id AS projectId, " +
        "t0.logic_id AS logicId, " +
        "t0.parent_id AS parentId, " +
        "t0.name, " +
        "t0.display_name AS displayName, " +
        "t0.is_array AS isArray, " +
        "t0.description, " +
        "t0.sort, " +
        "t0.ref_param_type AS refParamType, " +
        "t0.ref_object_type AS refObjectType, " +
        "t0.ref_object_id AS refObjectId, " +
        "t0.node_id AS nodeId, " +
        "t0.data_domain_id AS dataDomainId, " +
        "tmp.db_datatype, " +
        "tmp.code_field_type AS codeFieldType " +
        "FROM t_logic_variable t0 " +
        "LEFT JOIN (" +
        "   SELECT " +
        "   t1.id as 'data_domain_id', " +
        "   t3.code_field_type, " +
        "   t4.db_datatype " +
        "   FROM t_data_domain t1 " +
        "   LEFT JOIN t_domain_datatype t2 ON t1.datatype_id = t2.code " +
        "   LEFT JOIN t_domain_code_fieldtype_ref t3 ON t1.datatype_id = t3.datatype_id " +
        "   LEFT JOIN t_db_datatype_ref t4 ON t1.datatype_id = t4.datatype_id and t4.db_id = '" + `${databaseType}` + "') tmp " +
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

    this.out.logicVariables = logicVariables;


    /**
     * 系统逻辑信息
     */
    const sysFunctions: Array<LogicSystem_7_0> = await this.ds.query(
        "SELECT " +
        "id, " +
        "logic_type AS logicType, " +
        "type, " +
        "sub_type AS subType, " +
        "name, " +
        "display_name AS displayName, " +
        "path, " +
        "description " +
        "FROM t_logic_system " +
        "WHERE is_deleted = '0'",
        []
    );

    this.out.sysFunctions = sysFunctions;


    /**
     * 系统逻辑出入参信息
     */
    const sysFunctionParams: Array<LogicSystemParam_7_0> = await this.ds.query(
        "SELECT " +
        "t0.id, " +
        "t0.system_id AS systemId, " +
        "t0.parent_id AS parentId, " +
        "t0.name, " +
        "t0.display_name AS displayName, " +
        "t0.is_array AS isArray, " +
        "t0.description, " +
        "t0.sort, " +
        "t0.data_domain_id AS dataDomainId, " +
        "tmp.db_datatype, " +
        "tmp.code_field_type " +
        "FROM t_logic_system_param t0 " +
        "LEFT JOIN (" +
        "   SELECT " +
        "   t1.id AS 'data_domain_id', " +
        "   t3.code_field_type, " +
        "   t4.db_datatype " +
        "   FROM t_data_domain t1 " +
        "   LEFT JOIN t_domain_datatype t2 ON t1.datatype_id = t2.code " +
        "   LEFT JOIN t_domain_code_fieldtype_ref t3 ON t1.datatype_id = t3.datatype_id " +
        "   LEFT JOIN t_db_datatype_ref t4 ON t1.datatype_id = t4.datatype_id and t4.db_id = '" + `${databaseType}` + "') tmp " +
        "ON t0.data_domain_id = tmp.data_domain_id "
    );

    this.out.sysFunctionParams = sysFunctionParams;


    const dataDomains: Array<DataDomainListVO> = await this.ds.query(
        "SELECT " +
        "t0.id, " +
        "t1.code_field_type AS codeFieldType " +
        "FROM t_data_domain t0 " +
        "LEFT JOIN t_domain_code_fieldtype_ref t1 ON t0.datatype_id = t1.datatype_id " +
        "WHERE t0.is_deleted = '0'" +
        "AND ( t0.project_id = ? OR t0.is_sys = 1 )",
        [
            projectId
        ]
    );

    this.out.dataDomains = dataDomains;


}

}
