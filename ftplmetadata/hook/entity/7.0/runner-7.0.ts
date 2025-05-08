/**
 * 字典类型
 */
export class DictType_7_0 {
    id: string; // 主键
    type: string; // 类型：GROUP、DICT_TYPE
    code: string; // 字典类型编码
    name: string; // 字典类型名称
    description: string; // 字典描述
    dataType: string; // 字典数据类型
    parentId: string; // 父节点ID
    workId: string;// 应用ID
    isSys: string;//是否系统内置
}

/**
 * 字典数据
 */
export class DictData_7_0 {
    id: string; // 主键
    dictTypeId: string; // 字典类型ID
    code: string; // 字典键值
    name: string; // 字典标签
    description: string; // 字典描述
    parentId: string; // 父节点ID
    treeSort: string; // 排序号
    workId: string;// 应用ID
    isSys: string;//是否系统内置
}


/**
 * 计算规则
 */
export class ComputeRule_7_0 {
    id: string; // 主键
    modelId: string; // 模型ID
    modelColumnId: string; // 模型字段ID
    formula: string; // 公式
    formulaTranslate: string; // 公式(翻译后)
    workId: string;// 应用ID
    projectId: string;// 模块ID
}

/**
 * 提交规则
 */
export class SubmitRule_7_0 {
    id: string; // 主键
    modelId: string; // 模型ID
    modelColumnId: string; // 模型字段ID
    verityType: string; // 校验类型
    verityErrorTip: string; // 校验不通过提示语
    scriptContent: string; // 脚本内容
    ruleType: string; // 规则类型
    ruleJson: string; // 校验规则JSON结构数据
    maxValueType: string; // 最大值类型
    maxValue: string; // 最大值
    minValueType: string; // 最小值类型
    minValue: string; // 最小值
    workId: string;// 应用ID
    projectId: string;// 模块ID
}

/**
 * 国际化
 */
export class I18n {
    id: string; // 主键
    type: string; // 类型（DEFINITION:定义 TRANSL:翻译）
    lang: string; // 语言
    translkey: string; // 翻译键
    translvalue: string; // 翻译值
    langPackageCode: string; // 语言包编码
    description: string; // 描述
    remarks: string; // 备注信息
    workId: string; // 应用ID
    projectId: string; // 模块ID
    sort: string; // sort
    langName: string; // langName
    isDefault: string; // isDefault
    projectCode: string; // projectCode
}

/**
 * 序列号规则
 */
export class SequenceRule_7_0 {
    id: string; // 主键
    workId: string; // 应用ID
    projectId: string; // 模块ID
    modelId: string; // 模型ID
    columnId: string; // 字段ID
    sequenceRule: string; // 序列号规则
    ruleDemo: string; // 规则示例
    status: string; // 是否禁用(0：否；1：是)
    description: string; // 规则描述
}

export class RunnerProjectInfo_7_0 {

    /**
     * 主键
     */
    id: string;

    /**
     * 编码
     */
    code: string;

    /**
     * 名称
     */
    name: string;

    /**
     * 类型
     */
    type: string;

    /**
     * 描述
     */
    description: string;

    /**
     * 首页
     */
    homePage: string;

}

export class RunnerApp_7_0 {

    /**
     * 当前后端模块
     */
    currentService: string;

    app: App_7_0;

    apps: Array<FrontAndServiceRef>;
}

export class App_7_0 {

    /**
     * 模块编码
     */
    code: string;

    services: Array<ServiceApp_7_0>

    frontServices: Array<ServiceApp_7_0>
}

export class FrontAndServiceRef {

    /**
     * 前端模块
     */
    app: FrontApp_7_0;

    /**
     * 后端模块集合
     */
    services: Array<ServiceApp_7_0>

}

export class FrontApp_7_0 {

    /**
     * 编码
     */
    code: string;

}

export class ServiceApp_7_0 {

    /**
     * 编码
     */
    code: string;

    /**
     * 名称
     */
    name: string;

    /**
     * 类型
     */
    type: string;

    /**
     * 描述
     */
    description: string;

    /**
     * 首页
     */
    homePage: string;

}

export class Api_7_0 {

    /**
     * 服务编码
     */
    serviceCode: string;

    /**
     * id
     */
    id: string;

    /**
     * 应用ID
     */
    workId: string;

    /**
     * 服务ID
     */
    projectId: string;

    /**
     * 编码
     */
    code: string;

    /**
     * 权限
     */
    permission: string;

    /**
     * 请求类型
     */
    methodType: string;

    /**
     * url地址
     */
    url: string;
}
