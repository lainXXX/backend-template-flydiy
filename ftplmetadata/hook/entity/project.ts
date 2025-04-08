export class Project {
    id: string;
    createdBy: string;
    type: string;
    code: string;
    name: string;
    templateId: string;
    gitlabProjectId: string;
    branch: string;
    tag: string;
    sha: string;
    description: string;
    templateCode: string;
    templateName: string;
    frameworkVersion: string;
    parentFrameworkVersion: string;
    workId: string;
    modelVersionType: string;
    isMonolithic: boolean;
    isThird: boolean;
    isDubbo: boolean;
}

//平台配置
export class LowCodeConfig {
    k: string;
    v: string;
}

// 项目配置
export class LocalProjectProperties {
    propertyKey: string;
    propertyValue: string;
    description: string;
}

// 分库分表项目配置
export class ShardingProjectProperties {
    propertyKey: string;
    propertyValue: string;
    description: string;
}

export class BasicConfig {
    k: string;
    v: string;
    name: string;
    type: string;
}

export class Component {
    namespace: string;
    type: string;
    description: string;
    helpUrl: string;
    component: string;
    groupName: string;
    module: string;
    dependency: Dependency;
}

export class Dependency {
    groupId: string;
    artifactId: string;
    version: string;
    exclusions: Exclusion[];
}

export class Exclusion {
    exclusion: ExclusionDetail;
}

export class ExclusionDetail {
    groupId: string;
    artifactId: string;
}

