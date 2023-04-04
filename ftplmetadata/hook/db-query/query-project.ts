import {MD, dataSource} from '@flydiy/sandbox';
import { Himalaya } from "../../utils";
import {BasicConfig_7_0, Component_7_0, LowCodeConfig_7_0, Project_7_0} from "../entity/7.0/project-7.0";

/**
 * 通过SQL语句获取项目相关信息
 */
export async function queryProject(): Promise<void> {

    // 项目ID
    const projectId = MD.projectId;

    /**
     * 获取项目信息
     */
    const project: Array<Project_7_0> = await dataSource.query(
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
    const basicConfigs: Array<BasicConfig_7_0> = await dataSource.query(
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
    const components: Array<Component_7_0> = await dataSource.query(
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



    // TODO 需要对组件信息特殊处理
    // if (components != null && components.length > 0) {
    //     debugger
    //     components.forEach(component => {
    //         // component.dependency = "@@@@@@@";
    //         console.log(component)
    //
    //         console.log("################################################################")
    //         console.log(component.component)
    //         console.log("################################################################")
    //         const xmls = Himalaya.parse(component.component);
    //         xmls.forEach(xml => {
    //             console.log("!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!")
    //             console.log(xml);
    //             console.log("!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!")
    //             console.log("@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@")
    //             console.log(xml.children);
    //             console.log("@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@")
    //             debugger
    //
    //
    //
    //         });
    //
    //     })
    // }
    // if(CollUtil.isNotEmpty(collect)){
    //     for (JSONObject jsonObject : collect) {
    //         String component = (String) jsonObject.get("component");
    //         org.json.JSONObject json = XML.toJSONObject(component);
    //         org.json.JSONObject dependency = json.getJSONObject("dependency");
    //         if(dependency.has("exclusions")){
    //             org.json.JSONObject exclusions = dependency.getJSONObject("exclusions");
    //             String exclusionsStr = exclusions.toString();
    //             if (!exclusionsStr.startsWith("[")){
    //                 exclusionsStr = "["+exclusionsStr+"]";
    //             }
    //             JSONArray jsonArray = JSONUtil.parseArray(exclusionsStr);
    //             dependency.put("exclusions",jsonArray);
    //         }
    //         jsonObject.putAll(json.toMap());
    //     }
    // }
    MD.setValue('components', components);

    /**
     * 获取低代码相关配置
     */
    const lowcodeConfigs: Array<LowCodeConfig_7_0> = await dataSource.query(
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