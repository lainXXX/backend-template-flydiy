import {Himalaya} from "../../utils";
import {DatabaseMetadataHandler} from "../core";
import {
    BasicConfig_7_0,
    Component_7_0,
    Dependency_7_0,
    Exclusion,
    Exclusion_7_0,
    LocalProjectProperties,
    LowCodeConfig_7_0,
    Project_7_0
} from "../entity/7.0/project-7.0";

export function register() {
    return new QueryProjectFtpl();
}

export class QueryProjectFtpl extends DatabaseMetadataHandler {


    in : {
        projectId: string
    }

    out = {
        project: undefined,
        work: undefined,
        basicConfigs: undefined,
        components: undefined,
        localProjectProperties: undefined,
        lowcodeConfigs: undefined
    };

    init(MD: any) {
        this.in = {
            projectId: MD.projectId as string,
        }
    }


    async action() {
        await this.queryProject(this.in.projectId)
    }


    // private projectId: string;
    // init = () => {
    //     this.projectId = MD.projectId as string
    // }
    // output = (): { [key: string]: Property } => {
    //     return Property.setObject(this.outputObj);
    // }


    /**
     * 通过SQL语句获取项目相关信息
     */
    async queryProject(projectId: string): Promise<void> {

        /**
         * 获取项目信息
         */
        const project: Array<Project_7_0> = await this.ds.query(
            // id,created_by,type,code,name,template_id,gitlab_project_id,branch,tag,sha,description,name,id
            "SELECT " +
            "t1.id, " +
            "t1.created_by AS createdBy, " +
            "t1.type, " +
            "t1.code, " +
            "t1.name, " +
            "t1.work_id AS workId, " +
            "t2.template_id AS templateId, " +
            "t2.gitlab_project_id AS gitlabProjectId, " +
            "t2.branch, " +
            "t3.tag, " +
            "t3.sha, " +
            "t3.description, " +
            "t3.code AS templateCode, " +
            "t3.name AS templateName " +
            "FROM t_project t1 " +
            "LEFT JOIN t_project_template_ref t2 ON t1.id = t2.project_id " +
            "LEFT JOIN t_template t3 ON t2.template_id = t3.id " +
            "WHERE t1.id = ? " +
            "AND t1.is_deleted = '0'",
            [
                projectId
            ]
        );

        this.out.project = project;


        // 应用ID
        const workId = project[0].workId;

        /**
         * 获取应用信息
         */
        const work = await this.ds.query(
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

        this.out.work = work;


        /**
         * 获取基础配置信息
         */
        const basicConfigs: Array<BasicConfig_7_0> = await this.ds.query(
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

        this.out.basicConfigs = basicConfigs

        /**
         * 获取组件相关信息
         */
        const components: Array<Component_7_0> = await this.ds.query(
            // namespace,type,description,help_url,component,group_name,module
            "SELECT " +
            "namespace, " +
            "type, " +
            "description, " +
            "help_url AS helpUrl, " +
            "component, " +
            "group_name AS groupName, " +
            "module " +
            "FROM t_component_config " +
            "WHERE " +
            "work_id = ? " +
            "AND project_id = ? " +
            "AND is_deleted = '0' " +
            "AND type = 'CONFIG'",
            [
                workId,
                projectId
            ]
        );


        // 需要对组件信息特殊处理
        const componentList: Array<Component_7_0> = new Array<Component_7_0>(components.length);
        if (components != null && components.length > 0) {
            // 校验component是否为null
            components.forEach(component => {
                const xmls = Himalaya.parse(component.component);
                const dependency: Dependency_7_0 = new Dependency_7_0();
                xmls.forEach(xml => {
                    if (xml.type === 'element') {
                        if (xml.tagName === 'dependency') {
                            const exclusionList: Array<Exclusion_7_0> = new Array();
                            xml.children.forEach(child => {
                                if (child.type === 'element') {
                                    if (child.tagName === 'groupId') {
                                        dependency.groupId = child.children[0].content;
                                    } else if (child.tagName === 'artifactId') {
                                        dependency.artifactId = child.children[0].content;
                                    } else if (child.tagName === 'exclusions') {
                                        child.children.forEach(exclusion => {
                                            let exclusionChildren: Array<any> = exclusion.children;
                                            if (exclusionChildren != null && exclusionChildren != undefined && exclusionChildren.length > 0) {
                                                const exclusion70: Exclusion_7_0 = new Exclusion_7_0();
                                                const exclusion: Exclusion = new Exclusion();
                                                exclusionChildren.forEach(exclusionChild => {
                                                    if (exclusionChild.type === 'element') {
                                                        if (exclusionChild.tagName === 'groupId') {
                                                            exclusion.groupId = exclusionChild.children[0].content;
                                                        }
                                                        if (exclusionChild.tagName === 'artifactId') {
                                                            exclusion.artifactId = exclusionChild.children[0].content;
                                                        }
                                                    }
                                                })
                                                if (exclusion != null) {
                                                    exclusion70.exclusion = exclusion;
                                                    exclusionList.push(exclusion70);
                                                }
                                            }
                                        })
                                    }
                                }
                            })
                            if (exclusionList.length > 0 && exclusionList != null) {
                                dependency.exclusions = exclusionList;
                            }
                        }
                    }
                });
                component.dependency = dependency;
                if (component != null) {
                    componentList.push(component);
                }
            })
        }

        this.out.components = componentList;

        /**
         * 获取低代码相关配置
         */
        const lowcodeConfigs: Array<LowCodeConfig_7_0> = await this.ds.query(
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

        this.out.lowcodeConfigs = lowcodeConfigs;

        /**
         * 获取项目配置
         */
        const localProjectProperties: Array<LocalProjectProperties> = await this.ds.query(
            "SELECT " +
            "property_key as propertyKey," +
            "property_value as propertyValue," +
            "description " +
            "FROM t_environment_config " +
            "WHERE " +
            "type = 'CONFIG' " +
            "AND env = 'local' " +
            "AND is_deleted = '0' " +
            "AND project_id = ?",
            [
                projectId
            ]
        );

        this.out.localProjectProperties = localProjectProperties;

    }


}

