import { LogicInfo_7_0 } from "../entity/7.0/logic-7.0"
import {BasicConfig_7_0} from "../entity/7.0/project-7.0";
import {DatabaseMetadataHandler} from "../../handler.interface";

export function register() {
    return new QueryLogicInfoFtpl();
}

export class QueryLogicInfoFtpl extends DatabaseMetadataHandler {


    in : {
        projectId:  string,
        workId:  string,
        basicConfigs: BasicConfig_7_0[],
    }

    out = {
        logicInfos: undefined as Array<LogicInfo_7_0>,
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
            "t0.module_type AS moduleType, " +
            "t0.url, " +
            "t0.reference_id AS referenceId, " +
            "t0.son_model_ids AS sonModelIds, " +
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
            "t0.repeat_check_http AS repeatCheckHttp, " +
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
    }
}
