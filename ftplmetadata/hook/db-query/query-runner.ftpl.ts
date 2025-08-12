import {Menu_7_0, MenuApi_7_0} from "../entity/7.0/menu-7.0";
import {
    Api_7_0,
    App_7_0,
    ComputeRule_7_0,
    DictData_7_0,
    DictType_7_0,
    FrontAndServiceRef,
    FrontApp_7_0,
    I18n,
    RunnerApp_7_0,
    RunnerProjectInfo_7_0,
    SequenceRule_7_0,
    ServiceApp_7_0,
    SubmitRule_7_0
} from "../entity/7.0/runner-7.0";
import {DatabaseMetadataHandler} from "../../handler.interface";

export function register() {
    return new QueryRunnerFtpl();
}

export class QueryRunnerFtpl extends DatabaseMetadataHandler {


    in: {
        projectId: string,
        // 应用ID
        workId: string,
        // 应用信息
        work,
    }

    out = {
        dictTypes: undefined,
        dictDatas: undefined,
        computeRules: undefined,
        submitRules: undefined,
        sequenceRules: undefined,
        i18n: undefined,
        menus: undefined,
        menuApis: undefined,
        menuApiRef: undefined,
        runnerApp: undefined,
        logicApis: undefined

    };

    init(MD: any) {
        this.in = {
            projectId: MD.projectId as string,
            // 应用ID
            workId: MD.project[0].workId as string,
            // 应用信息
            work: MD.work[0],
        }
    }


    async action() {
        await this.queryRunner()
    }

    /**
     * 获取运行态元数据相关信息
     */
    async queryRunner(): Promise<void> {

        // 项目ID
        const projectId = this.in.projectId;
        // 应用ID
        const workId = this.in.workId;
        // 应用信息
        const work = this.in.work;

        /**
         * 获取字典类型信息
         */
        const dictTypes: Array<DictType_7_0> = await this.ds.query(
            "SELECT " +
            "id, " +
            "work_id AS workId, " +
            "type, " +
            "code, " +
            "name, " +
            "description, " +
            "data_type AS dataType, " +
            "parent_id AS parentId, " +
            "is_sys AS isSys " +
            "FROM " +
            "t_dict_type " +
            "WHERE " +
            "work_id = ? " +
            "AND is_deleted = '0'",
            [
                workId
            ]
        );

        this.out.dictTypes = dictTypes;

        /**
         * 获取字典数据信息
         */
        const dictDatas: Array<DictData_7_0> = await this.ds.query(
            "SELECT " +
            "id, " +
            "work_id AS workId," +
            "dict_type_id AS dictTypeId, " +
            "code, " +
            "name, " +
            "description, " +
            "parent_id AS parentId, " +
            "tree_sort AS treeSort, " +
            "is_sys AS isSys " +
            "FROM " +
            "t_dict_data " +
            "WHERE " +
            "work_id = ? " +
            "AND is_deleted = '0'"+
            "ORDER BY last_modified_date;",
            [
                workId
            ]
        );

        // /**
        //  * 处理字典数据的顺序
        //  */
        // if (dictDatas != null && dictDatas.length > 0) {
        //     let sort = 1;
        //     dictDatas.forEach((dictData: DictData_7_0) => {
        //         dictData.treeSort = `${sort++}`;
        //     })
        // }

        this.out.dictDatas = dictDatas;


        /**
         * 获取模型计算规则校验信息
         */
        const computeRules: Array<ComputeRule_7_0> = await this.ds.query(
            "SELECT " +
            "id, " +
            "work_id AS workId," +
            "project_id AS projectId," +
            "model_id AS modelId, " +
            "model_column_id AS modelColumnId, " +
            "formula, " +
            "formula_translate AS formulaTranslate " +
            "FROM " +
            "t_form_rule_compute " +
            "WHERE " +
            "work_id = ? " +
            "AND project_id = ? " +
            "AND is_deleted = '0'",
            [
                workId,
                projectId
            ]
        );

        this.out.computeRules = computeRules;


        /**
         * 获取模型提交校验规则校验信息
         */
        const submitRules: Array<SubmitRule_7_0> = await this.ds.query(
            "SELECT " +
            "id, " +
            "work_id AS workId," +
            "project_id AS projectId," +
            "model_id AS modelId, " +
            "model_column_id AS modelColumnId, " +
            "verity_type AS verityType, " +
            "verity_error_tip AS verityErrorTip, " +
            "script_content AS scriptContent, " +
            "rule_type AS ruleType, " +
            "rule_json AS ruleJson, " +
            "max_value_type AS maxValueType, " +
            "max_value AS 'maxValue', " +
            "min_value_type AS minValueType, " +
            "min_value AS minValue " +
            "FROM " +
            "t_form_rule_submit " +
            "WHERE " +
            "work_id = ? " +
            "AND project_id = ? " +
            "AND is_deleted = '0'",
            [
                workId,
                projectId
            ]
        );

        this.out.submitRules = submitRules;


        /**
         * 获取模型序列号规则信息
         */
        const sequenceRules: Array<SequenceRule_7_0> = await this.ds.query(
            "SELECT " +
            "id, " +
            "work_id AS workId," +
            "project_id AS projectId," +
            "model_id AS modelId, " +
            "column_id AS columnId, " +
            "sequence_rule AS sequenceRule, " +
            "rule_demo ruleDemo, " +
            "status, " +
            "description " +
            "FROM " +
            "t_domain_sequence_rule " +
            "WHERE " +
            "work_id = ? " +
            "AND project_id = ? ",
            [
                workId,
                projectId
            ]
        );

        this.out.sequenceRules = sequenceRules;


        /**
         * 获取菜单信息
         */


        // MD.setValue('', );

        /**
         * 获取国际化（多语言信息）
         */
        const i18n: Array<I18n> = await this.ds.query(
            "SELECT " +
            "t1.id, " +
            "t1.type, " +
            "t1.lang, " +
            "t1.sort, " +
            "t1.lang_name AS langName, " +
            "t1.is_default AS isDefault, " +
            "t1.transl_key AS translkey, " +
            "t1.transl_value AS translvalue, " +
            "t1.lang_package_code AS langPackageCode, " +
            "t1.description, " +
            "t1.remarks, " +
            "t1.work_id AS workId, " +
            "t1.project_id AS projectId, " +
            "t2.code AS projectCode " +
            "FROM t_i18n t1 " +
            "LEFT JOIN t_project t2 ON t1.project_id = t2.id " +
            "WHERE (t1.work_id = ? or t1.work_id is null) " +
            "AND t1.is_deleted = '0';",
            [
                workId
            ]
        );

        this.out.i18n = i18n;


        /**
         * 获取菜单树详情
         */
        const menus: Array<Menu_7_0> = await this.ds.query(
            "SELECT " +
            "id, " +
            "work_id AS workId," +
            "project_id AS projectId," +
            "code, " +
            "name, " +
            "icon, " +
            "description, " +
            "type, " +
            "open_way AS openWay, " +
            "target, " +
            "url, " +
            "tree_sort AS treeSort," +
            "tree_sort AS treeSort," +
            "is_show AS isShow, " +
            "is_user AS isUser, " +
            "ctrl_type AS ctrlType, " +
            "permi_code AS permiCode, " +
            "parent_id AS parentId, " +
            "parent_ids AS parentIds " +
            "FROM t_menu " +
            "WHERE work_id = ? " +
            "AND is_deleted = '0';",
            [
                workId
            ]
        );

        this.out.menus = menus;


        /**
         * 查询api详情
         */
        const menuApis: Array<MenuApi_7_0> = await this.ds.query(
            "SELECT " +
            "t1.work_id AS workId," +
            "t1.project_id AS projectId," +
            "t1.menu_id AS menuId, " +
            "t1.page_id AS pageId, " +
            "t1.page_history_api_id AS pageHistoryApiId, " +
            "t2.api, " +
            "t2.api_type AS apiType, " +
            "t2.namespace " +
            "from t_menu_api t1 " +
            "LEFT JOIN t_page_history_api t2 ON t1.page_history_api_id = t2.id " +
            "WHERE t1.work_id = ? " +
            "AND t1.is_deleted = '0';",
            [
                workId
            ]
        );
        this.out.menuApis = menuApis;

        /**
         * 查询api（逻辑）
         */
        const logicApis: Array<Api_7_0> = await this.ds.query(
            "SELECT " +
            "l.id AS id," +
            "l.work_id AS workId," +
            "l.project_id AS projectId," +
            "l.code AS code, " +
            "l.method_type AS methodType, " +
            "l.url AS url, " +
            "p.code AS serviceCode, " +
            "l.permission as permission " +
            "from t_logic l " +
            "LEFT JOIN t_project p ON l.project_id = p.id " +
            "WHERE l.work_id = ? " +
            "AND l.type = 'LOGIC' " +
            "AND l.is_deleted = '0';",
            [
                workId
            ]
        );
        this.out.logicApis = logicApis;


        /**
         * 查询菜单-api关联信息
         */
        const menuApiRef: Array<MenuApi_7_0> = await this.ds.query(
            "SELECT " +
            "t1.work_id AS workId, " +
            "t1.project_id AS projectId, " +
            "t1.code AS menuCode, " +
            "t1.name AS menuName, " +
            "t3.namespace AS serviceCode, " +
            "t3.api AS api, " +
            "t3.api_type AS apiType " +
            "FROM t_menu t1 " +
            "LEFT JOIN t_menu_api t2 ON t1.id = t2.menu_id " +
            "LEFT JOIN t_page_history_api t3 ON t2.page_history_api_id = t3.id AND t2.page_id = t3.page_id " +
            "WHERE t1.work_id = ? " +
            "AND t1.is_deleted = '0' " +
            "AND t3.is_deleted = '0';",
            [
                workId
            ]
        );
        this.out.menuApiRef = menuApiRef;


        const runnerProjectList: Array<RunnerProjectInfo_7_0> = await this.ds.query(
            "select " +
            "t1.id, " +
            "t1.code, " +
            "t1.name, " +
            "t1.type, " +
            "t1.description, " +
            "t2.id as homePage " +
            "from t_project t1 " +
            "LEFT JOIN t_page t2 on t1.id = t2.project_id and t2.is_main = '1'" +
            "where " +
            "t1.is_deleted = '0' " +
            "and t1.is_trash = '0' " +
            "and t1.work_id = ?",
            [
                workId
            ]
        );

        const runnerApp: RunnerApp_7_0 = new RunnerApp_7_0();

        const app: App_7_0 = new App_7_0();

        const apps: Array<FrontAndServiceRef> = new Array<FrontAndServiceRef>();

        let services: Array<ServiceApp_7_0> = new Array<ServiceApp_7_0>();

        let frontServices: Array<ServiceApp_7_0> = new Array<ServiceApp_7_0>();

        if (runnerProjectList != null && runnerProjectList.length > 0) {


            runnerProjectList.forEach(runnerProject => {

                if (runnerProject.id === projectId) {

                    runnerApp.currentService = runnerProject.code;
                }

                if (runnerProject.type === 'server') {
                    const service = new ServiceApp_7_0();
                    service.code = runnerProject.code;
                    service.type = runnerProject.type;
                    service.name = runnerProject.name;
                    service.description = runnerProject.description;
                    services.push(service);
                }

                if (runnerProject.type === 'front') {
                    const frontService = new ServiceApp_7_0();
                    frontService.code = runnerProject.code;
                    frontService.type = runnerProject.type;
                    frontService.name = runnerProject.name;
                    frontService.description = runnerProject.description;
                    frontService.homePage = runnerProject.homePage;
                    frontServices.push(frontService);
                }

                app.code = work.code;

                app.services = services;

                app.frontServices = frontServices;

                if (runnerProject.type === 'front') {

                    const app: FrontApp_7_0 = new FrontApp_7_0();

                    app.code = runnerProject.code;

                    const frontAndServiceRef: FrontAndServiceRef = new FrontAndServiceRef();

                    frontAndServiceRef.app = app;

                    frontAndServiceRef.services = services;

                    apps.push(frontAndServiceRef);

                }

            })

            runnerApp.app = app;

            runnerApp.apps = apps;
        }

        this.out.runnerApp = runnerApp;


    }
}
