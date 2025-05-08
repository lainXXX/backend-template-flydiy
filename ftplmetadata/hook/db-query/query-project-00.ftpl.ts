import {Himalaya} from "../../utils";
import {DatabaseMetadataHandler} from "../../handler.interface";
import {
    BasicConfig,
    Component,
    Dependency,
    ExclusionDetail,
    Exclusion,
    LocalProjectProperties,
    LowCodeConfig,
    Project
} from "../entity/project";

export function register() {
    return new QueryProjectInfoFtpl();
}

export class QueryProjectInfoFtpl extends DatabaseMetadataHandler {


    in: {
        projectId: string
    }

    out = {
        project: undefined,
        work: undefined,
        basicConfigs: undefined,
        components: undefined,
    };

    init(MD: any) {
        this.in = {
            projectId: MD.projectId as string,
        }
    }


    async action() {
        await this.queryProject(this.in.projectId)
    }

    /**
     * 通过SQL语句获取项目相关信息
     */
    async queryProject(projectId: string): Promise<void> {

        /**
         * 获取项目信息
         */
        const project: Array<Project> = await this.ds.query(
            "SELECT " +
            "t1.id, " +
            "t1.created_by AS createdBy, " +
            "t1.type, " +
            "t1.code, " +
            "t1.name, " +
            "t1.work_id AS workId, " +
            "t1.model_version_type AS modelVersionType, " +
            "t1.is_third AS isThird, " +
            "t2.template_id AS templateId, " +
            "t2.gitlab_project_id AS gitlabProjectId, " +
            "t2.branch, " +
            "t2.framework_version as frameworkVersion, " +
            "t3.tag, " +
            "t3.sha, " +
            "t3.description, " +
            "t3.framework_version as parentFrameworkVersion, " +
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
        if (project != null && project.length > 0) {
            if (project[0].templateCode === 'server-runtime' || project[0].templateCode === 'server-runtime-mda'
                || project[0].templateCode === 'server-monolithic-mda' || project[0].templateCode === 'server-dubbo-mda') {
                if (project[0].templateCode === 'server-monolithic-mda') {
                    project[0].isMonolithic = true;
                }
                if (project[0].templateCode === 'server-dubbo-mda') {
                    project[0].isDubbo = true;
                }
                project[0].templateCode = 'server-runtime';
            }
        }

        this.out.project = project;


        // 应用ID
        const workId = project[0].workId;


        /**
         * 获取应用信息
         */
        const work = await this.ds.query(
            // id,code,name,icon,description,gitlab_tpl_group,gitlab_code_group
            "SELECT " +
            "wk.id, " +
            "wk.code, " +
            "wk.name, " +
            "wk.icon, " +
            "wk.description, " +
            "wk.gitlab_tpl_group, " +
            "wk.gitlab_code_group, " +
            "group_concat(wur.user_account) as appMember " +
            "FROM t_work wk LEFT JOIN t_work_user_ref wur ON (wk.id = wur.work_id AND wur.is_deleted = 0) " +
            "WHERE " +
            "(wk.id = ? " +
            "AND wk.is_deleted = '0') " +
            "GROUP BY wk.id",
            [
                workId
            ]
        );

        this.out.work = work;


        /**
         * 获取基础配置信息
         */
        const basicConfigs: Array<BasicConfig> = await this.ds.query(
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
        const components: Array<Component> = await this.ds.query(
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
        const componentList: Array<Component> = new Array<Component>(components.length);
        if (components != null && components.length > 0) {
            // 校验component是否为null
            components.forEach(component => {
                const xmls = Himalaya.parse(component.component);
                const dependency: Dependency = new Dependency();
                xmls.forEach(xml => {
                    if (xml.type === 'element') {
                        if (xml.tagName === 'dependency') {
                            const exclusionList: Array<Exclusion> = new Array();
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
                                                const exclusion70: Exclusion = new Exclusion();
                                                const exclusion: ExclusionDetail = new ExclusionDetail();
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
    }
}

