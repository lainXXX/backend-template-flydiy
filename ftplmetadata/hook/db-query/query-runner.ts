import {MD, dataSource, ejs} from '@flydiy/sandbox';
import {Himalaya} from "../../utils";
import {Menu_7_0, MenuApi_7_0} from "../entity/7.0/menu-7.0";
import {
    ComputeRule_7_0,
    DictData_7_0,
    DictType_7_0,
    I18n,
    SequenceRule_7_0,
    SubmitRule_7_0
} from "../entity/7.0/runner-7.0";

/**
 * 获取运行态元数据相关信息
 */
export async function queryRunner(): Promise<void> {

    // 项目ID
    const projectId = MD.projectId;
    // 应用ID
    const workId = MD.project[0].workId;

    /**
     * 获取字典类型信息
     */
    const dictTypes: Array<DictType_7_0> = await dataSource.query(
        "SELECT " +
        "id, " +
        "work_id AS workId, "+
        "type, " +
        "code, " +
        "name, " +
        "data_type AS dataType, " +
        "parent_id AS parentId, " +
        "is_sys AS isSys "+
        "FROM " +
        "t_dict_type " +
        "WHERE " +
        "work_id = ? " +
        "AND is_deleted = '0'",
        [
            workId
        ]
    );

    MD.setValue("dictTypes", dictTypes);

    /**
     * 获取字典数据信息
     */
    const dictDatas: Array<DictData_7_0> = await dataSource.query(
        "SELECT " +
        "id, " +
        "work_id AS workId,"+
        "dict_type_id AS dictTypeId, " +
        "code, " +
        "name, " +
        "parent_id AS parentId, " +
        "tree_sort AS treeSort, " +
        "is_sys AS isSys "+
        "FROM " +
        "t_dict_data " +
        "WHERE " +
        "work_id = ? " +
        "AND is_deleted = '0'",
        [
            workId
        ]
    );

    MD.setValue("dictDatas", dictDatas);

    /**
     * 获取模型计算规则校验信息
     */
    const computeRules: Array<ComputeRule_7_0> = await dataSource.query(
        "SELECT " +
        "id, " +
        "work_id AS workId,"+
        "project_id AS projectId,"+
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

    MD.setValue("computeRules", computeRules);

    /**
     * 获取模型提交校验规则校验信息
     */
    const submitRules: Array<SubmitRule_7_0> = await dataSource.query(
        "SELECT " +
        "id, " +
        "work_id AS workId,"+
        "project_id AS projectId,"+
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

    MD.setValue("submitRules", submitRules);

    /**
     * 获取模型序列号规则信息
     */
    const sequenceRules: Array<SequenceRule_7_0> = await dataSource.query(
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

    MD.setValue("sequenceRules", sequenceRules);

    /**
     * 获取菜单信息
     */


    // MD.setValue('', );

    /**
     * 获取国际化（多语言信息）
     */
    const i18n: Array<I18n> = await dataSource.query(
        "SELECT " +
        "id, " +
        "type, " +
        "lang, " +
        "sort, " +
        "lang_name AS langName, " +
        "is_default AS isDefault, " +
        "transl_key AS translkey, " +
        "transl_value AS translvalue, "+
        "lang_package_code AS langPackageCode, " +
        "description, " +
        "remarks, " +
        "work_id AS workId, " +
        "project_id AS projectId " +
        "FROM t_i18n " +
        "WHERE work_id = ? " +
        "AND is_deleted = '0';",
        [
            workId
        ]
    );
    MD.setValue('i18n', i18n);

    /**
     * 获取菜单树详情
     */
    const menus: Array<Menu_7_0> = await dataSource.query(
        "SELECT " +
        "id, " +
        "work_id AS workId,"+
        "project_id AS projectId,"+
        "code, " +
        "name, " +
        "icon, " +
        "description, "+
        "type, " +
        "open_way AS openWay, " +
        "target, " +
        "url, " +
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
    MD.setValue('menus', menus);

    /**
     * 查询api详情
     */
    const menuApis: Array<MenuApi_7_0> = await dataSource.query(
        "SELECT " +
        "t1.work_id AS workId,"+
        "t1.project_id AS projectId,"+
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
    MD.setValue('menuApis', menuApis);



}