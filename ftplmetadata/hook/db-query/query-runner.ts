import {MD, dataSource, ejs} from '@flydiy/sandbox';
import {Himalaya} from "../../utils";
import {Menu_7_0, MenuApi_7_0} from "../entity/7.0/menu-7.0";

/**
 * 获取运行态元数据相关信息
 */
export async function queryRunner(): Promise<void> {

    // 项目ID
    const projectId = MD.projectId;
    // 应用ID
    const workId = MD.project[0].workId;

    /**
     * 获取字典信息
     */


    // MD.setValue('', );

    /**
     * 获取模型计算规则校验信息
     */


    // MD.setValue('', );

    /**
     * 获取模型提交校验规则校验信息
     */


    // MD.setValue('', );

    /**
     * 获取菜单信息
     */


    // MD.setValue('', );

    /**
     * 获取国际化（多语言信息）
     */


    // MD.setValue('', );

    /**
     * 获取菜单树详情
     */
    const menus: Array<Menu_7_0> = await dataSource.query(
        "SELECT " +
        "id, " +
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