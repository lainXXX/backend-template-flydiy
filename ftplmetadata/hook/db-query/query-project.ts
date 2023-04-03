import {MD, dataSource} from '@flydiy/sandbox';

/**
 * 通过SQL语句获取项目相关信息
 */
export async function queryProject(): Promise<void> {

    // 项目ID
    const projectId = MD.projectId;

    /**
     * 获取项目信息
     */
    const project = await dataSource.query(
        // id,created_by,type,code,name,template_id,gitlab_project_id,branch,tag,sha,description,name,id
        "SELECT " +
        "t1.id, " +
        "t1.created_by, " +
        "t1.type, " +
        "t1.code, " +
        "t1.name, " +
        "t1.work_id, " +
        "t2.template_id, " +
        "t2.gitlab_project_id, " +
        "t2.branch, " +
        "t3.tag, " +
        "t3.sha, " +
        "t3.description, " +
        "t3.name " +
        "FROM t_project t1 " +
        "LEFT JOIN t_project_template_ref t2 ON t1.id = t2.project_id " +
        "LEFT JOIN t_template t3 ON t2.template_id = t3.id " +
        "WHERE t1.id = ? " +
        "AND t1.is_deleted = '0'",
        [
            projectId
        ]
    );

    MD.setValue('project', project);

    // 应用ID
    const workId = MD.project[0].work_id;

    /**
     * 获取应用信息
     */
    const work = await dataSource.query(
        // id,code,name,icon,description,gitlab_tpl_group,gitlab_code_group
        "SELECT " +
        "id, " +
        "code, " +
        "name, " +
        "icon, " +
        "description, " +
        "gitlab_tpl_group, " +
        "gitlab_code_group " +
        "FROM t_work " +
        "WHERE " +
        "id = ? " +
        "AND is_deleted = '0'",
        [
            workId
        ]
    );

    MD.setValue('work', work);

    /**
     * 获取基础配置信息
     */
    const basicConfigs = await dataSource.query(
        // name,type,k,v
        "SELECT " +
        "name, " +
        "type, " +
        "k, " +
        "v " +
        "FROM t_basic_config " +
        "WHERE " +
        "work_id = ? " +
        "AND type = 'CONFIG' " +
        "AND project_id = ? " +
        "AND is_deleted = '0'",
        [
            workId,
            projectId
        ]
    );

    MD.setValue('basicConfigs', basicConfigs);

    /**
     * 获取组件相关信息
     */
    const components = await dataSource.query(
        // namespace,type,description,help_url,component,group_name,module
        "SELECT " +
        "namespace, " +
        "type, " +
        "description, " +
        "help_url, " +
        "component, " +
        "group_name, " +
        "module " +
        "FROM t_component_config " +
        "WHERE " +
        "work_id = ?" +
        "AND project_id = ? " +
        "AND is_deleted = '0' " +
        "AND type = 'CONFIG'",
        [
            workId,
            projectId
        ]
    );

    MD.setValue('components', components);

    /**
     * 获取低代码相关配置
     */
    const lowcodeConfigs = await dataSource.query(
        // k,v
        "SELECT " +
        "REPLACE(k,'template.','') k, v " +
        "FROM t_config " +
        "WHERE " +
        "namespace in ('common','server') " +
        "AND  is_deleted = '0' " +
        "AND (env = 'dev' OR env is null)",
        []
    );

    MD.setValue('lowcodeConfigs', lowcodeConfigs);
}